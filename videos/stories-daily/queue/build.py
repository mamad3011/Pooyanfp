# Build the weekly story queue: trim clip → render Story-Batch with props → mix music+sfx → videos/stories-daily/queue/qNN.mp4
import json, subprocess, os, sys
R='/home/user/Pooyanfp/'; Q=R+'videos/stories-daily/queue/'
plan=json.load(open(Q+'plan.json',encoding='utf-8')); music=['vol-1','vol-9','vol-10','vol-11','vol-12']
for i,e in enumerate(plan,1):
    out=Q+f'q{i:02d}.mp4'
    if os.path.exists(out): continue
    clip=f'stories/b{i:02d}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(e['ss']),'-t','10','-i',R+e['src'],'-an','-vf','scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30','-c:v','libx264','-crf','23','-preset','veryfast',R+'public/'+clip],check=True)
    props=dict(clip=clip,q=e['q'],chips=e['chips'],foot=e['foot']); 
    if e.get('badge'): props['badge']=e['badge']
    pf=R+f'out/bprops{i}.json'; json.dump(props,open(pf,'w',encoding='utf-8'),ensure_ascii=False)
    subprocess.run(['npx','remotion','render','Story-Batch',R+f'out/b{i:02d}.mp4','--muted','--concurrency=4',f'--props={pf}','--log=error'],cwd=R,check=True)
    m=R+f'public/music/happy-beats-business-moves-{music[i%5]}-by-ende-dot-app.mp3'; sfx=R+('public/sfx-lib/chime.wav' if e.get('badge') else 'public/sfx-lib/blip.wav')
    subprocess.run(['ffmpeg','-v','error','-y','-i',R+f'out/b{i:02d}.mp4','-i',m,'-i',sfx,'-filter_complex','[1:a]atrim=0:10,volume=0.35,afade=t=in:d=0.5,afade=t=out:st=9:d=1[m];[2:a]adelay=2700|2700,volume=0.8[s];[m][s]amix=inputs=2:normalize=0[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest',out],check=True)
    os.remove(R+f'out/b{i:02d}.mp4'); print('built',out,flush=True)
