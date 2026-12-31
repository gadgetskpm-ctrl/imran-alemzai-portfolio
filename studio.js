(() => {
  'use strict';
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const closeMenu = (returnFocus = false) => {
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label','Menu');
    nav?.classList.remove('is-open');
    document.documentElement.classList.remove('nav-open');
    if (returnFocus) navToggle?.focus();
  };
  navToggle?.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label',open?'Close menu':'Menu');
    nav?.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);
    if (open) requestAnimationFrame(() => nav?.querySelector('a')?.focus());
  });
  nav?.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (!nav?.classList.contains('is-open')) return;
    if (event.key === 'Escape') { closeMenu(true); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...nav.querySelectorAll('a'), navToggle].filter(Boolean);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  document.querySelectorAll('[data-project]').forEach((link) => link.addEventListener('click', () => {
    const select = document.querySelector('#contact-build');
    const option = select ? [...select.options].find((item) => item.text === link.dataset.project) : null;
    if (option) { select.value = option.value; select.dispatchEvent(new Event('change', { bubbles: true })); }
  }));
  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });

  document.addEventListener('pointerdown',event=>{if(!nav.contains(event.target)&&!navToggle.contains(event.target))closeMenu()});
  matchMedia('(max-width:1020px)').addEventListener?.('change',()=>closeMenu());
  document.querySelectorAll('[data-workflow]').forEach((root) => {
    const steps = [...root.querySelectorAll('li')];
    const run = root.querySelector('[data-workflow-run]');
    const approve = root.querySelector('[data-workflow-approve]');
    const reset = root.querySelector('[data-workflow-reset]');
    const status = root.querySelector('[data-workflow-status]');
    let timers = [];
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const setStep = (index) => steps.forEach((step, itemIndex) => step.classList.toggle('is-active', itemIndex <= index));
    const doReset = () => { clearTimers(); setStep(0); run.disabled = false; approve.disabled = true; status.textContent = 'Ready to run a safe local demonstration.'; };
    run.addEventListener('click', () => {
      clearTimers(); run.disabled = true; approve.disabled = true; setStep(0); status.textContent = 'Organizing the sample request…';
      const delay = motionQuery.matches ? 0 : 650;
      timers.push(setTimeout(() => { setStep(1); status.textContent = 'A sample draft has been prepared.'; }, delay));
      timers.push(setTimeout(() => { setStep(2); approve.disabled = false; status.textContent = 'Paused at human approval. Nothing has been sent.'; }, delay * 2));
    });
    approve.addEventListener('click', () => { setStep(3); approve.disabled = true; status.textContent = 'Sample approved. Final handoff recorded locally.'; });
    reset.addEventListener('click', doReset);
  });
})();
