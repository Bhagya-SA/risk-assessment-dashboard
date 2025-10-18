/* Risk Assessment Dashboard - Frontend only (localStorage)
   Author: ChatGPT
*/
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ---- Model ----
let risks = [];
let selectedId = null;

// ---- Persistence ----
const STORAGE_KEY = 'risk_dashboard_v1';
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(risks));
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    risks = raw ? JSON.parse(raw) : sampleData();
  } catch (e) {
    console.error(e);
    risks = sampleData();
  }
}

// ---- Utility ----
function riskScore(like, imp) { return Number(like) * Number(imp); }
function riskLevel(score) {
  if (score >= 20) return 'Critical';
  if (score >= 12) return 'High';
  if (score >= 8) return 'Medium';
  return 'Low';
}
function levelBadge(level) {
  const map = {Low:'badge-low', Medium:'badge-medium', High:'badge-high', Critical:'badge-critical'};
  return `<span class="badge badge-level ${map[level]}">${level}</span>`;
}

// ---- Sample Data ----
function sampleData() {
  return [
    { id: crypto.randomUUID(), threat:'Phishing', vulnerability:'Low awareness', likelihood:4, impact:3, score:12, level:'High' },
    { id: crypto.randomUUID(), threat:'Ransomware', vulnerability:'Unpatched endpoints', likelihood:3, impact:5, score:15, level:'High' },
    { id: crypto.randomUUID(), threat:'Data leakage', vulnerability:'Excessive permissions', likelihood:2, impact:5, score:10, level:'Medium' },
    { id: crypto.randomUUID(), threat:'DDoS', vulnerability:'No WAF/Rate limits', likelihood:2, impact:4, score:8, level:'Medium' }
  ];
}

// ---- Controls Knowledge Base (simple keyword → controls) ----
const CONTROL_LIB = [
  { kw: ['phish','social'], controls: [
    'Security awareness training & phishing simulations (administrative)',
    'Email security gateway with anti-phishing/DMARC (technical)',
    'Multi‑factor authentication (technical)',
    'Just‑in‑time privileged access (technical)'
  ]},
  { kw: ['ransom','malware'], controls: [
    'EDR/XDR with behavioral detection (technical)',
    'Immutable/offline backups + restore drills (technical/administrative)',
    'Patch management & application allowlisting (technical)',
    'Least privilege on endpoints (technical)'
  ]},
  { kw: ['leak','data','privacy','pii'], controls: [
    'Data Loss Prevention (DLP) for email/endpoints (technical)',
    'Encryption at rest & in transit (technical)',
    'Access reviews & RBAC (administrative/technical)',
    'Sensitive data discovery & classification (administrative)'
  ]},
  { kw: ['ddos','availability','dos'], controls: [
    'WAF + CDN + rate limiting (technical)',
    'Autoscaling and playbooks with provider (administrative/technical)',
    'Redundancy and health checks (technical)'
  ]},
  { kw: ['vuln','patch','unpatch'], controls: [
    'Vulnerability management program & SLAs (administrative)',
    'Automated patching & WSUS/MDM (technical)',
    'Regular scanning (SAST/DAST) & remediation tracking (technical)'
  ]},
];

function suggestControls(threat, vulnerability) {
  const text = `${threat} ${vulnerability}`.toLowerCase();
  const hits = new Set();
  CONTROL_LIB.forEach(rule => {
    if (rule.kw.some(k => text.includes(k))) rule.controls.forEach(c => hits.add(c));
  });
  if (!hits.size) {
    ['Risk owner assignment & review cadence (administrative)',
     'Incident response plan & tabletop exercises (administrative)',
     'Monitoring & alerting with SIEM (technical)'].forEach(c=>hits.add(c));
  }
  return Array.from(hits);
}

