# ناشر اختصاصی (NFP Publisher) · راه‌اندازی اینستاگرام
پیج: بلک گاراژ (@blackgarage.media، id `29511770255180358`). یک «اپ» متا مال خودمان؛ بدون کامپوزیو.
کد: `publisher/instagram.mjs` · اجرا: `.github/workflows/instagram.yml` · کلید: secret `IG_ACCESS_TOKEN` (حدود ۶۰ روز؛ workflow ماهی یک بار خودکار تمدیدش می‌کند).

## قدم‌ها (یک بار، حدود ۱۰ دقیقه)
1. **developers.facebook.com** ← Log in (با فیسبوکی که پیج به آن وصل است) ← اگر بار اول است: **Get started** و ثبت‌نام توسعه‌دهنده (تأیید ایمیل یا شماره).
2. **My Apps** ← **Create app** ← App name: `NFP Publisher` ← ایمیل ← Use case: **Manage messaging & content on Instagram** ← Business portfolio: «I don't want to connect a business portfolio yet» ← **Create app**.
3. در داشبورد اپ ← **Use cases** ← کنار Instagram: **Customize** ← **API setup with Instagram login** ← بخش **Generate access tokens** ← **Add account** ← با **blackgarage.media** وارد شو ← Allow.
   - اگر گفت اکانت Tester نیست: **App roles ← Roles ← Add people ← Instagram Tester ← blackgarage.media**، بعد در اپ اینستاگرام: تنظیمات ← Website permissions ← Apps and websites ← **Tester invites** ← Accept. بعد دوباره Add account.
4. کنار اکانت ← **Generate token** ← تیک «I understand» ← توکن را **کپی کن** (عکس نفرست).
5. github.com/mamad3011/Pooyanfp ← Settings ← Secrets and variables ← Actions ← **New repository secret** ← Name: `IG_ACCESS_TOKEN` ← توکن ← Add secret.
6. به Claude بگو «گذاشتم» تا `whoami` بزند.

## چه کاری می‌کند
- ریلز (آپلود مستقیم فایل، بدون لینک عمومی)، استوری ویدیویی (عکس هم به استوری ۷ ثانیه‌ای تبدیل می‌شود)، کامنت (مثلاً هشتگ‌ها)، آمار پست، تمدید توکن.
- پست عکس و کاروسل لینک عمومی عکس می‌خواهد که ریپوی خصوصی ندارد؛ آن‌ها فعلاً با کامپوزیو.
- اگر خطای `code 190` آمد: توکن باطل شده؛ قدم ۴ و ۵ را تکرار کن.
