import React, { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
  BarElement, RadialLinearScale, PointElement, LineElement, Filler
} from 'chart.js';
import { Doughnut, Bar, Radar } from 'react-chartjs-2';
import {
  PARTIES_DATA, MODELS, FEATURES, CORR,
  HISTORY_YEARS, WINNERS_MAP, DMK_VOTES, AIADMK_VOTES, WIN_RATES
} from './data';

ChartJS.register(
  ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
  BarElement, RadialLinearScale, PointElement, LineElement, Filler
);

// ─── CSS-in-JS styles ──────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,700;1,9..144,400&family=DM+Mono:wght@400;500&family=Tiro+Tamil&display=swap');

  :root {
    --bg:       #07070d;
    --bg2:      #0d0d1a;
    --bg3:      #12121f;
    --border:   rgba(255,255,255,0.07);
    --text:     #e8e4dc;
    --muted:    #8a8499;
    --faint:    #3a3650;
    --dmk:      #E84B3A;
    --aiadmk:   #2563EB;
    --tvk:      #7C3AED;
    --bjp:      #EA580C;
    --pmk:      #059669;
    --ammk:     #D97706;
    --dmdk:     #6B7280;
    --mnm:      #DB2777;
    --gold:     #c9a84c;
    --mono: 'DM Mono', monospace;
    --serif: 'Fraunces', Georgia, serif;
    --tamil: 'Tiro Tamil', serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--mono);
    -webkit-font-smoothing: antialiased;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes scanline {
    0%   { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }
  @keyframes barGrow {
    from { width: 0 !important; }
  }
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 12px rgba(232,75,58,0.3); }
    50%       { box-shadow: 0 0 28px rgba(232,75,58,0.6); }
  }

  .app-wrap {
    min-height: 100vh;
    background: var(--bg);
    position: relative;
    overflow: hidden;
  }

  /* Noise texture overlay */
  .app-wrap::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    opacity: 0.25;
    pointer-events: none;
    z-index: 0;
  }

  /* Scanline */
  .app-wrap::after {
    content: '';
    position: fixed;
    left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, rgba(232,75,58,0.08), transparent);
    animation: scanline 8s linear infinite;
    pointer-events: none;
    z-index: 1;
  }

  .grid-bg {
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none;
    z-index: 0;
  }

  .content {
    position: relative;
    z-index: 2;
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 20px 60px;
  }

  /* ── HERO ── */
  .hero {
    padding: 60px 0 40px;
    animation: fadeUp 0.8s ease both;
  }
  .hero-eyebrow {
    font-size: 11px;
    letter-spacing: 0.2em;
    color: var(--dmk);
    text-transform: uppercase;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hero-eyebrow::before {
    content: '';
    width: 24px; height: 1px;
    background: var(--dmk);
  }
  .hero-title {
    font-family: var(--serif);
    font-size: clamp(36px, 6vw, 72px);
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: var(--text);
    margin-bottom: 12px;
  }
  .hero-title em {
    font-style: italic;
    font-weight: 300;
    color: var(--muted);
  }
  .hero-title .tamil {
    font-family: var(--tamil);
    font-size: 0.65em;
    vertical-align: middle;
    color: var(--dmk);
    margin-left: 8px;
  }
  .hero-sub {
    font-size: 13px;
    color: var(--muted);
    margin-bottom: 32px;
    max-width: 560px;
    line-height: 1.7;
  }

  /* ── KPI BAND ── */
  .kpi-band {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 40px;
    animation: fadeUp 0.9s ease 0.1s both;
  }
  .kpi {
    background: var(--bg2);
    padding: 20px 24px;
    transition: background 0.2s;
    position: relative;
    overflow: hidden;
  }
  .kpi:hover { background: var(--bg3); }
  .kpi:first-child { animation: glow 3s ease infinite; }
  .kpi-label {
    font-size: 10px;
    letter-spacing: 0.15em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .kpi-value {
    font-family: var(--serif);
    font-size: 32px;
    font-weight: 700;
    line-height: 1;
    margin-bottom: 4px;
  }
  .kpi-note {
    font-size: 11px;
    color: var(--muted);
  }

  /* ── TABS ── */
  .tab-nav {
    display: flex;
    gap: 0;
    border-bottom: 1px solid var(--border);
    margin-bottom: 36px;
    overflow-x: auto;
    scrollbar-width: none;
    animation: fadeUp 0.9s ease 0.15s both;
  }
  .tab-nav::-webkit-scrollbar { display: none; }
  .tab-btn {
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--muted);
    font-family: var(--mono);
    font-size: 12px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 12px 20px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s;
    margin-bottom: -1px;
  }
  .tab-btn:hover { color: var(--text); }
  .tab-btn.active {
    color: var(--text);
    border-bottom-color: var(--dmk);
  }

  /* ── SECTION ── */
  .section-title {
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .section-title::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  /* ── PARTY BARS ── */
  .party-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 36px;
  }
  .party-row {
    display: grid;
    grid-template-columns: 80px 1fr 60px;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    padding: 4px 0;
    border-radius: 4px;
    transition: all 0.15s;
  }
  .party-row:hover { opacity: 0.85; }
  .party-row:hover .p-name { color: var(--text); }
  .p-name {
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
    text-align: right;
    transition: color 0.15s;
    white-space: nowrap;
  }
  .p-name.winner { color: var(--text); }
  .p-track {
    height: 32px;
    background: var(--bg3);
    border-radius: 4px;
    overflow: hidden;
    position: relative;
  }
  .p-fill {
    height: 100%;
    border-radius: 4px;
    display: flex;
    align-items: center;
    padding: 0 10px;
    width: 0;
    transition: width 1s cubic-bezier(0.22,1,0.36,1);
    position: relative;
  }
  .p-fill::after {
    content: '';
    position: absolute;
    right: 0; top: 0; bottom: 0;
    width: 1px;
    background: rgba(255,255,255,0.3);
  }
  .p-bar-label {
    font-size: 11px;
    color: rgba(255,255,255,0.9);
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.3s 0.8s;
  }
  .p-bar-label.show { opacity: 1; }
  .p-pct {
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
    text-align: right;
  }
  .winner-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    letter-spacing: 0.1em;
    background: rgba(232,75,58,0.12);
    color: var(--dmk);
    border: 1px solid rgba(232,75,58,0.3);
    border-radius: 3px;
    padding: 1px 6px;
    margin-left: 6px;
    text-transform: uppercase;
  }

  /* ── DONUT WRAPPER ── */
  .donut-section {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 36px;
  }
  @media(max-width: 640px) { .donut-section { grid-template-columns: 1fr; } }
  .chart-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
  }
  .chart-card-title {
    font-size: 10px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 20px;
  }
  .donut-wrap {
    position: relative;
    height: 220px;
  }
  .donut-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .donut-center-val {
    font-family: var(--serif);
    font-size: 28px;
    font-weight: 700;
    color: var(--dmk);
    line-height: 1;
  }
  .donut-center-lbl {
    font-size: 10px;
    color: var(--muted);
    letter-spacing: 0.1em;
    margin-top: 4px;
  }

  /* Legend */
  .legend {
    display: flex;
    flex-direction: column;
    gap: 10px;
    justify-content: center;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--muted);
  }
  .legend-dot {
    width: 8px; height: 8px;
    border-radius: 2px;
    flex-shrink: 0;
  }
  .legend-pct {
    margin-left: auto;
    color: var(--text);
    font-weight: 500;
  }

  /* ── PARTY DETAIL TAB ── */
  .party-select-wrap {
    margin-bottom: 24px;
  }
  .party-select {
    width: 100%;
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    font-family: var(--mono);
    font-size: 13px;
    padding: 12px 16px;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238a8499' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
  }
  .party-select:focus { border-color: var(--dmk); }

  .detail-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
  }
  .detail-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border);
  }
  .detail-swatch {
    width: 4px;
    height: 48px;
    border-radius: 2px;
    flex-shrink: 0;
  }
  .detail-name {
    font-family: var(--serif);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
  }
  .detail-full {
    font-size: 12px;
    color: var(--muted);
    margin-top: 2px;
  }
  .detail-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 16px;
  }
  .detail-item {}
  .detail-item-label {
    font-size: 10px;
    letter-spacing: 0.1em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  .detail-item-value {
    font-size: 18px;
    font-weight: 500;
    color: var(--text);
    font-family: var(--serif);
  }

  .radar-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
  }
  .radar-wrap {
    position: relative;
    height: 320px;
    max-width: 400px;
    margin: 0 auto;
  }

  /* ── FEATURES TAB ── */
  .feature-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
    margin-bottom: 36px;
  }
  .feature-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 16px 18px;
    transition: border-color 0.2s, transform 0.2s;
  }
  .feature-card:hover {
    border-color: var(--faint);
    transform: translateY(-2px);
  }
  .feat-rank {
    font-size: 10px;
    color: var(--muted);
    letter-spacing: 0.1em;
    margin-bottom: 6px;
  }
  .feat-name {
    font-size: 12px;
    color: var(--text);
    line-height: 1.4;
    margin-bottom: 10px;
    min-height: 32px;
  }
  .feat-track {
    height: 3px;
    background: var(--bg3);
    border-radius: 2px;
    margin-bottom: 6px;
  }
  .feat-fill {
    height: 100%;
    border-radius: 2px;
    background: var(--dmk);
  }
  .feat-score {
    font-size: 11px;
    color: var(--muted);
  }

  /* ── MODELS TAB ── */
  .model-table-wrap {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 24px;
  }
  .model-table {
    width: 100%;
    border-collapse: collapse;
  }
  .model-table th {
    font-size: 10px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    padding: 14px 20px;
    text-align: left;
    border-bottom: 1px solid var(--border);
    background: var(--bg3);
    font-weight: 400;
  }
  .model-table td {
    font-size: 13px;
    padding: 14px 20px;
    border-bottom: 1px solid var(--border);
    color: var(--text);
  }
  .model-table tr:last-child td { border-bottom: none; }
  .model-table tr:hover td { background: var(--bg3); }
  .model-table tr.best-row td { color: var(--text); }
  .model-table tr.best-row td:first-child { color: var(--dmk); }

  .pill {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
  }
  .pill-red { background: rgba(232,75,58,0.12); color: var(--dmk); border: 1px solid rgba(232,75,58,0.25); }
  .pill-green { background: rgba(5,150,105,0.12); color: #059669; border: 1px solid rgba(5,150,105,0.25); }

  .params-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
  }
  .params-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 16px;
  }
  .param-item {}
  .param-label { font-size: 10px; color: var(--muted); letter-spacing: 0.1em; margin-bottom: 4px; }
  .param-value { font-family: var(--serif); font-size: 22px; font-weight: 700; color: var(--text); }

  .caveat-card {
    background: rgba(232,75,58,0.04);
    border: 1px solid rgba(232,75,58,0.15);
    border-radius: 12px;
    padding: 20px 24px;
    margin-bottom: 16px;
  }
  .caveat-title {
    font-size: 11px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--dmk);
    margin-bottom: 10px;
  }
  .caveat-text {
    font-size: 13px;
    color: var(--muted);
    line-height: 1.7;
  }
  .caveat-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .caveat-list li {
    display: flex;
    gap: 10px;
    font-size: 13px;
    color: var(--muted);
    line-height: 1.6;
  }
  .caveat-num {
    color: var(--faint);
    flex-shrink: 0;
    font-size: 11px;
    margin-top: 1px;
  }

  /* ── HISTORY TAB ── */
  .history-chart-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
  }
  .history-chart-wrap {
    position: relative;
    height: 260px;
  }

  /* ── FOOTER ── */
  .footer {
    margin-top: 60px;
    padding: 24px 0;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }
  .footer-left {
    font-size: 11px;
    color: var(--muted);
    line-height: 1.6;
  }
  .footer-right {
    font-size: 11px;
    color: var(--faint);
  }

  /* ── LIVE INDICATOR ── */
  .live-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--dmk);
    display: inline-block;
    animation: pulse 1.5s ease infinite;
    margin-right: 6px;
  }

  /* ── DIVIDER ── */
  .divider {
    height: 1px;
    background: var(--border);
    margin: 32px 0;
  }

  @media (max-width: 600px) {
    .hero { padding: 36px 0 28px; }
    .kpi-value { font-size: 24px; }
    .tab-btn { padding: 10px 14px; font-size: 11px; }
    .party-row { grid-template-columns: 64px 1fr 48px; }
  }
