'use strict';

document.documentElement.classList.remove('sem-js');

const menu = document.querySelector('#navegacao');
const menuToggle = document.querySelector('#menu-toggle');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.masthead')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 721px)').addEventListener('change', () => setMenu(false));

const tabs = [...document.querySelectorAll('.lesson-tabs [role="tab"]')];
function selectLesson(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectLesson(tab));
  tab.addEventListener('keydown', (event) => {
    const choices = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(choices, event.key)) return;
    event.preventDefault();
    const next = tabs[choices[event.key]];
    selectLesson(next);
    next.focus();
  });
}

const art = document.querySelector('#art-dialog');
const artOpener = document.querySelector('#open-art');
artOpener.addEventListener('click', () => {
  const fullImage = document.querySelector('#art-full');
  if (!fullImage.hasAttribute('src')) fullImage.src = 'assets/piano-2048.webp';
  art.showModal();
});
document.querySelector('#close-art').addEventListener('click', () => art.close());
art.addEventListener('click', (event) => {
  if (event.target !== art) return;
  const box = art.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) art.close();
});
art.addEventListener('close', () => artOpener.focus({ preventScroll: true }));

const parts = {
  teclas: 'Ao baixar uma tecla, você aciona um pequeno martelo de feltro que bate nas cordas.',
  cordas: 'As cordas vibram quando o martelo as atinge. O tampo de madeira ajuda a projetar o som pela sala.',
  pedais: 'Com o pedal direito pressionado, as notas continuam soando mesmo depois que você solta as teclas.',
};
const partButtons = [...art.querySelectorAll('[data-part]')];
for (const button of partButtons) {
  button.addEventListener('click', () => {
    for (const part of partButtons) part.setAttribute('aria-pressed', String(part === button));
    document.querySelector('#part-description').textContent = parts[button.dataset.part];
  });
}