// ---- Rendering: Table ----
function renderTable() {
  const tbody = $('#risk-table tbody');
  const q = $('#search').value.trim().toLowerCase();
  const filterLevel = $('#filter-level').value;
  tbody.innerHTML = '';

  risks
    .filter(r => (!filterLevel || r.level===filterLevel))
    .filter(r => [r.threat, r.vulnerability, r.level, r.score].join(' ').toLowerCase().includes(q))
    .forEach((r, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${idx+1}</td>
        <td>${r.threat}</td>
        <td>${r.vulnerability}</td>
        <td>${r.likelihood}</td>
        <td>${r.impact}</td>
        <td><strong>${r.score}</strong></td>
        <td>${levelBadge(r.level)}</td>
        <td class="text-end">
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-primary" data-act="edit" data-id="${r.id}">Edit</button>
            <button class="btn btn-outline-danger" data-act="del" data-id="${r.id}">Delete</button>
            <button class="btn btn-outline-secondary" data-act="sel" data-id="${r.id}">Select</button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    });
}

// ---- Visuals ----
let pieChart, barChart;
function updateCharts() {
  const ctxPie = $('#pie-levels');
  const ctxBar = $('#bar-top-threats');

  const counts = {Low:0, Medium:0, High:0, Critical:0};
  risks.forEach(r => counts[r.level]++);

  const pieData = {
    labels: Object.keys(counts),
    datasets: [{ data: Object.values(counts) }]
  };

  const aggByThreat = {};
  risks.forEach(r => { aggByThreat[r.threat] = (aggByThreat[r.threat]||0)+r.score; });
  const top = Object.entries(aggByThreat).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const barData = {
    labels: top.map(t=>t[0]),
    datasets: [{ label: 'Cumulative Risk Score', data: top.map(t=>t[1]) }]
  };

  if (pieChart) pieChart.destroy();
  if (barChart) barChart.destroy();
  pieChart = new Chart(ctxPie, { type:'pie', data: pieData });
  barChart = new Chart(ctxBar, { type:'bar', data: barData, options:{ plugins:{legend:{display:false}}}});
}

function updateMatrix() {
  const mat = Array.from({length:5}, ()=>Array(5).fill(0));
  risks.forEach(r => { mat[r.likelihood-1][r.impact-1]++; });

  const wrap = $('#matrix');
  wrap.innerHTML='';
  for (let i=0;i<5;i++){
    for(let j=0;j<5;j++){
      const score = (i+1)*(j+1);
      const cell = document.createElement('div');
      const bucket = Math.min(5, Math.max(1, Math.ceil(score/5))); // 1..5 approx gradient
      cell.className = `cell cell-${bucket}`;
      cell.innerHTML = `<div><div class="small text-muted">${i+1}×${j+1}</div><strong>${mat[i][j]}</strong></div>`;
      wrap.appendChild(cell);
    }
  }
}

// ---- Decision Support ----
function renderDecisionPanel() {
  const sel = risks.find(r => r.id===selectedId);
  const sum = $('#selected-summary');
  const list = $('#control-suggestions');
  list.innerHTML='';
  if (!sel) {
    sum.textContent = 'No risk selected.';
    $('#whatif-like').value = 3;
    $('#whatif-imp').value = 3;
    $('#whatif-score').textContent = '9 (Medium)';
    return;
  }
  sum.innerHTML = `<strong>${sel.threat}</strong> — ${sel.vulnerability} · Current score <strong>${sel.score}</strong> (${sel.level})`;
  const ctrls = suggestControls(sel.threat, sel.vulnerability);
  ctrls.forEach(c => {
    const li = document.createElement('li');
    li.className='list-group-item';
    li.textContent = c;
    list.appendChild(li);
  });
}

// ---- Form handlers ----
function resetForm() {
  $('#risk-id').value='';
  $('#threat').value='';
  $('#vulnerability').value='';
  $('#likelihood').value='';
  $('#impact').value='';
  selectedId = null;
  $('#edit-badge').classList.add('d-none');
  renderDecisionPanel();
}

function handleSubmit(e) {
  e.preventDefault();
  const id = $('#risk-id').value || crypto.randomUUID();
  const threat = $('#threat').value.trim();
  const vulnerability = $('#vulnerability').value.trim();
  const likelihood = Number($('#likelihood').value);
  const impact = Number($('#impact').value);
  if (!threat || !vulnerability || !likelihood || !impact) return;

  const score = riskScore(likelihood, impact);
  const level = riskLevel(score);
  const payload = { id, threat, vulnerability, likelihood, impact, score, level };

  const existingIdx = risks.findIndex(r => r.id===id);
  if (existingIdx>=0) risks[existingIdx] = payload;
  else risks.push(payload);

  save();
  renderTable(); updateCharts(); updateMatrix();
  resetForm();
}

