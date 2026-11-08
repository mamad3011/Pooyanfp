# V05 vertical Shorts: cut the finished film's mix at the same narration segments as src/v05/Shorts.tsx and mux
# onto the silent Remotion renders (out/v05sh/<k>-silent.mp4) -> videos/v05-shorts/goldsboro-short-<k>.mp4
# usage: python3 videos/05/shorts.py a b c
import re, subprocess, sys, os
R = '/home/user/Pooyanfp'
SRC = f'{R}/videos/v05-goldsboro/V05-Goldsboro-1080p-YouTube.mp4'
tsx = open(f'{R}/src/v05/Shorts.tsx').read()
os.makedirs(f'{R}/videos/v05-shorts', exist_ok=True)
for k in sys.argv[1:]:
    block = tsx.split(f'\n  {k}: {{', 1)[1]
    segs = [(float(a), float(b)) for a, b in re.findall(r'\[([\d.]+), ([\d.]+)\]', block.split('segs:', 1)[1].split('\n', 1)[0])]
    end = re.search(r'end: ([\d.]+)', block.split('shots:', 1)[0])
    tail = float(end.group(1)) if end else 0.3
    parts, F = [], 0.035
    for n, (a, b) in enumerate(segs):
        d = b - a
        parts.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={F},afade=t=out:st={d - F:.3f}:d={F}[s{n}]')
    graph = ';'.join(parts) + ';' + ''.join(f'[s{n}]' for n in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1,apad=pad_dur={tail},afade=t=out:st={sum(b - a for a, b in segs) + tail - 0.25:.3f}:d=0.25[aout]'
    wav = f'{R}/out/v05sh/{k}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex', graph, '-map', '[aout]', '-ar', '48000', wav], check=True)
    out = f'{R}/videos/v05-shorts/goldsboro-short-{k}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/v05sh/{k}-silent.mp4', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    print(out, segs)
