import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch
from fastapi.testclient import TestClient
import main


def reply(text, finish='stop'):
    return SimpleNamespace(choices=[SimpleNamespace(finish_reason=finish,message=SimpleNamespace(content=text))])


class GuideTest(unittest.TestCase):
    def test_generated_movies_are_complete_or_an_http_error(self):
        api=TestClient(main.app)
        code='viz.spawnAxes(-5, 5, -5, 5);'
        good=json.dumps({'steps':[{'explanation':'Read the {axes} and [ticks].','code':code,'python_code':'print("```json")'}]})
        with patch.object(main,'client') as client:
            call=client.chat.completions.create
            call.side_effect=[reply('{"steps":[', 'length'),reply('```json\n'+good+'\n```')]
            r=api.post('/ml-generate',json={'algorithm':'k_means'});self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()['steps'][0]['python_code'],'print("```json")');self.assertEqual(call.call_count,2)
            call.reset_mock();call.side_effect=[reply(json.dumps({'steps':[{'explanation':'One labeled point','calls':[['spawnAxes',-5,5,-5,5]]}]}))];r=api.post('/ml-generate',json={'algorithm':'k_means'});self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()['steps'][0]['code'],'viz.spawnAxes(-5,5,-5,5);');self.assertEqual(call.call_count,1)
            call.reset_mock();call.side_effect=[reply('{"steps":[]}'),reply('{"steps":[{"explanation":"oops","code":"console.error()"}]}')];r=api.post('/ml-generate',json={'algorithm':'linear_regression'});self.assertEqual(r.status_code,502);self.assertNotIn('steps',r.json());self.assertEqual(call.call_count,2)
            call.reset_mock();failure=RuntimeError();failure.status_code=429;call.side_effect=failure;r=api.post('/ml-generate',json={'algorithm':'k_means'});self.assertEqual(r.status_code,429);self.assertEqual(call.call_count,1)
            from input_models import InputConstraints, VisualWaveExecutionInput
            inp=VisualWaveExecutionInput(problem_id=1,problem_title='Two Sum',input_mode='custom',parsed_input=[1,2],target_value=3,constraints=InputConstraints())
            step={'explanation':'Create the actual input tiles.','intent':{'action':'ARRAY_CREATE','targets':{'arrayId':'nums','values':[1,2]}}}
            with patch.object(main,'resolve_problem_input',return_value=({'title':'Two Sum','description':'Find a pair'},inp,{'parsed_input':[1,2]})):
                call.side_effect=[reply('{"steps":[{"explanation":"x","intent":{"action":"UNKNOWN","targets":{}}}]}'),reply(json.dumps({'steps':[step]}))];r=api.post('/generate-v3',json={'problem_id':1});self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()['steps'][0]['intent'],step['intent'])
        with patch.object(main,'client',None):self.assertEqual(api.post('/ml-generate',json={'algorithm':'knn'}).status_code,503)

if __name__=='__main__': unittest.main()
