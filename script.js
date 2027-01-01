'use strict';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const cursor = document.querySelector('.cursor');
const ring = document.querySelector('.cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, frame = 0, cursorReady = false;

function updateCursor() {
  frame = 0;
  ringX += (mouseX - ringX) * .18;
  ringY += (mouseY - ringY) * .18;
  cursor.style.transform = `translate3d(${mouseX}px,${mouseY}px,0) translate(-50%,-50%)`;
  ring.style.transform = `translate3d(${ringX}px,${ringY}px,0) translate(-50%,-50%)`;
  if (Math.abs(mouseX-ringX) + Math.abs(mouseY-ringY) > .5) frame = requestAnimationFrame(updateCursor);
}
function syncPointer() {
  root.classList.toggle('has-cursor', finePointer.matches && !reduceMotion.matches);
  if (!root.classList.contains('has-cursor')) {
    root.classList.remove('cursor-active');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    cursorReady = false;
    document.querySelectorAll('.magnetic').forEach(el => el.style.transform = '');
  }
}
syncPointer();
finePointer.addEventListener('change', syncPointer);
reduceMotion.addEventListener('change', syncPointer);
window.addEventListener('pointermove', event => {
  if (!root.classList.contains('has-cursor') || event.pointerType === 'touch') return;
  mouseX = event.clientX; mouseY = event.clientY;
  if (!cursorReady) { ringX = mouseX; ringY = mouseY; cursorReady = true; }
  root.classList.add('cursor-active');
  ring.classList.toggle('big', Boolean(event.target.closest && event.target.closest('a,button,.service,.project')));
  if (!frame) frame = requestAnimationFrame(updateCursor);
});
document.documentElement.addEventListener('pointerleave', () => {
  root.classList.remove('cursor-active'); cursorReady = false;
});
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('pointermove', event => {
    if (!root.classList.contains('has-cursor')) return;
    const bounds = el.getBoundingClientRect();
    el.style.transform = `translate(${(event.clientX-bounds.left-bounds.width/2)*.13}px,${(event.clientY-bounds.top-bounds.height/2)*.13}px)`;
  });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

const menu = document.querySelector('.menu-btn');
const nav = document.querySelector('#main-nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.site-header')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  root.classList.add('motion-enabled');
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}
if ('IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const activeObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) links.forEach(link => {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }), { rootMargin: '-18% 0px -60% 0px' });
  document.querySelectorAll('section[id]').forEach(section => activeObserver.observe(section));
}

const hero = document.querySelector('.hero');
const chips = [...hero.querySelectorAll('.floating-chip')];
hero.addEventListener('pointermove', e => {
  if (!root.classList.contains('has-cursor')) return;
  const bounds = hero.getBoundingClientRect();
  const x = (e.clientX-bounds.left)/bounds.width-.5;
  const y = (e.clientY-bounds.top)/bounds.height-.5;
  chips.forEach((chip, i) => {
    chip.style.translate = `${x*(i+1)*12}px ${y*(i+1)*10}px`;
  });
});
hero.addEventListener('pointerleave', () => chips.forEach(chip => chip.style.translate = ''));

const projects = {
  streakheroes: {title:'StreakHeroes', type:'Developer productivity platform', img:'assets/streakheroes.png', description:'A coding habit platform designed to help developers track progress, build streaks, compete with friends and level up their developer journey.'},
  flowara: {title:'Flowara', type:'Freelance business toolkit', img:'assets/flowara.png', description:'A single workspace for freelancers to manage clients, projects, proposals, pricing, invoices and payments.'},
  paws: {title:'Paws Connect', type:'Dog rescue & adoption platform', img:'assets/paws-connect.png', description:'A platform for dog rescue and adoption, with experiences for reporting, rescuing, helping and adopting dogs.'}
};
const preview = document.querySelector('#project-dialog');
const enquiry = document.querySelector('#enquiry-dialog');
const service = document.querySelector('#enquiry-service');
const form = document.querySelector('#enquiry-form');
const supportsDialog = typeof preview.showModal === 'function';
let previousFocus = null;

