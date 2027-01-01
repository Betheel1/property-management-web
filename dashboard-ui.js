// New dashboard look. Load after buildings.js.
(() => {
  const grad = 'linear-gradient(115deg,#020161,#0050c8)';
  document.head.insertAdjacentHTML('beforeend', `<style>
    body{background:#f5f7fc}
    aside{width:250px;padding:18px 14px}
    .wrap{margin-left:250px}
    aside .logo{display:flex;align-items:center;gap:10px;color:#020161;font-size:16px}
    aside .logo::before{content:"";width:38px;height:38px;border-radius:10px;background:#fff url("images/logo.png") center/28px no-repeat;box-shadow:0 4px 14px rgba(2,1,97,.18)}
    aside a{display:flex;align-items:center;gap:12px;padding:10px 12px;color:#333a66}
    aside a svg{width:18px;height:18px;flex:none}
    aside a.on{background:${grad};color:#fff;box-shadow:0 6px 16px rgba(2,1,97,.25)}
    .group{text-transform:uppercase;letter-spacing:1px;font-size:10px}
    header{padding:14px 24px}
    header .btn{min-height:42px;border-radius:10px;display:inline-flex;align-items:center;gap:8px}
    header span.btn::before{content:attr(data-initial);display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#0047c6;color:#fff;font-weight:800}
    header span.btn b{display:none}
    .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:16px}
    .kpi,.stats div{background:${grad};color:#fff;border:0;border-radius:14px;padding:18px 20px;box-shadow:0 8px 22px rgba(2,1,97,.22);transition:transform .2s}
    .kpi:hover,.stats div:hover{transform:translateY(-4px)}
    .kpi small{display:block;font-weight:700;letter-spacing:1px;text-transform:uppercase;font-size:11px}
    .kpi b,.stats b{display:block;font-size:28px;color:#fff;line-height:1.3}
    .filters{background:#fff;border:1px solid #e1e6f5;border-radius:14px;padding:16px;margin-bottom:16px}
    .filters div{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:700}
    .filters button{border:1px solid #d5def5;background:#fff;border-radius:20px;padding:6px 16px}
    .tabs,.table{border-radius:14px;box-shadow:0 4px 16px rgba(2,1,97,.06)}
    .btn.blue{background:${grad};border:0;border-radius:20px;padding:8px 20px}
    tbody tr:hover td{background:#eef3ff}
    @media(max-width:800px){.wrap{margin-left:0}aside.open~.wrap{margin-left:250px}}
  </style>`);

  const paths = {
    Dashboard: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    Reports: 'M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-7',
    Buildings: 'M5 21V3h10v18M15 9h5v12M3 21h19M9 7h2M9 11h2M9 15h2',
    Units: 'M5 21V4h14v17M3 21h18M15 12h.5',
    Tenants: 'M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M2 21c0-8 14-8 14 0M17 5q5 3 0 7M19 15q3 2 3 6',
    'Rent Collection': 'M3 6h18v13H3zM3 10h18',
    Leases: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7'
  };
  const other = 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v8M8 12h8';
  const $q = (s) => document.querySelector(s);

  function activeLeases() {
    const today = new Date().toLocaleDateString('en-CA');
    return new Set((data.Leases || []).slice(1)
      .filter((r) => r[2] <= today && (r[3] === 'Open' || r[3] >= today))
      .map((r) => r[1])).size;
  }

  function decorateSide() {
    document.querySelectorAll('#side a:not([data-icon])').forEach((a) => {
      a.dataset.icon = '1';
      a.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${paths[a.textContent] || other}"/></svg>`);
    });
    const logo = $q('#side .logo');
    if (logo && logo.textContent.trim() !== 'Ethio PMS') logo.textContent = 'Ethio PMS';
  }

  function decoratePage() {
    const badge = $q('header span.btn');
    const name = badge.textContent.replace(/^S\s+/, '').trim();
    badge.dataset.initial = (name[0] || 'E').toUpperCase();
    if ($q('#heading').textContent !== 'Buildings' || $q('#content .kpis') || !$q('#add-building')) return;
    const card = (label, value, note) => `<div class="kpi"><small>${label}</small><b>${value}</b>${note}</div>`;
    $q('#content').insertAdjacentHTML('afterbegin', `
      <div class="kpis">
        ${card('Total', data.Buildings.length - 1, 'Buildings')}
        ${card('Units', data.Units.length - 1, 'Registered units')}
        ${card('Leased', activeLeases(), 'Units with an active lease')}
      </div>`);
    $q('#add-building').insertAdjacentHTML('afterend', `
      <div class="filters"><div>Filters<button type="button">Clear filters</button></div>
      <input placeholder="Building name…" aria-label="Filter by building name"></div>`);
    const box = $q('.filters input');
    const filter = () => document.querySelectorAll('#content tr:not(:first-child)').forEach((row) => {
      row.hidden = !row.cells[0].textContent.toLowerCase().includes(box.value.toLowerCase());
    });
    box.addEventListener('input', filter);
    $q('.filters button').addEventListener('click', () => { box.value = ''; filter(); });
  }

  new MutationObserver(decorateSide).observe($q('#side'), { childList: true });
  new MutationObserver(decoratePage).observe($q('#content'), { childList: true });
  new MutationObserver(decoratePage).observe($q('header span.btn'), { childList: true });
  decorateSide();
  decoratePage();
})();