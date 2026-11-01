// Publishing stills (NFP-Alvana): YouTube thumbnail, reel/Short cover, Instagram carousel slides.
// Text and numbers are drawn by code (kit rule); the picture is a frame of the video itself or a licensed image.
// Workflow and rules: .claude/skills/nfp-alvana/PUBLISH.md. Render:
//   npx remotion still Publish-Thumbnail out/thumb.png --props='{"title":"…","accent":1,"image":"v01/frame.jpg"}'
//   npx remotion render Publish-Carousel out/carousel --sequence --image-format=png --props=@videos/01/carousel.json
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";

const INK = "#0e0e10", PAPER = "#f4f1ea";
const fa = (s: string) => s; // numbers stay as written: the style decides Latin or Persian digits

/** a headline whose words can be highlighted: accent = index of the word on a coloured block (RTL order = as written) */
const Headline: React.FC<{ text: string; accent?: number | number[]; color: string; accentColor: string; size: number; align?: "right" | "center"; maxWidth?: number }> = ({
  text, accent, color, accentColor, size, align = "right", maxWidth,
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  const acc = new Set(Array.isArray(accent) ? accent : accent !== undefined ? [accent] : []);
  return (
    <div style={{ direction: "rtl", textAlign: align, fontFamily: FONT_NUM, fontSize: size, lineHeight: 1.25, color, maxWidth, wordSpacing: "0.05em" }}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span
            style={
              acc.has(i)
                ? { background: accentColor, color: INK, padding: `0 ${size * 0.14}px`, borderRadius: size * 0.12, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }
                : { textShadow: color === "#fff" || color === "#ffffff" ? "0 4px 24px rgba(0,0,0,0.55)" : undefined }
            }
          >
            {fa(w)}
          </span>{" "}
        </React.Fragment>
      ))}
    </div>
  );
};

