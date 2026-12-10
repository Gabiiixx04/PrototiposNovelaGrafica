const prompts = [...document.querySelectorAll('.prompt')];
const expandButton = document.querySelector('#expandir');
const indexLinks = [...document.querySelectorAll('#indice nav a')];

function updateButton() {
  const allOpen = prompts.every((prompt) => prompt.open);
  expandButton.textContent = allOpen ? 'Cerrar todos los mensajes' : 'Abrir todos los mensajes';
}

function updateIndex() {
  const target = document.getElementById(location.hash.slice(1));
  const chapter = target?.closest('.chapter');
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
  }
  for (const link of indexLinks) {
    if (chapter && link.hash === `#${chapter.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

expandButton.hidden = false;
expandButton.addEventListener('click', () => {
  const open = prompts.some((prompt) => !prompt.open);
  for (const prompt of prompts) {
    prompt.open = open;
  }
  updateButton();
});

for (const prompt of prompts) {
  prompt.addEventListener('toggle', updateButton);
}
window.addEventListener('hashchange', updateIndex);
updateIndex();
