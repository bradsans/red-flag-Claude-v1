import { useState, useRef, useEffect, useMemo, useCallback } from 'react';

// ─── Design Tokens ───
const font = "'DM Sans', sans-serif";
const mono = "'JetBrains Mono', 'SF Mono', monospace";
const display = "'Syne', sans-serif";

const P = {
  bg: '#0A0A0A',
  surface: '#111111',
  surfaceHover: '#1A1A1A',
  border: '#1E1E1E',
  borderLight: '#2A2A2A',
  text: '#E8E4E0',
  textMuted: '#7A7672',
  textDim: '#4A4744',
  red: '#E23636',
  redDim: '#E2363620',
  redGlow: '#E2363640',
  redSoft: '#E2363610',
  warm: '#D4884A',
  warmDim: '#D4884A20',
};

// ─── Shared Components ───

function Logo({ size = 'md' }) {
  const s =
    size === 'lg'
      ? { bar: { w: 10, h: 36 }, text: 28, gap: 12 }
      : size === 'sm'
        ? { bar: { w: 5, h: 18 }, text: 13, gap: 6 }
        : { bar: { w: 7, h: 24 }, text: 18, gap: 9 };
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: s.gap, cursor: 'pointer' }}>
      <div
        style={{
          width: s.bar.w,
          height: s.bar.h,
          background: P.red,
          borderRadius: 2,
          boxShadow: `0 0 20px ${P.redGlow}`,
        }}
      />
      <span
        style={{
          fontSize: s.text,
          fontWeight: 600,
          color: P.text,
          letterSpacing: '-0.03em',
          fontFamily: font,
        }}
      >
        RED FLAG
      </span>
    </div>
  );
}

