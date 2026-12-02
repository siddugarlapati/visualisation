"""Decode complete provider documents. Brackets and markdown inside code strings are data."""
import json
import math
import os
import re

from fastapi import HTTPException

_FIELDS = {name: fields.split() for name,fields in (
    ('ARRAY_CREATE','arrayId values'),('ARRAY_HIGHLIGHT','arrayId index'),('ARRAY_COMPARE','arrayId indices'),('ARRAY_SWAP','arrayId indices'),('ARRAY_UPDATE','arrayId index value'),('ARRAY_INSERT','arrayId index value'),('ARRAY_DELETE','arrayId index'),('ARRAY_MOVE_POINTER','arrayId index pointerId'),('ARRAY_CLEAR_HIGHLIGHTS','arrayId'),
    ('HASHMAP_CREATE','hashmapId'),('HASHMAP_SET','hashmapId key value'),('HASHMAP_GET','hashmapId key'),('HASHMAP_HIGHLIGHT','hashmapId key'),('STACK_CREATE','stackId'),('STACK_PUSH','stackId value'),('STACK_POP','stackId'),('HEAP_INIT','heapId values'),('HEAP_INSERT','heapId value'),('HEAP_EXTRACT','heapId'),('HEAP_PEEK','heapId'),('BST_CREATE','nodeId value'),('BST_INSERT','value'),('GRAPH_CREATE_NODE','nodeId value'),('GRAPH_CONNECT','fromId toId'),('GRAPH_HIGHLIGHT','nodeId'),('EMPHASIS','targetId effect'),('FOCUS_CAMERA','targetId'),('LABEL_ADD','targetId text'),('LABEL_REMOVE','labelId'))}

def _finite(s):
    v=float(s)
    if not math.isfinite(v):
        raise ValueError('nonfinite value')
    return v


def document(raw):
    if not isinstance(raw, str) or not raw.strip() or len(raw) > 180_000:
        raise ValueError('empty or oversized response')
    text = raw.strip().lstrip('\ufeff')
    fence = re.fullmatch(r'```(?:json)?\s*\n?(.*?)\n?```', text, re.I | re.S)
    if fence:
        text = fence[1].strip()
    # Allow a short introductory caption, but never recover a nested step from a broken outer object.
    start = text.find('{')
    if start < 0 or start > 256 or any(c in text[:start] for c in '[]{}'):
        raise ValueError('missing JSON object')
    data, end = json.JSONDecoder(parse_float=_finite,parse_constant=_finite).raw_decode(text[start:])
    if not isinstance(data, dict) or text[start+end:].strip() not in ('', '```'):
        raise ValueError('incomplete or extra data')
    return data


def _drawing_args(value, depth=0):
    if depth > 6:
        return False
    if isinstance(value, list):
        return len(value)<=200 and all(_drawing_args(v, depth+1) for v in value)
    if isinstance(value, dict):
        return len(value)<=24 and all(k not in ('__proto__','prototype','constructor') and _drawing_args(v, depth+1) for k,v in value.items())
    if isinstance(value,str):
        return len(value)<=512 and value not in ('__proto__','prototype','constructor')
    return value is None or isinstance(value,(int,float)) and abs(value)<=0xffffff


def _legacy_calls(code):
    """Accept the old literal JSON-argument spelling. Never run or repair source code."""
    if not isinstance(code,str) or len(code)>32_000:
        raise ValueError('invalid drawing')
    decoder=json.JSONDecoder(parse_float=_finite,parse_constant=_finite)
    remaining=code.strip(); calls=[]
    while remaining:
        match=re.match(r'viz\.([A-Za-z]\w*)\s*\(\s*',remaining)
        if not match:
            raise ValueError('invalid drawing instruction')
        remaining=remaining[match.end():];call=[match[1]]
        if not remaining.startswith(')'):
            while True:
                arg,end=decoder.raw_decode(remaining);call.append(arg);remaining=remaining[end:].lstrip()
                if not remaining.startswith(','):break
                remaining=remaining[1:].lstrip()
        if not remaining.startswith(')'):raise ValueError('incomplete arguments')
        remaining=remaining[1:].lstrip()
        if remaining:
            if not remaining.startswith(';'):raise ValueError('expected end of instruction')
            remaining=remaining[1:].lstrip()
        calls.append(call)
    return calls