const Bg: React.FC<{ image?: string; focus?: [number, number]; dim: number; tint: string }> = ({ image, focus = [0.5, 0.5], dim, tint }) => (
  <AbsoluteFill style={{ background: tint }}>
    {image ? (
      <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
    ) : null}
    {/* readable side: dark from the right (Persian text side) and from the bottom */}
    <AbsoluteFill style={{ background: `linear-gradient(270deg, rgba(10,10,12,${dim}) 0%, rgba(10,10,12,${dim * 0.55}) 45%, rgba(10,10,12,0) 75%)` }} />
    <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(10,10,12,${dim * 0.7}) 0%, rgba(10,10,12,0) 40%)` }} />
  </AbsoluteFill>
);

export type ThumbProps = {
  title: string; // 2–5 words; it must add to the picture, not repeat the video title
  accent?: number | number[]; // word index(es) on the accent block
  kicker?: string; // small line above (series name, number, "قسمت ۲")
  image?: string; // path in public/: a still of the video (npx remotion still … --frame=N) or a licensed photo
  focus?: [number, number]; // where the subject is in the image (0..1)
  cutout?: string; // optional transparent PNG (object/character) placed on the left, over the background
  accentColor?: string; // brand accent (CHANNEL.md); kit default orange
  dim?: number; // darkening on the text side, 0..1
  tint?: string; // background colour when there is no image
};

/** YouTube thumbnail (1280×720) and vertical cover (1080×1920) — the layout adapts to the composition size */
export const Thumbnail: React.FC<ThumbProps> = ({ title, accent, kicker, image, focus, cutout, accentColor = "#FF9A66", dim = 0.8, tint = "#16161a" }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const u = Math.min(width, height) / 720; // design unit
  return (
    <AbsoluteFill style={{ background: tint, overflow: "hidden" }}>
      <Bg image={image} focus={focus} dim={dim} tint={tint} />
      {cutout ? (
        <Img
          src={staticFile(cutout)}
          style={
            vertical
              ? { position: "absolute", left: "50%", bottom: height * 0.3, height: height * 0.42, transform: "translateX(-50%)", filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.6))" }
              : { position: "absolute", left: width * 0.04, bottom: 0, height: height * 0.92, filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.6))" }
          }
        />
      ) : null}
      <div
        style={
          vertical
            ? { position: "absolute", left: 70, right: 70, top: height * 0.14, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 24 * u }
            : { position: "absolute", right: 64 * u, top: 0, bottom: 0, width: width * (cutout ? 0.56 : 0.62), display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", gap: 18 * u }
        }
      >
        {kicker ? (
          <div style={{ direction: "rtl", fontFamily: FONT_TEXT, fontSize: 30 * u, color: accentColor, letterSpacing: 0.5, background: "rgba(10,10,12,0.55)", padding: `${6 * u}px ${16 * u}px`, borderRadius: 10 * u }}>
            {kicker}
          </div>
        ) : null}
        <Headline text={title} accent={accent} color="#fff" accentColor={accentColor} size={(vertical ? 150 : 104) * u} maxWidth={vertical ? width - 140 : undefined} />
      </div>
    </AbsoluteFill>
  );
};

export type Slide =
  | { kind: "cover"; title: string; accent?: number | number[]; kicker?: string; image?: string; focus?: [number, number] }
  | { kind: "point"; n?: string; title: string; body?: string; image?: string }
  | { kind: "quote"; text: string; by?: string }
  | { kind: "end"; title: string; body?: string; cta?: string };
export type CarouselProps = { slides: Slide[]; accentColor?: string; handle?: string; dark?: boolean };

/** Instagram carousel (1080×1350): frame i = slide i, so `remotion render … --sequence` writes every slide */
export const Carousel: React.FC<CarouselProps> = ({ slides, accentColor = "#FF9A66", handle, dark = false }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = slides[Math.min(f, slides.length - 1)];
  const bg = dark ? INK : PAPER, fg = dark ? "#f4f1ea" : INK, sub = dark ? "rgba(244,241,234,0.72)" : "rgba(14,14,16,0.68)";
  const pad = 96;
  const footer = (
    <div style={{ position: "absolute", left: pad, right: pad, bottom: 56, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT_TEXT, fontSize: 28, color: sub, direction: "rtl" }}>
      <span>{handle ?? ""}</span>
      <span style={{ display: "flex", gap: 10, direction: "ltr" }}>
        {slides.map((_, i) => (
          <span key={i} style={{ width: i === f ? 34 : 12, height: 12, borderRadius: 6, background: i === f ? accentColor : sub, opacity: i === f ? 1 : 0.4 }} />
        ))}
      </span>
    </div>
  );
  if (s.kind === "cover")
    return (
      <AbsoluteFill style={{ background: INK }}>
        <Bg image={s.image} focus={s.focus} dim={0.85} tint={INK} />
        {!s.image ? (
          // no picture: a soft accent glow and rings, so the cover is not a flat black card
          <AbsoluteFill>
            <div style={{ position: "absolute", left: -260, top: -220, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${accentColor}66 0%, ${accentColor}00 65%)` }} />
            {[380, 520, 660].map((r) => (
              <div key={r} style={{ position: "absolute", left: 190 - r / 2, top: 230 - r / 2, width: r, height: r, borderRadius: "50%", border: `2px solid ${accentColor}`, opacity: 0.35 }} />
            ))}
          </AbsoluteFill>
        ) : null}
        <div style={{ position: "absolute", left: pad, right: pad, bottom: 190, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 26 }}>
          {s.kicker ? <div style={{ fontFamily: FONT_TEXT, fontSize: 34, color: accentColor, direction: "rtl" }}>{s.kicker}</div> : null}
          <Headline text={s.title} accent={s.accent} color="#fff" accentColor={accentColor} size={118} maxWidth={width - pad * 2} />
          <div style={{ fontFamily: FONT_TEXT, fontSize: 30, color: "rgba(255,255,255,0.75)", direction: "rtl" }}>ورق بزن ←</div>
        </div>
        {footer}
      </AbsoluteFill>
    );
  if (s.kind === "point")
    return (
      <AbsoluteFill style={{ background: bg }}>
        {s.image ? (
          <div style={{ position: "absolute", left: pad, right: pad, top: pad, height: height * 0.4, borderRadius: 28, overflow: "hidden", boxShadow: "0 18px 50px rgba(0,0,0,0.18)" }}>
            <Img src={staticFile(s.image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : null}
        {!s.image && s.n ? (
          // no picture: a giant outlined number fills the slide (a frame is never only text and lines)
          <div style={{ position: "absolute", left: -40, top: 40, fontFamily: FONT_NUM, fontSize: 760, lineHeight: 1, color: "transparent", WebkitTextStroke: `4px ${accentColor}`, opacity: 0.32 }}>{s.n}</div>
        ) : null}
        <div
          style={
            s.image
              ? { position: "absolute", left: pad, right: pad, top: height * 0.4 + pad + 60, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 28 }
              : { position: "absolute", left: pad, right: pad, top: 0, bottom: 140, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", gap: 30 }
          }
        >
          {s.n ? <div style={{ fontFamily: FONT_NUM, fontSize: 120, lineHeight: 1, color: accentColor }}>{s.n}</div> : null}
          <div style={{ width: 120, height: 8, borderRadius: 4, background: accentColor }} />
          <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_NUM, fontSize: 76, lineHeight: 1.3, color: fg }}>{s.title}</div>
          {s.body ? <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_TEXT, fontSize: 40, lineHeight: 1.75, color: sub }}>{s.body}</div> : null}
        </div>
        {footer}
      </AbsoluteFill>
    );
  if (s.kind === "quote")
    return (
      <AbsoluteFill style={{ background: dark ? bg : INK, justifyContent: "center", padding: pad }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 200, lineHeight: 0.6, color: accentColor, textAlign: "right" }}>«</div>
        <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_NUM, fontSize: 70, lineHeight: 1.45, color: "#f4f1ea" }}>{s.text}</div>
        {s.by ? <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_TEXT, fontSize: 36, color: accentColor, marginTop: 36 }}>— {s.by}</div> : null}
        {footer}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: accentColor, justifyContent: "center", alignItems: "flex-end", padding: pad, gap: 34 }}>
      <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_NUM, fontSize: 96, lineHeight: 1.25, color: INK }}>{s.title}</div>
      {s.body ? <div style={{ direction: "rtl", textAlign: "right", fontFamily: FONT_TEXT, fontSize: 42, lineHeight: 1.7, color: "rgba(14,14,16,0.8)" }}>{s.body}</div> : null}
      {s.cta ? <div style={{ direction: "rtl", fontFamily: FONT_TEXT, fontSize: 40, background: INK, color: "#fff", padding: "18px 40px", borderRadius: 60 }}>{s.cta}</div> : null}
      {footer}
    </AbsoluteFill>
  );
};

