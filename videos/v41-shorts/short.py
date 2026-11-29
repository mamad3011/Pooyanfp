# V41 vertical Short: cut the film's mix at the segments in src/v41/Shorts.tsx and mux onto the silent render.
# No end card, no cover frame (lock 2026-11-28): the Short ends on its last line so it loops.
# usage: python3 videos/v41-shorts/short.py a   (needs out/v41/mix-norm.wav and out/v41s/<k>-silent.mp4)
import re, subprocess, sys
R = '/home/user/Pooyanfp'
tsx = open(f'{R}/src/v41/Shorts.tsx').read()
for k in sys.argv[1:]:
    block = tsx.split(f'\n  {k}: {{', 1)[1]
    segs = [(float(a), float(b)) for a, b in re.findall(r'\[([\d.]+), ([\d.]+)\]', block.split('segs:', 1)[1].split('\n', 1)[0])]
    tail = float(re.search(r'end: ([\d.]+)', block).group(1))
    F = 0.04; parts = []
    for n, (a, b) in enumerate(segs):
        d = b - a
        parts.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={F},afade=t=out:st={d - F:.3f}:d={F}[s{n}]')
    total = sum(b - a for a, b in segs) + tail
    graph = ';'.join(parts) + ';' + ''.join(f'[s{n}]' for n in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1,apad[aout]'
    wav = f'{R}/out/v41s/{k}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/v41/mix-norm.wav', '-filter_complex', graph, '-map', '[aout]', '-t', f'{total:.3f}', '-ar', '48000', wav], check=True)
    out = f'{R}/videos/v41-shorts/tybee-short-{"abc".index(k) + 1}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/v41s/{k}-silent.mp4', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', f'{total:.3f}', '-movflags', '+faststart', out], check=True)
    print(out, f'{total:.2f}s')
