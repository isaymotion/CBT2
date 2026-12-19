import json, sys
O = '/home/claude/work/content/out/ch%02d.json'
def e(n): return json.load(open(O % n, encoding='utf-8'))['extras']
S = {}
x = e(2)
S[2] = {'checks': x['checks'],
        'principles': [{'id': p.get('id', p['name']), 'name': p['name'], 'explain': p['explain']} for p in x['principles']],
        'lifeAreas': [{'id': a['id'], 'name': a['name'], 'prompts': a['prompts']} for a in x['lifeAreas']]}
x = e(6)
S[6] = {'practices': [{'id': p['id'], 'name': p['name'], 'steps': p['steps']} for p in x['practices'] if p.get('steps')],
        'sitPhases': {'settle': 'Sit comfortably, eyes closed or gaze lowered. Put the screen where you cannot see it. A chime will mark the end.',
                      'breath': 'Feel each breath, all the way in and all the way out. When the mind drifts, guide it back without criticising yourself.'}}
x = e(7)
S[7] = {'permissionThoughts': x['permissionThoughts']}
x = e(9)
S[9] = {'shoulds': x['shoulds'], 'selfTalk': x['selfTalk'], 'angerMeditation': x['angerMeditation']['steps']}
x = e(10)
S[10] = {'pmr': {'intro': x['pmr']['intro'], 'groups': x['pmr']['groups'], 'closing': x['pmr']['closing'],
                 'phases': {'ready': 'Sit somewhere quiet with your legs stretched out, heels on the floor and eyes closed. Silence your phone. Tense each muscle group moderately, then let go all at once and notice the change.',
                            'release': 'Let go all at once. Notice the shift from tense to relaxed.',
                            'breathe': 'Take a few slow breaths to release what is left. Then follow the breath and silently say a relaxing word on each out-breath.',
                            'return': 'Come back slowly. Wiggle your fingers and toes, open your eyes and notice how you feel.'}},
         'sleepGuidelines': x['sleepGuidelines'], 'gratitudePractices': x['gratitudePractices']}
x = e(11)
S[11] = {'planPrompts': x['planPrompts']}
for n, v in S.items():
    json.dump(v, open('/home/claude/work/content/tl/src%02d.json' % n, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def count(o):
    if isinstance(o, str): return 1
    if isinstance(o, list): return sum(count(i) for i in o)
    if isinstance(o, dict): return sum(count(v) for k, v in o.items() if k != 'id')
    return 0
print({n: count(v) for n, v in S.items()})
