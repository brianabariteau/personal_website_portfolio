import { paintChase } from "./race-chase.js";
import { createCircuit, createRaceScenery, WORLD_SCALE } from "./race-course.js";

const WIDTH = 640;
const HEIGHT = 284;
const MAX_SPEED = 168;
const MARKER_RADIUS = 16;
const LANE_LIMIT = 10;
const GRID_SPACING = 34;
const PORTAL_DURATION = 580;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const keys = new Map([
  ["arrowup", "throttle"], ["w", "throttle"],
  ["arrowdown", "brake"], ["s", "brake"],
  ["arrowleft", "left"], ["a", "left"],
  ["arrowright", "right"], ["d", "right"],
]);

export function initializeProjectRace(race, sound) {
  const track = race.querySelector("[data-race-track]");
  const context = track.getContext("2d");
  if (!context) return;

  const map = document.createElement("canvas");
  const scale = Math.min(devicePixelRatio || 1, 2);
  map.width = WIDTH * scale;
  map.height = HEIGHT * scale;
  const mapContext = map.getContext("2d");
  mapContext.scale(scale, scale);

  const circuit = createCircuit();
  const stopAt = (x, y) => circuit.nearest(x * WORLD_SCALE, y * WORLD_SCALE).distance;
  const startLine = stopAt(145, 226);
  const checkpoints = [
    stopAt(101, 117),
    stopAt(627, 208),
    stopAt(364, 248),
  ].map(distance => ({ ...circuit.at(distance), distance, discovered: false }));
  const scenery = createRaceScenery(circuit, startLine);
  paintMap(mapContext, circuit, scenery);

  const panel = race.querySelector("[data-race-panel]");
  const dialogue = document.querySelector(".race-immersive");
  const windowFrame = race.querySelector(".race-window");
  const enterButton = race.querySelector("[data-race-enter]");
  const exitButton = race.querySelector("[data-race-exit]");
  const panelTitle = race.querySelector("#race-panel-title");
  const projectIndex = race.querySelector("[data-race-project-index]");
  const projects = [...race.querySelectorAll("[data-race-project]")];
  const indexButton = race.querySelector("[data-race-index]");
  const closeButton = race.querySelector("[data-race-close]");
  const progress = race.querySelector("[data-race-progress]");
  const speedReading = race.querySelector("[data-race-speed]");
  const controls = [...race.querySelectorAll("[data-race-control]")];
  const drivingArea = race.querySelector(".race-driving");
  const startSignal = race.querySelector("[data-race-start]");
  const startMessage = race.querySelector("[data-start-message]");
  const lamps = [...startSignal.querySelectorAll(".start-lights span")];
  const heldKeys = new Set();
  const pointers = new Map();

  let active = false;
  let immersive = false;
  let returning = false;
  let started = false;
  let signalTimer;
  let windowPlaceholder;
  let portalAnimation;
  let portalImage;
  let viewWidth;
  let viewHeight;
  let frame;
  let lastTime;
  let distance = startLine - GRID_SPACING;
  let speed = 0;
  let lane = 0;
  let steering = 0;
  let blockedCheckpoint = -1;
  let returnFocus = track;

  function driving(action) {
    return [...heldKeys].some(key => keys.get(key) === action)
      || [...pointers.values()].some(button => button.dataset.raceControl === action);
  }

  function syncControls() {
    for (const button of controls) {
      button.toggleAttribute("data-pressed", driving(button.dataset.raceControl));
    }
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = lastTime = undefined;
    speed = steering = 0;
    heldKeys.clear();
    // A held button keeps pointer capture until release so the card cannot receive the tap.
    pointers.clear();
    sound.pauseRace();
    syncControls();
    render();
  }

  function drive() {
    syncControls();
    if (active && immersive && started && !returning && panel.hidden && frame === undefined) {
      frame = requestAnimationFrame(tick);
    }
  }

  function pose() {
    const point = circuit.at(distance);
    return {
      x: point.x - Math.sin(point.angle) * lane,
      y: point.y + Math.cos(point.angle) * lane,
      angle: point.angle,
    };
  }

  function tick(time) {
    frame = undefined;
    const step = Math.min(.04, (time - (lastTime ?? time)) / 1000);
    lastTime = time;
    const accelerate = driving("throttle");
    const brake = driving("brake");
    steering = Number(driving("right")) - Number(driving("left"));
    speed = Math.max(0, Math.min(MAX_SPEED, speed + (brake ? -285 : accelerate ? 134 : -72) * step));
    if (speed > 0) {
      lane = Math.max(-LANE_LIMIT, Math.min(LANE_LIMIT, lane + steering * speed * step * .29));
      if (!steering) lane *= Math.max(0, 1 - 1.2 * step);
      distance += speed * step;
    }

    const car = pose();
    updateDrivingSound(accelerate, brake, car);
    const crossing = checkpoints.findIndex(point => Math.hypot(car.x - point.x, car.y - point.y) <= MARKER_RADIUS);
    if (crossing !== blockedCheckpoint) {
      blockedCheckpoint = crossing;
      if (crossing !== -1) {
        openPanel(crossing, track);
        return;
      }
    }
    render(car);
    if (accelerate || speed > 0) frame = requestAnimationFrame(tick);
    else lastTime = undefined;
  }

  function updateDrivingSound(throttle = false, braking = false, car = pose()) {
    if (!active || !immersive || !started || returning || !panel.hidden || document.hidden) return;
    const speedFraction = speed / MAX_SPEED;
    const crowd = grandstandSound(car, scenery.grandstands);
    sound.updateRace({
      speed: speedFraction,
      throttle: throttle && !braking,
      braking,
      cheer: crowd.level * (.60 + .40 * speedFraction),
      pan: crowd.pan,
    });
  }

  function render(car = pose()) {
    if (immersive) {
      paintChase(context, { width: viewWidth, height: viewHeight, circuit, scenery, car, distance, lane, steering, checkpoints, map, mapScale: WORLD_SCALE });
    } else paintOverhead(context, car);
    const label = Math.round(speed / MAX_SPEED * 276) + " km/h";
    if (speedReading.textContent !== label) speedReading.textContent = label;
  }

  function paintOverhead(target, car = pose()) {
    target.drawImage(map, 0, 0, WIDTH, HEIGHT);
    checkpoints.forEach((point, index) => paintCheckpoint(target, onMap(point), index));
    paintCar(target, onMap(car), steering);
  }

  function sizeTrack() {
    viewWidth = immersive ? dialogue.clientWidth : WIDTH;
    viewHeight = immersive ? dialogue.clientHeight : HEIGHT;
    track.width = Math.round(viewWidth * scale);
    track.height = Math.round(viewHeight * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function startCountdown() {
    let lit = 0;

    function advance() {
      if (lit < lamps.length) {
        sound.startLight(lit);
        lamps[lit++].setAttribute("data-lit", "");
        signalTimer = setTimeout(advance, lit === lamps.length ? 760 : 700);
        return;
      }
      for (const lamp of lamps) lamp.removeAttribute("data-lit");
      startMessage.textContent = "Lights out";
      started = true;
      sound.lightsOut();
      updateDrivingSound(driving("throttle"), driving("brake"));
      drive();
      signalTimer = setTimeout(() => { startSignal.hidden = true; }, 900);
    }

    signalTimer = setTimeout(advance, 420);
  }

  function resetRace() {
    clearTimeout(signalTimer);
    started = false;
    distance = startLine - GRID_SPACING;
    lane = 0;
    blockedCheckpoint = -1;
    for (const checkpoint of checkpoints) checkpoint.discovered = false;
    progress.textContent = "0 / " + checkpoints.length + " stops explored";
    for (const lamp of lamps) lamp.removeAttribute("data-lit");
    startMessage.textContent = "Wait for lights out";
    pause();
  }

  function snapshotOverhead() {
    if (!immersive) return track.toDataURL();
    const snapshot = document.createElement("canvas");
    snapshot.width = map.width;
    snapshot.height = map.height;
    const snapshotContext = snapshot.getContext("2d");
    snapshotContext.scale(scale, scale);
    paintOverhead(snapshotContext);
    return snapshot.toDataURL();
  }

  function makeTrackImage(src, className) {
    const image = new Image();
    image.className = className;
    image.alt = "";
    image.src = src;
    return image;
  }

  function stopPortal() {
    portalAnimation?.cancel();
    portalImage?.remove();
    portalAnimation = portalImage = undefined;
  }

  function portalTransform(rect) {
    return `translate(${rect.left}px, ${rect.top}px) scale(${rect.width / viewWidth}, ${rect.height / viewHeight})`;
  }

  function playPortal(frames, snapshot, direction, complete) {
    portalImage = makeTrackImage(snapshot, "race-portal-image");
    windowFrame.append(portalImage);
    portalImage.animate([{ opacity: 1 }, { opacity: 0, offset: .62 }, { opacity: 0 }],
      { duration: PORTAL_DURATION, direction, fill: "both" });
    portalAnimation = race.animate(frames,
      { duration: PORTAL_DURATION, easing: "cubic-bezier(.53,.02,.22,1)", fill: "both" });
    portalAnimation.finished.then(() => {
      stopPortal();
      complete();
    }, () => {});
  }

  function enterRace() {
    if (!active || immersive || !panel.hidden) return;
    resetRace();
    sound.prepareRace();
    const origin = windowFrame.getBoundingClientRect();
    const snapshot = snapshotOverhead();
    windowPlaceholder = race.cloneNode(true);
    windowPlaceholder.inert = true;
    windowPlaceholder.setAttribute("aria-hidden", "true");
    for (const element of [windowPlaceholder, ...windowPlaceholder.querySelectorAll("*")]) {
      element.removeAttribute("id");
      for (const name of element.getAttributeNames()) {
        if (name.startsWith("data-")) element.removeAttribute(name);
      }
    }
    windowPlaceholder.querySelector("canvas").replaceWith(makeTrackImage(snapshot, track.className));
    race.replaceWith(windowPlaceholder);
    dialogue.append(race);
    dialogue.showModal();
    immersive = true;
    track.tabIndex = 0;
    sizeTrack();
    render();
    track.focus({ preventScroll: true });
    startSignal.hidden = false;

    if (reduceMotion.matches) {
      startCountdown();
      return;
    }
    playPortal([
      { transform: portalTransform(origin), filter: "brightness(1.2)" },
      { transform: "translate(-.8%, -.8%) scale(1.016)", filter: "brightness(1.13)", offset: .87 },
      { transform: "none", filter: "none" },
    ], snapshot, "normal", startCountdown);
  }

  function finishExit(focus) {
    stopPortal();
    returning = immersive = false;
    race.inert = false;
    delete dialogue.dataset.returning;
    track.tabIndex = -1;
    windowPlaceholder.replaceWith(race);
    windowPlaceholder = undefined;
    dialogue.close();
    sizeTrack();
    pause();
    if (focus) enterButton.focus({ preventScroll: true });
  }

  function leaveRace(focus = true) {
    if (!immersive || (focus && returning)) return;
    clearTimeout(signalTimer);
    startSignal.hidden = true;
    closePanel(false);
    pause();
    if (!focus || reduceMotion.matches) {
      finishExit(focus);
      return;
    }

    const current = getComputedStyle(race);
    const origin = { transform: current.transform, filter: current.filter };
    const destination = windowPlaceholder.querySelector(".race-window").getBoundingClientRect();
    stopPortal();
    returning = true;
    race.inert = true;
    dialogue.dataset.returning = "";
    playPortal([
      origin,
      { transform: portalTransform(destination), filter: "brightness(1.2)" },
    ], snapshotOverhead(), "reverse", () => finishExit(true));
  }

  function setPanelOpen(open) {
    panel.hidden = !open;
    track.inert = drivingArea.inert = indexButton.inert = enterButton.inert = open;
  }

  function openPanel(index, opener) {
    if (!active || returning) return;
    if (panel.hidden) returnFocus = opener;
    pause();
    projectIndex.hidden = index !== undefined;
    for (const [position, project] of projects.entries()) project.hidden = position !== index;
    if (index === undefined) {
      panelTitle.textContent = "Project index";
    } else {
      checkpoints[index].discovered = true;
      progress.textContent = checkpoints.filter(point => point.discovered).length + " / " + checkpoints.length + " stops explored";
      panelTitle.textContent = projects[index].dataset.title;
      sound.projectOpened();
      render();
    }
    setPanelOpen(true);
    panelTitle.focus({ preventScroll: true });
  }

  function closePanel(focus = true) {
    if (panel.hidden) return;
    setPanelOpen(false);
    if (focus) {
      returnFocus.focus({ preventScroll: true });
      updateDrivingSound();
    }
  }

  race.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      closePanel();
      return;
    }
    const key = event.key.toLowerCase();
    if (!immersive || !keys.has(key) || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat && panel.hidden) {
      heldKeys.add(key);
      drive();
    }
  });
  race.addEventListener("keyup", (event) => {
    if (heldKeys.delete(event.key.toLowerCase())) syncControls();
  });
  race.addEventListener("focusout", (event) => {
    if (!race.contains(event.relatedTarget)) pause();
  });

  for (const button of controls) {
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || !active || !immersive || returning || !panel.hidden) return;
      event.preventDefault();
      button.focus({ preventScroll: true });
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, button);
      drive();
    });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, (event) => {
        if (pointers.delete(event.pointerId)) syncControls();
      });
    }
  }

  enterButton.addEventListener("click", enterRace);
  exitButton.addEventListener("click", () => leaveRace());
  dialogue.addEventListener("cancel", (event) => {
    event.preventDefault();
    leaveRace();
  });
  window.addEventListener("resize", () => {
    if (!immersive) return;
    if (returning) {
      finishExit(true);
      return;
    }
    sizeTrack();
    render();
  });
  indexButton.addEventListener("click", () => openPanel(undefined, indexButton));
  closeButton.addEventListener("click", () => closePanel());
  for (const button of projectIndex.querySelectorAll("[data-race-stop]")) {
    button.addEventListener("click", () => openPanel(Number(button.dataset.raceStop), indexButton));
  }
  window.addEventListener("blur", () => { if (active) pause(); });
  window.addEventListener("focus", () => updateDrivingSound());
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) pause();
    else updateDrivingSound();
  });

  sizeTrack();
  render();
  race.hidden = false;
  race.previousElementSibling.hidden = true;
  return {
    setActive(value) {
      if (value === active) return;
      active = value;
      if (!active) {
        if (immersive) leaveRace(false);
        else pause();
        closePanel(false);
      }
    },
    pause() { if (active) pause(); },
    preparePreview(content) {
      const preview = content.querySelector("[data-race-track]");
      if (!preview) return;
      preview.replaceWith(makeTrackImage(snapshotOverhead(), preview.className));
      content.querySelector("[data-race-panel]").hidden = true;
    },
  };
}

