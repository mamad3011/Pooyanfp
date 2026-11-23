// V39 · دریچه · «چرا نمی‌تونی فراموشش کنی؟» — قالب «سینمایی احساسی»: فیلم واقعی + گرید سینمایی +
// زیرنویس بالای قاب با موج صدا (کلمه‌به‌کلمه) + یک لحظه‌ی علم (برچسب منبع) + ابزار آخر. مشکی و طلایی.
import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageClip, FootageTime, Manifest, Media } from "../footage/footage";
import { C, F } from "../v36/Look";
import manJson from "./footage.json";
import voJson from "./vo.json";

const man = manJson as unknown as Manifest;
type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const V39_FPS = 30;
export const V39_FRAMES = Math.ceil((vo.total + 0.3) * V39_FPS);
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const V36 = (n: string) => ({ file: `v36/footage/${n}.mp4`, kind: "video", w: 1920, h: 1080 }) as FootageClip;

type Shot = { at: number; id: string; clip: FootageClip; focus?: [number, number]; zoom?: number; from?: number; dim?: number };
const c = (k: string) => man.clips[k];
const S: Shot[] = [
  { at: 0, id: "hook", clip: c("s01a"), zoom: 1.06, dim: 0.15 },
  { at: L(2).start - 0.05, id: "withdraw", clip: c("s02a"), focus: [0.55, 0.45], zoom: 1.12, dim: 0.2 },
  { at: L(3).start - 0.05, id: "scan", clip: V36("s02a"), zoom: 1.2, dim: 0.3 },
  { at: L(4).start - 0.05, id: "photo", clip: c("s04a"), zoom: 1.15, dim: 0.25 },
  { at: wd(4, "همون") - 0.05, id: "craving", clip: V36("s19a"), zoom: 1.15, dim: 0.35 },
  { at: L(5).start - 0.05, id: "song", clip: c("s05a"), zoom: 1.1, dim: 0.25 },
  { at: wd(5, "پیامِ") - 0.05, id: "msg", clip: c("s05b"), zoom: 1.1, dim: 0.2 },
  { at: L(6).start - 0.05, id: "good", clip: c("s07a"), zoom: 1.1, dim: 0.15 },
  { at: L(7).start - 0.05, id: "days", clip: c("s07b"), focus: [0.5, 0.4], zoom: 1.05, dim: 0.35 },
  { at: L(8).start - 0.05, id: "write", clip: c("s08a"), zoom: 1.1, dim: 0.3 },
  { at: L(9).start - 0.05, id: "list", clip: c("s09a"), zoom: 1.08, dim: 0.35 },
  { at: L(10).start - 0.05, id: "send", clip: c("s10a"), zoom: 1.1, dim: 0.3 },
];
const shotIndex = (t: number) => S.reduce((k, s, i) => (t >= s.at ? i : k), 0);