def checked_guide(raw, kind, allowed=()):
    data = document(raw)
    steps = data.get('steps')
    if not isinstance(steps, list) or not 1 <= len(steps) <= 80:
        raise ValueError('expected 1–80 steps')
    for i, s in enumerate(steps, 1):
        if not isinstance(s, dict) or not isinstance(s.get('explanation'), str) or not s['explanation'].strip():
            raise ValueError('missing explanation')
        if kind == 'intent':
            intent = s.get('intent')
            if not isinstance(intent, dict) or not isinstance(intent.get('action'), str) or not isinstance(intent.get('targets'), dict) or not isinstance(s.get('state', {}), dict):
                raise ValueError('missing drawing intent')
            action=intent['action'].upper().replace('-','_'); targets=intent['targets'];intent['action']=action
            if action not in _FIELDS or any(targets.get(k) is None for k in _FIELDS[action]):
                raise ValueError('unsupported or incomplete drawing intent')
            for k,v in targets.items():
                if k.endswith('Id') and (not isinstance(v,str) or not 0<len(v)<=128 or v in ('constructor','prototype','__proto__')):
                    raise ValueError('invalid object name')
            if 'values' in targets and (not isinstance(targets['values'],list) or len(targets['values'])>200):
                raise ValueError('invalid values')
            if action in ('ARRAY_COMPARE','ARRAY_SWAP') and (not isinstance(targets['indices'],list) or len(targets['indices'])!=2 or any(type(n) is not int or n<0 for n in targets['indices'])):
                raise ValueError('invalid positions')
        else:
            calls=s['calls'] if 'calls' in s else _legacy_calls(s.get('code'))
            if not isinstance(calls,list) or not 1<=len(calls)<=100:raise ValueError('missing drawing instructions')
            for call in calls:
                if not isinstance(call,list) or not call or not isinstance(call[0],str) or call[0] not in allowed or not _drawing_args(call[1:]):raise ValueError('invalid drawing arguments or method')
                if call[0]=='createArrayAPI' and (len(call)<3 or not isinstance(call[1],str) or not isinstance(call[2],list)):raise ValueError('invalid array')
                if call[0]=='dpInit' and (len(call)<3 or any(type(v) is not int or not 0<=v<=48 for v in call[1:3])):raise ValueError('invalid table')
            # Older players consume this spelling. Serialize literals rather than interpolating model code.
            s['code']=' '.join('viz.'+call[0]+'('+','.join(json.dumps(v,ensure_ascii=False) for v in call[1:])+');' for call in calls)
            if len(s['code'])>32_000:raise ValueError('drawing is too large')
            s.pop('calls',None)
        if 'python_code' in s and not isinstance(s['python_code'], str):
            raise ValueError('invalid example code')
        s['step'] = i
    if 'solutions' in data and (not isinstance(data['solutions'],dict) or any(not isinstance(s,str) for s in data['solutions'].values())):
        raise ValueError('invalid solution text')
    return data


def request_guide(client, messages, kind='drawing'):
    if client is None:
        raise HTTPException(503, 'AI generation is not configured. Built-in movies are available.')
    instructions = [dict(m) for m in messages]
    allowed = set()
    if kind=='drawing':
        for m in instructions:
            if m['role']=='system':
                allowed.update(re.findall(r'\bviz\.([A-Za-z]\w*)\s*\(',m['content']))
                m['content']+='\nOUTPUT ENCODING: Instead of a JavaScript code string, give each step a "calls" array. Each call is ["methodName", ...literal JSON arguments]. Use only the documented viz methods, without the viz. prefix. Use decimal numbers. Include a plain-language explanation for every step. Return one complete JSON object, at most 8 concise steps.'
    for attempt in range(2):
        try:
            response = client.chat.completions.create(messages=instructions, model=os.getenv('GROQ_MODEL','llama-3.3-70b-versatile'),
                response_format={'type':'json_object'}, temperature=0.1, max_tokens=4096, timeout=25)
        except Exception as exc:
            status = getattr(exc, 'status_code', None)
            if status == 429:
                raise HTTPException(429, 'AI capacity is temporarily limited. Use a built-in movie or try again later.') from exc
            if status in (401,403):
                raise HTTPException(503, 'The AI provider credentials are unavailable. Built-in movies still work.') from exc
            if status != 400 or 'json_validate_failed' not in str(getattr(exc,'body','')):
                raise HTTPException(502, 'The AI provider could not complete the request. Built-in movies are available.') from exc
        else:
            try:
                choice = response.choices[0]
                if choice.finish_reason == 'length':
                    raise ValueError('truncated response')
                return checked_guide(choice.message.content, kind, allowed)
            except (ValueError, TypeError, IndexError, AttributeError, RecursionError):
                pass
        if attempt == 0:
            instructions = [*instructions, {'role':'user','content':'Regenerate the complete JSON object from scratch. Use at most eight concise steps, each with an explanation and the requested drawing field. No prose, placeholders or markdown fences. Preserve the original input and final answer.'}]
    raise HTTPException(502, 'The provider did not produce a complete, drawable guide after two attempts. Try a shorter input or a built-in movie.')
