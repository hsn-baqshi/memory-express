/* Princess Poppy's Memory Express — narration, gentle generative music, sound effects */
(() => {
  "use strict";

  const FAST_MODE = new URLSearchParams(location.search).has("fast");
  let enabled = readPreference();
  let context = null;
  let musicGain = null;
  let voiceAudio = null;
  let narrationGeneration = 0;
  let musicTimer = 0;
  let musicStep = 0;
  let musicRunning = false;
  const MUSIC_LEVEL = 0.5;
  const MUSIC_DUCKED = 0.16;

  const MELODY = [
    523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46,
    659.25, 783.99, 987.77, 783.99, 587.33, 698.46, 880.0, 1046.5,
  ];
  const PADS = [
    [261.63, 329.63, 392.0],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
  ];

  function readPreference() {
    try { return localStorage.getItem("poppy-sound") !== "off"; } catch { return true; }
  }

  function setPreference(value) {
    try { localStorage.setItem("poppy-sound", value ? "on" : "off"); } catch { /* storage unavailable */ }
  }

  function ensureContext() {
    if (!enabled) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!context) {
      context = new AudioContextClass();
      musicGain = context.createGain();
      musicGain.gain.value = MUSIC_LEVEL;
      musicGain.connect(context.destination);
    }
    if (context.state === "suspended") context.resume().catch(() => {});
    startMusic();
    return context;
  }

  function noteAt(frequency, start, duration, volume, type, destination) {
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(destination || context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function tone(frequency, delay = 0, duration = 0.22, volume = 0.045, type = "sine") {
    const audioContext = ensureContext();
    if (!audioContext) return;
    noteAt(frequency, audioContext.currentTime + delay, duration, volume, type, audioContext.destination);
  }

  function musicTick() {
    if (!enabled || !context || !musicGain) return;
    const now = context.currentTime + 0.02;
    const note = MELODY[musicStep % MELODY.length];
    noteAt(note, now, 1.5, 0.05, "sine", musicGain);
    noteAt(note * 2, now + 0.01, 0.9, 0.012, "sine", musicGain);
    if (musicStep % 8 === 0) {
      const chord = PADS[Math.floor(musicStep / 8) % PADS.length];
      chord.forEach((frequency, index) => {
        noteAt(frequency, now, 4.6, 0.028, "triangle", musicGain);
        noteAt(frequency * 2, now + index * 0.06, 3.2, 0.008, "sine", musicGain);
      });
    }
    musicStep += 1;
  }

  function startMusic() {
    if (FAST_MODE || !enabled || musicRunning) return;
    if (!context) return;
    musicRunning = true;
    if (musicGain) {
      musicGain.gain.cancelScheduledValues(context.currentTime);
      musicGain.gain.setTargetAtTime(MUSIC_LEVEL, context.currentTime, 0.8);
    }
    musicTick();
    musicTimer = window.setInterval(musicTick, 640);
  }

  function stopMusic() {
    musicRunning = false;
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }

  function duckMusic(down) {
    if (!musicGain || !context) return;
    musicGain.gain.cancelScheduledValues(context.currentTime);
    musicGain.gain.setTargetAtTime(down ? MUSIC_DUCKED : MUSIC_LEVEL, context.currentTime, 0.25);
  }

  function stopNarration() {
    narrationGeneration += 1;
    if (voiceAudio) {
      voiceAudio.onended = null;
      voiceAudio.onerror = null;
      voiceAudio.pause();
      voiceAudio = null;
    }
    duckMusic(false);
  }

  function playNarrationClip(key, onFinished, options = {}) {
    if (!options.keepSequence) stopNarration();
    if (FAST_MODE || !enabled || !/^[A-Za-z0-9-]+$/.test(key)) {
      onFinished?.();
      return;
    }
    const generation = narrationGeneration;
    const audio = new Audio(`assets/audio/${key}.mp3`);
    voiceAudio = audio;
    audio.preload = "auto";
    audio.volume = 0.95;
    duckMusic(true);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (generation !== narrationGeneration) return;
      voiceAudio = null;
      if (!options.hasNext) duckMusic(false);
      onFinished?.();
    };
    audio.onended = finish;
    audio.onerror = finish;
    audio.play().catch(finish);
    // Safety net if a browser silently stalls a clip.
    window.setTimeout(finish, options.maxWait || 22000);
  }

  function narrateSequence(keys, onComplete) {
    stopNarration();
    if (!enabled || !keys.length) {
      onComplete?.();
      return;
    }
    const generation = narrationGeneration;
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      onComplete?.();
    };
    const playAt = (index) => {
      if (generation !== narrationGeneration || !enabled) { complete(); return; }
      if (index >= keys.length) { complete(); return; }
      playNarrationClip(keys[index], () => playAt(index + 1), {
        keepSequence: true,
        hasNext: index < keys.length - 1,
        maxWait: 18000,
      });
    };
    playAt(0);
  }

  function toggle() {
    enabled = !enabled;
    setPreference(enabled);
    if (!enabled) {
      stopNarration();
      stopMusic();
    } else {
      ensureContext();
    }
    return enabled;
  }

  const sfx = {
    tap() { tone(880, 0, 0.07, 0.03, "triangle"); },
    tick() { tone(1174.66, 0, 0.08, 0.022, "triangle"); },
    flip() { tone(523.25, 0, 0.1, 0.028, "triangle"); tone(783.99, 0.05, 0.12, 0.026, "triangle"); },
    lit(index = 0) {
      const notes = [659.25, 783.99, 987.77, 1046.5, 1174.66, 1318.51];
      tone(notes[index % notes.length], 0, 0.24, 0.04, "sine");
    },
    correct(step = 0) {
      const lift = 2 ** (Math.min(step, 8) / 26);
      [659.25, 830.61, 987.77].forEach((note, index) => {
        tone(note * lift, index * 0.07, 0.3, 0.038, index === 1 ? "triangle" : "sine");
      });
    },
    wrong() {
      tone(392, 0, 0.16, 0.024, "triangle");
      tone(349.23, 0.11, 0.2, 0.02, "triangle");
    },
    sparkle() {
      [1318.51, 1567.98, 2093].forEach((note, index) => tone(note, index * 0.06, 0.22, 0.016, "sine"));
    },
    snap() {
      tone(880, 0, 0.08, 0.05, "triangle");
      tone(220, 0.07, 0.12, 0.04);
      tone(1318, 0.15, 0.24, 0.032);
    },
    bloom(index = 0) {
      const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
      tone(notes[index % notes.length], 0, 0.34, 0.04);
      tone(notes[index % notes.length] * 1.5, 0.05, 0.2, 0.018);
    },
    whoosh() {
      tone(196, 0, 0.3, 0.03, "sine");
      tone(293.66, 0.08, 0.34, 0.025, "sine");
      tone(440, 0.16, 0.4, 0.02, "sine");
    },
    reward() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, index) => {
        tone(note, index * 0.1, 0.5, 0.042, index % 2 ? "triangle" : "sine");
      });
    },
    finale() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((note, index) => {
        tone(note, index * 0.13, 0.7, 0.04, index % 2 ? "triangle" : "sine");
      });
    },
  };

  function playSfx(name, detail) {
    const handler = sfx[name] || sfx.tap;
    handler(detail);
  }

  window.PoppyAudio = {
    isEnabled: () => enabled,
    ensureContext,
    toggle,
    stopNarration,
    narrate(key) {
      const keys = Array.isArray(key) ? key : [key];
      return new Promise((resolve) => {
        let settled = false;
        const done = () => { if (!settled) { settled = true; resolve(); } };
        window.setTimeout(done, 22000);
        narrateSequence(keys, done);
      });
    },
    sfx: playSfx,
    startMusic,
    stopMusic,
    stop() { stopNarration(); stopMusic(); },
    setEnabled(value) {
      if (Boolean(value) !== enabled) toggle();
    },
  };

  Object.defineProperty(window.PoppyAudio, "enabled", { get: () => enabled });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopMusic();
      if (voiceAudio) voiceAudio.pause();
    } else if (enabled) {
      ensureContext();
    }
  });
  document.addEventListener("pointerdown", () => ensureContext(), { passive: true });
})();