const Bed: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = S[i];
  const until = i + 1 < S.length ? S[i + 1].at : vo.total + 0.3;
  const k = ease(ramp(t, s.at, s.at + 0.3));
  return (
    <AbsoluteFill style={{ background: "#080808", transform: `scale(${1 + (1 - k) * 0.06})`, opacity: 0.4 + 0.6 * k }}>
      {/* گرید سینمایی: کنتراست، اشباع کم، گرم در روشن‌ها */}
      <AbsoluteFill style={{ filter: "contrast(1.12) saturate(0.78) sepia(0.12)" }}>
        <Media clip={s.clip} t0={s.at} len={until - s.at} w={W} h={H} from={s.from ?? 0} focus={s.focus ?? s.clip.focus} zoom={s.zoom ?? 1.06} push={0.06} grade="clean" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(8,8,8,${s.dim ?? 0.2})` }} />
    </AbsoluteFill>
  );
};

// ───────── زیرنویس بالا + موج صدا (امضای قالب) ─────────
const NOCAP = [2, 6];
const chunks = (() => {
  const out: { ws: Word[]; s: number; e: number }[] = [];
  for (const ln of [...new Set(vo.words.map((w) => w.line))]) {
    if (NOCAP.includes(ln)) continue;
    const ws = vo.words.filter((w) => w.line === ln);
    let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const len = cur.map((x) => x.w).join(" ").length;
      const brk = (/[،.؟:…»]$/.test(w.w) && left !== 1) || ((cur.length >= 4 || len >= 18) && left !== 1) || len >= 22 || i === ws.length - 1;
      if (brk && (cur.length >= 2 || i === ws.length - 1)) {
        out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
        cur = [];
      }
    });
  }
  for (let i = 0; i < out.length; i++) out[i].e = Math.min(i + 1 < out.length ? out[i + 1].s : 1e9, Math.max(out[i].e + 0.35, out[i].s + 0.6));
  return out;
})();
const KEY = ["ضعیف", "ترک", "ولع", "اعتیاد", "عکس،", "آهنگ،", "پیامِ", "خوب.", "کمتر", "عیب‌های", "تلخه.", "لیست", "اذیتم", "منتظرِ"];
const TopCaption: React.FC<{ t: number }> = ({ t }) => {
  const ch = chunks.find((x) => t >= x.s - 0.04 && t < x.e);
  const talking = vo.words.some((w) => t >= w.s && t <= w.e);
  return (
    <div style={{ position: "absolute", top: 300, left: 0, width: W, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ height: 120, display: "flex", alignItems: "center" }}>
        {ch && (
          <div style={{ direction: "rtl", textAlign: "center", font: `900 66px/1.35 ${F.black}`, color: C.bone, textShadow: "0 4px 24px rgba(0,0,0,0.95)", opacity: ease(ramp(t, ch.s - 0.04, ch.s + 0.12)) }}>
            {ch.ws.map((w, i) => (
              <span key={i} style={{ color: KEY.some((k) => w.w.startsWith(k.replace(/[.،]/g, ""))) ? GOLD : C.bone, opacity: t >= w.s - 0.03 ? 1 : 0.35 }}>
                {w.w.replace(/\.\.\.$/, "")}
                {i < ch.ws.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        )}
      </div>
      {/* موج صدا */}
      <div style={{ marginTop: 14, display: "flex", gap: 5, alignItems: "center", height: 30 }}>
        {Array.from({ length: 46 }, (_, i) => {
          const a = talking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13 + i * 0.9) * Math.sin(t * 7 + i * 0.37)) : 0.15;
          return <div key={i} style={{ width: 4, height: 6 + 24 * a, borderRadius: 2, background: i % 9 === 4 ? GOLD : "rgba(242,239,232,0.85)" }} />;
        })}
      </div>
    </div>
  );
};

const Big: React.FC<{ t: number; at: number; y: number; size?: number; children: React.ReactNode; color?: string }> = ({ t, at, y, size = 110, children, color = C.bone }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.3));
  return <div style={{ position: "absolute", top: y, left: 60, width: W - 120, textAlign: "center", direction: "rtl", font: `900 ${size}px/1.3 ${F.black}`, color, opacity: k, transform: `scale(${0.92 + 0.08 * k})`, textShadow: "0 6px 34px rgba(0,0,0,0.95)" }}>{children}</div>;
};
const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const Tag: React.FC<{ y: number; text: string; t: number; at: number }> = ({ y, text, t, at }) =>
  t < at ? null : (
    <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center", opacity: ease(ramp(t, at, at + 0.3)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(8,8,8,0.78)", border: "1px solid rgba(245,166,35,0.5)", font: `500 28px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />
        {text}
      </div>
    </div>
  );

