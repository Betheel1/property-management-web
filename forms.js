const $ = (s) => document.querySelector(s);
const nav = $('#nav');
$('#menu-btn')?.addEventListener('click', (e) => e.target.setAttribute('aria-expanded', nav.classList.toggle('open')));

document.querySelectorAll('.show').forEach((b) => b.addEventListener('click', () => {
  const input = b.previousElementSibling;
  const hidden = input.type === 'password';
  input.type = hidden ? 'text' : 'password';
  b.textContent = hidden ? 'Hide' : 'Show';
}));

function step(n) {
  $('#step1').hidden = n !== 1;
  $('#step2').hidden = n !== 2;
}
function next() {
  const bad = [...$('#step1').querySelectorAll('input')].find((i) => !i.checkValidity());
  if (bad) bad.reportValidity(); else step(2);
}
$('#next')?.addEventListener('click', next);
$('#back')?.addEventListener('click', () => step(1));

const say = (text) => { $('.msg').textContent = text; };
const value = (id) => $('#' + id).value.trim();

async function register() {
  const { error } = await db.auth.signUp({
    email: value('email'),
    password: $('#password').value,
    options: { data: {
      full_name: value('name'), company: value('company'), company_email: value('cemail'),
      phone: value('phone'), address: value('address'), tin: value('tin')
    } }
  });
  if (error) return say(error.message);
  await db.auth.signOut();
  $('form').reset();
  step(1);
  say('Request sent. You can sign in after an administrator approves it.');
}

async function login() {
  const { data, error } = await db.auth.signInWithPassword({
    email: value('email'), password: $('#password').value
  });
  if (error) return say(error.message);
  const status = await companyStatus(data.user.id);
  if (status === 'approved') { location.href = 'dashboard.html'; return; }
  await db.auth.signOut();
  say(status === 'pending' ? 'Your company is waiting for approval.' : 'Your request was not approved.');
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if ($('#step1') && !$('#step1').hidden) return next();
  if (!$('#password')) return say('Password reset is not set up yet.');
  const button = e.submitter;
  if (button) button.disabled = true;
  say('Please wait…');
  try {
    await ($('#step1') ? register() : login());
  } catch (err) {
    say('Something went wrong: ' + err.message);
  } finally {
    if (button) button.disabled = false;
  }
});