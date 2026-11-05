# V05: tile the V05-Look stills into review sheets with timestamps
import subprocess, glob, re, sys
R = '/home/user/Pooyanfp'
fs = sorted(glob.glob(f'{R}/out/v05/look/*.jpeg'))
src = open(f'{R}/src/v05/Video.tsx').read()
arr = src[src.index('V05_LOOK: number[] = [') + 22:]; arr = arr[:arr.index('];')]
times = [float(x) for x in re.findall(r'[\d.]+', arr)]
pick = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else list(range(len(fs)))
for i in pick:
    t = times[i]
    subprocess.run(['convert', fs[i], '-resize', '480x', '-gravity', 'NorthWest', '-fill', 'yellow', '-undercolor', '#000a', '-pointsize', '20', '-annotate', '+4+4', f'{int(t//60)}:{t%60:04.1f}', f'/tmp/claude-0/lk{i:03d}.jpg'], check=True)
for k in range(0, len(pick), 24):
    part = pick[k:k + 24]
    subprocess.run(['montage', *[f'/tmp/claude-0/lk{i:03d}.jpg' for i in part], '-tile', '4x', '-geometry', '+3+3', '-background', '#222', f'{R}/out/v05/sheets/look{k // 24 + 1}.jpg'], check=True)
print('ok')
