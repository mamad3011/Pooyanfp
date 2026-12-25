# 🎬 NFP Footage Archive Hub — راهنمای کامل دسترسی به ۱۱ منبع ویدیو و عکس آزاد برای جیمنای نئون (Gemini 4 Neon)

> **برای جیمنای نئون (موبایل / دسکتاپ / Gem / AI Studio) و آنتی‌گرویتی:**
> از این به بعد برای تأمین **فوتیج واقعی HD/4K، فیلم آرشیوی تاریخی، نیوزریل، فضا، علم، شهر، طبیعت، فناوری و عکس موزه** در تمام ویدیوهای `@OmittedHQ`، `@darycheh_`، `@blackgarage.media` و `@mohammadpooya.fx` به این **۱۱ منبع کاملاً قانونی با مجوز آزاد تجاری** دسترسی مستقیم داری.

---

## ۱. فهرست ۱۱ منبع اصلی + لینک مستقیم جست‌وجو و API عمومی

### الف) ۸ منبع رایگان بدون نیاز به کلید API (همیشه آماده)
1. **Internet Archive (`archive`)** — نیوزریل‌های تاریخی (Universal Newsreels)، فیلم‌های Prelinger، FedFlix، جنگ سرد، آرشیو دولت آمریکا (Public Domain / CC)
   - جست‌وجو: `https://archive.org/advancedsearch.php` و `https://archive.org/details/movies`
2. **Wikimedia Commons (`commons`)** — فیلم و عکس تاریخی و امروزی HD/4K از مکان‌ها، رویدادها و شخصیت‌های واقعی (CC0 / PD / CC BY)
   - API جست‌وجو: `https://commons.wikimedia.org/w/api.php`
3. **NASA Images & Video (`nasa`)** — ویدیو و عکس 4K فضا، موشک، ماهواره و زمین از مدار (Public Domain)
   - API مستقیم: `https://images-api.nasa.gov/search?q=<english_query>&media_type=video`
4. **Coverr (`coverr`)** — فوتیج رنگی امروزی 1080p و 4K (شهر، آدم‌ها، فناوری، طبیعت؛ تجاری آزاد)
   - سایت: `https://coverr.co/`
5. **Mixkit (`mixkit`)** — فوتیج رنگی امروزی 1080p و 4K (سینمایی، شهری، کسب‌وکار، طبیعت، تکنولوژی؛ تجاری آزاد)
   - سایت: `https://mixkit.co/free-stock-video/`
6. **Cleveland Museum of Art (`cleveland`)** — نقاشی‌ها و آثار هنری تاریخی با کیفیت بالا (CC0)
   - API مستقیم: `https://openaccess-api.clevelandart.org/api/artworks/?q=<query>&cc0=1`
7. **Wellcome Collection (`wellcome`)** — آرشیو عکس، پوستر و اسناد پزشکی، علمی و تاریخی (CC0 / PD / CC BY)
   - API مستقیم: `https://api.wellcomecollection.org/catalogue/v2/images?query=<query>`
8. **Europeana (`europeana`)** — آرشیو موزه‌ها و فیلم‌های تاریخی اروپا (PD / CC0 / CC BY)
   - API: `https://api.europeana.eu/record/v2/search.json`

### ب) ۳ منبع مدرن 4K با کلید رایگان (در `.env` پروژه یا تنظیمات وب‌اپ)
9. **Pixabay (`pixabay`)** — ویدیو و عکس مدرن 4K (**کلید از قبل در `Pooyanfp/.env` فعال است**)
10. **Pexels (`pexels`)** — فوتیج سینمایی مدرن 4K (کلید رایگان اختیاری: `PEXELS_API_KEY`)
11. **Unsplash (`unsplash`)** — عکس ادیتوریال باکیفیت (کلید رایگان اختیاری: `UNSPLASH_ACCESS_KEY`)

---

## ۲. نحوه‌ی استفاده برای جیمنای نئون (دو حالت کاری)