/** sample data, so the compositions render out of the box; replace with --props */
export const THUMB_SAMPLE: ThumbProps = { title: "چرا شب تاریک است؟", accent: 2, kicker: "مستند · قسمت ۱" };
export const CAROUSEL_SAMPLE: CarouselProps = {
  handle: "@your.page",
  slides: [
    { kind: "cover", title: "۳ اشتباه رایج در ریلز", accent: 0, kicker: "قبل از انتشار بخون" },
    { kind: "point", n: "01", title: "شروع با سلام و معرفی", body: "سه ثانیه‌ی اول باید جواب بده «چرا بمونم؟». سلام رو ببر آخر." },
    { kind: "point", n: "02", title: "متن روی صفحه زیر رابط اینستاگرام", body: "زیرنویس رو بالاتر از پایین قاب بذار؛ پایین ۳۳۰ پیکسل مال دکمه‌هاست." },
    { kind: "point", n: "03", title: "کاور تصادفی", body: "یک فریم روشن با تیتر کوتاه انتخاب کن؛ گرید پیج با کاور دیده می‌شه." },
    { kind: "end", title: "ذخیره‌اش کن", body: "ریلز بعدی رو با این چک‌لیست بساز.", cta: "کامنت بذار «چک‌لیست»" },
  ],
};
