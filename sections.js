// Adds the extra homepage sections without editing the existing code.
(() => {
const css = `
.quick{background:var(--navy-light);color:#fff}
.quick .container{display:flex;flex-wrap:wrap;justify-content:space-around;gap:12px;padding:16px 0;font-weight:600;font-size:14px}
.quick a:hover{color:var(--gold)}
.switch,.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-bottom:28px}
.switch button,.mods-list button{background:#fff;color:var(--navy);border:1px solid var(--gold);border-radius:30px;padding:10px 20px;font-weight:600}
.switch button[aria-pressed="true"],.mods-list button[aria-pressed="true"]{background:var(--navy);color:var(--gold)}
#why article{border-top:4px solid var(--gold)}
#why.messy article{border:2px dashed #b9a37a;transform:rotate(-1.5deg)}
#why.messy article:nth-child(even){transform:rotate(1.5deg)}
.explorer{display:grid;grid-template-columns:270px 1fr;gap:24px}
.mods-list{display:flex;flex-direction:column;gap:10px}
.mods-list button{text-align:left;border-radius:10px}
.preview{background:var(--navy);color:#fff;border-radius:16px;padding:36px}
.preview h3{color:var(--gold);font-size:24px;margin-bottom:12px}
.preview ul{margin:18px 0 0 20px}
.chips span{background:#fff;border:1px solid var(--border);border-radius:8px;padding:8px 14px;font-size:13px}
.exports{text-align:center;font-weight:700;color:var(--navy)}
.faq{max-width:760px;margin:auto}
.faq details{background:#fff;border:1px solid var(--border);border-left:4px solid var(--gold);border-radius:10px;padding:16px 20px;margin-bottom:12px}
.faq summary{cursor:pointer;font-weight:700;color:var(--navy)}
.faq p{margin-top:10px}
.cta{background:var(--navy);text-align:center;color:#E4EAF0}
.cta h2{color:#fff}
.cta .actions{justify-content:center;margin-top:28px}
.cta .actions a:not(.button){color:var(--gold)}
@media(max-width:700px){.explorer{grid-template-columns:1fr}}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

const head = (kicker, title, text = '') =>
  `<div class="heading"><p class="kicker">${kicker}</p><h2>${title}</h2><p>${text}</p></div>`;
const at = (selector, where, html) =>
  document.querySelector(selector).insertAdjacentHTML(where, html);

// Each item: title, problem without the system, result with it
const cards = [
  ['Rent & VAT', 'Payments arrive late and are tracked by hand.', 'Balances and VAT stay up to date.'],
  ['Maintenance', 'Repairs have no paper trail.', 'Every request keeps its history.'],
  ['Portfolio', 'Records are trapped in spreadsheets.', 'One record per unit and lease.'],
  ['Communication', 'Messages are scattered.', 'Notices go by SMS, email and in the app.']
];

const modules = [
  ['Properties & units', 'Every building, floor and unit in one place.', ['Buildings, floors and units', 'Occupancy and vacancy', 'Parking and visitor logs']],
  ['Tenants & leases', 'Know every tenant, lease and payment.', ['Tenant directory', 'E-signed leases', 'Renewal reminders']],
  ['Rent & finances', 'Rent, utilities and deposits, reconciled.', ['Invoices with 15% VAT', 'Telebirr, CBE Birr and ArifPay', 'Owner statements']],
  ['Maintenance', 'Follow every repair to completion.', ['Requests', 'Vendors and costs', 'Repair history']],
  ['Reports & insight', 'Fifteen reports, one source of truth.', ['Operational reports', 'Financial reports', 'Excel, CSV and PDF export']],
  ['Messages & notices', 'The right message on the right channel.', ['Rent reminders', 'Announcements', 'Delivery history']]
];

const faqs = [
  ['Is it built for Ethiopian property?', 'Yes. It supports the Ethiopian calendar, Birr, 15% VAT and local payments.'],
  ['Can I manage more than one building?', 'Yes. Basic covers 1 building, Professional 2–3 and Premium 3–10. Contact us for a larger portfolio.'],
  ['Do tenants get their own access?', 'Yes. Every plan includes owner and tenant portals.'],
  ['Which payment methods are supported?', 'Telebirr, CBE Birr and ArifPay. Contact us to confirm what your plan includes.'],
  ['Can I import my existing data?', 'The Premium plan includes data entry. Contact us about importing records.'],
  ['How is my data protected?', 'Plans include role-based access and automatic backups.'],
  ['How do I get started?', 'Click Get started and register your company.']
];

at('#home', 'afterend', `
<div class="quick"><div class="container"><a href="#why">Why Ethio PMS</a><a href="#features">Modules</a><a href="#how">How it works</a><a href="#reports">15 Reports</a></div></div>
<section id="why" class="messy"><div class="container">
${head('The transformation', 'You bought an asset. Not a second job.')}
<div class="switch"><button type="button" data-mode="0" aria-pressed="true">Without Ethio PMS</button><button type="button" data-mode="1" aria-pressed="false">With Ethio PMS</button></div>
<div class="grid two">${cards.map(c => `<article><h3>${c[0]}</h3><p>${c[1]}</p></article>`).join('')}</div>
</div></section>`);

at('#features', 'afterend', `
<section id="how"><div class="container">
${head('Six connected modules', 'Made for the way properties really work', 'Pick a module to see what it handles.')}
<div class="explorer"><div class="mods-list">${modules.map((m, i) => `<button type="button" data-module="${i}">${m[0]}</button>`).join('')}</div>
<div class="preview" aria-live="polite"></div></div>
</div></section>
<section id="reports" class="tint"><div class="container">
${head('Reports', '15 reports, ready to share')}
<div class="chips">${['Rent collection', 'Financial summary', 'Bill deposit', 'Income forecast', 'Occupancy', 'Maintenance costs', 'VAT', 'Visitor log', 'Parking history'].map(r => `<span>${r}</span>`).join('')}</div>
<p class="exports">Export to Excel, CSV or PDF</p>
</div></section>`);

at('#about', 'afterend', `
<section id="faq"><div class="container">
${head('FAQ', 'Common questions about Ethio PMS')}
<div class="faq">${faqs.map(f => `<details name="faq"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>
</div></section>
<section class="cta"><div class="container">
<h2>Better-managed buildings begin with a clearer view.</h2>
<p>Bring your property operations together with Ethio PMS.</p>
<div class="actions"><a class="button" href="register.html">Get started</a><a href="login.html">Client login</a></div>
</div></section>`);

const why = document.querySelector('#why');
why.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
  const on = btn.dataset.mode === '1';
  why.classList.toggle('messy', !on);
  why.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  why.querySelectorAll('article p').forEach((p, i) => p.textContent = cards[i][on ? 2 : 1]);
}));

const buttons = document.querySelectorAll('[data-module]');
function pick(i) {
  const [name, line, points] = modules[i];
  buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  document.querySelector('.preview').innerHTML =
    `<h3>${name}</h3><p>${line}</p><ul>${points.map(p => `<li>${p}</li>`).join('')}</ul>`;
}
buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
pick(0);
})();