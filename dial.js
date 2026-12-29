// The round "+" button opens the list of tools above it. The small "i" button shows
// who made DayMark.
(() => {
  'use strict';
  const dial = document.getElementById('dial');
  const button = document.getElementById('open-dial');
  const actions = document.getElementById('dial-actions');

  document.getElementById('open-about').addEventListener('click', () => {
    document.getElementById('about').showModal();
  });

  function toggle(open) {
    actions.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => toggle(actions.hidden));
  // Runs before the tool itself, so a dialog returns the focus to a visible button.
  actions.addEventListener('click', event => {
    if (!event.target.closest('[data-closes]')) return;
    button.focus({preventScroll:true});
    toggle(false);
  }, true);
  document.addEventListener('pointerdown', event => {
    if (!dial.contains(event.target)) toggle(false);
  });
  dial.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || actions.hidden) return;
    button.focus({preventScroll:true});
    toggle(false);
  });
})();
