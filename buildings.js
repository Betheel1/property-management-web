// Removes the sample data and connects Buildings, Units, Tenants and Leases to Supabase
(() => {
  // Add Units to the sidebar
  menu['Buildings & units'].push('Units');
  data.Units = [['Building', 'Unit']];
  data.Tenants = [['Name', 'Phone']];
  const leaseHead = ['Tenant', 'Unit', 'Start', 'End', 'Rent (ETB)'];
  data.Leases = [leaseHead];
  let unitList = [], tenantList = [], leaseList = [];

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
    if (page === 'Leases') {
      const unitOptions = unitList.map((x) =>
        `<option value="${safe(x.id)}">${safe(x.label)}</option>`).join('');
      const tenantOptions = tenantList.map((x) =>
        `<option value="${safe(x.id)}">${safe(x.full_name)}</option>`).join('');
      const ready = unitList.length && tenantList.length;
      $('#content').innerHTML = `
        <form class="tabs" id="add-lease">
          <label>Tenant<select name="tenant" required>${tenantOptions}</select></label>
          <label>Unit<select name="unit" required>${unitOptions}</select></label>
          <label>Start date<input name="start" type="date" required></label>
          <label>End date<input name="end" type="date"></label>
          <label>Monthly rent (ETB)<input name="rent" type="number" min="0" step="0.01" required></label>
          <button class="btn blue" ${ready ? '' : 'disabled'}>Add lease</button>
        </form>
        ${ready ? '' : '<p>Add a unit and a tenant first.</p>'}
        <div class="table">${table(data.Leases)}</div>`;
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
    const [c, b, u, t, l] = await Promise.all([
      db.from('companies').select('name').single(),
      db.from('buildings').select('id, name, floors').order('name'),
      db.from('units').select('id, building_id, unit_number').order('unit_number'),
      db.from('tenants').select('id, full_name, phone').order('full_name'),
      db.from('leases').select('unit_id, tenant_id, start_date, end_date, monthly_rent').order('start_date')
    ]);
    const error = c.error || b.error || u.error || t.error || l.error;
    problem = error ? 'Could not load data: ' + error.message : '';
    company = c.data?.name || '';
    const units = u.data || [];
    buildings = (b.data || []).map((x) =>
      ({ ...x, count: units.filter((unit) => unit.building_id === x.id).length }));
    data.Units = [['Building', 'Unit'], ...units.map((unit) =>
      [safe(buildings.find((x) => x.id === unit.building_id)?.name), safe(unit.unit_number)])];
    data.Tenants = [['Name', 'Phone'], ...(t.data || []).map((x) =>
      [safe(x.full_name), safe(x.phone)])];
    tenantList = t.data || [];
    leaseList = l.data || [];
    unitList = units.map((x) => ({ ...x,
      label: (buildings.find((y) => y.id === x.building_id)?.name || '') + ' – ' + x.unit_number }));
    data.Leases = [leaseHead, ...leaseList.map((x) => [
      safe(tenantList.find((y) => y.id === x.tenant_id)?.full_name),
      safe(unitList.find((y) => y.id === x.unit_id)?.label),
      x.start_date, x.end_date || 'Open', Number(x.monthly_rent).toLocaleString('en-US')])];
    F.House = ['All Houses', ...units.map((unit) => safe(unit.unit_number))];
    data.Buildings = [headers.Buildings[0], ...buildings.map((x) =>
      [safe(x.name), x.floors ?? '', x.count, 0])];
    F.Building = ['All Buildings', ...buildings.map((x) => safe(x.name))];
    show();
    draw();
  }

  async function addLease(form) {
    const f = form.elements;
    const lease = { tenant_id: f.tenant.value, unit_id: f.unit.value, start_date: f.start.value,
      end_date: f.end.value || null, monthly_rent: Number(f.rent.value) };
    const last = lease.end_date || '9999-12-31';
    if (last < lease.start_date) {
      $('#sub').textContent = 'The end date is before the start date.';
      return;
    }
    if (leaseList.some((x) => x.unit_id === lease.unit_id
        && x.start_date <= last && lease.start_date <= (x.end_date || '9999-12-31'))) {
      $('#sub').textContent = 'This unit already has a lease for those dates.';
      return;
    }
    form.querySelector('button').disabled = true;
    const { error } = await db.from('leases').insert(lease);
    if (error) {
      $('#sub').textContent = 'Could not save: ' + error.message;
      form.querySelector('button').disabled = false;
      return;
    }
    await load();
  }

  $('#content').addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id === 'add-lease') {
      e.preventDefault();
      return addLease(form);
    }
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