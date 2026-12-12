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
  let hockey;
  let soccer;
  let skating;
  let cards;
  let hornWave;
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

  function playSceneSource(scene, source, at, duration, nodes) {
    scene.sources.add(source);
    source.onended = () => {
      scene.sources.delete(source);
      source.disconnect();
      for (const node of nodes) node.disconnect();
    };
    source.start(at);
    if (duration !== undefined) source.stop(at + duration);
  }

  function startHockey() {
    prepare("crowd");
    const bus = gain(0);
    bus.gain.setTargetAtTime(1, context.currentTime, .035);
    hockey = { bus, sources: new Set(), last: {}, pushing: false, lastStride: -Infinity };
  }

  function updateHockey(speed, pushing) {
    if (!context || !enabled) return;
    if (!hockey) startHockey();
    const now = context.currentTime;
    const sinceStride = now - hockey.lastStride;
    const stride = pushing && speed > .24 && sinceStride > .51 - speed * .13;
    const coast = !pushing && hockey.pushing && speed > .55 && sinceStride > .16;
    hockey.pushing = pushing;
    if (!stride && !coast) return;

    const envelope = gain(0, hockey.bus);
    const snow = filter("bandpass", coast ? 615 : 870, .62, envelope);
    const puff = player(noiseBuffer(), snow);
    const length = coast ? .175 : .12;
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime((coast ? .055 : .069) * speed, now + .027);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + length);
    playSceneSource(hockey, puff, now, length + .012, [snow, envelope]);
    hockey.lastStride = now;
  }

  function pauseHockey() {
    stopScene(hockey);
    hockey = undefined;
  }

  function stopScene(scene, fade = .018, tail = .095) {
    if (!scene) return;
    const now = context.currentTime;
    scene.bus.gain.setTargetAtTime(0, now, fade);
    for (const source of scene.sources) source.stop(now + tail);
    setTimeout(() => scene.bus.disconnect(), (tail + .03) * 1000);
  }

  function puckImpact(event, now) {
    const boards = event.type === "boards";
    const hit = event.type === "check";
    const force = .25 + event.strength * .75;
    const pan = context.createStereoPanner?.();
    if (pan) {
      pan.pan.value = event.pan * .62;
      pan.connect(hockey.bus);
    }
    const envelope = gain(0, pan ?? hockey.bus);
    const body = filter("bandpass", hit ? 340 : boards ? 550 : 2440, .85, envelope);
    const duration = hit ? .125 : boards ? .16 : .075;
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime((boards ? .5 : .62) * force, now + .003);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
    const transient = player(noiseBuffer(), body);
    const thud = context.createOscillator();
    thud.type = boards || hit ? "triangle" : "sine";
    thud.frequency.setValueAtTime(hit ? 107 : boards ? 157 : 686, now);
    thud.frequency.exponentialRampToValueAtTime(hit ? 71 : boards ? 88 : 420, now + .037);
    const resonance = gain(hit ? .42 : boards ? .29 : .13, envelope);
    thud.connect(resonance);
    playSceneSource(hockey, thud, now, duration, [resonance]);
    playSceneSource(hockey, transient, now, duration + .018, pan ? [body, envelope, pan] : [body, envelope]);
  }

  function refereeWhistle(scene, now) {
    const envelope = gain(0, scene.bus);
    const whistle = context.createOscillator();
    whistle.type = "triangle";
    whistle.frequency.setValueAtTime(2570, now);
    whistle.frequency.linearRampToValueAtTime(2910, now + .045);
    whistle.frequency.linearRampToValueAtTime(2690, now + .27);
    whistle.connect(envelope);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime(.095, now + .022);
    for (let pulse = 1; pulse <= 12; pulse++) {
      envelope.gain.linearRampToValueAtTime(pulse % 2 ? .055 : .094, now + .022 + pulse * .017);
    }
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .31);
    playSceneSource(scene, whistle, now, .34, [envelope]);
  }

  function goalCelebration(team, now) {
    const home = team === 0;
    const crowd = gain(0, hockey.bus);
    const sample = samples.get("crowd")?.buffer;
    const stands = filter("lowpass", sample ? 5200 : 850, .66, crowd);
    crowd.gain.setValueAtTime(.0001, now);
    crowd.gain.linearRampToValueAtTime(sample ? (home ? .55 : .32) : .21, now + .28);
    crowd.gain.exponentialRampToValueAtTime(.0001, now + 4.1);
    playSceneSource(hockey, player(sample ?? noiseBuffer(), stands, true), now, 4.15, [stands, crowd]);

    hornWave ??= context.createPeriodicWave(
      new Float32Array([0, 1, .66, .34, .29, .19, .12, .09, .08]),
      new Float32Array([0, 0, .1, 0, -.1, 0, .06, 0, .035]),
    );
    // The Bell Centre Airchime K3L has three bells, with 380 Hz dominating.
    const notes = home ? [[311, .22], [380, 1], [470, .38]] : [[168, 1], [221, .55]];
    const start = now + .24;
    const duration = home ? 2.85 : 1.34;
    const envelope = gain(0, hockey.bus);
    const mouth = filter("lowpass", 2560, .7, envelope);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.linearRampToValueAtTime(home ? .245 : .195, start + .14);
    if (!home) {
      envelope.gain.exponentialRampToValueAtTime(.003, start + .48);
      envelope.gain.linearRampToValueAtTime(.195, start + .63);
    }
    envelope.gain.setValueAtTime(home ? .222 : .163, start + duration - .22);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    for (const [index, [pitch, volume]] of notes.entries()) {
      const voice = context.createOscillator();
      voice.setPeriodicWave(hornWave);
      voice.frequency.setValueAtTime(pitch * .97, start);
      voice.frequency.exponentialRampToValueAtTime(pitch, start + .17);
      const bell = gain(volume, mouth);
      voice.connect(bell);
      const nodes = index === notes.length - 1 ? [bell, mouth, envelope] : [bell];
      playSceneSource(hockey, voice, start, duration + .035, nodes);
    }
  }

  function hockeyEvent(event) {
    if (!context || !enabled) return;
    if (!hockey) startHockey();
    const now = context.currentTime;
    const previous = hockey.last[event.type] ?? -Infinity;
    if (now - previous < (event.type === "whistle" ? .12 : .04)) return;
    hockey.last[event.type] = now;
    if (event.type === "goal") goalCelebration(event.team, now);
    else if (event.type === "whistle") refereeWhistle(hockey, now);
    else puckImpact(event, now);
  }

  function soccerKick(strength, now) {
    const envelope = gain(0, soccer.bus);
    const impact = filter("bandpass", 820 + strength * 340, .76, envelope);
    const knock = player(noiseBuffer(), impact);
    const thump = context.createOscillator();
    const body = gain(.45, envelope);
    thump.connect(body);
    thump.frequency.setValueAtTime(142 + strength * 47, now);
    thump.frequency.exponentialRampToValueAtTime(81, now + .055);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime(.30 + strength * .41, now + .003);
    envelope.gain.exponentialRampToValueAtTime(.028, now + .048);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .106);
    playSceneSource(soccer, thump, now, .11, [body]);
    playSceneSource(soccer, knock, now, .12, [impact, envelope]);
  }

  function soccerCrowd(event, now) {
    const goal = event.type === "goal";
    const sample = samples.get("crowd")?.buffer;
    const length = goal ? 3.65 : 1.38;
    const envelope = gain(0, soccer.bus);
    const stands = filter("lowpass", sample ? (goal ? 5450 : 2900) : 930, .65, envelope);
    const level = sample ? (goal ? .68 : .36) : (goal ? .19 : .11);
    const peak = level * (event.team === 0 ? 1 : .76);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime(peak, now + (goal ? .26 : .11));
    envelope.gain.linearRampToValueAtTime(peak * .63, now + (goal ? 1.62 : .43));
    envelope.gain.exponentialRampToValueAtTime(.0001, now + length);
    const crowd = player(sample ?? noiseBuffer(), stands, true);
    crowd.playbackRate.value = goal ? 1 : .93;
    playSceneSource(soccer, crowd, now, length + .02, [stands, envelope]);
  }

  function soccerEvent(event) {
    if (!context || !enabled) return;
    if (!soccer) {
      prepare("crowd");
      soccer = { bus: gain(1), sources: new Set() };
    }
    const now = context.currentTime;
    if (event.type === "kick") soccerKick(event.strength, now);
    else if (event.type === "whistle") refereeWhistle(soccer, now);
    else soccerCrowd(event, now);
  }

  function pauseSoccer() {
    stopScene(soccer);
    soccer = undefined;
  }

  function skatingScene() {
    skating ??= { bus: gain(1), sources: new Set() };
    return skating;
  }

  function updateSkating(speed, edge, spinning) {
    if (!context || !enabled) return;
    const contact = Math.min(1, Math.max(speed, spinning ? .19 : 0));
    const moving = contact > .026;
    if (!moving && !skating?.glide) return;
    const scene = skatingScene();
    const now = context.currentTime;
    if (!scene.glide) {
      const envelope = gain(0, scene.bus);
      const soften = filter("lowpass", 1550, .55, envelope);
      const blade = filter("bandpass", 780, .62, soften);
      playSceneSource(scene, player(noiseBuffer(), blade, true), now, undefined, [blade, soften, envelope]);
      scene.glide = { envelope, blade };
    }
    const { envelope, blade } = scene.glide;
    blade.frequency.setTargetAtTime(780 + contact * 300 + edge * 120, now, .08);
    envelope.gain.setTargetAtTime(moving ? .132 * contact ** .82 * (1 + edge * .22) : 0, now, moving ? .07 : .027);
  }

  function skateLanding(height) {
    if (!context || !enabled) return;
    const scene = skatingScene();
    const now = context.currentTime;
    const envelope = gain(0, scene.bus);
    const ice = filter("bandpass", 940, .65, envelope);
    const brush = player(noiseBuffer(), ice);
    const tap = context.createOscillator();
    const body = gain(.32, envelope);
    tap.connect(body);
    tap.frequency.setValueAtTime(152 + height * 38, now);
    tap.frequency.exponentialRampToValueAtTime(92, now + .05);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.linearRampToValueAtTime(.14 + height * .17, now + .004);
    envelope.gain.exponentialRampToValueAtTime(.016, now + .055);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .15);
    playSceneSource(scene, tap, now, .135, [body]);
    playSceneSource(scene, brush, now, .16, [ice, envelope]);
  }

  function pauseSkating() {
    stopScene(skating);
    skating = undefined;
  }

  function cardRustle(at, { frequency, end = frequency, length, level, attack = .004 }) {
    cards ??= { bus: gain(1), sources: new Set() };
    const envelope = gain(0, cards.bus);
    const texture = filter("bandpass", frequency, .76, envelope);
    texture.frequency.setValueAtTime(frequency, at);
    texture.frequency.exponentialRampToValueAtTime(end, at + length);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.linearRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(level * .23, at + length * .64);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    playSceneSource(cards, player(noiseBuffer(), texture), at, length + .005, [texture, envelope]);
  }

  function tearCardFoil(release = false) {
    if (!context || !enabled) return;
    const now = context.currentTime;
    cardRustle(now, { frequency: 4960, end: 3200, length: .034, level: release ? .26 : .16 });
    cardRustle(now + .019, { frequency: 3550, end: 2100, length: .045, level: release ? .21 : .10 });
    if (release) {
      cardRustle(now + .039, { frequency: 2700, end: 1450, length: .073, level: .16, attack: .005 });
    }
  }

  function shuffleCards(count, delay, spacing) {
    if (!context || !enabled) return;
    const start = context.currentTime + delay / 1000;
    for (let index = 0; index < count; index += 1) {
      const at = start + index * spacing / 1000;
      cardRustle(at, { frequency: 1770 + index * 170, end: 920, length: .115, level: .17, attack: .016 });
      cardRustle(at + .024, { frequency: 2890, end: 1560, length: .042, level: .10 });
    }
  }

  function flipCard() {
    if (!context || !enabled) return;
    const now = context.currentTime;
    cardRustle(now, { frequency: 1850, end: 2820, length: .082, level: .20, attack: .012 });
    cardRustle(now + .064, { frequency: 1240, end: 720, length: .050, level: .22 });
  }

  function sleeveCard() {
    if (!context || !enabled) return;
    const now = context.currentTime;
    cardRustle(now, { frequency: 1150, end: 670, length: .138, level: .18, attack: .025 });
    cardRustle(now + .083, { frequency: 530, end: 340, length: .073, level: .24 });
  }

  function pauseCards() {
    stopScene(cards, .006, .025);
    cards = undefined;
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
      } else {
        fadeRace();
        pauseHockey();
        pauseSoccer();
        pauseSkating();
        pauseCards();
      }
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
    updateHockey,
    pauseHockey,
    hockeyEvent,
    soccerEvent,
    pauseSoccer,
    updateSkating,
    skateLanding,
    pauseSkating,
    tearCardFoil,
    shuffleCards,
    flipCard,
    sleeveCard,
    pauseCards,
    prepareSoccer() { if (enabled) prepare("crowd"); },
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
