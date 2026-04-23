/* ===== app.js — SecureWave Command Center ===== */

// ── Navigation ──────────────────────────────────────────────────────────────
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const page = item.dataset.page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');
    document.getElementById('page-title').textContent =
      { dashboard: 'Command Center', threats: 'Threat Center', mitigation: 'Mitigation Settings', analytics: 'Analytics', logs: 'IP Log Manager' }[page] || 'SecureWave';
    document.getElementById('breadcrumb').textContent =
      'SecureWave · ' + (item.querySelector('span') || item).textContent.trim().split('\n')[0];
  });
});

// ── Clock ────────────────────────────────────────────────────────────────────
function tick() {
  document.getElementById('header-time').textContent =
    new Date().toLocaleTimeString('en-US', { hour12: false });
}
tick(); setInterval(tick, 1000);

// ── Panic Button ─────────────────────────────────────────────────────────────
let panicActive = false;
document.getElementById('panic-btn').addEventListener('click', () => {
  panicActive = !panicActive;
  const btn = document.getElementById('panic-btn');
  const banner = document.getElementById('panic-banner');
  btn.classList.toggle('active', panicActive);
  btn.querySelector('span').textContent = panicActive ? 'PROTECTION ON' : 'PANIC DEFENSE';
  banner.classList.toggle('visible', panicActive);
  if (panicActive) setOrbState('danger');
  else setOrbState('safe');
});

// ── Counter Animation ────────────────────────────────────────────────────────
function animateCounter(el, target, duration = 1400) {
  const start = performance.now();
  const update = now => {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

setTimeout(() => {
  animateCounter(document.getElementById('cnt-attacks'), 24_871);
  animateCounter(document.getElementById('cnt-rps'), 847_422);
  animateCounter(document.getElementById('cnt-lat'), 18, 1000);
  animateCounter(document.getElementById('cnt-threats'), 7);
}, 300);

// ── Sparklines ───────────────────────────────────────────────────────────────
function drawSparkline(id, color, data) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + '88');
  grad.addColorStop(1, color + '00');
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  const lastX = w, lastY = h - ((data[data.length-1] - min) / range) * h;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineTo(lastX, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}

const rnd = (a, b) => Math.random() * (b - a) + a;
const gen = (n, a, b) => Array.from({length: n}, () => rnd(a, b));

drawSparkline('sp1', '#c44030', gen(20, 200, 1000));
drawSparkline('sp2', '#EE7C53', gen(20, 400000, 900000));
drawSparkline('sp3', '#A3492F', gen(20, 12, 30));
drawSparkline('sp4', '#f0a882', gen(20, 2, 12));

// ── System Status Orb ────────────────────────────────────────────────────────
const ORB_STATES = {
  safe:    { cls: '',        label: 'PROTECTED', tag: 'green',  text: 'SECURE'    },
  warning: { cls: 'warning', label: 'SUSPICIOUS', tag: 'yellow', text: 'ALERT'   },
  danger:  { cls: 'danger',  label: 'UNDER ATTACK', tag: 'red', text: 'ATTACK'   },
};

function setOrbState(state) {
  const orb  = document.getElementById('system-orb');
  const lbl  = document.getElementById('orb-label');
  const txt  = document.getElementById('orb-text');
  const s    = ORB_STATES[state];
  orb.className = 'orb ' + s.cls;
  lbl.className = 'status-tag ' + s.tag;
  lbl.textContent = s.label;
  txt.textContent = s.text;
}

// Simulate state changes
const CYCLE = ['safe','safe','safe','warning','safe','safe','danger','warning','safe'];
let cycleIdx = 0;
setInterval(() => {
  if (!panicActive) {
    setOrbState(CYCLE[cycleIdx % CYCLE.length]);
    cycleIdx++;
  }
}, 4000);

// ── Live Stat Orb Extras ──────────────────────────────────────────────────────
// Extra orb stats live update
setInterval(() => {
  const tp = (rnd(1.8, 3.2)).toFixed(1);
  if (document.getElementById('throughput-val'))
    document.getElementById('throughput-val').textContent = tp + ' Gbps';
}, 3000);

// ── IP Log Table ───────────────────────────────────────────────────────────────
const LOG_DATA = [
  { ip:'185.220.101.34', country:'🇷🇺 Russia',     type:'SYN Flood',    rps:'284,291', time:'2 min ago',  status:'blocked' },
  { ip:'103.55.198.22',  country:'🇨🇳 China',      type:'HTTP Flood',   rps:'1,024,884', time:'4 min ago', status:'blocked' },
  { ip:'45.92.160.14',   country:'🇧🇷 Brazil',     type:'UDP Flood',    rps:'88,124',  time:'7 min ago',  status:'challenge' },
  { ip:'62.171.167.82',  country:'🇩🇪 Germany',    type:'Slowloris',    rps:'12,004',  time:'12 min ago', status:'blocked' },
  { ip:'194.165.16.11',  country:'🇮🇷 Iran',       type:'ICMP Flood',   rps:'391,000', time:'18 min ago', status:'blocked' },
  { ip:'89.248.165.42',  country:'🇳🇱 Netherlands',type:'NTP Amp.',     rps:'204,100', time:'22 min ago', status:'blocked' },
  { ip:'14.145.24.110',  country:'🇰🇷 South Korea',type:'DNS Amp.',     rps:'48,802',  time:'31 min ago', status:'whitelist' },
  { ip:'92.118.160.18',  country:'🇺🇦 Ukraine',    type:'SYN Flood',    rps:'122,009', time:'45 min ago', status:'blocked' },
  { ip:'5.188.87.12',    country:'🇷🇺 Russia',     type:'HTTP Flood',   rps:'740,100', time:'1 hr ago',   status:'blocked' },
  { ip:'112.85.42.50',   country:'🇨🇳 China',      type:'TCP Flood',    rps:'553,820', time:'1.2 hr ago', status:'blocked' },
];

const STATUS_MAP = {
  blocked:   '<span class="tag red">BLOCKED</span>',
  challenge: '<span class="tag yellow">CHALLENGE</span>',
  whitelist: '<span class="tag green">WHITELIST</span>',
};

function renderTable(data) {
  const tbody = document.getElementById('log-tbody');
  tbody.innerHTML = data.map(r => `
    <tr>
      <td class="ip-addr">${r.ip}</td>
      <td>${r.country}</td>
      <td><span class="tag purple">${r.type}</span></td>
      <td class="mono" style="color:var(--dim)">${r.rps}</td>
      <td style="color:var(--muted)">${r.time}</td>
      <td>${STATUS_MAP[r.status]}</td>
      <td><div class="action-btns">
        <button class="btn-wl" onclick="toast('✅ IP whitelisted')">Whitelist</button>
        <button class="btn-bl" onclick="toast('🚫 IP blacklisted')">Blacklist</button>
      </div></td>
    </tr>`).join('');
}

renderTable(LOG_DATA);

document.getElementById('ip-search').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  renderTable(LOG_DATA.filter(r =>
    r.ip.includes(q) || r.country.toLowerCase().includes(q) ||
    r.type.toLowerCase().includes(q) || r.status.includes(q)
  ));
});

