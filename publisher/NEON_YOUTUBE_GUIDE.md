# راهنمای آپلود خودکار ویدیوهای `@OmittedHQ` توسط نئون (بدون نیاز به GitHub Token!)

این پوشه (**`OmittedHQ-AutoPublish`** — ID: `1iRE_U6ruq6CgVw_RKMIV-KxcOpug8ojY`) مستقیماً به ورک‌فلوی **`youtube-drive-autopublish.yml`** روی مخزن **`mamad3011/Pooyanfp`** وصل است و با **سهمیهٔ اختصاصی ۱۰٬۰۰۰ یونیتی یوتیوب** (پروژه گوگل کلود `982876488708`) هر **۱۵ دقیقه** یک‌بار چک می‌شود.

**هیچ نیازی به ساخت GitHub Token یا ارسال توکن در چت نیست!**

---

## چطور نئون هر ویدیوی جدید `@OmittedHQ` را خودکار آپلود کند؟

کافی است نئون این ۲ کار را در همین پوشه (`OmittedHQ-AutoPublish`) انجام دهد:

1. **فایل ویدیو (`.mp4`)** و **فایل پکیج زیپ (`*_UPLOAD_BUNDLE*.zip` شامل `meta.json`، `thumbnails/` و `subtitles/*.srt`)** را در Google Drive ذخیره کند (ترجیحاً داخل همین پوشهٔ `OmittedHQ-AutoPublish`؛ حتی اگر بیرون پوشه باشند، با نام یا File ID پیدا می‌شوند).
2. فایل **`upload_job.json`** را در همین پوشه با `"status": "pending"` ذخیره یا آپدیت کند:

```json
{
  "status": "pending",
  "job_id": "feb28-epic-fury",
  "video_file_id": "",
  "video_file_name": "OmittedHQ_Feb28_MASTER_LOCKED.mp4",
  "bundle_file_id": "1tES0gHLHJPUSSZ99TwWEaJ906zgY_u36",
  "bundle_file_name": "OmittedHQ_Feb28_UPLOAD_BUNDLE_15LANG.zip",
  "thumbnail_choice": "A",
  "privacy": "private",
  "allow_schedule": false,
  "playlist_id": ""
}
```

### سیستم ابری `mamad3011/Pooyanfp` خودکار چکار می‌کند؟
- حداکثر ظرف **۱۵ دقیقه** فایل `.mp4` (حتی تا ۲ گیگابایت، بدون محدودیت ۱۰۰ مگابایتی گیت‌هاب) و پکیج زیپ را مستقیم از درایو دانلود می‌کند.
- اگر تامبنیل بالای ۲ مگابایت باشد (مثل تامبنیل ۲٫۵ مگابایتی) **خودکار زیر ۱٫۹۵ مگابایت فشرده‌اش می‌کند** تا یوتیوب خطا ندهد.
- ویدیو را **همیشه با وضعیت `private`** (قفل صاحب کانال) + تایتل + دیسکریپشن + تگ‌ها + تامبنیل + **هر ۱۵ زیرنویس `.srt`** روی `@OmittedHQ` آپلود می‌کند.
- بعد از اتمام، خودش `upload_job.json` را روی `"status": "done"` می‌گذارد و لینک دقیق `https://youtu.be/...` را در **`upload_status.json`** همین پوشه می‌نویسد تا نئون همان لحظه گزارشش را ببیند.

> **نکته:** اگر نئون حتی `upload_job.json` را هم نسازد و فقط یک فایل `.mp4` جدید + یک `.zip` داخل همین پوشهٔ `OmittedHQ-AutoPublish` بگذارد، سیستم خودکار آن را شناسایی و به صورت `private` آپلود می‌کند.
