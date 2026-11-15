# ساخت دوباره
1. `ffmpeg -i uploads/patrol-walkaround.mp4 -an -vf "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -crf 16 public/vpatrol/src60.mp4`
2. `RENDER_BUDGET_SEC=480 node tools/render-chunks.mjs Patrol-Silent 1470 out/chunks out/patrol-silent.mp4 150 --muted`
3. میکس: صدای `public/vpatrol/voice.mp3` با تأخیر 0.3s، موزیک ende.app vol-1 (0.16، داک‌شده زیر صدا)، افکت‌های sfx-lib (sweep, riser, boom, pop)، loudnorm -14.
