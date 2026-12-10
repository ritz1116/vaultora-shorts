import React from "react";
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from "remotion";

export type Visual =
  | { type: "title"; text: string; sub?: string }
  | { type: "prompt"; text: string; label?: string }
  | { type: "list"; title?: string; items: string[] }
  | { type: "chat"; you: string; ai: string }
  | { type: "compare"; left: { label: string; text: string }; right: { label: string; text: string } }
  | { type: "chips"; items: string[] }
  | { type: "stat"; value: string; label: string }
  | { type: "cta"; text: string }
  // full-screen illustration (made by scripts/images.py) with a slow camera move and optional text
  | { type: "scene"; image: string; prompt: string; text?: string; sub?: string; motion?: "in" | "out" | "left" | "right"; character?: boolean };

export type Line = { say: string; caption: string; visual: Visual };
// layout "gift" = a custom reel for a customer: no channel header, only a small watermark
export type Episode = { id: string; format: string; lines: Line[]; layout?: "short" | "gift" };
export type Timing = { lines: { start: number; end: number }[]; duration: number };
export type Props = { ep: Episode; timing: Timing; handle: string };

const C = {
  bg: "#060913", cyan: "#22D3EE", violet: "#8B5CF6", pink: "#F472B6",
  yellow: "#FACC15", white: "#F8FAFC", dim: "#94A3B8", card: "rgba(15,23,42,0.78)",
};
const FONT = "Poppins, sans-serif";

const fontCss = `
@font-face{font-family:Poppins;font-weight:500;src:url(${staticFile("fonts/poppins-latin-500-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${staticFile("fonts/poppins-latin-600-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:700;src:url(${staticFile("fonts/poppins-latin-700-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:800;src:url(${staticFile("fonts/poppins-latin-800-normal.woff2")})}`;

// "Sirf *1 line*" -> highlighted span for the starred words
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((part, i) =>
      part.startsWith("*") ? (
        <span key={i} style={{
          background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
          WebkitBackgroundClip: "text", color: "transparent",
        }}>{part.slice(1, -1)}</span>
      ) : <span key={i}>{part}</span>,
    )}
  </>
);

