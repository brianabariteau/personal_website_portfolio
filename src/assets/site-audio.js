const SOUND_SETTINGS_KEY = "briana-portfolio-sound";
const GEAR_LIMITS = [0, .24, .43, .61, .77, .91, 1.01];

// Page turn by yd (OpenGameArt, CC0). Crowd by Starlite (Wikimedia Commons, public domain).
const soundFiles = {
  paper: new URL("./page-turn.wav", import.meta.url).href,
  crowd: new URL("./grandstand-crowd.mp3", import.meta.url).href,
};

export function initializeSiteAudio() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  const buttons = [...document.querySelectorAll("[data-sound-toggle]")];
  let enabled = true;
  let context;
  let master;
  let noise;
  let race;
  let raceState;
  let raceStop;
  const samples = new Map();

  try { enabled = localStorage.getItem(SOUND_SETTINGS_KEY) !== "off"; } catch {}

  function syncButtons() {
    for (const button of buttons) {
      button.hidden = !AudioContext;
      button.textContent = enabled ? "Sound on" : "Sound off";
      button.setAttribute("aria-pressed", String(enabled));
    }
  }

  function unlock() {
    if (!enabled || !AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = .74;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.ratio.value = 4;
      master.connect(limiter).connect(context.destination);
      prepare("paper");
    }
    if (context.state !== "running") context.resume().catch(() => {});
    if (raceState && !race) mixRace();
  }

  function prepare(name) {
    const existing = samples.get(name);
    if (!context || existing) return;
    const sample = { buffer: null };
    samples.set(name, sample);
    fetch(soundFiles[name])
      .then(response => {
        if (!response.ok) throw new Error("Sound sample unavailable");
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        sample.buffer = name === "crowd" ? loopCrowd(buffer) : buffer;
        if (name === "crowd" && raceState && enabled) mixRace();
      })
      .catch(() => {});
  }

  function loopCrowd(buffer) {
    const rate = buffer.sampleRate;
    const head = Math.round(rate * .21);
    const fade = Math.min(Math.round(rate * .34), Math.floor(buffer.length / 6));
    const length = Math.min(Math.round(rate * 8.9), buffer.length - head - fade);
    if (length <= fade) return buffer;
    const loop = context.createBuffer(buffer.numberOfChannels, length, rate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const input = buffer.getChannelData(channel);
      const output = loop.getChannelData(channel);
      output.set(input.subarray(head, head + length));
      for (let index = 0; index < fade; index++) {
        const weight = .5 - .5 * Math.cos(Math.PI * index / fade);
        output[index] = input[head + length + index] * (1 - weight) + output[index] * weight;
      }
    }
    return loop;
  }

  function gain(level, destination = master) {
    const node = context.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  }

  function filter(type, frequency, resonance, destination) {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = resonance;
    node.connect(destination);
    return node;
  }

  function noiseBuffer() {
    if (!noise) {
      const rate = context.sampleRate;
      noise = context.createBuffer(1, rate * 2, rate);
      const samples = noise.getChannelData(0);
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    }
    return noise;
  }

  function player(buffer, destination, loop = false) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(destination);
    return source;
  }

  function tone(frequency, delay, length, volume, type = "sine") {
    if (!context || !enabled) return;
    const time = context.currentTime + delay;
    const envelope = gain(0);
    const voice = context.createOscillator();
    voice.type = type;
    voice.frequency.value = frequency;
    voice.connect(envelope);
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(volume, time + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + length);
    voice.start(time);
    voice.stop(time + length + .02);
    voice.onended = () => envelope.disconnect();
  }

  function pageFlip(riffleIndex) {
    if (!context || !enabled) return;
    const riffle = riffleIndex !== undefined;
    const buffer = samples.get("paper")?.buffer;
    const now = context.currentTime;
    if (buffer) {
      const volume = gain(riffle ? .49 : .56);
      const paper = player(buffer, volume);
      paper.playbackRate.value = riffle ? 1.2 + (riffleIndex % 3) * .12 : 1;
      paper.start();
      paper.onended = () => volume.disconnect();
      return;
    }

    const envelope = gain(0);
    const rustle = filter("bandpass", 1800, .68, envelope);
    const texture = player(noiseBuffer(), rustle);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.exponentialRampToValueAtTime(.18, now + .045);
    envelope.gain.exponentialRampToValueAtTime(.055, now + .18);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .32);
    rustle.frequency.setTargetAtTime(750, now + .04, .11);
    texture.start(now);
    texture.stop(now + .34);
    texture.onended = () => envelope.disconnect();
  }

  function startEngine() {
    const engineGain = gain(0);
    const intake = filter("lowpass", 740, .74, engineGain);
    const engine = context.createOscillator();
    // Harmonics shaped like a repeating exhaust pulse, with a separate low mechanical layer.
    engine.setPeriodicWave(context.createPeriodicWave(
      new Float32Array([0, 1, .48, .39, .21, .32, .15, .13, .14, .075, .04]),
      new Float32Array([0, 0, .21, 0, -.18, 0, .13, 0, -.09, 0, .045]),
    ));
    engine.frequency.value = 78;
    engine.connect(intake);
    const vibration = context.createOscillator();
    vibration.type = "triangle";
    vibration.frequency.value = 39;
    vibration.connect(gain(.35, intake));

    const brakeGain = gain(0);
    const scrub = filter("bandpass", 1300, .95, brakeGain);
    const brake = player(noiseBuffer(), scrub, true);
    const crowdGain = gain(0);
    const crowdPan = context.createStereoPanner?.();
    if (crowdPan) {
      crowdGain.disconnect();
      crowdGain.connect(crowdPan).connect(master);
    }
    const muffler = filter("lowpass", 1500, .61, crowdGain);
    for (const source of [engine, vibration, brake]) source.start();
    race = { engine, vibration, intake, engineGain, brake, scrub, brakeGain, crowdGain, crowdPan, muffler };
  }

  function mixRace() {
    if (!context || !enabled || !raceState) return;
    clearTimeout(raceStop);
    if (!race) startEngine();
    const sample = samples.get("crowd")?.buffer;
    if (sample && !race.crowd) {
      race.crowd = player(sample, race.muffler, true);
      race.crowd.start();
    }

    const { speed, throttle, braking, cheer, pan } = raceState;
    const gear = GEAR_LIMITS.findIndex(edge => edge > speed) - 1;
    const rev = (speed - GEAR_LIMITS[gear]) / (GEAR_LIMITS[gear + 1] - GEAR_LIMITS[gear]);
    const frequency = 78 + (gear ? 98 : 0) + rev * (gear ? 174 : 216) + (throttle ? 19 : 0);
    const now = context.currentTime;
    race.engine.frequency.setTargetAtTime(frequency, now, .085);
    race.vibration.frequency.setTargetAtTime(frequency * .501, now, .09);
    race.intake.frequency.setTargetAtTime(490 + frequency * 7 + (throttle ? 500 : 0), now, .12);
    race.engineGain.gain.setTargetAtTime(.115 + speed * .115 + (throttle ? .052 : 0) - (braking ? .027 : 0), now, .09);
    race.scrub.frequency.setTargetAtTime(1150 + speed * 1150, now, .08);
    race.brakeGain.gain.setTargetAtTime(braking ? .28 * speed ** .85 : 0, now, .045);
    race.crowdGain.gain.setTargetAtTime(cheer * .52, now, .18);
    race.muffler.frequency.setTargetAtTime(980 + cheer * 3600, now, .18);
    race.crowdPan?.pan.setTargetAtTime(pan, now, .16);
  }

  function fadeRace() {
    if (!race) return;
    const now = context.currentTime;
    for (const channel of [race.engineGain, race.brakeGain, race.crowdGain]) {
      channel.gain.setTargetAtTime(0, now, .045);
    }
    clearTimeout(raceStop);
    raceStop = setTimeout(() => {
      for (const source of [race.engine, race.vibration, race.brake, race.crowd]) source?.stop();
      for (const channel of [race.engineGain, race.brakeGain, race.crowdGain, race.crowdPan]) channel?.disconnect();
      race = undefined;
    }, 265);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      enabled = !enabled;
      try { localStorage.setItem(SOUND_SETTINGS_KEY, enabled ? "on" : "off"); } catch {}
      if (enabled) {
        unlock();
        if (raceState) {
          prepare("crowd");
          mixRace();
        }
      } else fadeRace();
      if (context) master.gain.setTargetAtTime(enabled ? .74 : 0, context.currentTime, .025);
      syncButtons();
    });
  }

  for (const eventName of ["pointerdown", "pointerup", "keydown", "click"]) {
    document.addEventListener(eventName, (event) => {
      if (event.isTrusted) unlock();
    }, { capture: true });
  }
  syncButtons();

  return {
    pageFlip,
    prepareRace() { if (enabled) prepare("crowd"); },
    updateRace(state) {
      raceState = state;
      if (enabled) prepare("crowd");
      mixRace();
    },
    pauseRace() {
      raceState = undefined;
      fadeRace();
    },
    startLight(index) { tone(482 + index * 42, 0, .13, .135, "triangle"); },
    lightsOut() {
      tone(783, 0, .24, .17, "triangle");
      tone(1174, .055, .23, .115);
    },
    projectOpened() {
      tone(640, 0, .31, .19);
      tone(960, .043, .39, .15);
      tone(1280, .086, .38, .075);
    },
  };
}
