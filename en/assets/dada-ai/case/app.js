const assetBase=new URL('./assets/',document.currentScript.src).href;
const dialog=document.querySelector('#lightbox');
let lastTrigger;
document.addEventListener('click',event=>{const button=event.target.closest('.image-button');if(!button)return;lastTrigger=button;const image=button.querySelector('img');const big=document.querySelector('#lightbox-img');big.src=image.src;big.alt=image.alt;document.querySelector('#lightbox-caption').textContent=image.alt;dialog.showModal();document.body.classList.add('modal-open');document.querySelector('.lightbox-scroll').scrollTop=0;});
document.querySelector('#close-lightbox').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastTrigger?.focus({preventScroll:true});});
const compare = document.querySelector('#consistency');
const comparisons = {
  home: {
    mobile: ['Stacked sections', 'The top switch already separates the workspace from libraries. I stacked personal and shared libraries to avoid a second row of tabs.'],
    pc: ['Sidebar and tabs', 'The sidebar switches tools. Tabs separate personal and shared libraries, leaving room for descriptions on each card.'],
    note: 'The web mockup includes a discovery tab called Knowledge Plaza. It didn’t ship.'
  },
  upload: {
    mobile: ['Choose a source', 'I grouped options in a bottom sheet so people can pick a file, start recording or write a note without leaving the library first.'],
    pc: ['Drop or browse', 'The upload dialog supports drag and drop and a file picker. It shows supported formats and available storage before upload.'],
    note: 'File formats and storage limits shown in these designs are examples.'
  },
  select: {
    mobile: ['Actions within reach', 'After selecting files, people can tap Move or Copy in the bottom action bar.'],
    pc: ['Actions above the list', 'I placed bulk actions above the file rows so the selection stays visible while people choose an action.']
  },
  move: {
    mobile: ['A full-screen list', 'I gave the library picker its own screen so people can scroll through personal and shared libraries.'],
    pc: ['A dialog over the source', 'The same categories appear in a dialog. The original file list stays in the background for context.']
  },
  folder: {
    mobile: ['Confirm at the bottom', 'The folder path sits above the files. The action at the bottom confirms the destination.'],
    pc: ['Confirm in the dialog', 'The path, folder contents and confirmation stay together in the dialog, with the source folder behind it.']
  }
};
const phases = compare.querySelector('.transfer-steps');
let phase = 'select';
function showPair(task) {
  phases.hidden = task !== 'transfer';
  const key = phases.hidden ? task : phase;
  const design = comparisons[key];
  compare.querySelectorAll('[data-task]').forEach(button => button.setAttribute('aria-pressed', button.dataset.task === task));
  phases.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', button.dataset.phase === phase));
  compare.querySelectorAll('[data-device]').forEach(figure => {
    const device = figure.dataset.device;
    const [heading, copy] = design[device];
    const label = (device === 'mobile' ? 'Mobile' : 'Web') + ' · ' + heading;
    figure.querySelector('h3').textContent = label;
    figure.querySelector('p').textContent = copy;
    const img = figure.querySelector('img');
    img.alt = label;
    img.src = assetBase + device + '-' + key + '.png';
    figure.querySelector('button').setAttribute('aria-label', 'Enlarge: ' + label);
  });
  compare.querySelector('.device-note').textContent = design.note || 'Select either screen to see the original design.';
}
compare.querySelectorAll('[data-task]').forEach(button => button.onclick = () => showPair(button.dataset.task));
phases.querySelectorAll('button').forEach(button => button.onclick = () => {
  phase = button.dataset.phase;
  showPair('transfer');
});
function openComparison() {
  if (location.hash === '#architecture' || location.hash === '#upload') {
    showPair(location.hash === '#upload' ? 'upload' : 'home');
    compare.scrollIntoView();
  }
}
showPair('home');
openComparison();
window.addEventListener('hashchange', openComparison);
const pet=document.querySelector('#loading-pet'),motionButton=document.querySelector('#motion-toggle');let playing=false;
function setMotion(value){playing=value;pet.src=`${assetBase}loading${playing?'':'-still'}.${playing?'gif':'png'}`;motionButton.textContent=playing?'Pause animation':'Play animation';motionButton.setAttribute('aria-pressed',String(playing));}
motionButton.addEventListener('click',()=>setMotion(!playing));
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const motionObserver=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting&&playing)setMotion(false);}}, {threshold:0});motionObserver.observe(pet);
motionPreference.addEventListener('change',e=>{if(e.matches)setMotion(false);});
const links=[...document.querySelectorAll('nav a')];const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){links.forEach(a=>{const active=a.hash==='#'+entry.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}},{rootMargin:'-15% 0px -55% 0px'});links.forEach(a=>{const section=document.querySelector(a.hash);if(section)observer.observe(section);});

const heroCat=document.querySelector('#hero-cat');
// Static fallback uses the same artwork for visitors who prefer reduced motion.
if(heroCat){const still=new URL('../../../project-dada-ai-cover.png',assetBase).href;const setHero=()=>heroCat.src=motionPreference.matches?still:new URL('../../../project-dada-ai-cover-clear.webp?v=clear-1',assetBase).href;setHero();motionPreference.addEventListener('change',setHero);}

const fileChoice = document.querySelector('.file-choice');
if (fileChoice) {
  const views = fileChoice.querySelectorAll('[data-list]');
  views.forEach(view => view.addEventListener('click', () => {
    const icons = view.dataset.list === 'icons';
    views.forEach(item => item.setAttribute('aria-pressed', String(item === view)));
    fileChoice.classList.toggle('icons-only', icons);
    fileChoice.querySelector('figcaption').textContent = icons
      ? 'Reconstructed example · File type icons only'
      : 'Original design · Document and image thumbnails';
  }));
}

// Library membership, VIP and editing rights are independent.
const accessChoices = document.querySelectorAll('#sharing [aria-controls]');
function showAccess(id) {
  accessChoices.forEach(choice => {
    const target = choice.getAttribute('aria-controls');
    choice.setAttribute('aria-pressed', String(target === id));
    document.getElementById(target).hidden = target !== id;
  });
}
accessChoices.forEach(choice => choice.addEventListener('click', () => showAccess(choice.getAttribute('aria-controls'))));
function followAccessLink() {
  const id = location.hash.slice(1);
  if ([...accessChoices].some(choice => choice.getAttribute('aria-controls') === id)) {
    showAccess(id);
    document.getElementById('sharing').scrollIntoView();
  }
}
followAccessLink();
window.addEventListener('hashchange', followAccessLink);
