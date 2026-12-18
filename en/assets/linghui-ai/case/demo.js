(() => {
  const root = document.querySelector('#prototype');
  const get = selector => root.querySelector(selector);
  const studio = get('.studio'), form = get('form'), script = get('textarea');
  const panel = get('.render-state'), title = get('.render-state h3'), primary = get('.render-state .primary');
  const edit = get('.render-state .secondary'), meter = get('progress'), caption = get('.subtitle');
  const clip = get('video');
  const clipBase = new URL('clips/', document.currentScript.src);
  const options = get('.next-options'), kept = get('.kept');
  const previous = get('.return-preview');
  // Only a successful render replaces the last preview. Playback never creates a version.
  let last = null, keep = null, session = 0;
  const normalise = value => value.trim().replace(/\s+/gu, ' ');
  const summary = () => keep === 'avatar'
    ? 'Same avatar · New voiceover'
    : keep === 'voice' ? 'Same voiceover · New avatar' : 'New preview';

  function state(label, heading, message, action, handler) {
    get('.render-state .state-label').textContent = label;
    title.textContent = heading;
    get('.message').textContent = message;
    primary.textContent = action;
    primary.onclick = handler;
    options.hidden = true;
    meter.hidden = true;
    edit.hidden = false;
  }
  const synth = window.speechSynthesis;
  const voiceFor = text => {
    const language = /[\u3400-\u9fff]/.test(text) ? 'zh' : 'en';
    return synth?.getVoices().find(v => v.localService && v.lang.startsWith(language));
  };
  let lines = [], timer, speech;
  function update() {
    const avatar = form.elements.avatar.value;
    if (clip.dataset.avatar !== avatar) {
      clip.dataset.avatar = avatar;
      clip.src = new URL(avatar + '.mp4?v=5', clipBase).href;
    }
    studio.dataset.avatar = avatar;
    get('.still .face').setAttribute('aria-label', avatar);
    get('#count').textContent = script.value.length + ' / 160';
    const unchanged = keep === 'avatar' && normalise(script.value) === normalise(last.script);
    script.setCustomValidity(!script.value.trim() ? 'Enter a line for your avatar.'
      : unchanged ? 'Change the script for your next video.' : '');
    get('#pace-label').textContent = form.elements.tone.value + ' · ' + (voiceFor(script.value) ? 'Device voice' : 'Captions only');
    // Keep long words and unspaced scripts inside the preview.
    lines = [];
    for (const word of script.value.trim().split(/\s+/u)) {
      const chunks = word.match(/.{1,22}/gu) || [];
      for (const chunk of chunks) {
        const index = lines.length - 1;
        if (index >= 0 && lines[index].length + chunk.length < 24) lines[index] += ' ' + chunk;
        else lines.push(chunk);
      }
    }
    caption.textContent = lines[0] || '';
    get('#take').textContent = avatar + ' · Preview';
  }
  function stop() {
    session++;
    clearInterval(timer);
    clip.pause();
    clip.hidden = true;
    if (clip.readyState) clip.currentTime = 0;
    if (speech) { synth.cancel(); speech = null; }
  }
  function play() {
    const id = ++session;
    const upbeat = form.elements.tone.value === 'Upbeat';
    const voice = voiceFor(script.value);
    const text = script.value.trim().replace(/\s+/gu, ' ');
    let offset = 0;
    const starts = lines.map(line => {
      const start = text.indexOf(line, offset);
      offset = start + line.length;
      return start;
    });
    const seconds = Math.max(1.5, text.split(' ').length * .32, text.length * .064) / (upbeat ? 1.17 : 1);
    let followingSpeech = false;
    function finish() {
      if (session !== id) return;
      stop();
      ready();
    }
    function show(index) {
      caption.textContent = lines[index];
      get('#take').textContent = 'Caption ' + (index + 1) + ' / ' + lines.length;
    }
    primary.textContent = 'Stop preview';
    primary.onclick = finish;
    show(0);
    clip.muted = true;
    clip.playbackRate = upbeat ? 1.17 : 1;
    clip.hidden = false;
    clip.play().catch(() => {
      if (session !== id) return;
      clip.hidden = true;
      get('.message').textContent = 'The clip is unavailable. Showing the still preview with captions.';
    });
    if (voice) {
      speech = new SpeechSynthesisUtterance(text);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = upbeat ? 1.12 : .88;
      speech.pitch = upbeat ? 1.13 : .98;
      speech.onboundary = event => {
        if (id !== session || event.name !== 'word') return;
        followingSpeech = true;
        show(starts.findLastIndex(n => n <= event.charIndex));
      };
      speech.onend = () => {
        if (session !== id) return;
        speech = null;
        finish();
      };
      speech.onerror = () => {
        if (session !== id) return;
        speech = null;
        followingSpeech = false;
        get('#pace-label').textContent = form.elements.tone.value + ' · Captions only';
      };
      synth.speak(speech);
    }
    const startTime = performance.now();
    timer = setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      if (!followingSpeech) show(starts.findLastIndex(n => n <= text.length * elapsed / seconds));
      if ((!speech && elapsed >= seconds) || elapsed > seconds * 3 + 4) finish();
    }, 80);
  }
  function ready() {
    update();
    state('Simulated result · Video ' + last.number, 'Preview ready',
      last.description, 'Play preview ▶', play);
    options.hidden = false;
    edit.textContent = 'Edit video';
  }
  function savePreview() {
    const number = (last?.number || 0) + 1;
    last = {
      number, avatar: form.elements.avatar.value, script: script.value,
      tone: form.elements.tone.value,
      description: keep ? summary() + ' · Based on video ' + last.number : 'Play this clip or reuse part of it in your next video.'
    };
    keep = null;
    ready();
  }
  function restore() {
    form.elements.avatar.value = last.avatar;
    form.elements.tone.value = last.tone;
    script.value = last.script;
    get('#fail-once').checked = false;
  }
  function openEditor() {
    stop();
    panel.hidden = true;
    form.hidden = false;
    kept.hidden = !keep;
    previous.hidden = !last;
    get('#cast-picker').hidden = keep === 'avatar';
    get('#script-editor').hidden = keep === 'voice';
    get('form .primary').textContent = keep ? 'Generate next video →' : 'Generate preview →';
    for (const radio of form.elements.avatar) {
      radio.disabled = keep === 'voice' && radio.value === last.avatar;
      radio.parentElement.hidden = radio.disabled;
    }
    if (keep) {
      get('.kept .state-label').textContent = 'Reusing from video ' + last.number;
      get('.kept h3').textContent = keep === 'avatar'
        ? last.avatar + ' · Same avatar' : last.tone + ' · Same voiceover';
      get('.kept p').textContent = keep === 'avatar'
        ? 'Write a new line for ' + last.avatar + '. Only the voiceover and video need to be generated.'
        : '“' + last.script + '”';
    }
    update();
    (keep ? get('.kept h3') : script).focus({preventScroll:true});
    const target = studio.offsetHeight < window.innerHeight - 100 ? studio : form;
    target.scrollIntoView({block:'nearest'});
  }
  options.addEventListener('click', event => {
    const choice = event.target.closest('[data-keep]');
    if (!choice) return;
    restore();
    keep = choice.dataset.keep;
    if (keep === 'avatar') {
      script.value = '';
      script.placeholder = 'What should ' + last.avatar + ' say next?';
    } else {
      form.elements.avatar.value = [...form.elements.avatar].find(r => r.value !== last.avatar).value;
    }
    openEditor();
  });
  previous.onclick = () => {
    keep = null;
    restore();
    form.hidden = true;
    panel.hidden = false;
    ready();
    title.focus({preventScroll:true});
    studio.scrollIntoView({block:'nearest'});
  };
  function render() {
    stop();
    update();
    const fail = get('#fail-once').checked;
    get('#fail-once').checked = false;
    form.hidden = true;
    panel.hidden = false;
    state('Simulated render', 'Rendering…', keep === 'voice' ? 'Keeping the voiceover and rendering the new character.' : keep === 'avatar' ? 'Keeping the character and generating a new voiceover and video.' : 'You can keep reading and return here to check the result.', 'Cancel and edit', openEditor);
    edit.textContent = 'Edit video';
    edit.hidden = true;
    meter.value = 0;
    meter.hidden = false;
    title.focus({preventScroll:true});
    studio.scrollIntoView({block:'nearest'});
    const start = performance.now();
    timer = setInterval(() => {
      const percent = Math.min(100, Math.floor((performance.now() - start) / 35));
      meter.value = percent;
      get('.render-state .state-label').textContent = 'Simulated render · ' + percent + '%';
      if (fail && percent >= 65) {
        clearInterval(timer);
        state('Simulated failure', 'Video couldn’t render', 'No credits were charged. Your avatar, script and voice settings are still here.', 'Try again', render);
      } else if (percent === 100) {
        clearInterval(timer);
        savePreview();
      }
    }, 80);
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  edit.onclick = openEditor;
  synth?.addEventListener('voiceschanged', () => { if (!form.hidden) update(); });
  window.addEventListener('pagehide', () => { if (!clip.paused || speech) { stop(); ready(); } });
  update();
  root.hidden = false;
  document.querySelector('.case-links a[href="#prototype"]').hidden = false;
})();
