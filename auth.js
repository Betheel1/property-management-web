// Split-card design for the login and register pages
(() => {
  const main = document.querySelector('.form-page');
  const form = main?.querySelector('form');
  if (!form) return;

  const svg = (d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#0047c6' stroke-width='2'>${d}</svg>`)}")`;
  const mail = svg("<rect x='3' y='5' width='18' height='14' rx='2'/><path d='M3 7l9 6 9-6'/>");
  const lock = svg("<rect x='4' y='11' width='16' height='10' rx='2'/><path d='M8 11V7a4 4 0 0 1 8 0v4'/>");

  document.head.insertAdjacentHTML('beforeend', `<style>
  body{background:linear-gradient(rgba(2,1,97,.05) 1px,transparent 1px) 0 0/52px 52px,linear-gradient(90deg,rgba(2,1,97,.05) 1px,transparent 1px) 0 0/52px 52px,#dfeaff}
  main.form-page{background:transparent;display:block;padding:40px 16px;max-width:none}
  .auth-card{display:grid;grid-template-columns:42% 58%;max-width:1040px;margin:auto;background:#fff;border-radius:32px;overflow:hidden;box-shadow:0 30px 70px rgba(2,1,97,.22);animation:auth-in .7s both}
  .auth-side{background:linear-gradient(160deg,#020161 20%,#0047c6);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 30px}
  .auth-side img{width:170px;height:170px;border-radius:32px;background:#fff;border:10px solid rgba(255,255,255,.15);background-clip:padding-box;animation:auth-float 5s ease-in-out infinite}
  .auth-side strong{font-size:32px;margin:24px 0 8px}
  .auth-side p{color:#dbe6ff;max-width:300px}
  .auth-card form{width:100%;max-width:none;margin:0;padding:48px;border:0;border-radius:0;box-shadow:none;background:#f5f9ff;box-sizing:border-box}
  .auth-card h1{color:#020161}
  .auth-card fieldset{border:0;padding:0;margin:0;min-width:0}
  .auth-card fieldset[hidden]{display:none}
  .auth-card input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:15px 16px;border:2px solid #d5def5;border-radius:16px;background-color:#fff;transition:border-color .2s,box-shadow .2s}
  .auth-card input[type=email]{background:#fff ${mail} 16px center/22px no-repeat;padding-left:50px}
  .auth-card #password{background:#fff ${lock} 16px center/22px no-repeat;padding-left:50px}
  .auth-card input:not([type=checkbox]):focus{outline:0;border-color:#0047c6;box-shadow:0 0 0 5px rgba(0,71,198,.2)}
  .auth-card .button{width:100%;padding:16px;border:0;border-radius:18px;color:#fff;background:linear-gradient(90deg,#020161,#0047c6 60%,#2f7dff);box-shadow:0 10px 24px rgba(0,71,198,.35);cursor:pointer;transition:transform .2s,box-shadow .2s}
  .auth-card .button:hover{transform:translateY(-3px);box-shadow:0 16px 32px rgba(0,71,198,.45)}
  .auth-card .button:disabled{opacity:.6;cursor:wait}
  .auth-card .show,.auth-card #back{border:2px solid #d5def5;border-radius:14px;background:#fff;color:#020161;padding:12px 18px;cursor:pointer}
  .auth-card #back{margin:0 0 10px}
  .auth-card .msg{color:#020161;font-weight:700}
  @keyframes auth-in{from{opacity:0;translate:0 30px}}
  @keyframes auth-float{50%{translate:0 -10px}}
  @media(max-width:760px){.auth-card{grid-template-columns:1fr}.auth-card form{padding:28px}.auth-side img{width:110px;height:110px}}
  @media(prefers-reduced-motion:reduce){.auth-card,.auth-side img{animation:none}}
  </style>`);

  const card = document.createElement('div');
  card.className = 'auth-card';
  card.innerHTML = `<div class="auth-side"><img src="images/logo-large.png" alt="">
    <strong>Ethio PMS</strong>
    <p>Property management, simplified. Manage your buildings, tenants and finances.</p></div>`;
  form.replaceWith(card);
  card.append(form);

  // Eye icon instead of the Show / Hide words
  const eye = svg("<path d='M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z'/><circle cx='12' cy='12' r='3'/>");
  const eyeOff = svg("<path d='M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z'/><circle cx='12' cy='12' r='3'/><path d='M4 4l16 16'/>");
  document.head.insertAdjacentHTML('beforeend', `<style>
    .auth-card .show{width:64px;flex:none;font-size:0;background:#fff ${eye} center/24px no-repeat}
    .auth-card .show.visible{background-image:${eyeOff}}
  </style>`);
  form.querySelectorAll('.show').forEach((button) => {
    const input = button.previousElementSibling;
    const update = () => {
      const visible = input.type === 'text';
      button.classList.toggle('visible', visible);
      button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    };
    button.addEventListener('click', update);
    update();
  });

  const hints = { email: 'Enter your email', password: 'Enter your password', company: 'Enter your company name', name: 'Enter your full name' };
  Object.entries(hints).forEach(([id, text]) => {
    const input = form.querySelector('#' + id);
    if (input) input.placeholder = text;
  });
})();