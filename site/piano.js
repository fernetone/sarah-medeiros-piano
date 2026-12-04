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
      output.gain.value = 1.6;
      output.connect(compressor);
      compressor.connect(context.destination);
    } catch {
      context = null;
      audioError();
    }
    return context;
  }

  // Acoustic Kawai grand samples (VCSL, CC0). See assets/audio/ORIGEM.txt.
  const samplePitches = [60, 62, 64, 66, 68, 70];
  const sampleFiles = new Map();
  const sampleBuffers = new Map();

  function samplePitch(pitch) {
    return samplePitches.reduce((best, candidate) =>
      Math.abs(candidate - pitch) < Math.abs(best - pitch) ? candidate : best);
  }

  function fetchSample(pitch) {
    if (!sampleFiles.has(pitch)) {
      const request = fetch(`assets/audio/kawai-${pitch}.wav`).then(response => {
        if (!response.ok) throw new Error('Piano sample unavailable');
        return response.arrayBuffer();
      });
      sampleFiles.set(pitch, request);
      request.catch(() => {
        if (sampleFiles.get(pitch) === request) sampleFiles.delete(pitch);
      });
    }
    return sampleFiles.get(pitch);
  }

  function loadSample(audio, pitch) {
    if (!sampleBuffers.has(pitch)) {
      const request = fetchSample(pitch).then(data => audio.decodeAudioData(data.slice(0)));
      sampleBuffers.set(pitch, request);
      request.catch(() => {
        if (sampleBuffers.get(pitch) === request) sampleBuffers.delete(pitch);
      });
    }
    return sampleBuffers.get(pitch);
  }

  function prefetchSamples() {
    for (const pitch of samplePitches) fetchSample(pitch).catch(() => {});
  }

  if ('IntersectionObserver' in window) {
    const observer = new window.IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        prefetchSamples();
      }
    }, { rootMargin: '350px' });
    observer.observe(studio);
  } else {
    prefetchSamples();
  }

  function strike(pitch) {
    const audio = getAudio();
    if (!audio) return () => {};
    if (audio.state !== 'running') audio.resume().catch(audioError);
    const anchor = samplePitch(pitch);
    const requestedAt = Date.now();
    let released = false;
    let ended = false;
    let source;
    let damper;
    let startedAt;

    function releaseVoice() {
      if (!source || ended) return;
      const release = Math.max(startedAt + 0.115, audio.currentTime);
      damper.gain.setValueAtTime(1, release);
      damper.gain.exponentialRampToValueAtTime(0.0001, release + 0.24);
      source.stop(release + 0.26);
    }

    loadSample(audio, anchor).then(buffer => {
      // Do not play stale notes after a slow download and a released key.
      if (released && Date.now() - requestedAt > 500) return;
      source = audio.createBufferSource();
      damper = audio.createGain();
      source.buffer = buffer;
      source.playbackRate.value = Math.pow(2, (pitch - anchor) / 12);
      source.connect(damper);
      damper.connect(output);
      source.onended = () => {
        ended = true;
        source.disconnect();
        damper.disconnect();
      };
      startedAt = audio.currentTime;
      source.start(startedAt);
      if (released) releaseVoice();
    }).catch(audioError);

    return () => {
      if (released) return;
      released = true;
      releaseVoice();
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
    if (audio) {
      try {
        await Promise.all([...new Set(melody.map(note => samplePitch(note.pitch)))]
          .map(pitch => loadSample(audio, pitch)));
      } catch {
        audioError();
        if (version === demoVersion) endDemo();
        return;
      }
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
