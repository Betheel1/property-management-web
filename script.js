const btn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');
const links = nav.querySelectorAll('a[href^="#"]:not(.button)');

function setMenu(open) {
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
}

btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });

// Underline only the section currently on screen
const observer = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    links.forEach((a) => {
      if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('main section').forEach((s) => observer.observe(s));
const mascot = document.getElementById('mascot');
const tip = document.getElementById('tip');

function showTip(open) {
  tip.hidden = !open;
  mascot.setAttribute('aria-expanded', open);
}

mascot.addEventListener('click', () => showTip(tip.hidden));
document.getElementById('tip-close').addEventListener('click', () => showTip(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showTip(false); });