function Nav({ page, setPage }) {
  const links = [
    { key: 'home', label: 'Home' },
    { key: 'learn', label: 'Learn more' },
    { key: 'tracking', label: 'Tracking' },
    { key: 'analyze', label: 'Run analysis' },
  ];
  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 32px',
        background: P.bg + 'E8',
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${P.border}`,
      }}
    >
      <div onClick={() => setPage('home')}>
        <Logo size="sm" />
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {links.map((l) => (
          <button
            key={l.key}
            onClick={() => setPage(l.key)}
            style={{
              background: page === l.key ? P.surface : 'transparent',
              border: page === l.key ? `1px solid ${P.border}` : '1px solid transparent',
              borderRadius: 5,
              padding: '6px 14px',
              color: page === l.key ? P.text : P.textMuted,
              fontSize: 12,
              fontFamily: mono,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {l.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function SectionLabel({ children }: { children }) {
  return (
    <div
      style={{
        fontSize: 10,
        fontFamily: mono,
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        color: P.red,
        marginBottom: 10,
      }}
    >
      {children}
    </div>
  );
}

function Btn({ children, variant = "primary", onClick, style: s }) {
  const base = {
    padding: '14px 28px',
    fontSize: 14,
    fontWeight: 500,
    fontFamily: font,
    borderRadius: 6,
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
  };
  const v =
    variant === 'ghost'
      ? { background: 'transparent', border: `1px solid ${P.border}`, color: P.textMuted }
      : { background: P.red, color: '#fff', boxShadow: `0 0 30px ${P.redGlow}` };
  return (
    <button onClick={onClick} style={{ ...base, ...v, ...s }}>
      {children}
    </button>
  );
}

function ScoreRing({ score, size = 56 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 85 ? P.red : score >= 75 ? P.warm : P.textMuted;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={P.border} strokeWidth={3} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      <text
        x={size / 2}
        y={size / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={size * 0.3}
        fontFamily={mono}
        fontWeight="600"
        style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
      >
        {score}
      </text>
    </svg>
  );
}

function BarMeter({ value, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
      <span style={{ fontSize: 11, color: P.textMuted, fontFamily: mono, width: 180, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 4, background: P.border, borderRadius: 2, overflow: 'hidden' }}>
        <div
          style={{
            width: `${value}%`,
            height: '100%',
            borderRadius: 2,
            background: value >= 85 ? P.red : value >= 70 ? P.warm : P.textMuted,
            transition: 'width 0.8s ease',
          }}
        />
      </div>
      <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono, width: 28, textAlign: 'right' }}>
        {value}
      </span>
    </div>
  );
}

function HorizonBadge({ horizon }) {
  const c =
    horizon === 'Immediate'
      ? { bg: P.redDim, text: P.red, border: P.red + '40' }
      : horizon === 'Next quarter'
        ? { bg: P.warmDim, text: P.warm, border: P.warm + '40' }
        : { bg: P.textDim + '18', text: P.textMuted, border: P.borderLight };
  return (
    <span
      style={{
        fontSize: 10,
        fontFamily: mono,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        padding: '3px 8px',
        borderRadius: 3,
        background: c.bg,
        color: c.text,
        border: `1px solid ${c.border}`,
      }}
    >
      {horizon}
    </span>
  );
}

function FlagCard({ flag, index, onClick, isExpanded }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: isExpanded ? P.surfaceHover : P.surface,
        border: `1px solid ${isExpanded ? P.borderLight : P.border}`,
        borderRadius: 8,
        padding: '20px 24px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        borderLeft: `3px solid ${flag.score >= 85 ? P.red : flag.score >= 75 ? P.warm : P.textDim}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 11, color: P.textDim, width: 20, paddingTop: 2 }}>
          {String(index + 1).padStart(2, '0')}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <HorizonBadge horizon={flag.horizon} />
            <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>{flag.category}</span>
            <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>→ {flag.owner}</span>
          </div>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 500,
              color: P.text,
              margin: '0 0 8px',
              lineHeight: 1.35,
              fontFamily: font,
            }}
          >
            {flag.title}
          </h3>
          <p style={{ fontSize: 13, color: P.textMuted, margin: 0, lineHeight: 1.5, fontFamily: font }}>
            {flag.summary}
          </p>
        </div>
        <ScoreRing score={flag.score} />
      </div>

      {isExpanded && (
        <div style={{ marginTop: 24, paddingLeft: 36 }}>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 8px' }}>Why this matters</h4>
            <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.6, margin: 0, fontFamily: font }}>{flag.why}</p>
          </div>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 10px' }}>Score breakdown</h4>
            {flag.breakdown.map((b, i) => (
              <BarMeter key={i} label={b.label} value={b.value} />
            ))}
          </div>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 10px' }}>Recommended actions</h4>
            {flag.actions.map((a, i) => (
              <div key={i} style={{ marginBottom: 12, paddingLeft: 12, borderLeft: `2px solid ${P.border}` }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: P.text, fontFamily: font }}>{a.title}</div>
                <div style={{ fontSize: 12, color: P.textMuted, marginTop: 2, fontFamily: font }}>{a.reason}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 10px' }}>Evidence</h4>
            {flag.evidence.map((e, i) => (
              <div key={i} style={{ fontSize: 12, color: P.textMuted, marginBottom: 6, paddingLeft: 12, fontFamily: font, lineHeight: 1.5 }}>
                <span style={{ color: P.red, marginRight: 8, fontFamily: mono }}>•</span>
                {e}
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 10px' }}>Source signals</h4>
            <div style={{ border: `1px solid ${P.border}`, borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 50px 70px 70px', padding: '6px 12px', background: P.bg, borderBottom: `1px solid ${P.border}` }}>
                {['Source', 'Rank', 'Mentions', 'Trend'].map((h) => (
                  <span key={h} style={{ fontSize: 10, fontFamily: mono, color: P.textDim, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
                ))}
              </div>
              {flag.sources.map((s, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 50px 70px 70px', padding: '8px 12px', borderBottom: i < flag.sources.length - 1 ? `1px solid ${P.border}` : 'none' }}>
                  <span style={{ fontSize: 12, color: P.textMuted, fontFamily: font }}>{s.name}</span>
                  <span style={{ fontSize: 12, color: P.text, fontFamily: mono }}>#{s.rank}</span>
                  <span style={{ fontSize: 12, color: P.textMuted, fontFamily: mono }}>{s.mentions}</span>
                  <span style={{ fontSize: 12, color: s.trend.includes('↑') ? P.red : P.textDim, fontFamily: mono }}>{s.trend}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, margin: '0 0 10px' }}>Customer voices</h4>
            {flag.quotes.map((q, i) => (
              <div key={i} style={{ fontSize: 12, color: P.textMuted, fontStyle: 'italic', marginBottom: 8, paddingLeft: 12, borderLeft: `2px solid ${P.redDim}`, fontFamily: font, lineHeight: 1.5 }}>
                &ldquo;{q}&rdquo;
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════
// PAGE: HOME
// ════════════════════════════════════════

function HomePage({ setPage }) {
  const benefits = [
    { num: '01', title: 'Cross-source pattern detection', desc: "We don't just read reviews. We triangulate support tickets, NPS data, reviews, churn surveys, and web analytics to find issues that appear across multiple signals simultaneously." },
    { num: '02', title: 'Severity-ranked prioritization', desc: 'Every flag is scored on cross-source agreement, severity, revenue leverage, and recency — so you know exactly what to fix first and why.' },
    { num: '03', title: 'Actionable, not theoretical', desc: 'Each flag ships with specific recommended actions, evidence citations, and customer verbatims. No vague advice — concrete next steps with clear rationale.' },
    { num: '04', title: 'Longitudinal tracking', desc: 'Run scans over time and watch your flags evolve. See which issues are resolving, which are getting worse, and whether new blind spots are emerging.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '100px 32px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.03 }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, width: 1, height: '100%', background: P.red, animation: 'scanline 8s linear infinite' }} />
        </div>
        <div style={{ maxWidth: 680, margin: '0 auto', position: 'relative' }}>
          <div style={{ animation: 'fadeUp 0.8s ease both' }}>
            <Logo size="lg" />
          </div>
          <h1
            style={{
              fontFamily: display,
              fontSize: 48,
              fontWeight: 700,
              lineHeight: 1.1,
              color: P.text,
              margin: '32px 0 20px',
              animation: 'fadeUp 0.8s ease 0.1s both',
              letterSpacing: '-0.03em',
            }}
          >
            Surface what your
            <br />
            business can&apos;t see
          </h1>
          <p style={{ fontSize: 17, color: P.textMuted, lineHeight: 1.7, maxWidth: 500, margin: '0 auto 40px', animation: 'fadeUp 0.8s ease 0.2s both', fontFamily: font }}>
            Red Flag ingests your business data — support tickets, reviews, NPS surveys, analytics — and surfaces the five highest-leverage opportunities you&apos;re missing. Ranked by severity. Backed by evidence.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', animation: 'fadeUp 0.8s ease 0.3s both' }}>
            <Btn onClick={() => setPage('analyze')}>Run your first scan</Btn>
            <Btn variant="ghost" onClick={() => setPage('learn')}>
              How it works →
            </Btn>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '0 32px 60px' }}>
        <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', justifyContent: 'center', gap: 48, padding: '28px 0', borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
          {[
            { value: '5', label: 'flags per scan' },
            { value: '4', label: 'severity dimensions' },
            { value: '∞', label: 'data sources' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center', animation: `fadeUp 0.6s ease ${0.3 + i * 0.1}s both` }}>
              <div style={{ fontSize: 32, fontFamily: mono, fontWeight: 600, color: P.text }}>{s.value}</div>
              <div style={{ fontSize: 11, fontFamily: mono, color: P.textDim, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section style={{ padding: '40px 32px 80px', maxWidth: 720, margin: '0 auto' }}>
        <SectionLabel>Why Red Flag</SectionLabel>
        <h2 style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: P.text, marginBottom: 48, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          Your data already knows
          <br />
          what&apos;s wrong. We help you hear it.
        </h2>
        {benefits.map((b, i) => (
          <div key={i} style={{ display: 'flex', gap: 24, padding: '28px 0', borderTop: `1px solid ${P.border}`, animation: `fadeUp 0.6s ease ${0.1 + i * 0.08}s both` }}>
            <span style={{ fontFamily: mono, fontSize: 11, color: P.red, flexShrink: 0, paddingTop: 4 }}>{b.num}</span>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 500, color: P.text, marginBottom: 8, fontFamily: font }}>{b.title}</h3>
              <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, fontFamily: font }}>{b.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Process */}
      <section style={{ padding: '60px 32px 80px', background: P.surface, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <SectionLabel>Process</SectionLabel>
          <h2 style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: P.text, marginBottom: 48, letterSpacing: '-0.02em' }}>Three steps to clarity</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { step: '01', title: 'Ingest', desc: 'Upload your data — CSVs, PDFs, raw text. Support tickets, NPS exports, review dumps, analytics.' },
              { step: '02', title: 'Analyze', desc: 'Red Flag cross-references every source to find patterns across multiple signals. No single-source false alarms.' },
              { step: '03', title: 'Act', desc: 'Get 5 ranked flags with scores, actions, evidence, and verbatims. Know exactly what to fix and why.' },
            ].map((s, i) => (
              <div key={i} style={{ animation: `fadeUp 0.6s ease ${0.2 + i * 0.1}s both` }}>
                <div style={{ fontFamily: mono, fontSize: 28, fontWeight: 600, color: P.red + '30', marginBottom: 12 }}>{s.step}</div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: P.text, marginBottom: 8, fontFamily: font }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.6, fontFamily: font }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data quality teaser */}
      <section style={{ padding: '60px 32px 80px', maxWidth: 720, margin: '0 auto' }}>
        <SectionLabel>Data intelligence</SectionLabel>
        <h2 style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: P.text, marginBottom: 16, letterSpacing: '-0.02em' }}>Better data in, better flags out</h2>
        <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, marginBottom: 32, fontFamily: font }}>
          The accuracy of your scan depends on data alignment. Uploading support tickets from January alongside reviews from September creates noise. Red Flag works best when your data sources cover the same time window.
        </p>
        <div style={{ border: `1px solid ${P.border}`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: `1px solid ${P.border}` }}>
            {['Alignment', 'Signal quality', 'Example'].map((h, hi) => (
              <div key={h} style={{ padding: '12px 16px', fontFamily: mono, fontSize: 10, color: P.textDim, textTransform: 'uppercase', letterSpacing: '0.1em', borderRight: hi < 2 ? `1px solid ${P.border}` : 'none' }}>{h}</div>
            ))}
          </div>
          {[
            { align: 'Same month, 3+ sources', quality: 'Highest', color: P.red, ex: 'Jan tickets + Jan NPS + Jan reviews' },
            { align: 'Same quarter, 2+ sources', quality: 'Strong', color: P.warm, ex: 'Q1 tickets + Q1 reviews' },
            { align: 'Different quarters, mixed', quality: 'Moderate', color: P.textMuted, ex: 'Q1 tickets + Q3 reviews' },
            { align: 'Different years, single source', quality: 'Low', color: P.textDim, ex: '2023 reviews only' },
          ].map((r, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: i < 3 ? `1px solid ${P.border}` : 'none' }}>
              <div style={{ padding: '12px 16px', fontSize: 13, color: P.text, fontFamily: font, borderRight: `1px solid ${P.border}` }}>{r.align}</div>
              <div style={{ padding: '12px 16px', fontSize: 12, color: r.color, fontFamily: mono, fontWeight: 600, borderRight: `1px solid ${P.border}` }}>{r.quality}</div>
              <div style={{ padding: '12px 16px', fontSize: 12, color: P.textMuted, fontFamily: font }}>{r.ex}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <Btn variant="ghost" onClick={() => setPage('learn')} style={{ fontSize: 12, padding: '10px 20px' }}>
            Read the full data guide →
          </Btn>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 32px', textAlign: 'center', borderTop: `1px solid ${P.border}` }}>
        <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 16, letterSpacing: '-0.02em' }}>Ready to find your blind spots?</h2>
        <p style={{ fontSize: 14, color: P.textMuted, marginBottom: 32, fontFamily: font }}>Run a free demo scan or upload your own data for a real analysis.</p>
        <Btn onClick={() => setPage('analyze')}>Start scanning →</Btn>
      </section>

      <footer style={{ padding: '24px 32px', borderTop: `1px solid ${P.border}`, textAlign: 'center' }}>
        <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>red flag · surface what your business can&apos;t see</span>
      </footer>
    </div>
  );
}

// ════════════════════════════════════════
// PAGE: LEARN MORE
// ════════════════════════════════════════

function LearnPage({ setPage }) {
  const [openFaq, setOpenFaq] = useState(null);
  const faqs = [
    { q: 'What data formats do you accept?', a: 'CSV, XLSX, PDF, and plain text. We parse most structured exports from tools like Zendesk, Intercom, Delighted, Typeform, Trustpilot, G2, and Google Analytics.' },
    { q: 'How is this different from asking ChatGPT?', a: 'A single prompt gives you one perspective from one moment. Red Flag cross-references multiple sources, scores on four dimensions, tracks over time, and structures everything into operations — not observations.' },
    { q: 'How often should I run scans?', a: 'Monthly is ideal. Quarterly is the minimum for meaningful trends. Consistent intervals with aligned data creates the clearest progress picture.' },
    { q: 'What if I only have one data source?', a: "You'll still get useful flags — but cross-source agreement will be lower, telling you confidence is limited. Even one more source dramatically improves accuracy." },
  ];

  return (
    <div>
      <section style={{ padding: '80px 32px 60px', maxWidth: 720, margin: '0 auto' }}>
        <SectionLabel>How Red Flag works</SectionLabel>
        <h1 style={{ fontFamily: display, fontSize: 40, fontWeight: 700, color: P.text, marginBottom: 20, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
          The intelligence layer
          <br />
          your business is missing
        </h1>
        <p style={{ fontSize: 16, color: P.textMuted, lineHeight: 1.7, fontFamily: font }}>
          Most businesses sit on thousands of customer signals — tickets, reviews, survey responses, analytics — processing them in silos. Red Flag connects the dots to surface patterns no single source reveals.
        </p>
      </section>

      <section style={{ padding: '60px 32px', background: P.surface, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <SectionLabel>Core methodology</SectionLabel>
          <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 32, letterSpacing: '-0.02em' }}>
            One source tells a story. Multiple sources tell the truth.
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { title: 'Support tickets tell you what's breaking', desc: "But they're biased toward customers who complain. Silent churn never appears." },
              { title: 'Reviews tell you what drives perception', desc: 'But they skew extreme — the delighted and furious. The moderate middle disappears.' },
              { title: 'NPS data tells you who's at risk', desc: "But verbatims are brief and lack specifics. You know they're unhappy, not always why." },
              { title: 'Analytics tell you what's happening', desc: "But they can't tell you why. A step-3 drop-off shows the symptom, not the disease." },
            ].map((item, i) => (
              <div key={i} style={{ padding: '20px 24px', background: P.bg, border: `1px solid ${P.border}`, borderRadius: 8, animation: `fadeUp 0.5s ease ${0.1 + i * 0.08}s both` }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span style={{ color: P.red, fontSize: 8, paddingTop: 7 }}>◉</span>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 500, color: P.text, marginBottom: 6, fontFamily: font }}>{item.title}</h3>
                    <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.6, fontFamily: font }}>{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 32, padding: '20px 24px', border: `1px solid ${P.red}30`, borderRadius: 8, background: P.redSoft }}>
            <p style={{ fontSize: 14, color: P.text, lineHeight: 1.65, fontFamily: font }}>
              <strong style={{ color: P.red }}>Red Flag&apos;s value:</strong> When the same issue appears across tickets, reviews, NPS, <em>and</em> analytics — that&apos;s not noise, that&apos;s a pattern. We find those patterns, rank them, and tell you what to do.
            </p>
          </div>
        </div>
      </section>

      {/* Scoring */}
      <section style={{ padding: '60px 32px 80px', maxWidth: 720, margin: '0 auto' }}>
        <SectionLabel>Scoring framework</SectionLabel>
        <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 32, letterSpacing: '-0.02em' }}>Four dimensions of severity</h2>
        <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, marginBottom: 32, fontFamily: font }}>
          Every flag is scored 0–100 on four axes. The composite determines ranking — preventing recency bias, single-source inflation, and gut-feel prioritization.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { title: 'Cross-source agreement', desc: 'How many independent sources corroborate this? 4 sources &gt; 1 source.', score: 92 },
            { title: 'Severity', desc: 'Customer impact intensity — sentiment, escalation rate, churn correlation.', score: 85 },
            { title: 'Revenue leverage', desc: 'Money at stake — LTV impact, conversion suppression, referral drag.', score: 88 },
            { title: 'Recency', desc: 'Is this trending worse? Rising issues score higher.', score: 76 },
          ].map((d, i) => (
            <div key={i} style={{ padding: '20px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <h3 style={{ fontSize: 14, fontWeight: 500, color: P.text, fontFamily: font, flex: 1 }}>{d.title}</h3>
                <span style={{ fontFamily: mono, fontSize: 20, fontWeight: 600, color: d.score >= 85 ? P.red : d.score >= 75 ? P.warm : P.textMuted }}>{d.score}</span>
              </div>
              <p style={{ fontSize: 12, color: P.textMuted, lineHeight: 1.55, fontFamily: font }}>{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Data alignment */}
      <section style={{ padding: '60px 32px 80px', background: P.surface, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <SectionLabel>Data ingestion guide</SectionLabel>
          <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 16, letterSpacing: '-0.02em' }}>
            Aligned data in, truth out
          </h2>
          <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, marginBottom: 32, fontFamily: font }}>
            The biggest factor in scan quality is <strong style={{ color: P.text }}>temporal alignment</strong>. If your tickets are from Q1 but reviews from Q3, patterns may be seasonal artifacts.
          </p>
          <div style={{ border: `1px solid ${P.border}`, borderRadius: 8, overflow: 'hidden', marginBottom: 32 }}>
            <div style={{ padding: '14px 20px', background: P.bg, borderBottom: `1px solid ${P.border}`, fontFamily: mono, fontSize: 11, color: P.red, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Data alignment matrix</div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px 1fr', minWidth: 600, borderBottom: `1px solid ${P.border}`, padding: '8px 16px', background: P.bg }}>
                {['', 'Configuration', 'Signal', 'Conf.', 'When to use'].map((h) => (
                  <span key={h} style={{ fontSize: 9, fontFamily: mono, color: P.textDim, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
                ))}
              </div>
              {[
                { tier: 'S', config: 'Same month · 4+ sources', signal: 'Highest', confidence: '95%+', when: 'Monthly ops review, crisis response', color: P.red },
                { tier: 'A', config: 'Same month · 2–3 sources', signal: 'Strong', confidence: '80–95%', when: 'Routine monitoring, quarterly planning', color: P.red },
                { tier: 'B', config: 'Same quarter · 3+ sources', signal: 'Good', confidence: '65–80%', when: 'Strategic planning, annual reviews', color: P.warm },
                { tier: 'C', config: 'Same quarter · 1–2 sources', signal: 'Moderate', confidence: '50–65%', when: 'Hypothesis generation', color: P.warm },
                { tier: 'D', config: 'Mixed periods · any', signal: 'Low', confidence: '30–50%', when: 'Exploration only — don't action', color: P.textMuted },
                { tier: 'F', config: 'Different years · single', signal: 'Unreliable', confidence: '<30%', when: 'Not recommended', color: P.textDim },
              ].map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px 1fr', minWidth: 600, padding: '12px 16px', borderBottom: i < 5 ? `1px solid ${P.border}` : 'none', background: i === 0 ? P.redSoft : 'transparent' }}>
                  <span style={{ fontFamily: mono, fontSize: 14, fontWeight: 700, color: r.color }}>{r.tier}</span>
                  <span style={{ fontSize: 13, color: P.text, fontFamily: font }}>{r.config}</span>
                  <span style={{ fontSize: 12, color: r.color, fontFamily: mono, fontWeight: 600 }}>{r.signal}</span>
                  <span style={{ fontSize: 12, color: P.textMuted, fontFamily: mono }}>{r.confidence}</span>
                  <span style={{ fontSize: 12, color: P.textMuted, fontFamily: font }}>{r.when}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { title: 'Best practices', color: P.red, items: ['Export all sources for the same date range', 'Include 2+ distinct source types', 'Run scans monthly at consistent intervals', 'Label data clearly — we parse filenames'] },
              { title: 'Common mistakes', color: P.warm, items: ['Mixing data from different years', 'Using only one source type', 'Ignoring recency — stale data = stale flags', 'Cherry-picking good periods'] },
            ].map((col) => (
              <div key={col.title} style={{ padding: '20px', background: P.bg, border: `1px solid ${P.border}`, borderRadius: 8 }}>
                <h3 style={{ fontSize: 12, fontFamily: mono, color: col.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>{col.title}</h3>
                {col.items.map((t, i) => (
                  <div key={i} style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.6, paddingLeft: 12, borderLeft: `2px solid ${col.color}30`, marginBottom: 8, fontFamily: font }}>{t}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracking preview */}
      <section style={{ padding: '60px 32px 80px', maxWidth: 720, margin: '0 auto' }}>
        <SectionLabel>Longitudinal tracking</SectionLabel>
        <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 16, letterSpacing: '-0.02em' }}>A scan is a snapshot. Tracking tells the story.</h2>
        <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, marginBottom: 24, fontFamily: font }}>
          Multiple scans over time tell you whether you&apos;re winning. Red Flag tracks how flags evolve — what&apos;s resolving, what&apos;s worsening, whether your actions moved the needle.
        </p>
        {[
          { label: 'Flag resolution tracking', desc: "Watch issues move from 'Immediate' to 'Resolved'. If they stall, you'll know." },
          { label: 'Score trend analysis', desc: 'Severity scores over 3, 6, 12-month windows. Getting better or worse?' },
          { label: 'New flag detection', desc: "Flags absent from previous scans tagged 'New' — emerging blind spots." },
          { label: 'Action impact correlation', desc: 'Link actions taken to score changes. Build a doing-to-measuring feedback loop.' },
        ].map((item, i) => (
          <div key={i} style={{ padding: '16px 20px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: P.red, marginTop: 7, flexShrink: 0 }} />
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 500, color: P.text, marginBottom: 4, fontFamily: font }}>{item.label}</h3>
              <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.55, fontFamily: font }}>{item.desc}</p>
            </div>
          </div>
        ))}
        <div style={{ marginTop: 24 }}>
          <Btn onClick={() => setPage('tracking')}>Explore tracking dashboard →</Btn>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: '60px 32px 80px', background: P.surface, borderTop: `1px solid ${P.border}`, borderBottom: `1px solid ${P.border}` }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <SectionLabel>FAQ</SectionLabel>
          <h2 style={{ fontFamily: display, fontSize: 28, fontWeight: 700, color: P.text, marginBottom: 32, letterSpacing: '-0.02em' }}>Questions</h2>
          {faqs.map((f, i) => (
            <div key={i} style={{ borderTop: `1px solid ${P.border}` }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: '100%', padding: '18px 0', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}>
                <span style={{ fontSize: 15, fontWeight: 500, color: P.text, fontFamily: font }}>{f.q}</span>
                <span style={{ fontSize: 18, color: P.textDim, fontFamily: mono, transform: openFaq === i ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s' }}>+</span>
              </button>
              {openFaq === i && (
                <div style={{ paddingBottom: 18, animation: 'fadeUp 0.3s ease both' }}>
                  <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.65, fontFamily: font }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer style={{ padding: '24px 32px', textAlign: 'center' }}>
        <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>red flag · surface what your business can&apos;t see</span>
      </footer>
    </div>
  );
}

// ════════════════════════════════════════
// PAGE: TRACKING
// ════════════════════════════════════════

const MOCK_SCANS = [
  {
    date: '2025-10', label: 'Oct 2025',
    flags: [
      { id: 'onboard-1', title: 'Setup friction eroding first-week confidence', score: 92, category: 'Retention', status: 'critical' },
      { id: 'trust-1', title: 'Trust gap between claims and proof', score: 88, category: 'Conversion', status: 'critical' },
      { id: 'support-1', title: 'Preventable support contacts creating cost', score: 81, category: 'CX', status: 'warning' },
      { id: 'price-1', title: 'Pricing perception limiting upsell', score: 78, category: 'Revenue', status: 'warning' },
      { id: 'comp-1', title: 'Competitor messaging shifting position', score: 72, category: 'Strategy', status: 'watch' },
    ],
  },
  {
    date: '2025-11', label: 'Nov 2025',
    flags: [
      { id: 'onboard-1', title: 'Setup friction eroding first-week confidence', score: 84, category: 'Retention', status: 'warning', delta: -8 },
      { id: 'trust-1', title: 'Trust gap between claims and proof', score: 79, category: 'Conversion', status: 'warning', delta: -9 },
      { id: 'support-1', title: 'Preventable support contacts creating cost', score: 82, category: 'CX', status: 'warning', delta: 1 },
      { id: 'price-1', title: 'Pricing perception limiting upsell', score: 75, category: 'Revenue', status: 'watch', delta: -3 },
      { id: 'mobile-1', title: 'Mobile experience lagging desktop', score: 86, category: 'Product', status: 'critical', isNew: true },
    ],
  },
  {
    date: '2025-12', label: 'Dec 2025',
    flags: [
      { id: 'mobile-1', title: 'Mobile experience lagging desktop', score: 88, category: 'Product', status: 'critical', delta: 2 },
      { id: 'ship-1', title: 'Shipping expectations misaligned', score: 84, category: 'CX', status: 'critical', isNew: true },
      { id: 'support-1', title: 'Preventable support contacts creating cost', score: 78, category: 'CX', status: 'warning', delta: -4 },
      { id: 'comp-1', title: 'Competitor messaging shifting position', score: 76, category: 'Strategy', status: 'warning', delta: 4 },
      { id: 'onboard-1', title: 'Setup friction eroding first-week confidence', score: 71, category: 'Retention', status: 'watch', delta: -13 },
    ],
  },
];

function TrackingPage({ setPage }) {
  const [selectedScan, setSelectedScan] = useState(2);
  const scan = MOCK_SCANS[selectedScan];

  const allFlagIds = useMemo(() => {
    const ids = new Set();
    MOCK_SCANS.forEach((s) => s.flags.forEach((f) => ids.add(f.id)));
    return Array.from(ids);
  }, []);

  const trendData = useMemo(() => {
    return allFlagIds.map((id) => {
      const points = MOCK_SCANS.map((s) => {
        const flag = s.flags.find((f) => f.id === id);
        return flag ? { date: s.label, score: flag.score, title: flag.title } : null;
      });
      const latest = points.filter(Boolean).pop();
      return { id, title: latest?.title || id, points };
    });
  }, [allFlagIds]);

  const statusColor = (s) => (s === 'critical' ? P.red : s === 'warning' ? P.warm : P.textMuted);

  return (
    <div>
      <section style={{ padding: '60px 32px 40px', maxWidth: 800, margin: '0 auto' }}>
        <SectionLabel>Tracking dashboard</SectionLabel>
        <h1 style={{ fontFamily: display, fontSize: 36, fontWeight: 700, color: P.text, marginBottom: 12, letterSpacing: '-0.03em' }}>Are you winning?</h1>
        <p style={{ fontSize: 14, color: P.textMuted, lineHeight: 1.65, marginBottom: 40, fontFamily: font }}>
          Track how your red flags evolve scan over scan. Demo data below — run monthly scans to populate your own timeline.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 40 }}>
          {MOCK_SCANS.map((s, i) => (
            <button key={i} onClick={() => setSelectedScan(i)} style={{ flex: 1, padding: '14px 16px', background: selectedScan === i ? P.surface : 'transparent', border: `1px solid ${selectedScan === i ? P.borderLight : P.border}`, borderRadius: 8, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
              <div style={{ fontFamily: mono, fontSize: 13, color: selectedScan === i ? P.text : P.textMuted, fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: P.textDim, marginTop: 4 }}>
                {s.flags.length} flags · avg {Math.round(s.flags.reduce((a, f) => a + f.score, 0) / s.flags.length)}
              </div>
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { label: 'Avg severity', value: Math.round(scan.flags.reduce((a, f) => a + f.score, 0) / scan.flags.length), color: P.text },
            { label: 'Critical', value: scan.flags.filter((f) => f.status === 'critical').length, color: P.red },
            { label: 'New flags', value: scan.flags.filter((f) => f.isNew).length, color: P.warm },
            { label: 'Improving', value: scan.flags.filter((f) => f.delta !== undefined && f.delta < 0).length, color: '#5CB85C' },
          ].map((m, i) => (
            <div key={i} style={{ padding: '16px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontFamily: mono, fontSize: 28, fontWeight: 600, color: m.color }}>{m.value}</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: P.textDim, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>{m.label}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: mono, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: P.textDim, marginBottom: 12 }}>Flags for {scan.label}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {scan.flags.map((flag, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, borderLeft: `3px solid ${statusColor(flag.status)}`, animation: `slideIn 0.4s ease ${i * 0.06}s both` }}>
                <span style={{ fontFamily: mono, fontSize: 11, color: P.textDim, width: 20 }}>{String(i + 1).padStart(2, '0')}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: P.text, fontFamily: font }}>{flag.title}</span>
                    {flag.isNew && <span style={{ fontSize: 9, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 6px', borderRadius: 3, background: P.warmDim, color: P.warm, border: `1px solid ${P.warm}40` }}>New</span>}
                  </div>
                  <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>{flag.category}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {flag.delta !== undefined && (
                    <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 600, color: flag.delta < 0 ? '#5CB85C' : flag.delta > 0 ? P.red : P.textDim }}>
                      {flag.delta > 0 ? '+' : ''}
                      {flag.delta}
                    </span>
                  )}
                  <ScoreRing score={flag.score} size={44} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: mono, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: P.textDim, marginBottom: 16 }}>Score trends over time</h3>
          <div style={{ border: `1px solid ${P.border}`, borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 80px 60px', padding: '10px 20px', background: P.bg, borderBottom: `1px solid ${P.border}` }}>
              <span style={{ fontSize: 9, fontFamily: mono, color: P.textDim, textTransform: 'uppercase' }}>Flag</span>
              {MOCK_SCANS.map((s) => (
                <span key={s.date} style={{ fontSize: 9, fontFamily: mono, color: P.textDim, textTransform: 'uppercase', textAlign: 'center' }}>{s.label}</span>
              ))}
              <span style={{ fontSize: 9, fontFamily: mono, color: P.textDim, textTransform: 'uppercase', textAlign: 'right' }}>Trend</span>
            </div>
            {trendData.map((t, i) => {
              const scores = t.points.filter(Boolean).map((p) => p.score);
              const trend = scores.length > 1 ? scores[scores.length - 1] - scores[0] : null;
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 80px 60px', padding: '12px 20px', borderBottom: i < trendData.length - 1 ? `1px solid ${P.border}` : 'none', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: P.text, fontFamily: font, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 12 }}>{t.title}</span>
                  {MOCK_SCANS.map((s, si) => {
                    const pt = t.points[si];
                    return (
                      <span key={si} style={{ textAlign: 'center', fontFamily: mono, fontSize: 13, fontWeight: 600, color: pt ? (pt.score >= 85 ? P.red : pt.score >= 75 ? P.warm : P.textMuted) : P.textDim }}>
                        {pt ? pt.score : '—'}
                      </span>
                    );
                  })}
                  <span style={{ textAlign: 'right', fontFamily: mono, fontSize: 12, fontWeight: 600, color: trend === null ? P.textDim : trend < 0 ? '#5CB85C' : trend > 0 ? P.red : P.textDim }}>
                    {trend !== null ? (trend > 0 ? `+${trend}` : `${trend}`) : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '24px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, marginBottom: 48 }}>
          <h3 style={{ fontFamily: mono, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: P.red, marginBottom: 12 }}>Trajectory analysis</h3>
          <p style={{ fontSize: 14, color: P.text, lineHeight: 1.65, marginBottom: 12, fontFamily: font }}>
            Over three months, setup friction dropped 21 points — your strongest improvement. The trust gap also trends down (−9 pts). However, a new critical mobile flag emerged, and competitor positioning is worsening.
          </p>
          <p style={{ fontSize: 13, color: P.textMuted, lineHeight: 1.6, fontFamily: font }}>
            Net assessment: <strong style={{ color: P.text }}>Progress on execution issues, losing ground on strategic ones.</strong> Consider shifting attention from improving operational flags to worsening market-position flags.
          </p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Btn onClick={() => setPage('analyze')}>Run a new scan →</Btn>
        </div>
      </section>
      <footer style={{ padding: '24px 32px', textAlign: 'center', borderTop: `1px solid ${P.border}` }}>
        <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>red flag · surface what your business can&apos;t see</span>
      </footer>
    </div>
  );
}

// ════════════════════════════════════════
// PAGE: ANALYSIS
// ════════════════════════════════════════

function AnalyzePage({ setPage }) {
  const [view, setView] = useState('intake');
  const [expanded, setExpanded] = useState(null);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [summary, setSummary] = useState('');
  const [form, setForm] = useState({ brandName: '', website: '', goal: '', context: '' });
  const [uploads, setUploads] = useState([]);
  const fileRef = useRef(null);
  const [dots, setDots] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (view !== 'loading') return;
    const i = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 400);
    return () => clearInterval(i);
  }, [view]);

  // Read uploaded files as text to send to API
  const handleFileChange = useCallback(async (e) => {
    const files = Array.from(e.target.files || []);
    const processed: UploadedFile[] = [];

    for (const file of files) {
      const entry: UploadedFile = { name: file.name, type: file.type };

      // Read text-based files so we can send content to the API
      if (
        file.type === 'text/csv' ||
        file.type === 'text/plain' ||
        file.name.endsWith('.csv') ||
        file.name.endsWith('.txt') ||
        file.name.endsWith('.tsv')
      ) {
        try {
          entry.content = await file.text();
          // Truncate very large files to ~50k chars to stay within token limits
          if (entry.content.length > 50000) {
            entry.content = entry.content.slice(0, 50000) + '\n\n[... truncated — file exceeded 50k characters]';
          }
        } catch {
          // If we can't read it, just send the filename
        }
      }

      processed.push(entry);
    }

    setUploads((prev) => [...prev, ...processed]);
  }, []);

  const analyze = async () => {
    setView('loading');
    setError('');

    try {
      const uploadSummary = uploads.map(u => u.content ? `--- ${u.name} ---\n${u.content}\n--- end ---` : `[${u.name}]`).join('\n');
      const prompt = `You are Red Flag, a business intelligence tool. Analyze the following brand and return exactly 5 ranked red flags. Brand: ${form.brandName}, Website: ${form.website}, Goal: ${form.goal}, Context: ${form.context}, Data: ${uploadSummary || 'None'}. Return ONLY valid JSON (no markdown) with shape: {"summary":"string","flags":[{"id":1,"title":"string","category":"string","owner":"string","horizon":"Immediate|Next quarter|Watch","score":85,"summary":"string","why":"string","actions":[{"title":"string","reason":"string"}],"evidence":["string"],"sources":[{"name":"string","rank":1,"mentions":"string","trend":"string"}],"breakdown":[{"label":"string","value":85}],"quotes":["string"]}]}. 3 actions, 3 evidence, 3-4 sources, 4 breakdown (Cross-source agreement, Severity, Revenue leverage, Recency), 3 quotes per flag. Scores 60-95. Be strategic, specific, brutally honest.`;
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
      });
      const raw = await res.json();
      const text = raw.content?.map(i => i.text || '').join('') || '';
      const data = JSON.parse(text.replace(/\`\`\`json|\`\`\`/g, '').trim());

      setFlags(data.flags);
      setSummary(data.summary);

      if (data._error) {
        setError(`Note: Fell back to demo data. API error: ${data._error}`);
      }
    } catch (err) {
      console.error('Analysis request failed:', err);
      setError('Could not reach the analysis API. Showing demo data.');
      // Import demo data dynamically
      setFlags([]);
      setSummary('Could not reach API. Please try again.');
    }

    setView('results');
  };

  if (view === 'intake') {
    return (
      <div style={{ padding: '60px 32px', maxWidth: 520, margin: '0 auto' }}>
        <SectionLabel>New scan</SectionLabel>
        <h1 style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: P.text, marginBottom: 8, letterSpacing: '-0.02em' }}>Run your analysis</h1>
        <p style={{ fontSize: 13, color: P.textMuted, marginBottom: 32, fontFamily: font }}>Feed us your brand context. The more data, the sharper the flags.</p>

        <div style={{ padding: '14px 18px', marginBottom: 24, background: P.redSoft, border: `1px solid ${P.red}20`, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ width: 4, height: 4, borderRadius: '50%', background: P.red, marginTop: 7, flexShrink: 0 }} />
          <p style={{ fontSize: 12, color: P.textMuted, lineHeight: 1.55, fontFamily: font, margin: 0 }}>
            <strong style={{ color: P.text }}>Data tip:</strong> For highest accuracy, upload sources from the same time period. Same-month data from 3+ sources gives the sharpest signal.{' '}
            <span onClick={() => setPage('learn')} style={{ color: P.red, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 2 }}>
              See the alignment guide
            </span>
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { key: 'brandName', label: 'Brand name', ph: 'Acme Co' },
            { key: 'website', label: 'Website', ph: 'https://acme.com' },
            { key: 'goal', label: 'What are you trying to improve?', ph: 'Reduce churn, improve conversion, increase NPS...' },
          ].map((f) => (
            <div key={f.key}>
              <label style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, display: 'block', marginBottom: 6 }}>{f.label}</label>
              <input
                value={form[f.key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                placeholder={f.ph}
                style={{ width: '100%', padding: '10px 14px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 6, color: P.text, fontSize: 14, fontFamily: font, outline: 'none', boxSizing: 'border-box' }}
                onFocus={(e) => (e.currentTarget.style.borderColor = P.borderLight)}
                onBlur={(e) => (e.currentTarget.style.borderColor = P.border)}
              />
            </div>
          ))}

          <div>
            <label style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, display: 'block', marginBottom: 6 }}>Additional context</label>
            <textarea
              value={form.context}
              onChange={(e) => setForm((prev) => ({ ...prev, context: e.target.value }))}
              placeholder="Paste survey data, KPIs, challenges..."
              rows={4}
              style={{ width: '100%', padding: '10px 14px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 6, color: P.text, fontSize: 14, fontFamily: font, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = P.borderLight)}
              onBlur={(e) => (e.currentTarget.style.borderColor = P.border)}
            />
          </div>

          <div>
            <input ref={fileRef} type="file" multiple accept=".csv,.txt,.tsv,.pdf,.xlsx" style={{ display: 'none' }} onChange={handleFileChange} />
            <button onClick={() => fileRef.current?.click()} style={{ width: '100%', padding: '10px', background: 'transparent', border: `1px dashed ${P.border}`, borderRadius: 6, color: P.textDim, fontSize: 12, fontFamily: mono, cursor: 'pointer' }}>
              + Drop files (CSV, PDF, XLSX)
            </button>
            {uploads.length > 0 && (
              <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {uploads.map((u, i) => (
                  <span key={i} style={{ fontSize: 11, fontFamily: mono, color: P.textMuted, background: P.surface, padding: '3px 8px', borderRadius: 3, border: `1px solid ${P.border}` }}>
                    {u.name}
                    {u.content && <span style={{ color: P.red, marginLeft: 4 }}>✓</span>}
                    <span onClick={() => setUploads((prev) => prev.filter((_, j) => j !== i))} style={{ marginLeft: 6, cursor: 'pointer', color: P.textDim }}>
                      ×
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <Btn onClick={analyze} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
            Run analysis
          </Btn>
          <p style={{ fontSize: 11, color: P.textDim, textAlign: 'center', fontFamily: font }}>No data? Hit run to see a demo analysis.</p>
        </div>
      </div>
    );
  }

  if (view === 'loading') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 8, height: 28, background: P.red, borderRadius: 2, marginBottom: 24, animation: 'glow 2s ease-in-out infinite' }} />
        <div style={{ fontSize: 14, color: P.textMuted, fontFamily: mono }}>Scanning for red flags{dots}</div>
      </div>
    );
  }

  // Results
  return (
    <div style={{ padding: '40px 32px 60px', maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <SectionLabel>Scan results</SectionLabel>
          <h2 style={{ fontFamily: display, fontSize: 26, fontWeight: 700, color: P.text, letterSpacing: '-0.02em' }}>{form.brandName ? `${form.brandName} analysis` : 'Demo analysis'}</h2>
        </div>
        <Btn variant="ghost" onClick={() => { setView('intake'); setExpanded(null); setError(''); }} style={{ fontSize: 11, padding: '6px 14px' }}>
          New scan
        </Btn>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: P.warmDim, border: `1px solid ${P.warm}40`, borderRadius: 6, marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: P.warm, fontFamily: mono, margin: 0 }}>{error}</p>
        </div>
      )}

      {summary && (
        <div style={{ padding: '16px 20px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, marginBottom: 24 }}>
          <div style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', color: P.textDim, marginBottom: 6 }}>Executive summary</div>
          <p style={{ fontSize: 14, color: P.text, margin: 0, lineHeight: 1.5, fontFamily: font }}>{summary}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Flags', value: flags.length },
          { label: 'Immediate', value: flags.filter((f) => f.horizon === 'Immediate').length },
          { label: 'Avg score', value: flags.length > 0 ? Math.round(flags.reduce((a, f) => a + f.score, 0) / flags.length) : 0 },
        ].map((s) => (
          <div key={s.label} style={{ padding: '10px 16px', background: P.surface, border: `1px solid ${P.border}`, borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18, fontWeight: 600, color: P.text, fontFamily: mono }}>{s.value}</span>
            <span style={{ fontSize: 10, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.08em', color: P.textDim }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {flags.map((flag, i) => (
          <FlagCard key={flag.id} flag={flag} index={i} isExpanded={expanded === flag.id} onClick={() => setExpanded(expanded === flag.id ? null : flag.id)} />
        ))}
      </div>

      <div style={{ marginTop: 32, textAlign: 'center' }}>
        <span style={{ fontSize: 11, color: P.textDim, fontFamily: mono }}>red flag · surface what your business can&apos;t see</span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// APP SHELL
// ════════════════════════════════════════

export default function RedFlagApp() {
  const [page, setPage] = useState('home');
  const changePage = useCallback((p) => {
    setPage(p);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: P.bg }}>
      <Nav page={page} setPage={changePage} />
      {page === 'home' && <HomePage setPage={changePage} />}
      {page === 'learn' && <LearnPage setPage={changePage} />}
      {page === 'tracking' && <TrackingPage setPage={changePage} />}
      {page === 'analyze' && <AnalyzePage setPage={changePage} />}
    </div>
  );
}