const useIn = (delay = 0) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 140 } });
};

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const a = f / 90;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", width: 1300, height: 1300, borderRadius: "50%",
        left: -400 + Math.sin(a) * 120, top: -300 + Math.cos(a * 0.8) * 100,
        background: `radial-gradient(circle, ${C.violet}55 0%, transparent 65%)`,
      }} />
      <div style={{
        position: "absolute", width: 1200, height: 1200, borderRadius: "50%",
        right: -450 + Math.cos(a * 0.9) * 120, bottom: -200 + Math.sin(a * 1.1) * 120,
        background: `radial-gradient(circle, ${C.cyan}40 0%, transparent 65%)`,
      }} />
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.white}0d 2px, transparent 2px), linear-gradient(90deg, ${C.white}0d 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(f * 0.6) % 90}px`,
        maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
      }} />
    </AbsoluteFill>
  );
};

const Header: React.FC<{ format: string; progress: number }> = ({ format, progress }) => (
  <>
    <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${progress * 100}%`,
      background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})` }} />
    <div style={{ position: "absolute", top: 110, left: 70, right: 70, display: "flex",
      justifyContent: "space-between", alignItems: "center", fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, transform: "rotate(45deg)",
          background: `linear-gradient(135deg, ${C.cyan}, ${C.violet})` }} />
        <span style={{ color: C.white, fontWeight: 800, fontSize: 40, letterSpacing: 6 }}>VAULTORA</span>
      </div>
      <span style={{ color: C.bg, background: C.yellow, fontWeight: 700, fontSize: 30,
        padding: "8px 22px", borderRadius: 999 }}>{format}</span>
    </div>
  </>
);

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, border: `2px solid ${C.white}22`, borderRadius: 36,
    padding: "40px 48px", boxShadow: `0 30px 80px ${C.bg}`, ...style }}>{children}</div>
);

const Title: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => {
  const s = useIn(); const s2 = useIn(6);
  return (
    <div style={{ textAlign: "center", fontFamily: FONT }}>
      <div style={{ color: C.white, fontWeight: 800, fontSize: 112, lineHeight: 1.08,
        transform: `scale(${0.7 + 0.3 * s})`, opacity: s }}><Rich text={text} /></div>
      {sub && <div style={{ color: C.dim, fontWeight: 600, fontSize: 54, marginTop: 30,
        opacity: s2, transform: `translateY(${(1 - s2) * 30}px)` }}>{sub}</div>}
    </div>
  );
};

const Prompt: React.FC<{ text: string; label?: string }> = ({ text, label }) => {
  const f = useCurrentFrame(); const s = useIn();
  const shown = Math.min(text.length, Math.floor(Math.max(0, f - 5) * 1.6));
  return (
    <Card style={{ width: 900, transform: `scale(${0.85 + 0.15 * s})`, opacity: s, fontFamily: FONT }}>
      <div style={{ color: C.dim, fontSize: 32, fontWeight: 600, marginBottom: 20 }}>✍️  {label || "Type this"}</div>
      <div style={{ color: C.white, fontSize: 62, fontWeight: 700, lineHeight: 1.25, minHeight: 240 }}>
        {text.slice(0, shown)}
        <span style={{ color: C.cyan, opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>▍</span>
      </div>
    </Card>
  );
};

const List: React.FC<{ title?: string; items: string[] }> = ({ title, items }) => {
  const { fps } = useVideoConfig();
  return (
    <div style={{ width: 880, fontFamily: FONT }}>
      {title && <div style={{ color: C.yellow, fontWeight: 800, fontSize: 64, marginBottom: 36, textAlign: "center" }}>{title}</div>}
      {items.map((it, i) => {
        const s = useIn(Math.round(i * fps * 0.45));
        return (
          <Card key={i} style={{ marginBottom: 28, display: "flex", alignItems: "center", gap: 30,
            opacity: s, transform: `translateX(${(1 - s) * -120}px)`, padding: "30px 40px" }}>
            <div style={{ width: 70, height: 70, borderRadius: 20, display: "grid", placeItems: "center",
              background: `linear-gradient(135deg, ${C.cyan}, ${C.violet})`, color: C.bg, fontSize: 40, fontWeight: 800 }}>{i + 1}</div>
            <div style={{ color: C.white, fontSize: 56, fontWeight: 700 }}>{it}</div>
          </Card>
        );
      })}
    </div>
  );
};

const Bubble: React.FC<{ who: string; text: string; me: boolean; delay: number }> = ({ who, text, me, delay }) => {
  const s = useIn(delay);
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 34,
      opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
      <div style={{ maxWidth: 760, padding: "30px 40px", borderRadius: 40, fontFamily: FONT,
        background: me ? `linear-gradient(135deg, ${C.cyan}, ${C.violet})` : C.card,
        border: me ? "none" : `2px solid ${C.white}22`, color: me ? C.bg : C.white }}>
        <div style={{ fontSize: 28, fontWeight: 700, opacity: 0.75, marginBottom: 8 }}>{who}</div>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.25 }}>{text}</div>
      </div>
    </div>
  );
};

const Chat: React.FC<{ you: string; ai: string }> = ({ you, ai }) => {
  const { fps } = useVideoConfig();
  return (
    <div style={{ width: 920 }}>
      <Bubble who="You" text={you} me delay={0} />
      <Bubble who="AI" text={ai} me={false} delay={Math.round(fps * 0.8)} />
    </div>
  );
};

const Compare: React.FC<{ left: { label: string; text: string }; right: { label: string; text: string } }> = ({ left, right }) => {
  const s1 = useIn(); const s2 = useIn(12);
  const box = (x: { label: string; text: string }, good: boolean, s: number) => (
    <Card style={{ flex: 1, textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 60}px)`,
      border: `3px solid ${good ? C.cyan : C.white + "22"}`, fontFamily: FONT, padding: "40px 30px" }}>
      <div style={{ fontSize: 80 }}>{good ? "✅" : "😐"}</div>
      <div style={{ color: good ? C.cyan : C.dim, fontWeight: 800, fontSize: 48, margin: "16px 0" }}>{x.label}</div>
      <div style={{ color: C.white, fontWeight: 700, fontSize: 46, lineHeight: 1.25 }}>{x.text}</div>
    </Card>
  );
  return <div style={{ display: "flex", gap: 34, width: 960 }}>{box(left, false, s1)}{box(right, true, s2)}</div>;
};

const Chips: React.FC<{ items: string[] }> = ({ items }) => {
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      {items.map((it, i) => {
        const s = useIn(Math.round(i * fps * 0.35));
        return (
          <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.white,
            padding: "26px 70px", borderRadius: 999, border: `4px solid ${[C.cyan, C.violet, C.pink][i % 3]}`,
            background: C.card, transform: `scale(${s})` }}>{it} ✓</div>
        );
      })}
    </div>
  );
};

const Stat: React.FC<{ value: string; label: string }> = ({ value, label }) => {
  const s = useIn();
  return (
    <div style={{ textAlign: "center", fontFamily: FONT }}>
      <div style={{ fontSize: 220, fontWeight: 800, transform: `scale(${s})`, lineHeight: 1 }}><Rich text={`*${value}*`} /></div>
      <div style={{ color: C.white, fontSize: 58, fontWeight: 700, marginTop: 30 }}>{label}</div>
    </div>
  );
};

