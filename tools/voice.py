"""Records the voice of a story: python tools/voice.py"""
import sys,json; sys.path.insert(0,'.')
from engine import voices; import soundfile as sf
L=[l.strip() for l in open('episodes/001/lost_boats.txt')][1:]
lines=[{"who":"teller","gap":float(l.split(' ',1)[0]),"text":l.split(' ',1)[1]} for l in L]
s,t=voices.record(lines); sf.write('out/001_voice.wav',s,24000); json.dump(t,open('out/001_lines.json','w'))
for i,x in enumerate(t): print(i,x['start'],x['end'],x['text'][:50])