// ── Toast ─────────────────────────────────────────────────────────────────────
function toast(msg) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;bottom:28px;right:28px;padding:12px 20px;
    background:rgba(29,24,32,0.97);border:1px solid rgba(238,124,83,0.3);
    color:#FFFFFF;border-radius:10px;font-size:13px;font-weight:500;
    box-shadow:0 8px 32px rgba(0,0,0,0.5);z-index:9999;
    backdrop-filter:blur(12px);transition:opacity .3s;
  `;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2200);
}

// ── Mitigation page helpers ───────────────────────────────────────────────────
function setMode(m) {
  ['auto','manual','emergency'].forEach(id =>
    document.getElementById('mode-' + id).classList.toggle('active', id === m));
  if (m === 'emergency') toast('🚨 Emergency mode activated');
  else if (m === 'manual') toast('🔧 Manual mode activated');
  else toast('🤖 Auto mode activated');
}

function addGeoRule() {
  const region = prompt('Enter region or country name:');
  if (!region) return;
  const tbody = document.getElementById('geo-tbody');
  const row = document.createElement('tr');
  row.innerHTML = `<td>${region}</td><td><span class="tag red">BLOCK</span></td><td class="mono">0</td><td><span class="dot green"></span> Active</td><td><button class="btn-sm" onclick="this.closest('tr').remove()">Remove</button></td>`;
  tbody.appendChild(row);
  toast('✅ Geo rule added for ' + region);
}

// ── Live stat updates ─────────────────────────────────────────────────────────
setInterval(() => {
  const cur = parseInt(document.getElementById('cnt-attacks').textContent.replace(/,/g,'')) || 24871;
  document.getElementById('cnt-attacks').textContent = (cur + Math.floor(Math.random() * 5)).toLocaleString();
  const rps = Math.floor(rnd(700000, 950000));
  document.getElementById('cnt-rps').textContent = rps.toLocaleString();
  document.getElementById('cnt-lat').textContent = Math.floor(rnd(14, 28));
  document.getElementById('cnt-threats').textContent = Math.floor(rnd(5, 12));
}, 2000);

// ── Full Log Data (IP Logs page) ───────────────────────────────────────────────
const FULL_LOG_DATA = [
  { ip:'185.220.101.34', asn:'AS20764', country:'🇷🇺 Russia',      type:'SYN Flood',    rps:'284,291',   first:'2h ago',   last:'2 min ago',  status:'blocked' },
  { ip:'103.55.198.22',  asn:'AS58461', country:'🇨🇳 China',       type:'HTTP Flood',   rps:'1,024,884', first:'3h ago',   last:'4 min ago',  status:'blocked' },
  { ip:'45.92.160.14',   asn:'AS202425',country:'🇧🇷 Brazil',      type:'UDP Flood',    rps:'88,124',    first:'1h ago',   last:'7 min ago',  status:'challenge' },
  { ip:'62.171.167.82',  asn:'AS24940', country:'🇩🇪 Germany',     type:'Slowloris',    rps:'12,004',    first:'5h ago',   last:'12 min ago', status:'blocked' },
  { ip:'194.165.16.11',  asn:'AS44395', country:'🇮🇷 Iran',        type:'ICMP Flood',   rps:'391,000',   first:'6h ago',   last:'18 min ago', status:'blocked' },
  { ip:'89.248.165.42',  asn:'AS209588',country:'🇳🇱 Netherlands', type:'NTP Amp.',     rps:'204,100',   first:'4h ago',   last:'22 min ago', status:'blocked' },
  { ip:'14.145.24.110',  asn:'AS4766',  country:'🇰🇷 South Korea', type:'DNS Amp.',     rps:'48,802',    first:'8h ago',   last:'31 min ago', status:'whitelist' },
  { ip:'92.118.160.18',  asn:'AS59796', country:'🇺🇦 Ukraine',     type:'SYN Flood',    rps:'122,009',   first:'9h ago',   last:'45 min ago', status:'blocked' },
  { ip:'5.188.87.12',    asn:'AS49877', country:'🇷🇺 Russia',      type:'HTTP Flood',   rps:'740,100',   first:'12h ago',  last:'1 hr ago',   status:'blocked' },
  { ip:'112.85.42.50',   asn:'AS4134',  country:'🇨🇳 China',       type:'TCP Flood',    rps:'553,820',   first:'14h ago',  last:'1.2 hr ago', status:'blocked' },
  { ip:'37.49.226.10',   asn:'AS60781', country:'🇳🇱 Netherlands', type:'HTTP Flood',   rps:'92,441',    first:'15h ago',  last:'1.5 hr ago', status:'blocked' },
  { ip:'185.100.87.174', asn:'AS49453', country:'🇵🇱 Poland',      type:'UDP Flood',    rps:'34,900',    first:'16h ago',  last:'2 hr ago',   status:'challenge' },
  { ip:'91.108.56.22',   asn:'AS62041', country:'🇸🇬 Singapore',   type:'DNS Amp.',     rps:'18,200',    first:'18h ago',  last:'2.4 hr ago', status:'whitelist' },
  { ip:'77.247.110.81',  asn:'AS57858', country:'🇩🇪 Germany',     type:'ICMP Flood',   rps:'61,800',    first:'20h ago',  last:'3 hr ago',   status:'blocked' },
  { ip:'195.123.216.40', asn:'AS61402', country:'🇺🇦 Ukraine',     type:'SYN Flood',    rps:'284,000',   first:'22h ago',  last:'4 hr ago',   status:'blocked' },
];

const STATUS_MAP2 = {
  blocked:   '<span class="tag red">BLOCKED</span>',
  challenge: '<span class="tag yellow">CHALLENGE</span>',
  whitelist: '<span class="tag green">WHITELIST</span>',
};

function renderFullLog(data) {
  const tbody = document.getElementById('full-log-tbody');
  if (!tbody) return;
  tbody.innerHTML = data.map(r => `
    <tr>
      <td class="ip-addr">${r.ip}</td>
      <td class="mono" style="color:var(--muted);font-size:11px">${r.asn}</td>
      <td>${r.country}</td>
      <td><span class="tag purple">${r.type}</span></td>
      <td class="mono" style="color:var(--dim)">${r.rps}</td>
      <td style="color:var(--muted)">${r.first}</td>
      <td style="color:var(--muted)">${r.last}</td>
      <td>${STATUS_MAP2[r.status]}</td>
      <td><div class="action-btns">
        <button class="btn-wl" onclick="toast('✅ IP whitelisted')">Whitelist</button>
        <button class="btn-bl" onclick="toast('🚫 IP blacklisted')">Blacklist</button>
      </div></td>
    </tr>`).join('');
  const cnt = document.getElementById('log-count');
  if (cnt) cnt.textContent = `Showing ${data.length} of ${FULL_LOG_DATA.length} entries`;
}

renderFullLog(FULL_LOG_DATA);

// Search + filter for IP Logs page
function applyLogFilters() {
  const q      = (document.getElementById('log-search')?.value || '').toLowerCase();
  const status = document.getElementById('log-filter')?.value || 'all';
  const filtered = FULL_LOG_DATA.filter(r =>
    (status === 'all' || r.status === status) &&
    (r.ip.includes(q) || r.country.toLowerCase().includes(q) ||
     r.type.toLowerCase().includes(q) || r.asn.toLowerCase().includes(q))
  );
  renderFullLog(filtered);
}
document.getElementById('log-search')?.addEventListener('input', applyLogFilters);
document.getElementById('log-filter')?.addEventListener('change', applyLogFilters);

// Export CSV
function exportLogs() {
  const header = 'IP Address,ASN,Country,Type,RPS,First Seen,Last Seen,Status\n';
  const rows = FULL_LOG_DATA.map(r =>
    `${r.ip},${r.asn},"${r.country}",${r.type},${r.rps},${r.first},${r.last},${r.status}`
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'securwave_ip_log.csv';
  a.click();
  toast('📁 CSV exported successfully');
}

// ── Analytics Page ─────────────────────────────────────────────────────────────
function drawAnalyticsSparkline(id, color1, color2) {
  const el = document.getElementById(id);
  if (!el) return;
  const w = el.parentElement.offsetWidth - 40 || 200;
  el.width = w; el.height = 48;
  const data = gen(24, 0.2, 1.0);
  const ctx = el.getContext('2d');
  const step = w / (data.length - 1);
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  const fillGrad = ctx.createLinearGradient(0, 0, 0, 48);
  fillGrad.addColorStop(0, color1 + '44');
  fillGrad.addColorStop(1, color1 + '00');
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = i * step;
    const y = 48 - v * 38;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineTo(w, 48); ctx.lineTo(0, 48); ctx.closePath();
  ctx.fillStyle = fillGrad;
  ctx.fill();
}

// Hourly bar chart
function drawHourlyChart() {
  const el = document.getElementById('an-hourly');
  if (!el) return;
  const w = el.parentElement.offsetWidth - 8 || 600;
  el.width = w; el.height = 180;
  const ctx = el.getContext('2d');
  const hours = Array.from({length:24}, (_,i) => `${i}h`);
  const total   = gen(24, 0.3, 1.0);
  const blocked = total.map(v => v * rnd(0.1, 0.35));
  const barW = (w - 40) / 24 - 4;
  ctx.clearRect(0, 0, w, 180);
  // grid
  ctx.strokeStyle = 'rgba(238,124,83,0.12)';
  ctx.lineWidth = 1;
  for (let y = 20; y < 160; y += 35) {
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 8, y); ctx.stroke();
  }
  total.forEach((v, i) => {
    const x = 34 + i * ((w - 40) / 24);
    const th = v * 130;
    const bh = blocked[i] * 130;
    // total bar
    const g1 = ctx.createLinearGradient(0, 160 - th, 0, 160);
    g1.addColorStop(0, '#EE7C53cc');
    g1.addColorStop(1, '#A3492Faa');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.roundRect(x, 160 - th, barW, th, [3, 3, 0, 0]);
    ctx.fill();
    // blocked bar
    const g2 = ctx.createLinearGradient(0, 160 - bh, 0, 160);
    g2.addColorStop(0, '#c44030cc');
    g2.addColorStop(1, '#c4403044');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.roundRect(x, 160 - bh, barW, bh, [3, 3, 0, 0]);
    ctx.fill();
    // hour label
    if (i % 4 === 0) {
      ctx.fillStyle = 'rgba(200,180,192,0.7)';
      ctx.font = '9px JetBrains Mono, monospace';
      ctx.fillText(hours[i], x, 175);
    }
  });
}

// Draw analytics charts when page becomes visible
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', () => {
    if (item.dataset.page === 'analytics') {
      setTimeout(() => {
        drawAnalyticsSparkline('an-spark1', '#EE7C53', '#A3492F');
        drawAnalyticsSparkline('an-spark2', '#A3492F', '#c44030');
        drawAnalyticsSparkline('an-spark3', '#6aaf7a', '#EE7C53');
        drawAnalyticsSparkline('an-spark4', '#f0a882', '#EE7C53');
        drawHourlyChart();
      }, 50);
    }
    if (item.dataset.page === 'logs') {
      setTimeout(() => renderFullLog(FULL_LOG_DATA), 50);
    }
  });
});

