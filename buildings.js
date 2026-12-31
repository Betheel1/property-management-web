// Removes the sample data and connects Buildings, Units and Tenants to Supabase
(() => {
  // Add Units to the sidebar
  menu['Buildings & units'].push('Units');
  data.Units = [['Building', 'Unit']];
  data.Tenants = [['Name', 'Phone']];

  const safe = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const headers = {};
  Object.keys(data).forEach((key) => { data[key] = headers[key] = [data[key][0]]; });
  F.Building = ['All Buildings'];
  F.House = ['All Houses'];

  let buildings = [];
  let lastBuilding = '';
  let company = '';
  let problem = '';
  const current = () => decodeURIComponent(location.hash.slice(1)) || 'Reports';

  function draw() {
    const page = current();
    // Company name in the top bar, and only this company's buildings in the lists
    const badge = $('header span.btn');
    badge.textContent = company || 'Loading…';
    $('.active-property select').innerHTML = '<option>All Properties</option>' +
      buildings.map((b) => `<option>${safe(b.name)}</option>`).join('');
    if (page !== 'Reports') $('#sub').textContent = problem;

    if (page === 'Dashboard') {
      const units = buildings.reduce((n, b) => n + (b.count), 0);
      $('#content').innerHTML =
        `<div class="stats"><div>Buildings<b>${buildings.length}</b></div><div>Units<b>${units}</b></div></div>`;
    }
    if (page === 'Units') {
      const options = buildings.map((b) =>
        `<option value="${safe(b.id)}" ${b.id === lastBuilding ? 'selected' : ''}>${safe(b.name)}</option>`).join('');
      $('#content').innerHTML = `
        <form class="tabs" id="add-unit">
          <select name="building" aria-label="Building" required style="width:240px">${options}</select>
          <input name="unit" placeholder="Unit number, e.g. 3F-02" aria-label="Unit number" required style="width:220px">
          <button class="btn blue" ${buildings.length ? '' : 'disabled'}>Add unit</button>
        </form>
        ${buildings.length ? '' : '<p>Add a building first.</p>'}
        <div class="table">${table(data.Units)}</div>`;
    }
    if (page === 'Tenants') {
      $('#content').innerHTML = `
        <form class="tabs" id="add-tenant">
          <input name="name" placeholder="Tenant full name" aria-label="Tenant full name" required style="width:240px">
          <input name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" style="width:200px">
          <button class="btn blue">Add tenant</button>
        </form>
        <div class="table">${table(data.Tenants)}</div>`;
    }
    if (page === 'Buildings') {
      $('#content').innerHTML = `
        <form class="tabs" id="add-building">
          <input name="name" placeholder="Building name" aria-label="Building name" required style="width:240px">
          <input name="floors" type="number" min="1" placeholder="Floors" aria-label="Floors" required style="width:110px">
          <button class="btn blue">Add building</button>
        </form>
        <div class="table">${table(data.Buildings)}</div>`;
    }
  }

  async function load() {
    const [c, b, u, t] = await Promise.all([
      db.from('companies').select('name').single(),
      db.from('buildings').select('id, name, floors').order('name'),
      db.from('units').select('building_id, unit_number').order('unit_number'),
      db.from('tenants').select('full_name, phone').order('full_name')
    ]);
    const error = c.error || b.error || u.error || t.error;
    problem = error ? 'Could not load data: ' + error.message : '';
    company = c.data?.name || '';
    const units = u.data || [];
    buildings = (b.data || []).map((x) =>
      ({ ...x, count: units.filter((unit) => unit.building_id === x.id).length }));
    data.Units = [['Building', 'Unit'], ...units.map((unit) =>
      [safe(buildings.find((x) => x.id === unit.building_id)?.name), safe(unit.unit_number)])];
    data.Tenants = [['Name', 'Phone'], ...(t.data || []).map((x) =>
      [safe(x.full_name), safe(x.phone)])];
    F.House = ['All Houses', ...units.map((unit) => safe(unit.unit_number))];
    data.Buildings = [headers.Buildings[0], ...buildings.map((x) =>
      [safe(x.name), x.floors ?? '', x.count, 0])];
    F.Building = ['All Buildings', ...buildings.map((x) => safe(x.name))];
    show();
    draw();
  }

  $('#content').addEventListener('submit', async (e) => {
    const form = e.target;
    if (!['add-building', 'add-unit', 'add-tenant'].includes(form.id)) return;
    e.preventDefault();
    const isUnit = form.id === 'add-unit';
    const text = form.elements[isUnit ? 'unit' : 'name'].value.trim();
    if (!text) return;
    if (isUnit) lastBuilding = form.elements.building.value;
    form.querySelector('button').disabled = true;
    let request;
    if (isUnit) {
      request = db.from('units').insert({ building_id: lastBuilding, unit_number: text });
    } else if (form.id === 'add-tenant') {
      request = db.from('tenants').insert({ full_name: text, phone: form.elements.phone.value.trim() });
    } else {
      request = db.from('buildings').insert({ name: text, floors: Number(form.elements.floors.value) });
    }
    const { error } = await request;
    if (error) {
      $('#sub').textContent = isUnit && error.code === '23505'
        ? 'That building already has this unit number.'
        : 'Could not save: ' + error.message;
      form.querySelector('button').disabled = false;
      return;
    }
    await load();
  });

  addEventListener('hashchange', draw);
  show();
  draw();
  load();
})();