function handleTableClick(e) {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const act = btn.getAttribute('data-act');
  if (act==='del') {
    risks = risks.filter(r => r.id!==id);
    save(); renderTable(); updateCharts(); updateMatrix();
    if (selectedId===id) { selectedId=null; renderDecisionPanel(); }
  } else if (act==='edit') {
    const r = risks.find(x=>x.id===id);
    if (!r) return;
    $('#risk-id').value = r.id;
    $('#threat').value = r.threat;
    $('#vulnerability').value = r.vulnerability;
    $('#likelihood').value = r.likelihood;
    $('#impact').value = r.impact;
    $('#edit-badge').classList.remove('d-none');
    $('html,body').scrollTop = 0;
  } else if (act==='sel') {
    selectedId = id;
    renderDecisionPanel();
    document.querySelector('#selected-summary').scrollIntoView({behavior:'smooth'});
  }
}

// ---- Export/Import ----
function exportJSON() {
  const blob = new Blob([JSON.stringify(risks, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), {href:url, download:'risks.json'});
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
function toCSV(rows) {
  const headers = ['Threat','Vulnerability','Likelihood','Impact','RiskScore','Level'];
  const body = rows.map(r => [r.threat, r.vulnerability, r.likelihood, r.impact, r.score, r.level]);
  const esc = (s)=>`"${String(s).replaceAll('"','""')}"`;
  const lines = [headers.map(esc).join(','), ...body.map(r=>r.map(esc).join(','))];
  return lines.join('\n');
}
function exportCSV() {
  const blob = new Blob([toCSV(risks)], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), {href:url, download:'risks.csv'});
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
function importJSONFile(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const arr = JSON.parse(fr.result);
      if (!Array.isArray(arr)) throw new Error('Invalid JSON');
      // basic shape validation
      risks = arr.map(r => ({
        id: r.id || crypto.randomUUID(),
        threat: r.threat,
        vulnerability: r.vulnerability,
        likelihood: Number(r.likelihood),
        impact: Number(r.impact),
        score: Number(r.score ?? (Number(r.likelihood)*Number(r.impact))),
        level: r.level ?? riskLevel(Number(r.score ?? (Number(r.likelihood)*Number(r.impact))))
      }));
      save(); renderTable(); updateCharts(); updateMatrix();
    } catch (e) {
      alert('Failed to import JSON: '+e.message);
    }
  };
  fr.readAsText(file);
}

// ---- What-if ----
function updateWhatIf() {
  const like = Number($('#whatif-like').value);
  const imp = Number($('#whatif-imp').value);
  const s = riskScore(like, imp);
  $('#whatif-score').textContent = `${s} (${riskLevel(s)})`;
}

// ---- Init ----
function init() {
  load();
  renderTable(); updateCharts(); updateMatrix(); renderDecisionPanel();
  $('#risk-form').addEventListener('submit', handleSubmit);
  $('#btn-clear').addEventListener('click', resetForm);
  $('#risk-table').addEventListener('click', handleTableClick);
  $('#search').addEventListener('input', renderTable);
  $('#filter-level').addEventListener('change', renderTable);
  $('#btn-export-json').addEventListener('click', exportJSON);
  $('#btn-export-csv').addEventListener('click', exportCSV);
  $('#import-json').addEventListener('change', (e)=>{
    if (e.target.files?.length) importJSONFile(e.target.files[0]);
    e.target.value='';
  });
  $('#btn-reset').addEventListener('click', ()=>{
    if (confirm('Clear all risks and reset to sample data?')) {
      localStorage.removeItem(STORAGE_KEY);
      load();
      renderTable(); updateCharts(); updateMatrix(); renderDecisionPanel();
    }
  });
  $('#whatif-like').addEventListener('input', updateWhatIf);
  $('#whatif-imp').addEventListener('input', updateWhatIf);
}
document.addEventListener('DOMContentLoaded', init);
