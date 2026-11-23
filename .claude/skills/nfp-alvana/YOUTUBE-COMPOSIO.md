# انتشار در یوتیوب و اینستاگرام با Composio (CLI)
کی بخوانی: وقتی کاربر خواست ویدیو را خودت در یوتیوب بگذاری، یا عنوان، تامبنیل، زیرنویس یا پلی‌لیست را از اینجا عوض کنی.
محتوای بسته‌ی انتشار (عنوان، توضیحات، فصل‌ها، تامبنیل، SRT) همان `PUBLISH.md` است؛ اینجا فقط «چطور برسانیم به یوتیوب».

## راه‌اندازی هر جلسه
```
bash scripts/composio-setup.sh
export PATH="$HOME/.local/bin:$PATH"
```
- اگر گفت `NOT LOGGED IN`: لینک `dashboard.composio.dev/?cliKey=…` را به کاربر بده (فقط وارد شود، چیزی کپی نکند) و هم‌زمان در پس‌زمینه بزن: `composio login --poll --yes --no-skill-install`.
- **کلید `uak_…` را هرگز در چت نخواه.** صفحه‌ی کامپوزیو آن را نشان می‌دهد؛ لازم نیست، poll خودش تمام می‌شود.
- اتصال یوتیوب در اکانت کامپوزیوی کاربر می‌ماند (کانال: Footnote America، @footnote_america، از ۲۰۲۶-۱۱-۰۶). اگر قطع بود: `composio link youtube --no-wait --no-browser` و `redirect_url` را به کاربر بده.

## ابزارها (`composio execute <SLUG> -d '{…}'`، طرح ورودی: `--get-schema`)
| کار | ابزار |
|---|---|
| آپلود | `YOUTUBE_UPLOAD_VIDEO` (title, description, tags, categoryId, privacyStatus, videoFilePath = مسیر کامل فایل محلی) |
| ویرایش عنوان/توضیحات/برچسب/حریم | `YOUTUBE_UPDATE_VIDEO` (video_id, …) |
| تامبنیل | `YOUTUBE_UPDATE_THUMBNAIL` (videoId, thumbnailUrl **عمومی**؛ ریپو خصوصی است، پس لینک گیت‌هاب کار نمی‌کند — تست نشده؛ 2026-11-12: آپلود باینری با proxy و composio run هم invalidImage می‌دهد، تامبنیل را صاحب کانال دستی می‌گذارد) |
| زیرنویس | `YOUTUBE_UPLOAD_CAPTION_TRACK` |
| پلی‌لیست | `YOUTUBE_CREATE_PLAYLIST`، `YOUTUBE_ADD_VIDEO_TO_PLAYLIST` |
| آمار | `YOUTUBE_GET_CHANNEL_STATISTICS`، `YOUTUBE_QUERY_ANALYTICS` |
| هر چیز دیگر از YouTube Data API | `composio proxy <url> --toolkit youtube -X … -d …` |

## قانون‌ها
- **بدون تأیید صریح کاربر هیچ چیزی آپلود، عمومی یا پاک نکن.** آپلود اول همیشه `private`؛ بعد از دیدن کاربر عمومی شود.
- عنوان و توضیحات و تامبنیل را اول طبق `PUBLISH.md` نشان بده.

## وضعیت تست (۲۰۲۶-۱۱-۰۶)
- ✅ خواندن کانال و ویدیوها، ✅ نوشتن (ساخت و حذف پلی‌لیست خصوصی).
- ✗ آپلود: خطای 429 `Video Uploads per day` روی **پروژه‌ی گوگل مشترک خود Composio** (سهمیه‌ی روزانه‌ی همه‌ی کاربرانش، نه کانال کاربر). صبح روز بعد (بعد از نیمه‌شب Pacific) دوباره امتحان کن.
- اگر باز هم 429 بود: کاربر فایل را از اپ YouTube گوشی (Private) آپلود کند و بقیه (عنوان، توضیحات، زیرنویس، پلی‌لیست، عمومی کردن) را با ابزارهای بالا انجام بده.
- اپ OAuth شخصی در Google Cloud سهمیه‌ی جدا می‌دهد، ولی ویدیوهای پروژه‌ی تأییدنشده تا audit گوگل قفل Private می‌مانند؛ فقط با خواست کاربر.

