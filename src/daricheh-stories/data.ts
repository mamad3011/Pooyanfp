// استوری‌های دریچه: هر کارت ۷ ثانیه، ۱۰۸۰×۱۹۲۰. فکت‌ها در videos/stories/facts.md.
export type StoryCard = {
  id: string;
  kind: "question" | "answer" | "insight" | "fact" | "stroop" | "blindspot" | "vote" | "sticker";
  kicker: string; // چیپ بالا
  title: string; // متن اصلی؛ بخش طلایی بین [[ ]]
  sub?: string;
  options?: [string, string];
  source?: string;
  cta?: string; // دعوت به ریپلای/اسکرین‌شات
  bg: string; // فوتیج پس‌زمینه در public/
  dur?: number;
};

export const STORIES: StoryCard[] = [
  { id: "door-q", kind: "question", kicker: "سؤالِ امشب", title: "چرا وقتی وارد یه اتاق می‌شی، [[یادت می‌ره]] واسه چی اومده بودی؟", sub: "حدست چیه؟ جوابش ساعت ۲۴", cta: "حدستو ریپلای کن 👇", bg: "v36/footage/s02a.mp4" },
  { id: "door-a", kind: "answer", kicker: "جوابِ سؤالِ امشب", title: "مقصر [[درِ اتاقه]]، نه حافظه‌ت", sub: "مغزت با رد شدن از در، یه «فصل تازه» باز می‌کنه و فصل قبلی رو کنار می‌ذاره.", source: "Radvansky et al. · 2011", cta: "ترفند: برگرد همون‌جا، یادت میاد", bg: "v36/footage/s05a.mp4" },
  { id: "peak-end", kind: "insight", kicker: "جمله‌ی امروزِ دریچه", title: "مغزت یه سفر رو با [[بهترین لحظه]] و [[آخرش]] یادش می‌مونه، نه با همه‌ی روزهاش.", sub: "پس آخرِ هر روز رو قشنگ تموم کن.", source: "Kahneman et al. · 1993", cta: "اسکرین‌شات بگیر 📌", bg: "v36/footage/s19a.mp4" },
  { id: "stroop", kind: "stroop", kicker: "تستِ ۵ ثانیه", title: "رنگِ هر کلمه رو [[بلند بگو]]، نه خودِ کلمه رو", sub: "چند تا رو درست گفتی؟", source: "Stroop · 1935", cta: "امتیازتو ریپلای کن 👇", bg: "v37/footage/s06a.mp4" },
  { id: "sure-q", kind: "question", kicker: "سؤالِ امشب", title: "آخرین باری که [[۱۰۰٪ مطمئن]] بودی و اشتباه کردی، کی بود؟", sub: "اسمت هیچ‌جا نمیاد.", cta: "تو دایرکت تعریف کن 👇", bg: "v37/footage/s07a.mp4" },
  { id: "blindspot", kind: "blindspot", kicker: "تستِ زنده", title: "چشمِ [[چپتو]] ببند و فقط به + نگاه کن", sub: "گوشی رو آروم جلو و عقب ببر… نقطه‌ی طلایی غیب می‌شه!", source: "نقطه‌ی کورِ چشم", cta: "غیب شد؟ ریپلای کن 👇", bg: "v36/footage/s06a.mp4" },
  { id: "skip-day", kind: "insight", kicker: "جمله‌ی امروزِ دریچه", title: "یه روز جا انداختن، [[عادتتو خراب نمی‌کنه]].", sub: "ول کردنه که خرابش می‌کنه.", source: "Lally et al. · UCL · 2010", cta: "اسکرین‌شات بگیر 📌", bg: "v36/footage/s13a.mp4" },
  { id: "brain-energy", kind: "fact", kicker: "فکتِ باگ", title: "[[۲۰٪]]", sub: "انرژیِ بدنت رو مغزت می‌سوزونه؛ در حالی که فقط حدود ۲٪ وزنته.", source: "Raichle & Gusnard · 2002", cta: "واسه کسی که همیشه خسته‌ست بفرست", bg: "v36/footage/s03a.mp4" },
  { id: "vote", kind: "vote", kicker: "تو انتخاب کن", title: "باگ ۰۴ کدوم باشه؟", options: ["چرا هر سال [[تندتر]] می‌گذره؟", "چرا [[صدای توی سرت]] صدای خودته؟"], cta: "۱ یا ۲ رو ریپلای کن 👇", bg: "v36/footage/s07a.mp4" },
  { id: "freq-q", kind: "question", kicker: "سؤالِ امشب", title: "یه ماشین می‌خری… یهو [[همه‌جا]] می‌بینیش. چرا؟", sub: "جوابش فردا صبح ساعت ۹", cta: "حدستو ریپلای کن 👇", bg: "v36/footage/s11a.mp4" },
  { id: "freq-a", kind: "answer", kicker: "جوابِ سؤالِ دیشب", title: "اون ماشین [[زیادتر نشده]]؛ مغزت حالا دنبالش می‌گرده.", sub: "اسمش «توهم فراوانی»ه: توجهت یه فیلتر تازه گرفته.", source: "Zwicky · 2005", cta: "تو آخرین بار چی رو همه‌جا دیدی؟", bg: "v36/footage/s09a.mp4" },
  // ───── اسلات ۲۱ (تعاملی، دستی با استیکر اینستاگرام؛ API استیکر ندارد) ─────
  { id: "i-ex-poll", kind: "sticker", kicker: "نظرسنجیِ امشب", title: "تا حالا [[یواشکی]] پیجِ اکستو چک کردی؟", sub: "کسی نمی‌فهمه کی چی زده 🙈", bg: "v36/footage/s13a.mp4", dur: 10 },
  { id: "i-night-poll", kind: "sticker", kicker: "نظرسنجیِ امشب", title: "شب‌ها قبلِ خواب [[فکرت خاموش]] نمی‌شه؟", sub: "باگِ بعدیِ دریچه درباره‌ی همینه", bg: "v36/footage/s02a.mp4", dur: 10 },
  { id: "i-habit-q", kind: "sticker", kicker: "سؤالِ امشب", title: "کدوم [[عادت]] رو هر بار می‌خوای ترک کنی و نمی‌شه؟", sub: "جوابای جالب رو (بی‌اسم) استوری می‌کنیم", bg: "v36/footage/s05a.mp4", dur: 10 },
  { id: "i-habit-quiz", kind: "sticker", kicker: "کوییزِ امشب", title: "ساختنِ یه عادت به‌طور [[میانگین]] چند روز طول می‌کشه؟", sub: "حدس بزن، جوابش تو کوییزه", source: "Lally et al. · UCL · 2010", bg: "v36/footage/s07a.mp4", dur: 10 },
  { id: "i-mind-slider", kind: "sticker", kicker: "امشب بگو", title: "الان ذهنت [[چقدر شلوغه]]؟", sub: "اسلایدر رو بکش", bg: "v36/footage/s06a.mp4", dur: 10 },
  { id: "i-topic-poll", kind: "sticker", kicker: "تو انتخاب کن", title: "کدوم بیشتر [[اذیتت]] می‌کنه؟", sub: "برنده می‌شه باگِ بعدی", bg: "v36/footage/s19a.mp4", dur: 10 },
];
