'use strict';

(() => {
  const studio = document.querySelector('#ao-piano');
  const keys = [...studio.querySelectorAll('[data-midi]')];
  const byPitch = new Map(keys.map(key => [Number(key.dataset.midi), key]));
  const byCode = new Map(keys.map(key => [key.dataset.code, key]));
  const noteNames = ['Dó', 'Dó♯', 'Ré', 'Ré♯', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Lá♯', 'Si'];
  const value = document.querySelector('#note-value');
  const announce = document.querySelector('#audio-status');
  const play = document.querySelector('#play-phrase');
  const playLabel = document.querySelector('#play-label');
  const melody = [
    { pitch: 60, beat: 1 }, { pitch: 64, beat: 1 }, { pitch: 67, beat: 1.35 },
    { pitch: 69, beat: 1 }, { pitch: 67, beat: 1 }, { pitch: 64, beat: 1.15 }, { pitch: 60, beat: 2 },
  ];
  const pressed = new Map();
  let context;
  let output;
  let demoActive = false;
  let demoVersion = 0;
  let timers = [];

  function audioError() {
    announce.classList.remove('sr-only');
    announce.classList.add('audio-error');
    announce.textContent = 'O som está indisponível neste navegador. As teclas continuam mostrando as notas.';
  }

  function getAudio() {
    if (context) return context;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      audioError();
      return null;
    }
    try {
      context = new AudioEngine();
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -15;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      output = context.createGain();
      output.gain.value = 0.79;
      output.connect(compressor);
      compressor.connect(context.destination);
    } catch {
      context = null;
      audioError();
    }
    return context;
  }

  // The lower strings beat slightly against one another. Higher partials decay sooner.
  const partials = [
    [1, 0.48, 6.4], [1.0011, 0.33, 5.6], [2.0005, 0.30, 3.2],
    [2.0024, 0.10, 2.8], [3.002, 0.21, 2.2], [4.005, 0.105, 1.6],
    [5.010, 0.085, 1.15], [6.016, 0.042, 0.78], [7.024, 0.034, 0.56], [8.030, 0.022, 0.43],
  ];

  function strike(pitch) {
    const audio = getAudio();
    if (!audio) return () => {};
    if (audio.state !== 'running') audio.resume().catch(audioError);
    const now = audio.currentTime;
    const hz = 440 * Math.pow(2, (pitch - 69) / 12);
    const damper = audio.createGain();
    damper.connect(output);
    const oscillators = [];
    let remaining = partials.length;
    let released = false;
    for (const [ratio, strength, decay] of partials) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.frequency.value = hz * ratio;
      const peak = strength * 0.57;
      const attack = now + 0.005 + 0.002 / ratio;
      envelope.gain.setValueAtTime(0.00001, now);
      envelope.gain.linearRampToValueAtTime(peak, attack);
      envelope.gain.exponentialRampToValueAtTime(peak * 0.49, attack + Math.min(0.27, decay * 0.12));
      envelope.gain.exponentialRampToValueAtTime(0.00008, now + decay);
      oscillator.connect(envelope);
      envelope.connect(damper);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        if (--remaining === 0) damper.disconnect();
      };
      oscillator.start(now);
      oscillator.stop(now + decay + 0.04);
      oscillators.push(oscillator);
    }
    return () => {
      if (released || remaining === 0) return;
      released = true;
      const release = Math.max(now + 0.115, audio.currentTime);
      damper.gain.setValueAtTime(1, release);
      damper.gain.exponentialRampToValueAtTime(0.0001, release + 0.23);
      for (const oscillator of oscillators) oscillator.stop(release + 0.25);
    };
  }

  function down(owner, pitch) {
    if (pressed.has(owner)) return;
    pressed.set(owner, { pitch, release: strike(pitch) });
    byPitch.get(pitch).classList.add('is-down');
    const noteName = noteNames[pitch % 12];
    value.textContent = byPitch.get(pitch).classList.contains('black') ? '' : noteName;
    value.setAttribute('aria-label', `Nota tocada: ${noteName}`);
  }

  function up(owner) {
    const voice = pressed.get(owner);
    if (!voice) return;
    pressed.delete(owner);
    voice.release();
    if (![...pressed.values()].some(other => other.pitch === voice.pitch)) {
      byPitch.get(voice.pitch).classList.remove('is-down');
    }
  }

  function endDemo() {
    ++demoVersion;
    for (const timer of timers) clearTimeout(timer);
    timers = [];
    for (const owner of pressed.keys()) if (owner.startsWith('demo-')) up(owner);
    demoActive = false;
    play.classList.remove('is-playing');
    playLabel.textContent = 'Ouvir a melodia';
  }

  play.addEventListener('click', async () => {
    if (demoActive) {
      endDemo();
      return;
    }
    const version = ++demoVersion;
    demoActive = true;
    play.classList.add('is-playing');
    playLabel.textContent = 'Parar a melodia';
    const audio = getAudio();
    if (audio && audio.state !== 'running') {
      try { await audio.resume(); } catch { audioError(); }
    }
    if (version !== demoVersion) return;
    let delay = 0;
    for (const [i, note] of melody.entries()) {
      const owner = `demo-${i}`;
      const duration = note.beat * 440;
      timers.push(setTimeout(() => down(owner, note.pitch), delay));
      timers.push(setTimeout(() => up(owner), delay + duration * 0.85));
      delay += duration;
    }
    timers.push(setTimeout(endDemo, delay));
  });

  function playManually(owner, key) {
    if (demoActive) endDemo();
    down(owner, Number(key.dataset.midi));
  }
  for (const key of keys) {
    key.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      key.focus({ preventScroll: true });
      key.setPointerCapture(event.pointerId);
      playManually(`pointer-${event.pointerId}`, key);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      key.addEventListener(type, (event) => up(`pointer-${event.pointerId}`));
    }
    // Keyboard and assistive activation also work through the native button click.
    key.addEventListener('click', (event) => {
      if (event.detail !== 0) return;
      const owner = `button-${key.dataset.midi}`;
      up(owner);
      playManually(owner, key);
      setTimeout(() => up(owner), 300);
    });
  }

  studio.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = byCode.get(event.code);
    if (!key) return;
    event.preventDefault();
    playManually(event.code, key);
  });
  document.addEventListener('keyup', (event) => up(event.code));
  for (const link of document.querySelectorAll('a[href="#ao-piano"]')) {
    link.addEventListener('click', () => {
      setTimeout(() => studio.focus({ preventScroll: true }), 0);
    });
  }
  function releaseAll() {
    endDemo();
    for (const owner of pressed.keys()) up(owner);
  }
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
})();