## اینستاگرام (پیج ماشین)
- وصل از ۲۰۲۶-۱۱-۰۶: **@blackgarage.media** (Business، ig_user_id `29511770255180358`، connected account `ca_uDWrSl_8IhCA`). ⚠️ `28730798726602696` / `blackgarge.media` یک اکانت **دیگر** است (اتصالش حذف شد)؛ اگر `INSTAGRAM_GET_USER_INFO` آن را نشان داد، اتصال اشتباه است. Chrome کاربر قبلاً روی آن لاگین بود: قبل از لینک تازه باید در instagram.com با blackgarage.media وارد شود. اگر قطع بود: `composio link instagram --no-wait --no-browser`؛ کاربر لینک را در Chrome/Safari باز کند و آخرش **Save** را بزند (بدون آن اتصال INITIATED می‌ماند).
- انتشار ریلز دو قدم است:
  1. `INSTAGRAM_POST_IG_USER_MEDIA` با `ig_user_id`، `"media_type":"REELS"`، `video_file` = مسیر کامل فایل محلی (کامپوزیو خودش لینک عمومی موقت می‌سازد)، `caption`، `share_to_feed`، و برای کاور `cover_url` یا `thumb_offset` (میلی‌ثانیه).
  2. صبر تا `INSTAGRAM_GET_POST_STATUS {"creation_id":…}` بگوید `FINISHED`، بعد `INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH {"ig_user_id":…,"creation_id":…}`. کانتینر بعد از ۲۴ ساعت منقضی می‌شود.
- کاروسل: هر عکس یک کانتینر با `is_carousel_item`، بعد `INSTAGRAM_CREATE_CAROUSEL_CONTAINER`، بعد publish.
- سهمیه: ۱۰۰ پست در ۲۴ ساعت (`INSTAGRAM_GET_IG_USER_CONTENT_PUBLISHING_LIMIT`).
- اینستاگرام حالت Private ندارد: **قدم ۲ (publish) فقط با تأیید صریح کاربر.** قدم ۱ چیزی منتشر نمی‌کند.
- تست ۲۰۲۶-۱۱-۰۶: ساخت کانتینر ریلز از فایل محلی ✅، پردازش متا FINISHED ✅، منتشر نشد.
- ✗ (2026-11-11) آپلود ویدیو از راه Composio موفق شد ولی یوتیوب هر دو بار در کمتر از یک دقیقه ویدیو را حذف کرد («Deleted video»). پس آپلود فقط از اپ یا Studio خود صاحب کانال؛ بقیه (متادیتا، زیرنویس، پلی‌لیست، کامنت) با Composio.

