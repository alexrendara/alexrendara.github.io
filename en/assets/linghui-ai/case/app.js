// Each route has four screens to inspect. The video introduction precedes its three product steps.
const paths = {
  ip: [
    ['avatar-custom-1-0', 'Preview the process', 'I paired a sample photo with an outline of the steps ahead. First-time creators can see what they need before choosing a photo.'],
    ['avatar-custom-2-1', 'Choose a visual style', 'I put examples beside each style name so creators can compare the look of an avatar before asking the AI to generate it.'],
    ['avatar-custom-3-1', 'Write the script and choose a voice', 'I kept the generated avatar in view while creators write and choose a voice. They can judge whether the words and voice fit the character without leaving the screen.'],
    ['avatar-custom-4', 'Leave while the video renders', 'I gave creators a choice to start another video or check progress. The screen also tells them where to find the task in their profile.']
  ],
  talk: [
    ['talking-avatar-1-0', 'Preview a lip-synced clip', 'The introduction compares source footage with an example result. Starting with video lets creators skip avatar styling and go straight to preparing footage.'],
    ['talking-avatar-1-1', 'Check the footage', 'I placed examples of clear, front-facing shots and obstructed faces above the recording and upload buttons, where creators can still change their source.'],
    ['talking-avatar-2-1', 'Give the clip a new script', 'The source video stays visible above the script and voice controls. I kept these controls in the same order as the photo workflow so creators can switch paths without relearning them.'],
    ['talking-avatar-2-2', 'Find the video later', 'The progress screen points to talking-avatar videos in the profile. Creators can leave the screen and return to that specific collection to check the result.']
  ]
};
const walkthrough = document.querySelector('#creation');
const choices = walkthrough.querySelectorAll('[data-flow]');
const screens = walkthrough.querySelectorAll('[data-screen]');
const preview = walkthrough.querySelector('.path-stage img');
let path = 'ip', current = 0;
function showScreen(index) {
  const sequence = paths[path];
  current = Math.max(0, Math.min(index, sequence.length - 1));
  const [file, title, explanation] = sequence[current];
  choices.forEach(button => button.setAttribute('aria-pressed', button.dataset.flow === path));
  screens.forEach((button, i) => {
    button.setAttribute('aria-pressed', i === current);
    button.setAttribute('aria-label', sequence[i][1]);
    button.innerText = sequence[i][1];
  });
  walkthrough.querySelector('.path-caption h3').textContent = title;
  walkthrough.querySelector('.path-caption p').textContent = explanation;
  preview.src = '../assets/linghui-ai/case/assets/' + file + '.png';
  preview.alt = title;
  preview.parentElement.setAttribute('aria-label', 'Enlarge: ' + title);
  walkthrough.querySelector('figcaption span').textContent = 'Screen ' + (current + 1) + ' / ' + sequence.length;
  walkthrough.querySelector('[data-shift="-1"]').disabled = current === 0;
  walkthrough.querySelector('[data-shift="1"]').disabled = current === sequence.length - 1;
}
choices.forEach(button => button.addEventListener('click', () => {
  if (path !== button.dataset.flow) {
    path = button.dataset.flow;
    showScreen(0);
  }
}));
screens.forEach(button => button.addEventListener('click', () => showScreen(Number(button.dataset.screen))));
walkthrough.querySelectorAll('[data-shift]').forEach(button => button.addEventListener('click', () => showScreen(current + Number(button.dataset.shift))));
showScreen(0);

const dialog=document.querySelector('#lightbox');let opener;
document.addEventListener('click',e=>{const b=e.target.closest('.image-button');if(!b)return;opener=b;const im=b.querySelector('img');document.querySelector('#lightbox-img').src=im.src;document.querySelector('#lightbox-img').alt=im.alt;document.querySelector('#lightbox-caption').textContent=im.alt;dialog.showModal();document.body.classList.add('modal-open');document.querySelector('.lightbox-scroll').scrollTop=0;});
document.querySelector('#close-lightbox').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus();});
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}});},{rootMargin:'-15% 0px -60% 0px'});document.querySelectorAll('section[id]').forEach(s=>observer.observe(s));

// Illustrative scenarios using the original asset reuse rules.
const scenarios = {
  first: {
    intro: 'On the first visit, a short guide previews the steps before the creator starts.',
    avatar: ['Create an avatar', 'Upload a photo and choose a visual style.'],
    audio: ['Generate a voiceover', 'Enter a script and choose a voice.'],
    video: 'Combine the two assets. Both remain available for future videos.'
  },
  script: {
    intro: 'For the next episode, the creator can skip the guide and keep the same character.',
    avatar: ['Select a saved avatar', 'Skip the photo upload and style selection.'],
    audio: ['Generate a new voiceover', 'The words have changed, so the video needs fresh audio.'],
    video: 'Pair the familiar character with the new narration.'
  },
  remix: {
    intro: 'To try another look for the same message, the creator can keep the existing audio.',
    avatar: ['Create a different avatar', 'Choose a new style for the character.'],
    audio: ['Select a saved voiceover', 'Reuse the recording without entering the script again.'],
    video: 'Pair the new character with the original narration.'
  }
};
const reuseSection = document.querySelector('#reuse');
const switches = reuseSection.querySelectorAll('[data-version]');
const materials = reuseSection.querySelectorAll('.materials li');
function compareVersion(key) {
  const scene = scenarios[key];
  reuseSection.dataset.scenario = key;
  switches.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.version === key));
  reuseSection.querySelector('.scenario').textContent = scene.intro;
  [scene.avatar, scene.audio, ['Generate the video', scene.video]].forEach(([title, detail], index) => {
    const row = materials[index];
    const saved = (key === 'script' && index === 0) || (key === 'remix' && index === 1);
    row.classList.toggle('saved', saved);
    row.querySelector('small').textContent = saved ? 'Reuse' : 'Create';
    row.querySelector('h3').textContent = title;
    row.querySelector('p').textContent = detail;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && row.animate) {
      row.querySelector('.sample').animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260,delay:index*45});
    }
  });
}
switches.forEach(btn => btn.addEventListener('click', () => compareVersion(btn.dataset.version)));
compareVersion('script');
