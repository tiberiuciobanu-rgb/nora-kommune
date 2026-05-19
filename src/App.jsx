import { useState, useMemo, useEffect } from "react";

const WK = 46;
const MIN_PER_SESSION = 5;
const FTE_HOURS = 1702;

// NORA brand colors
const N  = "#09142F";
const N2 = "#0C1A3D";
const B  = "#3559C7";
const BL = "#BECEFF";
const MU = "#7A8BAA";
const TX = "#2A3550";
const BG = "#F0F3FA";

const fmt = (n, d = 0) => {
  const r = d === 0 ? Math.round(n) : Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
  return r.toLocaleString("da-DK", { minimumFractionDigits: d, maximumFractionDigits: d });
};

function FI({ children, delay = 0 }) {
  const [v, sv] = useState(false);
  useEffect(() => { const t = setTimeout(() => sv(true), 60 + delay); return () => clearTimeout(t); }, [delay]);
  return <div style={{ opacity: v ? 1 : 0, transform: v ? "none" : "translateY(16px)", transition: `all 0.6s cubic-bezier(.16,1,.3,1) ${delay}ms` }}>{children}</div>;
}

function Cap({ icon, title, desc }) {
  return (
    <div style={{ background: "rgba(190,206,255,.08)", backdropFilter: "blur(8px)", borderRadius: 14, padding: "18px 16px", border: "1px solid rgba(190,206,255,.18)", flex: "1 1 148px", minWidth: 142 }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 5 }}>{title}</div>
      <div style={{ fontSize: 11.5, color: "rgba(190,206,255,.65)", lineHeight: 1.55 }}>{desc}</div>
    </div>
  );
}

function Sli({ label, note, value, onChange, min, max, unit }) {
  const p = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 4 }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 600, color: N }}>{label}</span>
          {note && <div style={{ fontSize: 11, color: MU, marginTop: 2 }}>{note}</div>}
        </div>
        <span style={{ fontSize: 20, fontWeight: 800, color: B, fontVariantNumeric: "tabular-nums" }}>
          {fmt(value)} <span style={{ fontSize: 12, fontWeight: 500, color: MU }}>{unit}</span>
        </span>
      </div>
      <div style={{ position: "relative", height: 32, display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 5, borderRadius: 3, background: "#DDE3F0" }} />
        <div style={{ position: "absolute", left: 0, height: 5, borderRadius: 3, width: `${p}%`, background: `linear-gradient(90deg, ${B}, ${BL})` }} />
        <input type="range" min={min} max={max} step={max > 500 ? 10 : 1} value={value} onChange={e => onChange(+e.target.value)}
          style={{ position: "absolute", width: "100%", height: 32, opacity: 0, cursor: "pointer", margin: 0, zIndex: 2 }} />
        <div style={{ position: "absolute", left: `${p}%`, transform: "translateX(-50%)", width: 22, height: 22, borderRadius: "50%", background: "#fff", border: `3px solid ${B}`, boxShadow: "0 2px 10px rgba(53,89,199,.25)", pointerEvents: "none", zIndex: 1 }} />
      </div>
    </div>
  );
}

