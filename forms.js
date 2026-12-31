const $ = (s) => document.querySelector(s);
const nav = $('#nav');
$('#menu-btn').addEventListener('click', (e) => e.target.setAttribute('aria-expanded', nav.classList.toggle('open')));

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

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#step1') && !$('#step1').hidden) return next();
  $('.msg').textContent = 'Demo only: nothing was sent. A back end is still needed.';
});