function openDialog(dialog, trigger) {
  if (!supportsDialog) return false;
  setMenu(false);
  previousFocus = trigger || document.activeElement;
  dialog.showModal();
  return true;
}
[preview,enquiry].forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (previousFocus && !document.querySelector('dialog[open]')) {
      previousFocus.focus({preventScroll:true});
      previousFocus = null;
    }
  });
});
document.querySelectorAll('[data-project]').forEach(link => link.addEventListener('click', e => {
  if (!supportsDialog) return;
  const project = projects[link.dataset.project];
  if (!project) return;
  e.preventDefault();
  document.querySelector('#project-title').textContent = project.title;
  document.querySelector('#project-type').textContent = project.type + " · Under construction";
  document.querySelector('#project-description').textContent = project.description;
  const image = document.querySelector('#project-preview');
  image.src = project.img;
  image.alt = project.title + ' product interface';
  openDialog(preview, link);
}));
function openEnquiry(trigger, selectedService = '') {
  if (!supportsDialog) return false;
  if (selectedService) service.value = selectedService;
  return openDialog(enquiry, trigger);
}
document.querySelectorAll('[data-enquiry],[data-service]').forEach(link => link.addEventListener('click', e => {
  if (openEnquiry(link, link.dataset.service || '')) e.preventDefault();
}));
document.querySelector('#project-enquiry').addEventListener('click', e => {
  if (!supportsDialog) return;
  e.preventDefault();
  const originalTrigger = previousFocus;
  preview.close();
  openEnquiry(originalTrigger, 'MVP Development');
});

const feedback = document.querySelector('#feedback');
const draftLink = document.querySelector('#draft-link');
const copyDraft = document.querySelector('#copy-draft');
let draftText = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const chosen = String(data.get('service'));
  draftText = 'Hello Nova Creationz,\n\nI would like to discuss a project.\n\nName: '+String(data.get('name')).trim()+'\nEmail: '+String(data.get('email')).trim()+'\nService: '+chosen+'\n\nProject details:\n'+String(data.get('message')).trim()+'\n\nThank you!';
  const url = 'mailto:novacreation2k26@gmail.com?subject='+encodeURIComponent('Project enquiry — '+chosen)+'&body='+encodeURIComponent(draftText);
  draftLink.href = url;
  feedback.hidden = false;
  copyDraft.textContent = 'copy your enquiry';
  window.location.href = url;
});
copyDraft.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(draftText); copyDraft.textContent = 'enquiry copied'; }
  catch { copyDraft.textContent = 'copy unavailable — use the email link'; }
});
document.querySelector('#year').textContent = new Date().getFullYear();


// Scroll-linked atmosphere. A single event-driven, passive rAF loop reads the
// scroll position then updates only transform-based visual properties.
const desktopParallax = matchMedia('(min-width: 801px) and (pointer: fine)');
let scrollFrame = 0;
function renderScroll() {
  scrollFrame = 0;
  const y = Math.max(0, window.scrollY);
  const scrollRange = Math.max(1, root.scrollHeight - window.innerHeight);
  root.style.setProperty('--scroll-progress', String(Math.min(1, y / scrollRange)));
  const offset = desktopParallax.matches && !reduceMotion.matches
    ? Math.min(y, hero.offsetHeight) : 0;
  hero.style.setProperty('--hero-drift', `${offset * .18}px`);
  hero.style.setProperty('--hero-grid-drift', `${offset * .08}px`);
}
function scheduleScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScroll);
}
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll, { passive: true });
window.addEventListener('load', scheduleScroll, { once: true });
desktopParallax.addEventListener('change', scheduleScroll);
reduceMotion.addEventListener('change', scheduleScroll);
scheduleScroll();