function EmailModal({ onClose, calc, d }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");

  const send = async () => {
    if (!email.includes("@")) { setErr("Indtast venligst en gyldig e-mailadresse."); return; }
    setSending(true);
    try {
      await fetch("https://formspree.io/f/xeoqgvpb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fagfolk: fmt(d.fagfolk),
          timer: fmt(calc.hrsPerYear),
          fuldtidsstillinger: fmt(calc.fteEquiv, 1),
          maanedlig_pris: `kr. ${fmt(calc.moTotal)}/md.`,
          kommunerabat: calc.hasOffer ? `${calc.discPct}%` : "Ingen",
          _subject: "NORA kommunetilbud - forespørgsel",
          _replyto: email,
        })
      });
      setSent(true);
    } catch {
      setErr("Noget gik galt. Prøv igen eller kontakt os direkte.");
    }
    setSending(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(9,20,47,.7)", backdropFilter: "blur(8px)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: "36px 32px", maxWidth: 440, width: "100%", boxShadow: "0 24px 80px rgba(9,20,47,.25)", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", fontSize: 20, color: MU, cursor: "pointer", lineHeight: 1 }}>✕</button>
        {!sent ? (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, color: B, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Download tilbud</div>
            <h3 style={{ fontSize: 22, fontWeight: 400, color: N, fontFamily: "'DM Serif Display', Georgia, serif", margin: "0 0 8px" }}>Modtag jeres tilbud på e-mail</h3>
            <p style={{ fontSize: 13, color: MU, margin: "0 0 24px", lineHeight: 1.6 }}>Vi sender et tilpasset tilbud med jeres beregnede tal direkte til din indbakke.</p>
            <div style={{ background: BG, borderRadius: 12, padding: "16px 18px", marginBottom: 20, fontSize: 12, color: TX, lineHeight: 1.9 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: MU }}>Fagpersoner</span><strong>{fmt(d.fagfolk)}</strong></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: MU }}>Timer frigjort/år</span><strong>{fmt(calc.hrsPerYear)}</strong></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: MU }}>Fuldtidsstillinger</span><strong>{fmt(calc.fteEquiv, 1)}</strong></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: MU }}>Månedlig pris</span><strong>kr. {fmt(calc.moTotal)}/md.</strong></div>
              {calc.hasOffer && <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: MU }}>Kommunerabat</span><strong style={{ color: B }}>{calc.discPct}%</strong></div>}
            </div>
            <label style={{ fontSize: 12, fontWeight: 600, color: N, display: "block", marginBottom: 6 }}>Din e-mailadresse</label>
            <input type="email" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} placeholder="navn@kommune.dk"
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${err ? "#E53E3E" : "#DDE3F0"}`, fontSize: 14, color: N, outline: "none", fontFamily: "inherit", boxSizing: "border-box", marginBottom: err ? 6 : 16 }} />
            {err && <div style={{ fontSize: 11.5, color: "#E53E3E", marginBottom: 14 }}>{err}</div>}
            <button onClick={send} disabled={sending} style={{ width: "100%", background: `linear-gradient(135deg, ${N2}, ${B})`, color: "#fff", border: "none", borderRadius: 10, padding: "14px", fontSize: 14, fontWeight: 700, cursor: sending ? "wait" : "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(53,89,199,.3)" }}>
              {sending ? "Sender..." : "Send tilbud til min indbakke →"}
            </button>
            <div style={{ textAlign: "center", marginTop: 12, fontSize: 11, color: MU }}>Vi deler ikke din e-mail med tredjeparter.</div>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✉️</div>
            <h3 style={{ fontSize: 22, fontWeight: 400, color: N, fontFamily: "'DM Serif Display', Georgia, serif", margin: "0 0 10px" }}>Tilbud er sendt!</h3>
            <p style={{ fontSize: 14, color: MU, margin: "0 0 24px", lineHeight: 1.65 }}>Tjek din indbakke. Kim fra Nordhealth vender tilbage inden for 24 timer.</p>
            <button onClick={onClose} style={{ background: `linear-gradient(135deg, ${N2}, ${B})`, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Luk</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [s, ss] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const TOTAL = 3;
  const [d, sd] = useState({ fagfolk: 30, spd: 5, dpw: 5, price: 299, offerPrice: 0, billing: "yearly" });

  useEffect(() => {
    const h = e => {
      if (showModal) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); ss(p => Math.min(p + 1, TOTAL - 1)); }
      if (e.key === "ArrowLeft") ss(p => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [showModal]);

  const calc = useMemo(() => {
    const minPerDay = d.spd * MIN_PER_SESSION;
    const hrsPerYear = Math.round((minPerDay * d.dpw / 60) * WK * d.fagfolk * 10) / 10;
    const fteEquiv = Math.round((hrsPerYear / FTE_HOURS) * 10) / 10;
    const effPrice = d.offerPrice > 0 ? d.offerPrice : d.price;
    const annualCost = d.billing === "yearly" ? effPrice * d.fagfolk : effPrice * d.fagfolk * 12;
    const hasOffer = d.offerPrice > 0 && d.offerPrice < d.price;
    const discPct = hasOffer ? Math.round(((d.price - d.offerPrice) / d.price) * 100) : 0;
    const moTotal = d.billing === "monthly" ? effPrice * d.fagfolk : Math.round((effPrice * d.fagfolk) / 12);
    return { minPerDay, hrsPerYear, fteEquiv, annualCost, hasOffer, discPct, effPrice, moTotal };
  }, [d]);

  const nav = (
    <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, alignItems: "center", background: "rgba(9,20,47,.92)", borderRadius: 16, padding: "9px 20px", backdropFilter: "blur(16px)", zIndex: 99, boxShadow: "0 4px 24px rgba(0,0,0,.25)" }}>
      <button onClick={() => ss(p => Math.max(0, p - 1))} style={{ background: "none", border: "none", color: s === 0 ? "rgba(255,255,255,.15)" : "rgba(190,206,255,.7)", fontSize: 16, cursor: "pointer", padding: "2px 8px" }}>←</button>
      <div style={{ display: "flex", gap: 5 }}>
        {Array.from({ length: TOTAL }).map((_, i) => (
          <div key={i} onClick={() => ss(i)} style={{ width: i === s ? 22 : 6, height: 6, borderRadius: 3, background: i === s ? BL : "rgba(190,206,255,.25)", cursor: "pointer", transition: "all .35s" }} />
        ))}
      </div>
      <button onClick={() => ss(p => Math.min(TOTAL - 1, p + 1))} style={{ background: "none", border: "none", color: s === TOTAL - 1 ? "rgba(255,255,255,.15)" : "rgba(190,206,255,.7)", fontSize: 16, cursor: "pointer", padding: "2px 8px" }}>→</button>
    </div>
  );

  if (s === 0) return (
    <>
      <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, ${N2} 0%, ${N} 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 700, borderRadius: "50%", border: "1px solid rgba(190,206,255,.07)" }} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 1050, height: 1050, borderRadius: "50%", border: "1px solid rgba(190,206,255,.04)" }} />
        <div style={{ position: "absolute", top: -160, right: -160, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(53,89,199,.18) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: -120, left: -120, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(190,206,255,.07) 0%, transparent 70%)" }} />
        <FI delay={0}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(190,206,255,.1)", border: "1px solid rgba(190,206,255,.2)", borderRadius: 50, padding: "6px 18px", marginBottom: 32 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: BL, boxShadow: `0 0 8px ${BL}` }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: BL, letterSpacing: 2.5, textTransform: "uppercase" }}>Nordhealth NORA · AI-assistent til kommuner</span>
          </div>
        </FI>
        <FI delay={150}>
          <h1 style={{ fontSize: "clamp(30px, 5.5vw, 56px)", fontWeight: 400, color: "#fff", fontFamily: "'DM Serif Display', Georgia, serif", margin: "0 0 24px", lineHeight: 1.1, maxWidth: 660 }}>
            Jeres fagpersoners fokus<br />hører til hos borgerne.<br />
            <em style={{ color: BL }}>Ikke ved tastaturet.</em>
          </h1>
        </FI>
        <FI delay={320}>
          <p style={{ fontSize: "clamp(14px, 1.8vw, 17px)", color: "rgba(190,206,255,.6)", margin: "0 auto 44px", maxWidth: 480, lineHeight: 1.8 }}>
            NORA håndterer dokumentationen. Jeres fagpersoner håndterer borgeren — i jeres eget format, under jeres kontrol, med jeres kliniske standard bevaret.
          </p>
        </FI>
        <FI delay={440}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", maxWidth: 660, marginBottom: 44 }}>
            <Cap icon="📋" title="Jeres egne skabeloner" desc="NORA følger jeres journalstruktur og terminologi. Altid." />
            <Cap icon="✓" title="I godkender alt" desc="Alle noter er udkast, indtil fagpersonen godkender dem." />
            <Cap icon="🎙" title="Transskription & diktering" desc="Fra tale til struktureret journalnotat — i realtid." />
            <Cap icon="🔒" title="Jeres kliniske standard" desc="Konsistent dokumentation på tværs af hele organisationen." />
          </div>
        </FI>
        <FI delay={600}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap", justifyContent: "center", padding: "12px 24px", background: "rgba(53,89,199,.2)", borderRadius: 50, border: "1px solid rgba(53,89,199,.35)" }}>
            {["NORA virker med alle fagsystemer", "Nem opsætning", "Klar til brug på få minutter"].map((x, i) => (
              <span key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {i > 0 && <span style={{ color: "rgba(190,206,255,.25)" }}>·</span>}
                <span style={{ fontSize: 13, color: "rgba(255,255,255,.75)", fontWeight: 500 }}>{x}</span>
              </span>
            ))}
          </div>
        </FI>
      </div>
      {nav}
    </>
  );

  if (s === 1) return (
    <>
      <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px 90px" }}>
        <div style={{ maxWidth: 640, width: "100%" }}>
          <FI delay={0}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: B, letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 8 }}>Beregn værdien</div>
              <h2 style={{ fontSize: "clamp(22px, 3vw, 32px)", fontWeight: 400, color: N, fontFamily: "'DM Serif Display', Georgia, serif", margin: "0 0 8px" }}>Hvad frigiver NORA i jeres kommune?</h2>
              <p style={{ fontSize: 14, color: MU, margin: 0 }}>Justér tallene efter jeres situation</p>
            </div>
          </FI>
          <FI delay={100}>
            <div style={{ background: "#fff", borderRadius: 18, padding: "28px 30px", boxShadow: "0 4px 30px rgba(9,20,47,.07)", marginBottom: 14, border: "1px solid rgba(53,89,199,.08)" }}>
              <Sli label="Antal fagpersoner" note="psykologer · fysioterapeuter · ergoterapeuter · socialrådgivere · talepædagoger" value={d.fagfolk} onChange={v => sd({ ...d, fagfolk: v })} min={5} max={3000} unit="pers." />
              <Sli label="Sessioner per fagperson per dag" value={d.spd} onChange={v => sd({ ...d, spd: v })} min={1} max={12} unit="sess." />
              <Sli label="Arbejdsdage per uge" value={d.dpw} onChange={v => sd({ ...d, dpw: v })} min={3} max={5} unit="dage" />
              <div style={{ height: 1, background: "#EDF0F7", margin: "4px 0 22px" }} />
              <div style={{ fontSize: 11, fontWeight: 700, color: MU, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 14 }}>Pris</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {["monthly", "yearly"].map(b => (
                  <button key={b} onClick={() => sd({ ...d, billing: b })} style={{ padding: "8px 18px", borderRadius: 8, border: `1.5px solid ${d.billing === b ? B : "#DDE3F0"}`, background: d.billing === b ? "rgba(53,89,199,.06)" : "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600, color: d.billing === b ? B : TX, fontFamily: "inherit" }}>
                    {b === "monthly" ? "Månedlig" : "Årlig"}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {[{ label: "Standard per sæde", key: "price" }, { label: "Tilbudspris (0 = ingen)", key: "offerPrice" }].map(f => (
                  <div key={f.key} style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ fontSize: 11, color: MU, marginBottom: 6 }}>{f.label}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontWeight: 700, color: N, fontSize: 15 }}>kr.</span>
                      <input type="number" value={d[f.key]} onChange={e => sd({ ...d, [f.key]: +e.target.value })}
                        style={{ width: 90, padding: "10px 12px", borderRadius: 9, border: "1.5px solid #DDE3F0", fontSize: 15, color: N, outline: "none", fontFamily: "inherit", fontWeight: 600 }} />
                      <span style={{ fontSize: 12, color: MU }}>/{d.billing === "monthly" ? "md." : "år"}</span>
                    </div>
                    {f.key === "offerPrice" && calc.hasOffer && <div style={{ fontSize: 10, color: B, fontWeight: 700, marginTop: 4 }}>{calc.discPct}% kommunerabat</div>}
                  </div>
                ))}
              </div>
            </div>
          </FI>
          <FI delay={200}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
              {[
                { n: `${calc.minPerDay} min`, l: "frigjort per fagperson/dag", sub: `${MIN_PER_SESSION} min × ${d.spd} sessioner`, a: false },
                { n: `${fmt(calc.hrsPerYear)} timer`, l: "frigjort per år, hele teamet", sub: `${fmt(d.fagfolk)} fagpersoner · 46 uger`, a: false },
                { n: `${fmt(calc.fteEquiv, 1)}`, l: "fuldtidsstillinger frigivet", sub: "til borgerkontakt og kerneopgaven", a: true },
              ].map((x, i) => (
                <div key={i} style={{ flex: 1, minWidth: 140, padding: "20px 16px", borderRadius: 16, background: x.a ? `linear-gradient(145deg, ${N2}, ${N})` : "#fff", textAlign: "center", boxShadow: x.a ? "0 6px 24px rgba(9,20,47,.25)" : "0 2px 14px rgba(9,20,47,.05)", border: x.a ? "none" : "1px solid rgba(53,89,199,.08)" }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: x.a ? BL : B, fontFamily: "'DM Serif Display', Georgia, serif", lineHeight: 1 }}>{x.n}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: x.a ? "rgba(190,206,255,.8)" : N, marginTop: 7 }}>{x.l}</div>
                  <div style={{ fontSize: 10, color: x.a ? "rgba(190,206,255,.38)" : MU, marginTop: 3 }}>{x.sub}</div>
                </div>
              ))}
            </div>
          </FI>
          <FI delay={300}>
            <div style={{ background: "#fff", borderRadius: 12, padding: "16px 20px", border: "1px solid rgba(53,89,199,.08)", boxShadow: "0 2px 10px rgba(9,20,47,.04)" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: MU, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 8 }}>Sådan beregner vi</div>
              <div style={{ fontSize: 12, color: TX, lineHeight: 2 }}>
                {fmt(d.fagfolk)} fagpersoner × {d.spd} sess./dag × {MIN_PER_SESSION} min × {d.dpw} dage × 46 uger = <strong>{fmt(calc.hrsPerYear)} timer/år</strong><br />
                <span style={{ color: MU }}>Svarende til {fmt(calc.fteEquiv, 1)} fuldtidsstillinger frigivet fra dokumentation til borgerkontakt.</span>
              </div>
            </div>
          </FI>
        </div>
      </div>
      {nav}
    </>
  );

  if (s === 2) return (
    <>
      <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, ${BG} 0%, #E8EDF8 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: "50px 20px 90px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: -80, right: -80, width: 320, height: 320, borderRadius: "50%", background: `radial-gradient(circle, rgba(53,89,199,.1) 0%, transparent 70%)` }} />
        <div style={{ position: "absolute", top: -60, left: -60, width: 240, height: 240, borderRadius: "50%", background: `radial-gradient(circle, rgba(53,89,199,.06) 0%, transparent 70%)` }} />
        <div style={{ maxWidth: 560, width: "100%", position: "relative" }}>
          <FI delay={0}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(53,89,199,.08)", border: "1px solid rgba(53,89,199,.18)", borderRadius: 50, padding: "6px 18px", marginBottom: 16 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: B }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: B, letterSpacing: 2, textTransform: "uppercase" }}>Nordhealth NORA · Kommuneaftale</span>
              </div>
              <h2 style={{ fontSize: "clamp(22px, 3.5vw, 36px)", fontWeight: 400, color: N, fontFamily: "'DM Serif Display', Georgia, serif", margin: 0, lineHeight: 1.2 }}>
                Mere tid til borgerne.<br /><em style={{ color: B }}>Samme antal medarbejdere.</em>
              </h2>
            </div>
          </FI>
          <FI delay={120}>
            <div style={{ background: `linear-gradient(145deg, ${N2}, ${N})`, borderRadius: 20, padding: "28px 28px", boxShadow: "0 8px 40px rgba(9,20,47,.2)", marginBottom: 12, textAlign: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "rgba(190,206,255,.04)" }} />
              <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(190,206,255,.5)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Samlet frigivelse per år</div>
              <div style={{ fontSize: 56, fontWeight: 800, color: BL, fontFamily: "'DM Serif Display', Georgia, serif", lineHeight: 1 }}>{fmt(calc.hrsPerYear)}</div>
              <div style={{ fontSize: 16, color: "rgba(255,255,255,.6)", marginTop: 4 }}>timer frigjort per år</div>
              <div style={{ marginTop: 14, display: "inline-block", background: "rgba(190,206,255,.12)", border: "1px solid rgba(190,206,255,.2)", borderRadius: 8, padding: "8px 20px" }}>
                <span style={{ fontSize: 14, color: BL, fontWeight: 700 }}>= {fmt(calc.fteEquiv, 1)} fuldtidsstillinger til borgerkontakt</span>
              </div>
              <div style={{ fontSize: 11, color: "rgba(190,206,255,.35)", marginTop: 8 }}>{fmt(d.fagfolk)} fagpersoner · {d.spd} sess./dag · {d.dpw} dage/uge</div>
            </div>
          </FI>
          <FI delay={220}>
            <div style={{ background: "#fff", borderRadius: 16, padding: "22px 26px", boxShadow: "0 4px 24px rgba(9,20,47,.08)", marginBottom: 12, position: "relative", overflow: "hidden", border: "1px solid rgba(53,89,199,.1)" }}>
              {calc.hasOffer && <div style={{ position: "absolute", top: 16, right: -24, background: B, color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 28px", transform: "rotate(45deg)", letterSpacing: .5 }}>TILBUD</div>}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}>
                  {calc.hasOffer && <div style={{ fontSize: 12, color: MU, textDecoration: "line-through", marginBottom: 2 }}>kr. {fmt(d.price)}/{d.billing === "monthly" ? "md." : "år"} per sæde</div>}
                  <div style={{ fontSize: 12, color: TX, marginBottom: 4 }}>{fmt(d.fagfolk)} fagpersoner × kr. {fmt(calc.effPrice)}/{d.billing === "monthly" ? "md." : "år"}</div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: calc.hasOffer ? B : N, fontFamily: "'DM Serif Display', Georgia, serif", lineHeight: 1 }}>
                    kr. {fmt(calc.moTotal)}<span style={{ fontSize: 16, fontWeight: 400, color: MU }}>/md.</span>
                  </div>
                  {calc.hasOffer && <div style={{ display: "inline-block", fontSize: 11, fontWeight: 700, color: "#fff", background: B, borderRadius: 5, padding: "3px 10px", marginTop: 8 }}>{calc.discPct}% kommunerabat</div>}
                </div>
                <div style={{ fontSize: 12, color: MU, textAlign: "right", flexShrink: 0 }}>
                  <div>kr. {fmt(calc.annualCost)}/år</div>
                  <div>Ingen binding</div>
                  <div>1 måneds opsigelse</div>
                </div>
              </div>
            </div>
          </FI>
          <FI delay={310}>
            <div style={{ background: "#fff", borderRadius: 16, padding: "22px 26px", boxShadow: "0 4px 24px rgba(9,20,47,.08)", marginBottom: 12, border: "1px solid rgba(53,89,199,.08)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: MU, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 16 }}>Hvad I får</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 20px" }}>
                {[
                  { i: "🎙", t: "Transskription & journaludkast", d: "Fra tale til struktureret note i jeres format." },
                  { i: "📋", t: "Jeres egne skabeloner", d: "Klinisk standard opretholdt på tværs af alle." },
                  { i: "✓", t: "Fuldt kontrol", d: "Alle noter er udkast — I godkender alt." },
                  { i: "💬", t: "Spørg NORA", d: "Statusrapporter, epikriser, genoptræningsplaner." },
                ].map((c, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{c.i}</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: N }}>{c.t}</div>
                      <div style={{ fontSize: 11, color: MU, lineHeight: 1.5, marginTop: 2 }}>{c.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FI>
          <FI delay={380}>
            <div style={{ background: "rgba(53,89,199,.06)", borderRadius: 10, padding: "11px 18px", textAlign: "center", marginBottom: 18, border: "1px solid rgba(53,89,199,.1)" }}>
              <div style={{ fontSize: 11.5, color: TX, fontWeight: 500 }}>GDPR-kompatibel · EU-hostet · Ingen træning på borgernes data · Virker med alle fagsystemer</div>
            </div>
          </FI>
          <FI delay={460}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href="https://meetings-eu1.hubspot.com/kim-bjerremand" target="_blank" rel="noopener noreferrer"
                style={{ flex: "1 1 180px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: `linear-gradient(135deg, ${N2} 0%, ${B} 100%)`, color: "#fff", border: "none", borderRadius: 12, padding: "16px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(53,89,199,.35)", textDecoration: "none" }}>
                <span style={{ fontSize: 18 }}>📅</span>
                Book et møde →
              </a>
              <button onClick={() => setShowModal(true)}
                style={{ flex: "1 1 180px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#fff", color: N, border: `2px solid rgba(53,89,199,.25)`, borderRadius: 12, padding: "16px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                <span style={{ fontSize: 18 }}>📄</span>
                Download tilbud
              </button>
            </div>
          </FI>
          <FI delay={560}>
            <div style={{ textAlign: "center", marginTop: 20, fontSize: 12.5, color: MU }}>
              Alt ved den måde, jeres fagpersoner arbejder på, forbliver det samme. Dokumentationen gør bare mere.
            </div>
          </FI>
        </div>
      </div>
      {showModal && <EmailModal onClose={() => setShowModal(false)} calc={calc} d={d} />}
      {nav}
    </>
  );

  return null;
}