function grandstandSound(car, stands) {
  let level = 0;
  let pan = 0;
  for (const { a, b, span } of stands) {
    const widthX = b.x - a.x;
    const widthY = b.y - a.y;
    const along = Math.max(0, Math.min(1, ((car.x - a.x) * widthX + (car.y - a.y) * widthY) / span ** 2));
    const dx = a.x + widthX * along - car.x;
    const dy = a.y + widthY * along - car.y;
    const proximity = Math.max(0, Math.min(1, (107 - Math.hypot(dx, dy)) / 74));
    const strength = proximity ** 1.55;
    if (strength <= level) continue;
    level = strength;
    pan = Math.max(-.75, Math.min(.75, (-Math.sin(car.angle) * dx + Math.cos(car.angle) * dy) / 82));
  }
  return { level, pan };
}

function onMap(point) {
  return { ...point, x: point.x / WORLD_SCALE, y: point.y / WORLD_SCALE };
}

function paintMap(ctx, circuit, scenery) {
  const green = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  green.addColorStop(0, "#233e32");
  green.addColorStop(1, "#172b25");
  ctx.fillStyle = green;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "#1b3940";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(456, 0);
  ctx.bezierCurveTo(395, 32, 317, 24, 244, 40);
  ctx.bezierCurveTo(153, 61, 97, 90, 0, 101);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 1;
  ctx.strokeStyle = "#c5ba8c17";
  ctx.beginPath();
  for (let x = 18; x < WIDTH; x += 23) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
  }
  for (let y = 12; y < HEIGHT; y += 23) {
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
  }
  ctx.stroke();

  ctx.save();
  ctx.scale(1 / WORLD_SCALE, 1 / WORLD_SCALE);
  ctx.fillStyle = "#1b3940";
  ctx.beginPath();
  for (const point of scenery.basin) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fill();
  for (const tree of scenery.trees) {
    ctx.fillStyle = "#59755078";
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, tree.size * .53, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  for (const point of circuit.samples) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  for (const [lineWidth, strokeStyle] of [[37, "#101e1b"], [34, "#a99b79"], [29, "#414947"]]) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = "#f3dfaf55";
  ctx.stroke();
  ctx.setLineDash([]);
  for (const {points, color} of scenery.kerbs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const point of points) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "#efcb908a";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText("CASINO STRAIGHT", 337, 212);
  ctx.fillText("L’ÉPINGLE", 540, 162);
  ctx.fillText("SENNA S", 58, 167);
}

