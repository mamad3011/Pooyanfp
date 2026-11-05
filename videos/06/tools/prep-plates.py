# Blur the number plates in the owner's black (c2) and green (c3) clips. c3: the box follows the plate (keyframes read
# off a grid sheet, linear in between). Output replaces out/v06/src/c2.mp4, c3.mp4.
import subprocess
def lin(keys, i):
    e = f"{keys[-1][i]}"
    for (t0, *a), (t1, *b) in reversed(list(zip(keys, keys[1:]))):
        e = f"if(lt(t,{t1}),{a[i-1]}+({b[i-1]}-{a[i-1]})*(t-{t0})/{t1 - t0},{e})"
    return e
K3 = [(0, 293, 448), (1, 300, 450), (2, 316, 456), (3, 333, 464), (3.5, 350, 468), (4, 351, 472), (4.5, 371, 476), (5, 367, 474), (5.5, 392, 476),
      (6, 398, 482), (7, 400, 479), (8, 400, 480), (9, 397, 482), (10, 405, 488), (14, 405, 490)]
W, H = 96, 44
x = f"({lin(K3, 1)})-{W // 2}"; y = f"({lin(K3, 2)})-{H // 2}"
B = "boxblur=luma_radius=10:luma_power=3:chroma_radius=10:chroma_power=3"
fc3 = f"[0:v]split[a][b];[b]crop={W}:{H}:'{x}':'{y}',{B}[p];[a][p]overlay=x='{x}':y='{y}',format=yuv420p"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "uploads/v06/footage/c3.mp4", "-filter_complex", fc3, "-an", "-c:v", "libx264", "-crf", "14", "out/v06/src/c3.mp4"], check=True)
boxes2 = [(0.9, 1.45, 396, 610, 68, 80), (4.95, 5.34, 0, 300, 150, 100), (7.55, 8.22, 245, 448, 130, 56)]
parts = [f"[0:v]split={len(boxes2) + 1}[a]" + "".join(f"[b{j}]" for j in range(len(boxes2)))]
for j, (t0, t1, bx, by, bw, bh) in enumerate(boxes2): parts.append(f"[b{j}]crop={bw}:{bh}:{bx}:{by},{B}[p{j}]")
last = "a"
for j, (t0, t1, bx, by, bw, bh) in enumerate(boxes2):
    parts.append(f"[{last}][p{j}]overlay={bx}:{by}:enable='between(t,{t0},{t1})'[o{j}]"); last = f"o{j}"
parts.append(f"[{last}]format=yuv420p")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "uploads/v06/footage/c2.mp4", "-filter_complex", ";".join(parts), "-an", "-c:v", "libx264", "-crf", "14", "out/v06/src/c2.mp4"], check=True)
print("plates blurred")
