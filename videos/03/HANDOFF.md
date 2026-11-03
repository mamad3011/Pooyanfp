# ویدیو ۰۳ · ادامه‌ی کار در جلسه‌ی جدید

## وضعیت
- نسخه‌ی بی‌گوینده (فقط عکس + موشن‌گرافیک) تحویل شد: videos/v03-viper-1-3/ — کاربر گفت ضعیف است: **فوتیج ویدیویی واقعی (پیست و خیابان) لازم است.**
- کاربر اجازه داد از فوتیج بدون مجوز (کپی‌های یوتیوب در archive.org) استفاده شود، مثل پیج مرجع. اعتبار منبع‌ها در کپشن بیاید.
- کامپوننت `Clip` در `src/v03/Video.tsx` آماده است (OffthreadVideo عمودی با گرید و Ken Burns) ولی هنوز در صحنه‌ها جای `Photo` نشسته.
- **گوینده:** کاربر کلید تازه‌ی ElevenLabs را در Network secret گذاشت؛ جلسه‌ی قبلی هنوز پلن free (۲۱ کاراکتر) می‌دید. اول `curl -s https://api.elevenlabs.io/v1/user/subscription -H "xi-api-key: dummy"` را چک کن. صدای انتخابی: **Adam** (`pNInz6obpgDQGcFmaJgB`, eleven_v3, fa). نمونه‌ها: videos/03/voice-test/.
- نکته: ابزارهای node (`tools/eleven-*`) از پروکسی رد نمی‌شوند؛ با `curl` و هدر `xi-api-key: dummy` بزن (پروکسی کلید را جایگزین می‌کند).
- متن نریشن: videos/03/script.md (۱۴ خط، ~۸۸۰ کاراکتر). فکت‌ها: facts.md.

## فوتیج (دانلود با curl از archive.org به out/raw03/)
| فایل | لینک | محتوا |
|---|---|---|
| DePjZXDSRb8.webm | https://archive.org/download/youtube-DePjZXDSRb8/DePjZXDSRb8.webm | Viper ACR مشکی واقعی، عمودی، دونات و دود (0–15s) |
| PUodFjt01CY.webm | archive.org/details/youtube-PUodFjt01CY | «Pennzoil: The Last Viper» — وایپر نسل ۵ زرد در خیابان، سینمایی، 1080p |
| lRHIiJjWhWo.webm | https://archive.org/download/youtube-lRHIiJjWhWo/lRHIiJjWhWo.webm | نوردشلایفه: هوایی (پهپاد) و آنبورد |
| bj1CqIXYI-w.webm | https://archive.org/download/youtube-bj1CqIXYI-w/bj1CqIXYI-w.webm | وایپر نسل ۵ سبز روی دینو (چرخ‌ها می‌چرخند) |
استفاده نشود: 8qCTd (بازی Forza)، wUwjB3 (تصادف وایپر نسل ۱ — گمراه‌کننده)، TAtmk/911Mo (وایپر نسل ۱).

## برش‌ها (نام · منبع · شروع · طول · فوکوس افقی · کندی) → public/v03/clips/NAME.mp4 (1080×1920، 30fps، بی‌صدا)
hook DePj 4.9 4.3 · fac Penn 65.0 4.3 · y17 Penn 103.0 4.3 · fund DePj 0.0 6.4 (طرفدارها با گوشی؛ پشت کارت محو) · ring lRHI 2.86 4.3 (پهپاد جنگل + نقشه روی آن) · goal lRHI 146.0 4.3 · spec1 Penn 86.0 2.2 fx0.35 (دورسنج) · spec2 Penn 44.0 2.2 (دریفت و دود) · spec3 Penn 107.0 2.2 fx0.4 (دسته‌دنده) · try1 lRHI 108.0 4.3 (آنبورد + تایمر) · lap Penn 73.0 4.3 fx0.4 (دریفت کنار گاردریل) · next lRHI 88.0 2.2 (آنبورد پرسرعت + گیج) · after Penn 97.0 2.6 slow 1.667 (شن و دود، سرد) · leg1 DePj 7.5 4.3 (دونات با تماشاچی) · leg2 Penn 110.0 4.3 (ماشین روی پل می‌آید) · cta Penn 80.0 4.3 fx0.45
صحنه‌های بی‌فوتیج (گرافیکی) می‌مانند: «نه.»، دو ماشین/دیفرانسیل، ترکیدن لاستیک (سیاه + ترک).
فرمان برش (16:9 → عمودی): `-vf "setpts=PTS*SLOW,crop=ih*9/16:ih:(iw-ih*9/16)*FX:0,scale=1080:1920:flags=lanczos,fps=30,format=yuv420p" -an -crf 19`؛ برای DePj (عمودی) فقط scale+crop.

## بعد
1. برش‌ها ← جایگزینی Photo با Clip در صحنه‌ها (ring/goal/try1/lap/next: Clip پشت نقشه/تایمر/گیج با bright ~0.45).
2. گوینده با Adam (۳ نسخه + چک STT) ← زمان‌بندی صحنه‌ها با vo.json یا نگه‌داشتن ریتم بارها و جا دادن جمله‌ها.
3. میکس: videos/03/mix.py (+ voice، موزیک زیر صدا ‎-31 LUFS، داکینگ) ← رندر تکه‌ای با --concurrency=4 ← qc ← deliver.

## نسخه‌ی با گوینده (۲۰۲۶-۱۱-۰۳)
- صدا: Adam (`pNInz6obpgDQGcFmaJgB`)، مدل **eleven_v4**، fa، stability 0.35، style 0.6، speed 1.12 → public/v03/vo/01..14.mp3 (سکوت دو سر بریده شده). با STT چک شد.
- `python3 videos/03/vo-build.py`: هر گروه صحنه به اندازه‌ی نیم‌میزان کش می‌آید تا جمله جا شود → src/v03/vo-times.json + videos/03/vo-timeline.json (~۹۸ ثانیه).
- کلیپ‌ها برای گروه‌های کش‌آمده با minterpolate آهسته شده‌اند → public/v03/clips-vo/ (کامپوننت Clip در حالت VO از آنجا می‌خواند).
- رندر: `V03VO-Silent` (src/v03/VoVideo.tsx) → `python3 videos/03/vo-mix.py out/v03vo-silent.mp4 out/v03vo-final.mp4` (موزیک با میزان‌های تکراری، افکت‌ها با زمان جدید، داکینگ زیر صدا).
- مرورگر رندر در ابر: `REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
