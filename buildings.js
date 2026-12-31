// Removes the sample data and connects Buildings to Supabase
(() => {
  const safe = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const headers = {};
  Object.keys(data).forEach((key) => { data[key] = headers[key] = [data[key][0]]; });
  F.Building = ['All Buildings'];
  F.House = ['All Houses'];

  let buildings = [];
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
      const units = buildings.reduce((n, b) => n + (b.units[0]?.count || 0), 0);
      $('#content').innerHTML =
        `<div class="stats"><div>Buildings<b>${buildings.length}</b></div><div>Units<b>${units}</b></div></div>`;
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
    const [c, b] = await Promise.all([
      db.from('companies').select('name').single(),
      db.from('buildings').select('name, floors, units(count)').order('name')
    ]);
    const error = c.error || b.error;
    problem = error ? 'Could not load data: ' + error.message : '';
    company = c.data?.name || '';
    buildings = b.data || [];
    data.Buildings = [headers.Buildings[0], ...buildings.map((x) =>
      [safe(x.name), x.floors ?? '', x.units[0]?.count || 0, 0])];
    F.Building = ['All Buildings', ...buildings.map((x) => safe(x.name))];
    show();
    draw();
  }

  $('#content').addEventListener('submit', async (e) => {
    if (e.target.id !== 'add-building') return;
    e.preventDefault();
    const form = e.target;
    const name = form.elements.name.value.trim();
    if (!name) return;
    form.querySelector('button').disabled = true;
    const { error } = await db.from('buildings')
      .insert({ name, floors: Number(form.elements.floors.value) });
    if (error) {
      $('#sub').textContent = 'Could not save: ' + error.message;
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