`;

// ─── Animated Party Bar ──────────────────────────────────────────────────────
function PartyBar({ party, maxPct, onClickParty }) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const fillPct = (party.pct / maxPct * 100).toFixed(1);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="party-row" onClick={() => onClickParty(party.name)} title={party.full}>
      <div className={`p-name ${party.name === 'DMK' ? 'winner' : ''}`}>
        {party.name}
        {party.name === 'DMK' && <span className="winner-chip">★ win</span>}
      </div>
      <div className="p-track">
        <div
          ref={ref}
          className="p-fill"
          style={{
            width: loaded ? `${fillPct}%` : '0%',
            background: `linear-gradient(90deg, ${party.color}cc, ${party.color})`
          }}
        >
          <span className={`p-bar-label ${loaded ? 'show' : ''}`}>{party.pct.toFixed(1)}%</span>
        </div>
      </div>
      <div className="p-pct">{party.pct.toFixed(1)}%</div>
    </div>
  );
}

// ─── Tab: Predictions ───────────────────────────────────────────────────────
function PredictionsTab({ onClickParty }) {
  const maxPct = PARTIES_DATA[0].pct;

  const donutData = {
    labels: PARTIES_DATA.map(p => p.name),
    datasets: [{
      data: PARTIES_DATA.map(p => p.pct),
      backgroundColor: PARTIES_DATA.map(p => p.color + 'dd'),
      borderWidth: 2,
      borderColor: '#07070d',
      hoverOffset: 10,
    }]
  };

  const donutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#12121f',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#e8e4dc',
        bodyColor: '#8a8499',
        callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed.toFixed(1)}%` }
      }
    }
  };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      <div className="section-title">Win probability — all parties</div>
      <div className="party-list">
        {PARTIES_DATA.map(p => (
          <PartyBar key={p.name} party={p} maxPct={maxPct} onClickParty={onClickParty} />
        ))}
      </div>

      <div className="donut-section">
        <div className="chart-card">
          <div className="chart-card-title">Distribution view</div>
          <div className="donut-wrap">
            <Doughnut data={donutData} options={donutOpts} />
            <div className="donut-center">
              <div className="donut-center-val">49.5%</div>
              <div className="donut-center-lbl">DMK</div>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-title">Party legend</div>
          <div className="legend">
            {PARTIES_DATA.map(p => (
              <div key={p.name} className="legend-item">
                <div className="legend-dot" style={{ background: p.color }} />
                <span>{p.name}</span>
                {p.name === 'DMK' && <span className="winner-chip" style={{ fontSize: 9 }}>incumbent</span>}
                <span className="legend-pct">{p.pct.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Party Detail ───────────────────────────────────────────────────────
function PartyDetailTab({ selectedParty, setSelectedParty }) {
  const p = PARTIES_DATA.find(x => x.name === selectedParty) || PARTIES_DATA[0];

  const radarData = {
    labels: ['Vote Share', 'Alliance', 'Anti-incumb (inv)', 'Social Media', 'Media Cov.', 'Caste Factor', 'Campaign Spend'],
    datasets: [{
      label: p.name,
      data: [
        +(p.vote / 55 * 100).toFixed(1),
        +(p.alliance * 100).toFixed(1),
        +((1 - p.anti) * 100).toFixed(1),
        +(p.social * 100).toFixed(1),
        +(p.media * 100).toFixed(1),
        +(p.caste * 100).toFixed(1),
        +(p.spend * 100).toFixed(1),
      ],
      fill: true,
      backgroundColor: p.color + '22',
      borderColor: p.color,
      borderWidth: 2,
      pointBackgroundColor: p.color,
      pointRadius: 5,
    }]
  };

  const radarOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#12121f',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#e8e4dc',
        bodyColor: '#8a8499',
      }
    },
    scales: {
      r: {
        min: 0, max: 100,
        grid: { color: 'rgba(255,255,255,0.06)' },
        angleLines: { color: 'rgba(255,255,255,0.06)' },
        pointLabels: { color: '#8a8499', font: { size: 10, family: "'DM Mono', monospace" } },
        ticks: { display: false }
      }
    }
  };

  const age = 2026 - p.founded;

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      <div className="party-select-wrap">
        <select
          className="party-select"
          value={selectedParty}
          onChange={e => setSelectedParty(e.target.value)}
        >
          {PARTIES_DATA.map(p => (
            <option key={p.name} value={p.name}>{p.name} — {p.full}</option>
          ))}
        </select>
      </div>

      <div className="detail-card">
        <div className="detail-header">
          <div className="detail-swatch" style={{ background: p.color }} />
          <div>
            <div className="detail-name" style={{ color: p.color }}>
              {p.name}
              {p.name === 'DMK' && <span className="winner-chip" style={{ fontSize: 10, marginLeft: 10 }}>★ predicted winner</span>}
            </div>
            <div className="detail-full">{p.full}</div>
          </div>
        </div>
        <div className="detail-grid">
          {[
            { label: 'Win probability', value: `${p.pct.toFixed(2)}%`, color: p.color },
            { label: 'Vote share est.', value: `${p.vote}%` },
            { label: 'Alliance bonus', value: p.alliance.toFixed(2) },
            { label: 'Anti-incumbency', value: p.anti.toFixed(2) },
            { label: 'Social media idx', value: p.social.toFixed(2) },
            { label: 'Media coverage', value: p.media.toFixed(2) },
            { label: 'Caste factor', value: p.caste.toFixed(2) },
            { label: 'Welfare schemes', value: p.welfare },
            { label: 'Candidate rep.', value: `${p.cand.toFixed(1)}/10` },
            { label: 'Campaign spend', value: p.spend.toFixed(2) },
            { label: 'Founded', value: p.founded },
            { label: 'Party age (2026)', value: `${age} yrs` },
          ].map((item, i) => (
            <div key={i} className="detail-item">
              <div className="detail-item-label">{item.label}</div>
              <div className="detail-item-value" style={item.color ? { color: item.color } : {}}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="radar-card">
        <div className="chart-card-title">Radar — key factor scores</div>
        <div className="radar-wrap">
          <Radar key={selectedParty} data={radarData} options={radarOpts} />
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Feature Importance ─────────────────────────────────────────────────
function FeaturesTab() {
  const maxScore = FEATURES[0].score;

  const corrData = {
    labels: CORR.map(c => c.name),
    datasets: [{
      data: CORR.map(c => c.r),
      backgroundColor: CORR.map(c => c.r > 0.5 ? '#E84B3Acc' : c.r > 0.1 ? '#EA580Ccc' : '#6B7280cc'),
      borderWidth: 0,
      borderRadius: 3,
    }]
  };

  const corrOpts = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#12121f',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#e8e4dc',
        bodyColor: '#8a8499',
        callbacks: { label: c => ` r = ${c.parsed.x.toFixed(4)}` }
      }
    },
    scales: {
      x: {
        min: -0.2, max: 1.0,
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8a8499', font: { size: 11 }, callback: v => v.toFixed(1) }
      },
      y: {
        grid: { display: false },
        ticks: { color: '#8a8499', font: { size: 11, family: "'DM Mono', monospace" } }
      }
    }
  };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      <div className="section-title">Random forest — top 10 feature importances</div>
      <div className="feature-grid">
        {FEATURES.map((f, i) => (
          <div key={i} className="feature-card">
            <div className="feat-rank">#{i + 1}</div>
            <div className="feat-name">{f.name}</div>
            <div className="feat-track">
              <div className="feat-fill" style={{ width: `${(f.score / maxScore * 100).toFixed(0)}%` }} />
            </div>
            <div className="feat-score">{f.score.toFixed(4)}</div>
          </div>
        ))}
      </div>

      <div className="divider" />
      <div className="section-title">Correlation with winning (point-biserial r)</div>
      <div className="history-chart-card">
        <div style={{ position: 'relative', height: 340 }}>
          <Bar data={corrData} options={corrOpts} />
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Models ─────────────────────────────────────────────────────────────
function ModelsTab() {
  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      <div className="section-title">All models — CV AUC and test accuracy</div>
      <div className="model-table-wrap">
        <table className="model-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>CV AUC</th>
              <th>Test AUC</th>
              <th>Test Acc</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {MODELS.map((m, i) => (
              <tr key={i} className={m.best ? 'best-row' : ''}>
                <td style={{ fontWeight: m.best ? 500 : 400 }}>{m.name}</td>
                <td>{m.cv}</td>
                <td><span className="pill pill-red">{m.testAuc}</span></td>
                <td>{m.testAcc}</td>
                <td>
                  <span className={`pill ${m.best ? 'pill-red' : 'pill-green'}`}>
                    {m.best ? 'Best single' : m.name.includes('Ensemble') ? 'Voting' : 'Trained'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divider" />
      <div className="section-title">XGBoost best hyperparameters</div>
      <div className="params-card">
        <div className="params-grid">
          {[
            { label: 'learning_rate', value: '0.03' },
            { label: 'max_depth', value: '4' },
            { label: 'n_estimators', value: '200' },
            { label: 'subsample', value: '0.8' },
            { label: 'Best CV AUC', value: '1.0000' },
            { label: 'Tuned Test AUC', value: '1.0000' },
          ].map((p, i) => (
            <div key={i} className="param-item">
              <div className="param-label">{p.label}</div>
              <div className="param-value">{p.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="caveat-card">
        <div className="caveat-title">Why AUC = 1.0 everywhere?</div>
        <div className="caveat-text">
          With only ~101 synthetic rows and very strong label-leaking features (vote_share, welfare_scheme),
          all models achieve perfect separation. This is a <strong style={{ color: '#e8e4dc' }}>data artifact</strong>,
          not a sign the model generalises well to real elections. Real-world accuracy will be substantially lower.
          Replace synthetic data with actual ECI/TCPD CSVs to get meaningful metrics.
        </div>
      </div>
    </div>
  );
}

// ─── Tab: History ─────────────────────────────────────────────────────────────
function HistoryTab() {
  const histData = {
    labels: HISTORY_YEARS.map(y => [String(y), '★ ' + WINNERS_MAP[y]]),
    datasets: [
      {
        label: 'DMK vote share %',
        data: DMK_VOTES,
        backgroundColor: '#E84B3Acc',
        borderRadius: 3,
        borderWidth: 0,
      },
      {
        label: 'AIADMK vote share %',
        data: AIADMK_VOTES,
        backgroundColor: '#2563EBcc',
        borderRadius: 3,
        borderWidth: 0,
      }
    ]
  };

  const histOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#12121f',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#e8e4dc',
        bodyColor: '#8a8499',
        callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.y}%` }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#8a8499', font: { size: 10 } } },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8a8499', font: { size: 11 }, callback: v => v + '%' },
        max: 50
      }
    }
  };

  const winRateData = {
    labels: WIN_RATES.map(w => w.name),
    datasets: [{
      data: WIN_RATES.map(w => w.rate),
      backgroundColor: WIN_RATES.map(w => w.rate > 0.3 ? '#059669cc' : w.rate > 0.1 ? '#EA580Ccc' : '#3a365088'),
      borderRadius: 3,
      borderWidth: 0,
    }]
  };

  const winRateOpts = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#12121f',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: '#e8e4dc',
        bodyColor: '#8a8499',
        callbacks: { label: c => ` ${(c.parsed.x * 100).toFixed(0)}% win rate` }
      }
    },
    scales: {
      x: {
        max: 0.7,
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8a8499', font: { size: 11 }, callback: v => (v * 100).toFixed(0) + '%' }
      },
      y: {
        grid: { display: false },
        ticks: { color: '#8a8499', font: { size: 11, family: "'DM Mono', monospace" } }
      }
    }
  };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      <div className="section-title">Historical TN election winners — 1977 to 2021</div>
      <div className="legend" style={{ flexDirection: 'row', gap: 20, marginBottom: 16 }}>
        <div className="legend-item"><div className="legend-dot" style={{ background: '#E84B3A' }} />DMK (vote share)</div>
        <div className="legend-item"><div className="legend-dot" style={{ background: '#2563EB' }} />AIADMK (vote share)</div>
      </div>
      <div className="history-chart-card">
        <div className="history-chart-wrap">
          <Bar data={histData} options={histOpts} />
        </div>
      </div>

      <div className="divider" />
      <div className="section-title">Historical win rate by party (1977–2021)</div>
      <div className="history-chart-card">
        <div style={{ position: 'relative', height: Math.max(WIN_RATES.length * 30 + 60, 260) }}>
          <Bar data={winRateData} options={winRateOpts} />
        </div>
      </div>

      <div className="divider" />
      <div className="caveat-card">
        <div className="caveat-title">Important caveats</div>
        <ul className="caveat-list">
          {[
            'Synthetic data — no real per-constituency ECI dataset is embedded. Features are simulated from reported aggregate figures.',
            'Small sample — only 11 election cycles × 15 parties ≈ 120 rows. ML models overfit easily.',
            'TVK uncertainty — zero electoral history. Inputs are analyst estimates only.',
            'No coalition math — model predicts probability of a party leading, not seat-by-seat arithmetic.',
          ].map((c, i) => (
            <li key={i}>
              <span className="caveat-num">0{i + 1}</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'predictions', label: 'Predictions' },
  { id: 'parties',     label: 'Party Detail' },
  { id: 'features',    label: 'Feature Importance' },
  { id: 'models',      label: 'Model Performance' },
  { id: 'history',     label: 'Historical Wins' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('predictions');
  const [selectedParty, setSelectedParty] = useState('DMK');

  function handleClickParty(name) {
    setSelectedParty(name);
    setActiveTab('parties');
  }

  return (
    <>
      <style>{css}</style>
      <div className="app-wrap">
        <div className="grid-bg" />
        <div className="content">

          {/* ── Hero ── */}
          <header className="hero">
            <div className="hero-eyebrow">
              <span className="live-dot" />
              ML Prediction Model · Tamil Nadu Assembly
            </div>
            <h1 className="hero-title">
              2026 Election<br />
              <em>Win Probability</em>
              <span className="tamil">தேர்தல்</span>
            </h1>
            <p className="hero-sub">
              Ensemble · XGBoost · Random Forest · Logistic Regression<br />
              Trained on 1977–2021 Tamil Nadu election data
            </p>
          </header>

          {/* ── KPI Band ── */}
          <div className="kpi-band">
            <div className="kpi">
              <div className="kpi-label">Predicted Winner</div>
              <div className="kpi-value" style={{ color: '#E84B3A' }}>DMK</div>
              <div className="kpi-note">Dravida Munnetra Kazhagam</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Win Probability</div>
              <div className="kpi-value">49.5%</div>
              <div className="kpi-note">Ensemble model output</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Model Test AUC</div>
              <div className="kpi-value">1.000</div>
              <div className="kpi-note">Perfect separation (synthetic)</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Parties Analysed</div>
              <div className="kpi-value">8</div>
              <div className="kpi-note">Major parties + alliances</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Key Feature</div>
              <div className="kpi-value" style={{ fontSize: 18, paddingTop: 6 }}>Vote × Alliance</div>
              <div className="kpi-note">Importance: 14.87%</div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <nav className="tab-nav">
            {TABS.map(t => (
              <button
                key={t.id}
                className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {/* ── Tab Content ── */}
          {activeTab === 'predictions' && <PredictionsTab onClickParty={handleClickParty} />}
          {activeTab === 'parties'     && <PartyDetailTab selectedParty={selectedParty} setSelectedParty={setSelectedParty} />}
          {activeTab === 'features'    && <FeaturesTab />}
          {activeTab === 'models'      && <ModelsTab />}
          {activeTab === 'history'     && <HistoryTab />}

          {/* ── Footer ── */}
          <footer className="footer">
            <div className="footer-left">
              TN 2026 Election Predictor · ML ensemble model<br />
              Data: synthetic / simulated from aggregate figures · 1977–2021
            </div>
            <div className="footer-right">
              Not an official forecast · Educational purpose only
            </div>
          </footer>

        </div>
      </div>
    </>
  );
}
