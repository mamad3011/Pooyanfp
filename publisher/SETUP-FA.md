# ناشر اختصاصی (NFP Publisher) · راه‌اندازی یوتیوب
به‌جای کامپوزیو، یک «اپ» گوگل مال خودمان می‌سازیم. سهمیه‌ی روزانه‌ی آن فقط مال ماست و با کاربرهای دیگر تقسیم نمی‌شود.
ناشر در GitHub Actions همین ریپو اجرا می‌شود (`.github/workflows/youtube.yml` و `publisher/youtube.mjs`). کلیدها در Secrets گیت‌هاب می‌مانند و هیچ‌وقت در چت یا فایل نمی‌آیند.

## قدم‌ها (فقط یک بار، حدود ۱۵ دقیقه، با مرورگر گوشی و حالت «Desktop site»)
### ۱. پروژه
- برو **console.cloud.google.com**، با همان اکانت گوگلی که کانال یوتیوب رویش است.
- بالا روی انتخاب پروژه بزن ← **New Project** ← اسم: `NFP Publisher` ← Create. مطمئن شو همین پروژه انتخاب شده است.

### ۲. روشن کردن YouTube API
- منو ☰ ← **APIs & Services** ← **Library** ← جست‌وجو: `YouTube Data API v3` ← **Enable**.

### ۳. صفحه‌ی رضایت (Google Auth Platform)
- منو ☰ ← **APIs & Services** ← **OAuth consent screen** (یا **Google Auth Platform**) ← **Get started**.
- App name: `NFP Publisher` · User support email: ایمیل خودت ← Audience: **External** ← Contact email: ایمیل خودت ← Create.
- بخش **Audience** ← **Publish app** ← Confirm. (اگر در حالت Testing بماند، اتصال هر ۷ روز قطع می‌شود.)

### ۴. کلید اپ (OAuth client)
- بخش **Clients** ← **Create client** ← Application type: **Web application** ← Name: `NFP Publisher`.
- **Authorized redirect URIs** ← Add URI ← دقیقاً این را بگذار:
  `https://developers.google.com/oauthplayground`
- Create. یک **Client ID** و یک **Client secret** نشان می‌دهد. صفحه را نبند (یا Download JSON).

### ۵. گرفتن «توکن همیشگی» (Refresh token)
- برو **developers.google.com/oauthplayground**
- چرخ‌دنده‌ی ⚙️ بالا راست ← تیک **Use your own OAuth credentials** ← Client ID و Client secret را بچسبان ← Close.
- کادر سمت چپ پایین («Input your own scopes») این را بنویس:
  `https://www.googleapis.com/auth/youtube.force-ssl`
  ← **Authorize APIs**.
- با اکانت گوگل کانال وارد شو و **کانال Footnote America** را انتخاب کن.
- پیام «Google hasn't verified this app» ← **Advanced** ← **Go to NFP Publisher (unsafe)** ← Continue / Allow.
- برگشتی به Playground ← **Exchange authorization code for tokens** ← حالا **Refresh token** را می‌بینی.

### ۶. گذاشتن کلیدها در گیت‌هاب (نه در چت)
- github.com/mamad3011/Pooyanfp ← **Settings** ← **Secrets and variables** ← **Actions** ← **New repository secret**، سه بار:
  - `YT_CLIENT_ID` = Client ID
  - `YT_CLIENT_SECRET` = Client secret
  - `YT_REFRESH_TOKEN` = Refresh token
- بعد به Claude بگو «کلیدها رو گذاشتم». او یک تست `whoami` می‌زند که اسم کانال را بخواند.

## یک محدودیت گوگل که باید بدانی
- ویدیوهایی که اپ تأییدنشده آپلود می‌کند، **قفل Private** می‌مانند تا گوگل اپ را بازبینی (Audit) کند. فرم رایگان است: «YouTube API Services – Audit and Quota Extension Form». تا تأیید، این کار را می‌کنیم:
  - فایل ویدیو را خودت از اپ یوتیوب گوشی آپلود کن (Private).
  - بقیه با ناشر خودمان است، بدون محدودیت: عنوان، توضیحات، تگ، تامبنیل، زیرنویس به چند زبان، پلی‌لیست، و عمومی کردن یا زمان‌بندی.
- سهمیه‌ی روزانه‌ی پروژه‌ی خودمان: ۱۰٬۰۰۰ واحد. هر زیرنویس حدود ۴۰۰ واحد مصرف می‌کند، یعنی حدود ۲۰ زبان در روز. آپلود ویدیو طبق مستندات فعلی گوگل سهمیه‌ی جدای خودش را دارد (تا ۱۰۰ ویدیو در روز).
- تامبنیل سفارشی فقط برای کانالی کار می‌کند که با شماره‌ی تلفن تأیید شده باشد (youtube.com/verify).
