'use strict';

const menuButton = document.querySelector('.menu-btn');
const navigation = document.querySelector('#nav-links');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { setMenu(false); menuButton.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setMenu(false); });
window.matchMedia('(min-width: 781px)').addEventListener('change', () => setMenu(false));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  document.documentElement.classList.add('js');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}
if ('IntersectionObserver' in window) {
  const navAnchors = [...navigation.querySelectorAll('a:not(.button)')];
  const activeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(link => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-20% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => activeObserver.observe(section));
}
const hero = document.querySelector('.hero');
const scene = document.querySelector('.orbit-scene');
if (window.matchMedia('(pointer:fine)').matches && !reduceMotion.matches) {
  hero.addEventListener('pointermove', event => {
    const bounds = hero.getBoundingClientRect();
    scene.style.setProperty('--px', ((event.clientX - bounds.left) / bounds.width - 0.5) * 16 + 'px');
    scene.style.setProperty('--py', ((event.clientY - bounds.top) / bounds.height - 0.5) * 16 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    scene.style.setProperty('--px', '0px');
    scene.style.setProperty('--py', '0px');
  });
}

const serviceField = document.querySelector('#service');
document.querySelectorAll('.service-link').forEach(link => {
  link.addEventListener('click', () => { serviceField.value = link.dataset.service; });
});

const projects = {
  streakheroes: { title: 'StreakHeroes', type: 'Developer productivity platform', description: 'A coding habit platform designed to help developers track their progress, build streaks, compete with friends and level up their developer journey.', image: 'assets/streakheroes.png', alt: 'StreakHeroes website and coding dashboard' },
  flowara: { title: 'Flowara', type: 'Freelance business toolkit', description: 'A digital workspace for freelancers to manage clients, projects, proposals, pricing, invoices and payments in one place.', image: 'assets/flowara.png', alt: 'Flowara freelance business website' },
  paws: { title: 'Paws Connect', type: 'Dog rescue & adoption platform', description: 'A platform for dog rescue and adoption, with experiences for reporting, rescuing, helping and adopting dogs.', image: 'assets/paws-connect.png', alt: 'PawsConnect rescue and adoption platform' }
};
const dialog = document.querySelector('#project-dialog');
let previousFocus = null;
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    if (!project) return;
    previousFocus = button;
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-type').textContent = project.type;
    document.querySelector('#dialog-description').textContent = project.description;
    const image = document.querySelector('#dialog-image');
    image.src = project.image;
    image.alt = project.alt;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else window.open(project.image, '_blank', 'noopener');
  });
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { if (previousFocus) previousFocus.focus({ preventScroll: true }); previousFocus = null; });
document.querySelector('#dialog-cta').addEventListener('click', () => {
  previousFocus = null;
  dialog.close();
  serviceField.value = 'MVP development';
  document.querySelector('#name').focus({ preventScroll: true });
});

const form = document.querySelector('#enquiry-form');
const formFeedback = document.querySelector('#form-feedback');
const draftLink = document.querySelector('#draft-link');
const copyButton = document.querySelector('#copy-enquiry');
let draftText = '';
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const email = String(data.get('email')).trim();
  const service = String(data.get('service'));
  const message = String(data.get('message')).trim();
  const subject = 'Project enquiry — ' + service;
  draftText = 'Hello Nova Creationz,\n\nI would like to discuss a project.\n\nName: ' + name + '\nEmail: ' + email + '\nService: ' + service + '\n\nProject details:\n' + message + '\n\nThank you!';
  const mailto = 'mailto:hello@novacreationz.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(draftText);
  draftLink.href = mailto;
  formFeedback.hidden = false;
  copyButton.textContent = 'copy the enquiry';
  window.location.href = mailto;
});
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText);
    copyButton.textContent = 'enquiry copied';
  } catch {
    copyButton.textContent = 'copy unavailable — use the email link';
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();