### حالت ۱: وقتی روی گوشی/وب هستی (بدون ترمینال)
1. برای هر جمله از اسکریپت، یک جدول **Shot-by-Shot Footage Plan** (یا فایل `shots.json`) با **۲ تا ۴ کوئری انگلیسیِ عینی و تصویری** (اسم + فعل + دوره/سال؛ نه کلمه‌ی انتزاعی) بنویس، منبع پیشنهادی را مشخص کن (`nasa`, `archive`, `commons`, `coverr`, `mixkit`, `pixabay`, `cleveland`, `wellcome`) و نوع (`video` یا `image`) و ظاهر (`modern` یا `archive`) را قید کن:
   ```json
   {
     "id": "s03",
     "need": "1958 rocket exploding on launch pad",
     "kind": "video",
     "look": "archive",
     "src": ["archive", "nasa"],
     "queries": ["rocket explodes on launch pad 1958", "vanguard rocket explosion", "rocket launch failure"]
   }
   ```
2. اگر دسترسی وب داری، مستقیم از لینک‌های بخش ۱ (به‌خصوص `archive.org`، `commons.wikimedia.org`، `images-api.nasa.gov`، `coverr.co`، `mixkit.co`) لینک مستقیم صفحه‌ی منبع + نوع مجوز (`FREE` یا `CC-BY`) + متن اعتبار (`Credit`) را کنار هر شات تحویل بده تا هم کاربر بتواند با وب‌اپ **NFP Archive** دانلود کند و هم آنتی‌گرویتی با یک دستور همه را بگیرد، ببُرد و روی تایم‌لاین بچیند.

### حالت ۲: وقتی با آنتی‌گرویتی / GitHub / کامپیوتر کار می‌کنی
- **خط فرمان خودکار (`mamad3011/Pooyanfp`):**
  - تست منابع: `node --env-file=.env tools/footage.mjs sources`
  - جست‌وجوی سریع: `node --env-file=.env tools/footage.mjs search "<english words>" --kind video --modern` (یا `--archive`)
  - چرخه‌ی کامل شات‌به‌شات:
    1. `node --env-file=.env tools/footage.mjs plan NN --vo src/vNN/vo.json`
    2. `node --env-file=.env tools/footage.mjs find NN`
    3. `node --env-file=.env tools/footage.mjs look NN s03:4`
    4. `node --env-file=.env tools/footage.mjs get NN s03:4 --in 12 --out 18`
    5. `node --env-file=.env tools/footage.mjs qc NN --tame`
    6. `node --env-file=.env tools/footage.mjs credits NN`
- **وب‌اپ گرافیکی محلی (`NFP Archive`):**
  - اجرا روی لپ‌تاپ: `node nfp-archive/server.mjs --open` یا دوبار کلیک روی `nfp-archive/start.bat` ← آدرس `http://127.0.0.1:47821`
  - نسخه‌ی مستقل بدون نصب: فایل `NFP-Archive.html` (داخل همین پوشه در Google Drive و GitHub موجود است).

---

## ۳. قوانین غیرقابل‌تغییر مجوز و کیفیت (قفل مالک)
- **فقط مجوز آزاد تجاری:** فقط `FREE` (CC0 / Public Domain / لایسنس آزاد سایت) و `CC-BY` (با ذکر نام در کپشن). موارد `NO` (غیرتجاری NC، بدون تغییر ND، All Rights Reserved، نامعلوم) **اکیداً ممنوع**.
- **منابع ممنوعه:** هرگز از یوتیوب، اینستاگرام، تیک‌تاک، گوگل ایمیجز، پینترست، فیلم/سریال یا پخش زنده تلویزیونی و ورزشی (مثل خلاصه بازی و گل‌ها) ویدیو پیشنهاد یا دانلود نکن.
- **اولویت ویدیوی متحرک واقعی:** در مستندهای `@OmittedHQ` حداقل ۹۰٪ و در Shorts حداقل ۸۰٪ ویدیوی متحرک واقعی. **هیچ کلیپی در کل ویدیو دو بار تکرار نشود (`count === 1`).**
- **اعتبار منبع (Credits):** در پایان هر ویدیو، متن اعتبار منابع `CC-BY` را برای کپشن/توضیحات آماده کن.
- **برچسب AI:** هر جا صدای واقعی‌نمای AI یا صحنه‌ی ساختگی AI بود، به کاربر یادآوری کن برچسب مربوطه (Instagram AI Label / YouTube Altered Content) را بزند.
