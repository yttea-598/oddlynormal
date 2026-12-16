// Match the liquid in the cork press to the finished potion, including a restored station.
// The game alone owns the timing, formula and success state.
(() => {
  window.addEventListener('brew:stage', () => {
    const shelf = document.getElementById('dispensary');
    if (shelf?.dataset.phase !== 'cork') return;
    const name = shelf.querySelector('.patient-order-note h2')?.textContent;
    shelf.classList.toggle('oat-teal-liquid', name === 'Nox');
  });
})();