export const V39Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  const over: React.ReactNode[] = [];
  switch (s.id) {
    case "withdraw":
      over.push(<Big key="w" t={t} at={L(2).start} y={860} size={120}>مغزت داره <Hi>ترک</Hi> می‌کنه.</Big>);
      break;
    case "scan":
      over.push(<Tag key="t" y={1500} text="fMRI · Fisher et al. · 2010" t={t} at={s.at + 0.3} />);
      break;
    case "craving": {
      const p = 0.7 + 0.3 * Math.sin(t * 6);
      over.push(<div key="g" style={{ position: "absolute", left: 540 - 240, top: 960 - 240, width: 480, height: 480, borderRadius: 240, background: `radial-gradient(circle, rgba(245,166,35,${0.75 * p}) 0%, rgba(245,166,35,0.2) 45%, rgba(245,166,35,0) 70%)`, mixBlendMode: "screen" }} />);
      over.push(<Tag key="t" y={1500} text="REWARD · CRAVING" t={t} at={s.at + 0.2} />);
      break;
    }
    case "good":
      over.push(<Big key="g" t={t} at={L(6).start} y={820} size={130}><Hi>۲</Hi> تا خبرِ خوب</Big>);
      break;
    case "days": {
      const d = Math.round(1 + 89 * ease(ramp(t, s.at + 0.3, L(8).start - 0.3)));
      const att = 1 - 0.7 * ease(ramp(t, s.at + 0.3, L(8).start - 0.3));
      over.push(
        <div key="d" style={{ position: "absolute", top: 760, left: 140, width: W - 280, direction: "rtl" }}>
          <div style={{ display: "flex", justifyContent: "space-between", font: `700 40px ${F.text}`, color: C.bone }}>
            <span>روزهای بعد از جدایی</span>
            <span style={{ font: `64px ${F.num}`, color: GOLD }}>{fa(d)}</span>
          </div>
          <div style={{ marginTop: 40, font: `700 36px ${F.text}`, color: C.bone }}>فعالیتِ بخشِ وابستگی</div>
          <div style={{ marginTop: 14, height: 26, borderRadius: 13, background: "rgba(242,239,232,0.15)", overflow: "hidden" }}>
            <div style={{ width: `${att * 100}%`, height: "100%", marginLeft: "auto", background: GOLD, borderRadius: 13, boxShadow: `0 0 18px ${GOLD}` }} />
          </div>
        </div>,
      );
      over.push(<Tag key="t" y={1500} text="Fisher et al. · 2010" t={t} at={s.at + 0.3} />);
      break;
    }
    case "write":
      over.push(<Tag key="t" y={1500} text="Langeslag & Sanchez · 2018" t={t} at={s.at + 0.4} />);
      break;
    case "list": {
      const items = ["همیشه دیر جواب می‌داد", "حرفامو نمی‌شنید", "…"];
      over.push(
        <div key="card" style={{ position: "absolute", top: 760, left: 150, width: W - 300, padding: "34px 40px", borderRadius: 18, background: "rgba(242,239,232,0.95)", boxShadow: "0 20px 60px rgba(0,0,0,0.7)", direction: "rtl", transform: "rotate(-1.5deg)", opacity: ease(ramp(t, s.at + 0.2, s.at + 0.6)) }}>
          <div style={{ font: `900 52px ${F.black}`, color: "#1b1d22" }}>«چی اذیتم می‌کرد؟»</div>
          {items.map((x, k) => (
            <div key={k} style={{ marginTop: 18, font: `700 40px ${F.text}`, color: "#3a3d44", opacity: t >= s.at + 1.0 + k * 0.7 ? 1 : 0 }}>
              <span style={{ color: "#d9620f" }}>{fa(k + 1)}.</span> {x}
            </div>
          ))}
        </div>,
      );
      break;
    }
    case "send":
      over.push(<Big key="s" t={t} at={L(10).start + 0.3} y={1180} size={58} color={GOLD}>بفرستش 📤</Big>);
      break;
  }
  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: "#080808" }}>
      <Bed i={i} t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.85) 0%, rgba(8,8,8,0.15) 30%, rgba(8,8,8,0) 55%, rgba(8,8,8,0.75) 100%)" }} />
      {over}
      <TopCaption t={t} />
      <div style={{ position: "absolute", top: 1640, width: W, textAlign: "center", font: `500 24px ${F.hud}`, color: "rgba(242,239,232,0.6)", letterSpacing: 6 }}>DARICHEH</div>
      {t >= endAt && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
          <div style={{ position: "absolute", left: W / 2 - half - 3, top: 0, width: 6, height: H, background: GOLD, boxShadow: `0 0 40px ${GOLD}`, opacity: 1 - dk }} />
          <div style={{ position: "absolute", left: W / 2 + half - 3, top: 0, width: 6, height: H, background: GOLD, boxShadow: `0 0 40px ${GOLD}`, opacity: 1 - dk }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const V39Silent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <V39Frame t={f / fps} />;
};
export const V39Full: React.FC = () => (
  <>
    <V39Silent />
    <Html5Audio src={staticFile("v39/mix.wav")} />
  </>
);
export const V39_LOOK = S.map((s, i) => { const u = i + 1 < S.length ? S[i + 1].at : vo.total; return s.at + Math.min(1.4, (u - s.at) * 0.7); });
export const V39Look: React.FC = () => {
  const f = useCurrentFrame();
  const t = V39_LOOK[Math.min(f, V39_LOOK.length - 1)];
  return (
    <FootageTime.Provider value={t}>
      <V39Frame t={t} />
    </FootageTime.Provider>
  );
};
