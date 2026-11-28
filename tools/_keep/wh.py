from faster_whisper import WhisperModel
import json,sys
m=WhisperModel('medium',device='cpu',compute_type='int8')
import soundfile as sf
aud,_=sf.read(sys.argv[1],dtype='float32')
segs,_=m.transcribe(aud,language='fa',word_timestamps=True,beam_size=5)
W=[]
for s in segs:
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}")
    for w in s.words: W.append({'w':w.word,'s':round(w.start,3),'e':round(w.end,3)})
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False)
