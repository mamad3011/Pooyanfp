# V22 vertical Shorts: cut the finished film's mix at src/v22/Shorts.tsx segments, mux onto the silent render,
# then append the end card (1.6 s) and the cover (0.35 s, last frame). usage: python3 videos/v22-shorts/shorts.py a
import re, subprocess, sys, os
R = '/home/user/Pooyanfp'
SRC = f'{R}/out/v22/mix-norm.wav'
tsx = open(f'{R}/src/v22/Shorts.tsx').read()
for k in sys.argv[1:]:
    block = tsx.split(f'\n  {k}: {{', 1)[1]
    segs = [(float(a), float(b)) for a, b in re.findall(r'\[([\d.]+), ([\d.]+)\]', block.split('segs:', 1)[1].split('\n', 1)[0])]
    tail = float(re.search(r'end: ([\d.]+)', block.split('shots:', 1)[0]).group(1))
    F = 0.035; parts = []
    for n, (a, b) in enumerate(segs):
        d = b - a
        parts.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={F},afade=t=out:st={d - F:.3f}:d={F}[s{n}]')
    total = sum(b - a for a, b in segs) + tail
    EC, CV = 1.6, 0.35
    pad = tail + EC + CV  # end card + cover: ambient bed instead of dead air (10/10 gate, Tier 2)
    parts.append(f'[1:a]atrim=0:{pad:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.08,afade=t=out:st={pad - 0.3:.3f}:d=0.3[bd]')
    graph = ';'.join(parts) + ';' + ''.join(f'[s{n}]' for n in range(len(segs))) + f'[bd]concat=n={len(segs) + 1}:v=0:a=1[aout]'
    o = f'{R}/out/v22sh'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-i', f'{R}/out/v20/bed.wav', '-filter_complex', graph, '-map', '[aout]', '-t', f'{total + EC + CV:.3f}', '-ar', '48000', f'{o}/{k}.wav'], check=True)
    # end card + cover clips at 30 fps, same pix fmt as the render
    for name, dur in (('endcard', EC), ('cover', CV)):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-t', str(dur), '-i', f'{R}/videos/v22-shorts/{name}-{k}.png', '-vf', 'scale=1080:1920,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '16', f'{o}/{name}-{k}.mp4'], check=True)
    vid = f'{o}/{k}-full.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{o}/{k}-silent.mp4', '-i', f'{o}/endcard-{k}.mp4', '-i', f'{o}/cover-{k}.mp4', '-filter_complex',
                    '[0:v]fps=30,format=yuv420p,setsar=1[v0];[1:v]setsar=1[v1];[2:v]setsar=1[v2];[v0][v1][v2]concat=n=3:v=1:a=0[v]', '-map', '[v]', '-c:v', 'libx264', '-crf', '17', vid], check=True)
    out = f'{R}/videos/v22-shorts/roswell-short-{ {"a": 1, "b": 2, "c": 3, "d": 4, "e": 5, "f": 6}[k] }.mp4'.replace(' ', '')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', f'{o}/{k}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    print(out, segs, f'{total + EC + CV:.2f}s')
