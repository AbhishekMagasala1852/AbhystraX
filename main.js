// main.js
(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#nav');

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('open');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  const form = document.querySelector('#enquiry-form');
  const status = document.querySelector('#form-status');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const message = [
        'Hi AbhystraX, I would like to discuss a website project.',
        '',
        `Name: ${String(data.get('name') || '').trim()}`,
        `Email: ${String(data.get('email') || '').trim()}`,
        `Business: ${String(data.get('business') || '').trim() || 'Not provided'}`,
        `Project type: ${String(data.get('type') || '').trim()}`,
        `Budget: ${String(data.get('budget') || '').trim()}`,
        `Project details: ${String(data.get('message') || '').trim()}`
      ].join('\n');

      const whatsappUrl = `https://wa.me/917287854773?text=${encodeURIComponent(message)}`;
      if (status) status.textContent = 'Opening WhatsApp. Review your message and tap Send to submit it.';
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  const revealTargets = document.querySelectorAll(
    '.intro, .project, .service, .price-card, .studio-art, .studio-copy, .process-grid article, .faq details'
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });

    revealTargets.forEach((element) => {
      element.classList.add('reveal');
      observer.observe(element);
    });
  }
})();
