"""Run inside the disposable Python runtime; emit the state after each source line."""
import ast
import contextlib
import inspect
import io
import itertools
import json
import sys
import types


def preview(v, depth=0):
    t = type(v)
    if t is str:
        return json.dumps(v[:68], ensure_ascii=False)[:100]
    if t in (int, bool, float, type(None)):
        return str(v)[:72] if t is not int or v.bit_length() < 240 else 'large integer'
    if depth < 2 and t in (list, tuple, set, dict):
        pairs = t is dict
        entries = [f'{preview(k, 2)}: {preview(v[k], depth+1)}' if pairs else preview(k, depth+1)
                   for k in itertools.islice(v, 6)]
        if len(v) > 6:
            entries.append('…')
        a, b = ('[', ']') if t is list else ('(', ')') if t is tuple else ('{', '}')
        return (a + ', '.join(entries) + b)[:100]
    if t in (types.FunctionType, type, types.ModuleType):
        return v.__name__
    if depth == 0 and t.__module__ == '__main__' and hasattr(v, '__dict__'):
        fields = ', '.join(f'{k}: {preview(x, 2)}' for k, x in itertools.islice(vars(v).items(), 4))
        return f'{t.__name__}({fields})'[:100]
    return f'<{t.__name__}>'


async def visualwave_run(source, input_text):
    steps, pending, calls = [], {}, {}

    class Output(io.StringIO):
        def write(self, text):
            if self.tell() + len(text) > 4096:
                raise ValueError('Output limit reached (4096 characters).')
            return super().write(text)

    output = Output()

    def trace(frame, event, arg):
        if frame.f_code.co_filename != 'lesson.py':
            return None
        if frame not in calls:
            calls[frame] = len(calls) + 1
        if event in ('line', 'return'):
            line = pending.pop(frame, None)
            if line is not None:
                if len(steps) >= 240:
                    raise ValueError('Step limit reached (240). Try a smaller input.')
                cells = {k: preview(v) for k, v in itertools.islice(
                    ((k, v) for k, v in frame.f_locals.items() if not k.startswith('__')), 12)}
                if event == 'return' and frame.f_code.co_name != '<module>' and arg is not None:
                    cells['result'] = preview(arg)
                names = list(cells)
                links = [[k, other] for i, k in enumerate(names) for other in names[:i]
                         if type(frame.f_locals.get(k)) in (list, dict, set) and frame.f_locals[k] is frame.f_locals.get(other)]
                stack, caller = [], frame
                while caller and len(stack) < 8:
                    if caller.f_code.co_filename == 'lesson.py':
                        stack.append(caller.f_code.co_name)
                    caller = caller.f_back
                items = {k: [preview(x, 1) for x in itertools.islice(frame.f_locals[k], 6)] for k in names
                         if type(frame.f_locals.get(k)) in (list, tuple, set)}
                steps.append(dict(line=line, call=calls[frame], scope=frame.f_code.co_name, stack=stack[::-1], cells=cells, items=items, links=links, output=output.getvalue()))
            if event == 'line':
                pending[frame] = frame.f_lineno
        return trace

    previous = sys.stdin
    sys.stdin = io.StringIO(input_text)
    error = None
    try:
        program = compile(source, 'lesson.py', 'exec', ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            sys.settrace(trace)
            result = eval(program, {'__name__': '__main__'})
            if inspect.isawaitable(result):
                await result
    except BaseException as exc:
        error = f'{type(exc).__name__}: {exc}'[:500]
    finally:
        sys.settrace(None)
        sys.stdin = previous
    return json.dumps(dict(steps=steps, error=error, output=output.getvalue()))