function paintCheckpoint(ctx, point, index) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.shadowColor = point.discovered ? "#e7d285" : "#ffc764";
  ctx.shadowBlur = point.discovered ? 9 : 21;
  ctx.fillStyle = point.discovered ? "#cfc986" : "#ffdc75";
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#fff4cd";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#42281b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText(index + 1, 0, .5);
  ctx.restore();
}

function paintCar(ctx, car, steering) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle + steering * .12);

  ctx.fillStyle = "#141e1b";
  for (const x of [-11, 5]) {
    ctx.fillRect(x, -10, 7, 5);
    ctx.fillRect(x, 5, 7, 5);
  }

  ctx.fillStyle = "#313034";
  ctx.fillRect(10, -10, 4, 20);
  ctx.fillRect(-14, -9, 4, 18);

  ctx.fillStyle = "#da2229";
  ctx.strokeStyle = "#ffe1ad";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-13, -5);
  ctx.lineTo(-7, -6.5);
  ctx.lineTo(1, -5);
  ctx.lineTo(12, -2);
  ctx.lineTo(12, 2);
  ctx.lineTo(1, 5);
  ctx.lineTo(-7, 6.5);
  ctx.lineTo(-13, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#271e1a";
  ctx.fillRect(-3, -2.5, 6, 5);
  ctx.fillStyle = "#f6cc75";
  ctx.fillRect(-1, -1.5, 2, 3);
  ctx.restore();
}