## ناشر اختصاصی خودمان (NFP Publisher) · جایگزین کامپوزیو برای یوتیوب
- چرا: کامپوزیو از پروژه‌ی گوگلِ مشترک همه‌ی کاربرانش استفاده می‌کند و سهمیه‌ی روزانه‌اش زود تمام می‌شود (خطای 429 روی آپلود، و در زیرنویس‌های چندزبانه). پروژه‌ی گوگل خودمان سهمیه‌ی جدا دارد.
- کد: `publisher/youtube.mjs` · اجرا: GitHub Actions، `.github/workflows/youtube.yml` (workflow_dispatch با ورودی `args`) · کلیدها: Actions secrets `YT_CLIENT_ID`، `YT_CLIENT_SECRET`، `YT_REFRESH_TOKEN` · راه‌اندازی کاربر: `publisher/SETUP-FA.md`.
- از جلسه‌ی ابری: ابزار GitHub MCP `actions_run_trigger` (workflow `youtube.yml`، ref `main`، inputs `{"args":"whoami"}`)، بعد `actions_list`/`get_job_logs` برای نتیجه. فایل‌ها باید روی main باشند (deliver).
- دستورها: `whoami` · `videos 10` · `stats 25` (بازدید/لایک/کامنت) · `analytics [روز] [metrics] [dims] [filters] [sort]` (هر گزارش YouTube Analytics، از 2026-11-16) · `reach [روز]` (Impressions و CTR هر ویدیو، Reporting API) · `upload <mp4> --meta <json>` · `update <id> --meta <json>` · `thumb <id> <img>` · `caption <id> <lang> <srt> [name]` · `playlist <id> <PL>` · `privacy <id> public|unlisted|private [--at ISO]`.
- تا Audit گوگل: آپلود API قفل Private می‌ماند؛ کاربر فایل را از اپ یوتیوب آپلود کند و بقیه (`update`، `thumb`، `caption`، `privacy`) با ناشر.
- **راه‌اندازی شد (2026-11-12):** پروژه‌ی گوگل `nfp-publisher`، کلاینت Web «NFP Publisher»، سه secret در Actions. تست `whoami` موفق: Footnote America، ۵ سابسکرایبر، ۹ ویدیو (حدود ۵ ثانیه).
- ✅ **دائمی شد (2026-11-12):** صفحه‌های خانه/Privacy/Terms روی https://mamad3011.github.io (ریپوی عمومی `mamad3011/mamad3011.github.io`) ← Branding ← اپ **In production**؛ Refresh token تازه بعد از Publish گرفته شد (دیگر انقضای ۷ روزه ندارد). ناشر کاراکترهای ناخواسته (مثل فتحه‌ی کیبورد فارسی) را از کلیدها حذف می‌کند؛ `diag` شکل کلیدها را بدون نشان دادنشان چک می‌کند. تست `videos 5` موفق.
- (سابقه) اپ قبلاً در حالت **Testing** بود (دکمه‌ی Publish app غیرفعال بود و ایمیل صاحب کانال هم به‌عنوان Test user قبول نشد، ولی ورود صاحب پروژه کار کرد). در Testing، Refresh token حدود **۷ روز** اعتبار دارد: اگر `invalid_grant` آمد، پله‌ی ۵ و ۶ `publisher/SETUP-FA.md` را تکرار کن (Playground ← Exchange ← secret `YT_REFRESH_TOKEN` را Update کن). راه دائمی: لینک Privacy policy و Home page در Branding، بعد Publish app.
- **اینستاگرام هم در ناشر خودمان:** `publisher/instagram.mjs` + `.github/workflows/instagram.yml` (secret `IG_ACCESS_TOKEN`، راه‌اندازی `publisher/SETUP-INSTAGRAM-FA.md`). دستورها: `whoami` · `posts 10` · `reel <mp4> --caption <txt> [--cover-ms 0] [--no-feed] [--comment <txt>]` · `story <mp4|jpg>` · `comment <id> <txt>` · `insights <id>` · `refresh` (ماهانه خودکار). متن‌ها (کپشن، هشتگ) فایل در ریپو. پست عکس و کاروسل هنوز با کامپوزیو.

## اینستاگرام (پیج دریچه، نوروساینس) · وصل از ۲۰۲۶-۱۱-۲۳
- **@daricheh.story** (MEDIA_CREATOR، ig_user_id `28714386054905690`، connected account `ca_FtUqANrqlWFq`، alias **`daricheh`**). همه‌ی دستورها با `--account daricheh` (بدون آن، اتصال پیش‌فرض = بلک گاراژ `ca_uDWrSl_8IhCA`).
- اول هر کار: `composio execute INSTAGRAM_GET_USER_INFO --account daricheh -d '{}'` باید `username: daricheh.story` بدهد. ⚠️ `blackgarge.media` (28730798726602696) اکانت سوم و اشتباه است؛ اگر آمد، اتصال را حذف کن.
- وصل کردن دوباره: `composio link instagram --alias daricheh --no-wait --no-browser`؛ لینک فقط چند دقیقه اعتبار دارد و نباید در چت لمس شود (اپ گوگل مصرفش می‌کند): کاربر آن را **کپی** کند و در Chrome‌ای که با دریچه لاگین است پیست کند، Allow، Save. حالت INITIATED یعنی Save زده نشده.
- آمار: `INSTAGRAM_GET_IG_USER_MEDIA` (`ig_user_id`) و `INSTAGRAM_GET_IG_MEDIA_INSIGHTS` (`ig_media_id`، metric: views, reach, saved, shares, likes, comments, total_interactions, ig_reels_avg_watch_time).
- انتشار ریلز/استوری/جواب کامنت: فقط با تأیید صریح صاحب پیج (قفل). API: استیکر استوری (Quiz، لینک) ندارد؛ کپشن پست منتشرشده را نمی‌شود ویرایش کرد.
