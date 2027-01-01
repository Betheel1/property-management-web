// Scroll effects for the homepage. Load after sections.js.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.head.insertAdjacentHTML('beforeend', `<style>
    #progress{position:fixed;top:0;left:0;height:4px;width:0;background:#0047c6;z-index:30}
    #to-top{position:fixed;left:20px;bottom:20px;z-index:20;width:48px;height:48px;border-radius:50%;
      border:2px solid #020161;background:#fff;color:#020161;font-size:20px;cursor:pointer}
    #to-top[hidden]{display:none}
    .reveal{opacity:0;translate:0 30px;transition:opacity .6s,translate .6s,transform .3s}
    .reveal.seen{opacity:1;translate:0 0}
    .button{transition:translate .2s,background-color .2s}
    .button:hover{translate:0 -3px}
    @keyframes rise{from{opacity:0;translate:0 24px}to{opacity:1;translate:0 0}}
    .hero h1,.hero .lead,.hero .actions{animation:rise .7s both}
    .hero .lead{animation-delay:.15s}
    .hero .actions{animation-delay:.3s}
    @media(prefers-reduced-motion:reduce){.hero h1,.hero .lead,.hero .actions{animation:none}.button:hover{translate:none}}
  </style>`);

  document.body.insertAdjacentHTML('beforeend',
    '<div id="progress" aria-hidden="true"></div><button id="to-top" type="button" aria-label="Back to top" hidden>↑</button>');
  const bar = document.getElementById('progress');
  const top = document.getElementById('to-top');

  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    top.hidden = scrollY < 600;
  }, { passive: true });
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

  if (calm || !('IntersectionObserver' in window)) return;
  const watcher = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('seen');
    watcher.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll('section h2, section article, .faq details, .row, .explorer').forEach((el) => {
    el.classList.add('reveal');
    watcher.observe(el);
  });
})();

// Click a feature card to show its details; click again to close
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    #features article{cursor:pointer}
    #features article > p{display:none}
    #features article .detail{display:none}
    #features article h3::after{content:" +";font-weight:800}
    #features article.open h3::after{content:" −"}
    #features article.open > p{display:block}
    #features article.open .detail{display:block;margin:10px 0 0 18px}
    #features article.open{background:#020161;border-color:#020161}
    #features article.open :is(h3,p,li){color:#fff}
  </style>`);

  const details = [
    ['Manage several buildings', 'See occupied and vacant units', 'Track amenities and parking'],
    ['Keep each tenant’s contacts', 'Store lease start and end dates', 'Get renewal reminders'],
    ['Record rent and deposits', 'Include 15% VAT', 'Track unpaid balances'],
    ['Log repair requests', 'Assign vendors', 'Follow costs and history'],
    ['Occupancy and rent reports', 'Filter by date and building', 'Export to Excel, CSV or PDF'],
    ['Rent reminders', 'Building announcements', 'Delivery history']
  ];

  document.querySelectorAll('#features article').forEach((card, i) => {
    if (!details[i]) return;
    card.insertAdjacentHTML('beforeend',
      `<ul class="detail">${details[i].map((d) => `<li>${d}</li>`).join('')}</ul>`);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');
    const toggle = () => card.setAttribute('aria-expanded', card.classList.toggle('open'));
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();