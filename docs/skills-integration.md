# ادغام ۲۰ مهارت تولید محتوا در NFP

**درخواست کاربر (خلاصه؛ متن کامل: `docs/skills-integration-request.md`):** سیستم NFP موجود را عوض نکن و نسخه‌ی دوم نصب نکن. هر ۲۰ مهارت را با NFP مقایسه کن و فقط چیزی را اضافه کن که واقعاً نیست؛ ترجیحاً داخل اجزای موجود. هیچ فایل موجودی پاک یا جایگزین نشود.

## نتیجه
- **هیچ مهارت جداگانه‌ای نصب نشد.** همه‌چیز داخل مهارت موجود `nfp-alvana` و ابزارهای `tools/` نشست.
- **فایل‌های تازه:**
  - `.claude/skills/nfp-alvana/WRITING.md`: ساختار و ماندگاری، فکت‌چک، ویرایش و «صدای آدم»
  - `.claude/skills/nfp-alvana/PUBLISH.md`: بسته‌بندی یوتیوب و اینستاگرام، Shorts و بازاستفاده، برنامه، بازبینی
  - `src/publish/Cards.tsx`: تامبنیل، کاور و کاروسل (کد Remotion، فونت‌های کیت)
  - `tools/srt.mjs`، `tools/chapters.mjs`، `tools/reframe.mjs`، `tools/qc.mjs`
- **تغییرهای کوچک در فایل‌های موجود** (فقط افزودن، چیزی حذف نشد):
  - `SKILL.md`: دو ردیف در جدول «چه چیزی را کی بخوانم» + یک خط در مرحله‌ی ۱ (متن) + یک خط در مرحله‌ی ۸ (قبل از تحویل). بدون این‌ها مدل نمی‌داند فایل‌های تازه هستند.
  - `src/Root.tsx`: یک import و سه `<Composition>` (`Publish-Thumbnail`، `Publish-Cover`، `Publish-Carousel`) بعد از `<ArtMotionCompositions />`.

## مقایسه‌ی ۲۰ مهارت با NFP
| # | مهارت | در NFP بود؟ | تصمیم |
|---|---|---|---|
| 1 | cinematic-director | ✅ کامل: `REFERENCE.md` (مطالعه‌ی رفرنس، قانون‌های حرکت با عدد، نقد مستقل)، `direction.md` هر سبک، اسکلت ۷ تکه‌ی مستند | **چیزی اضافه نشد**؛ فقط ستون «ریسک رفتن» در برگه‌ی کارگردانی (`WRITING.md` §۲) |
| 2 | copy-editing | 🟡 قانون‌های متن TTS در `AUDIO.md` و `SKILL.md`؛ دور ویرایش نبود | `WRITING.md` §۴ |
| 3 | fact-check | ❌ نبود | `WRITING.md` §۳ و `videos/NN/facts.md` |
| 4 | ffmpeg-skill | ✅ کامل: میکس، loudnorm دومرحله‌ای، رندر تکه‌ای، `deliver`، کانتکت‌شیت | فقط جای خالی‌ها: `reframe.mjs` (افقی ← عمودی)، `qc.mjs` (بازبینی فنی)، `srt.mjs` |
| 5 | social | ❌ | `PUBLISH.md` §۳ تا §۶ |
| 6 | yt-script | 🟡 ساختار مستند و اکسپلینر بود؛ ساختار یوتیوب بلند نبود | `WRITING.md` §۱ |
| 7 | yt-package | ❌ | `PUBLISH.md` §۱ + `Publish-Thumbnail` |
| 8 | yt-shorts | 🟡 سبک‌های عمودی بودند | `PUBLISH.md` §۲ و §۵ + `reframe.mjs` |
| 9 | yt-retention | 🟡 قانون‌های حرکت و «هر ۲ تا ۳ ثانیه یک اتفاق» بودند | `WRITING.md` §۱ و §۲ (قلاب دوباره، حلقه‌ی باز، نقشه‌ی ماندگاری) |
| 10 | yt-edit | ✅ کات روی ضرب، ترنزیشن متنوع، فریم ثابت قبل از رندر | **چیزی اضافه نشد** |
| 11 | yt-chapters | ❌ | `tools/chapters.mjs` (زمان از `vo.json`، قانون‌های یوتیوب) |
| 12 | yt-seo | ❌ (کارت مستند فقط به SRT اشاره داشت و ابزارش نبود) | `PUBLISH.md` §۱ + `tools/srt.mjs` |
| 13 | yt-plan | 🟡 `CHANNEL.md` و قانون تنوع سبک | جدول «برنامه» در `CHANNEL.md` (`PUBLISH.md` §۶) |
| 14 | yt-audit | 🟡 قانون‌های کیفیت و فریم‌های `-Look` | `PUBLISH.md` §۷ + `tools/qc.mjs` |
| 15 | ig-reel | ✅ سبک‌های عمودی، محدوده‌ی امن زیرنویس، فریم اول روشن | فقط کاور و بازبینی قبل از انتشار (`PUBLISH.md` §۲، `Publish-Cover`) |
| 16 | ig-caption | ❌ | `PUBLISH.md` §۳ |
| 17 | ig-carousel | ❌ | `PUBLISH.md` §۴ + `Publish-Carousel` |
| 18 | ig-repurpose | ❌ | `PUBLISH.md` §۵ |
| 19 | ig-plan | 🟡 مثل yt-plan | همان جدول برنامه (`PUBLISH.md` §۶) |
| 20 | ig-human | 🟡 «محاوره‌ی طبیعی» در `AUDIO.md` | `WRITING.md` §۴ (فهرست جمله‌های قالبی) |

## آزموده‌شده
- `npx tsc --noEmit` بدون خطا.
- `srt.mjs` و `chapters.mjs` روی `examples/v19/vo.json`: ۱۳۵ زیرنویس، ۵ فصل معتبر.
- `reframe.mjs` و `qc.mjs` روی یک کلیپ رندرشده از `Style-Documentary-Starter`. `qc` فریم اول تاریک و صدای کم را درست گرفت. در همین آزمون فید سیاه اول `reframe` پیدا و حذف شد.
- `Publish-Thumbnail`، `Publish-Cover` و `Publish-Carousel` رندر و بازبینی شدند.

## محدودیت‌ها
- فکت‌چک به اینترنت این محیط بسته است؛ ادعای تأییدنشده برچسب «~» می‌گیرد و به کاربر گفته می‌شود.
- محدودیت طول ریلز و Shorts در پلتفرم‌ها عوض می‌شود؛ `qc.mjs` فقط هشدار می‌دهد.
- تحلیل کانال فقط با عددهایی که کاربر از Insights یا YouTube Studio می‌دهد.