const Cta: React.FC<{ text: string; handle: string }> = ({ text, handle }) => {
  const f = useCurrentFrame(); const s = useIn();
  const pulse = 1 + 0.04 * Math.sin(f / 5);
  return (
    <div style={{ textAlign: "center", fontFamily: FONT, opacity: s }}>
      <div style={{ color: C.white, fontWeight: 800, fontSize: 72, lineHeight: 1.15, marginBottom: 60, padding: "0 90px" }}>{text}</div>
      <div style={{ display: "inline-block", transform: `scale(${pulse * s})`, padding: "34px 80px", borderRadius: 999,
        background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`, color: C.bg, fontWeight: 800, fontSize: 64 }}>
        Follow {handle}
      </div>
      <div style={{ color: C.dim, fontSize: 44, fontWeight: 600, marginTop: 40 }}>💾 Save it · 📤 Share it</div>
    </div>
  );
};

// Full-screen scene: slow zoom/pan ("Ken Burns"), dark fade at top and bottom so text stays readable
const SceneImage: React.FC<{ v: Extract<Visual, { type: "scene" }>; frames: number }> = ({ v, frames }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, Math.max(1, frames)], [0, 1], { extrapolateRight: "clamp" });
  const m = v.motion || "in";
  const scale = m === "out" ? 1.18 - 0.12 * p : m === "in" ? 1.06 + 0.12 * p : 1.14;
  const x = m === "left" ? 40 - 80 * p : m === "right" ? -40 + 80 * p : 0;
  const s = useIn(4);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <img src={staticFile(`build/scenes/${v.image}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${scale}) translateX(${x}px)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg}cc 0%, transparent 22%, transparent 55%, ${C.bg}f0 88%)` }} />
      {v.text && (
        <div style={{ position: "absolute", top: 250, left: 60, right: 60, textAlign: "center", fontFamily: FONT,
          opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
          <div style={{ color: C.white, fontWeight: 800, fontSize: 96, lineHeight: 1.08, textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
            {v.text.split(/(\*[^*]+\*)/).map((part, i) => part.startsWith("*")
              ? <span key={i} style={{ color: C.yellow }}>{part.slice(1, -1)}</span> : <span key={i}>{part}</span>)}</div>
          {v.sub && <div style={{ color: C.white, fontWeight: 600, fontSize: 48, marginTop: 18, opacity: 0.9,
            textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{v.sub}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

const VisualView: React.FC<{ v: Visual; handle: string }> = ({ v, handle }) => {
  switch (v.type) {
    case "title": return <Title {...v} />;
    case "prompt": return <Prompt {...v} />;
    case "list": return <List {...v} />;
    case "chat": return <Chat {...v} />;
    case "compare": return <Compare {...v} />;
    case "chips": return <Chips {...v} />;
    case "stat": return <Stat {...v} />;
    case "cta": return <Cta {...v} handle={handle} />;
    case "scene": return null; // drawn full-screen by Short
  }
};

// Caption with the spoken word highlighted (word times estimated from word length)
const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const words = text.split(/\s+/);
  const w = words.map((x) => x.length + 2); const total = w.reduce((a, b) => a + b, 0);
  const t = f / fps;
  let acc = 0;
  const s = useIn();
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1340, textAlign: "center",
      fontFamily: FONT, fontWeight: 700, fontSize: 56, lineHeight: 1.35, opacity: s }}>
      {words.map((word, i) => {
        const start = (acc / total) * dur; acc += w[i];
        const on = t >= start;
        return (
          <span key={i} style={{ color: on ? C.yellow : C.white, display: "inline-block", margin: "0 9px",
            textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{word}</span>
        );
      })}
    </div>
  );
};

export const Short: React.FC<Props> = ({ ep, timing, handle }) => {
  const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const starts = timing.lines.map((l) => Math.round(l.start * fps));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <style>{fontCss}</style>
      <Background />
      {ep.lines.map((line, i) => {
        // the first scene is on screen from frame 0, so the opening frame is never empty
        const from = i === 0 ? 0 : starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : durationInFrames;
        const dur = timing.lines[i].end - timing.lines[i].start;
        const v = line.visual;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            {v.type === "scene" ? (
              <AbsoluteFill><SceneIn><SceneImage v={v} frames={to - from} /></SceneIn></AbsoluteFill>
            ) : (
              <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 380 }}>
                <SceneIn><VisualView v={v} handle={handle} /></SceneIn>
              </AbsoluteFill>
            )}
            <Sequence from={i === 0 ? starts[0] : 0} layout="none">
              <Caption text={line.caption} dur={dur} />
            </Sequence>
          </Sequence>
        );
      })}
      {ep.layout === "gift" ? (
        <div style={{ position: "absolute", top: 70, right: 60, fontFamily: FONT, fontWeight: 600, fontSize: 30,
          color: C.white, opacity: 0.55, letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{handle}</div>
      ) : (
        <Header format={ep.format} progress={f / durationInFrames} />
      )}
      <Audio src={staticFile("build/voice.wav")} />
      <Audio src={staticFile("build/music.wav")} volume={0.13} />
    </AbsoluteFill>
  );
};

const SceneIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  return <div style={{ opacity: o }}>{children}</div>;
};
