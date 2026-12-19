// main.js
(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open menu');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById('enquiry-form');
  const status = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = [
        'Hello AbhystraX! I would like to discuss a website project.',
        '',
        `Name: ${String(data.get('name') || '').trim()}`,
        `Email: ${String(data.get('email') || '').trim()}`,
        `Business: ${String(data.get('business') || 'Not specified').trim()}`,
        `Project: ${String(data.get('project') || '').trim()}`,
        `Budget: ${String(data.get('budget') || 'Not specified').trim()}`,
        `Details: ${String(data.get('message') || '').trim()}`
      ].join('\n');
      const url = `https://wa.me/917287854773?text=${encodeURIComponent(message)}`;
      if (status) status.textContent = 'Opening WhatsApp. Please review your message and press send there.';
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }
})();
