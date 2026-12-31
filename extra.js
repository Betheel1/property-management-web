// Plan finder
(() => {
  const grid = document.querySelector('#pricing .grid');
  if (!grid) return;
  const box = document.createElement('div');
  box.className = 'finder';
  box.innerHTML = '<label for="count">How many buildings do you manage?</label><input id="count" type="range" min="1" max="10" value="1"><p role="status"></p>';
  grid.before(box);
  const slider = box.querySelector('input');
  const update = () => {
    const n = Number(slider.value);
    const picks = n === 1 ? [0] : n === 2 ? [1] : n === 3 ? [1, 2] : [2];
    const cards = grid.querySelectorAll('article');
    cards.forEach((c, i) => c.classList.toggle('match', picks.includes(i)));
    const names = picks.map((i) => cards[i].querySelector('h3').textContent).join(' or ');
    box.querySelector('p').textContent = `${n} building${n > 1 ? 's' : ''}: ${names}`;
  };
  slider.addEventListener('input', update);
  update();
})();