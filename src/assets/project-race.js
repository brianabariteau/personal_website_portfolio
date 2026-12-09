import { paintChase } from "./race-chase.js";

const WIDTH = 640;
const HEIGHT = 284;
const MAX_SPEED = 168;
const MARKER_RADIUS = 16;
const LANE_LIMIT = 10;

const keys = new Map([
  ["arrowup", "throttle"], ["w", "throttle"],
  ["arrowdown", "brake"], ["s", "brake"],
  ["arrowleft", "left"], ["a", "left"],
  ["arrowright", "right"], ["d", "right"],
]);

// Circuit centerline based on Firkin’s public-domain drawing at https://openclipart.org/detail/291820.
const OUTLINE = "m591.44 131.15c0.15099-0.61178 0.23731-1.3043 0.28467-2.0835 0.38886-6.3982 2.6423-6.0656-45.213-6.6566-0.93449-0.0115-1.8784-0.0436-2.8262-0.083-5.4641-0.46551-10.902-1.0967-16.293-1.9533-20.123-3.8708-44.916-13.535-81.644-31.413-26.897-13.092-30.275-16.386-29.417-28.677 0.53487-7.6556 0.33865-7.8061-26.81-20.744-21.434-10.215-37.076-16.632-48.455-19.877-77.102-21.988-121.57-20.145-121.22 5.0202 0.16339 11.898-0.56922 12.022-32.715 5.551-34.05-6.854-39.82-6.1916-54.252 6.227-8.6318 7.4276-10.842 8.8145-28.217 17.72-14.9 7.6363-16.128 7.8436-23.588 3.9602-9.2484-4.8146-12.648-3.3416-38.165 16.55-14.906 11.62-24.159 22.23-32.142 37.339-0.26736 0.42513-0.54975 0.84036-0.81242 1.2686-0.89466 1.6586-1.7729 3.523-2.5398 5.4865-0.35846 0.76779-0.71788 1.526-1.074 2.3174-4.0072 8.9055-1.5783 18.038 5.3322 20.048 6.0712 1.7659 6.3654 1.6202 12.36-6.144 6.8961-8.9324 7.8575-9.2349 18.306-5.7547 4.1623 1.3864 11.437 3.8037 16.166 5.3729 23.092 7.6626 28.293 8.4027 59.035 8.3838 2.529-0.002 11.496-0.008 19.926-0.0138 8.4301-0.005 20.172-0.0908 26.093-0.18904 5.9208-0.0982 17.653-0.13568 26.071-0.0839 8.4181 0.0518 20.584 0.0781 27.035 0.0581 12.506-0.0388 13.803 0.38624 15.665 5.1362 1.6043 4.0925 3.7396 5.5329 7.8336 5.2822 2.993-0.18323 27.742-0.3097 42.847-0.21845 15.076 0.0911 66.828 0.1976 83.743 0.17213 10.961-0.0165 33.025 0.007 49.03 0.0527s31.704-0.27157 34.885-0.70448c7.7098-1.0492 40.895-6.6478 45.211-7.6276 1.8805-0.42687 9.5095-1.7295 16.953-2.8952 7.4439-1.1656 19.621-3.7397 27.059-5.7197l7.1109-1.8912c3.5489-0.60589 7.1079-1.0709 10.683-1.3028l12.261 1.1607c16.211 1.537 20.438 1.2089 21.495-3.0736z";

export function initializeProjectRace(race) {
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
  const start = circuit.nearest(145, 215);
  const checkpoints = [
    circuit.nearest(101, 128),
    circuit.nearest(613, 213),
    circuit.nearest(364, 237),
  ].map(distance => ({ ...circuit.at(distance), distance, discovered: false }));
  paintMap(mapContext, circuit, start);

  const panel = race.querySelector("[data-race-panel]");
  const raceHome = race.parentElement;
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
  const heldKeys = new Set();
  const pointers = new Map();

  let active = false;
  let immersive = false;
  let portalAnimation;
  let portalImage;
  let viewWidth;
  let viewHeight;
  let frame;
  let lastTime;
  let distance = start;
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
    syncControls();
    render();
  }

  function drive() {
    syncControls();
    if (active && immersive && panel.hidden && frame === undefined) frame = requestAnimationFrame(tick);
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

  function render(car = pose()) {
    if (immersive) {
      paintChase(context, { width: viewWidth, height: viewHeight, circuit, car, distance, lane, steering, checkpoints, map });
    } else {
      context.drawImage(map, 0, 0, WIDTH, HEIGHT);
      checkpoints.forEach((point, index) => paintCheckpoint(context, point, index));
      paintCar(context, car, steering);
    }
    const label = Math.round(speed / MAX_SPEED * 276) + " km/h";
    if (speedReading.textContent !== label) speedReading.textContent = label;
  }

  function sizeTrack() {
    viewWidth = immersive ? dialogue.clientWidth : WIDTH;
    viewHeight = immersive ? dialogue.clientHeight : HEIGHT;
    track.width = Math.round(viewWidth * scale);
    track.height = Math.round(viewHeight * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function enterRace() {
    if (!active || immersive || !panel.hidden) return;
    const origin = windowFrame.getBoundingClientRect();
    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) {
      portalImage = new Image();
      portalImage.className = "race-portal-image";
      portalImage.alt = "";
      portalImage.src = track.toDataURL();
    }
    dialogue.append(race);
    dialogue.showModal();
    immersive = true;
    track.tabIndex = 0;
    sizeTrack();
    render();
    track.focus({ preventScroll: true });

    if (!animate) return;
    windowFrame.append(portalImage);
    portalImage.animate([{ opacity: 1 }, { opacity: 0, offset: .62 }, { opacity: 0 }], 580);
    portalAnimation = race.animate([
      { transform: `translate(${origin.left}px, ${origin.top}px) scale(${origin.width / viewWidth}, ${origin.height / viewHeight})`, filter: "brightness(1.2)" },
      { transform: "translate(-.8%, -.8%) scale(1.016)", filter: "brightness(1.13)", offset: .87 },
      { transform: "none", filter: "none" },
    ], { duration: 580, easing: "cubic-bezier(.53,.02,.22,1)" });
    portalAnimation.finished.then(() => {
      portalImage?.remove();
      portalAnimation = portalImage = undefined;
    }, () => {});
  }

  function leaveRace(focus = true) {
    if (!immersive) return;
    portalAnimation?.cancel();
    portalImage?.remove();
    portalAnimation = portalImage = undefined;
    closePanel(false);
    immersive = false;
    track.tabIndex = -1;
    raceHome.append(race);
    dialogue.close();
    sizeTrack();
    pause();
    if (focus) enterButton.focus({ preventScroll: true });
  }

  function setPanelOpen(open) {
    panel.hidden = !open;
    track.inert = drivingArea.inert = indexButton.inert = enterButton.inert = open;
  }

  function openPanel(index, opener) {
    if (!active) return;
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
      render();
    }
    setPanelOpen(true);
    panelTitle.focus({ preventScroll: true });
  }

  function closePanel(focus = true) {
    if (panel.hidden) return;
    setPanelOpen(false);
    if (focus) returnFocus.focus({ preventScroll: true });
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
      if (event.button !== 0 || !active || !panel.hidden) return;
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
    sizeTrack();
    render();
  });
  indexButton.addEventListener("click", () => openPanel(undefined, indexButton));
  closeButton.addEventListener("click", () => closePanel());
  for (const button of projectIndex.querySelectorAll("[data-race-stop]")) {
    button.addEventListener("click", () => openPanel(Number(button.dataset.raceStop), indexButton));
  }
  window.addEventListener("blur", () => { if (active) pause(); });
  document.addEventListener("visibilitychange", () => { if (active && document.hidden) pause(); });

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
      const image = new Image();
      image.className = preview.className;
      image.alt = "";
      image.src = track.toDataURL();
      preview.replaceWith(image);
      content.querySelector("[data-race-panel]").hidden = true;
    },
  };
}

function createCircuit() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", OUTLINE);
  const sourceLength = path.getTotalLength();
  const count = Math.ceil(sourceLength / 2);
  const samples = [];
  let length = 0;
  for (let index = count; index >= 0; index--) {
    const point = path.getPointAtLength(sourceLength * index / count);
    const x = point.x + 23;
    const y = point.y * 1.33 + 45;
    const previous = samples.at(-1);
    if (previous) length += Math.hypot(x - previous.x, y - previous.y);
    samples.push({ x, y, distance: length });
  }

  function pointAt(value) {
    const distance = (value % length + length) % length;
    let left = 0;
    let right = samples.length - 1;
    while (right - left > 1) {
      const middle = Math.floor((left + right) / 2);
      if (samples[middle].distance <= distance) left = middle;
      else right = middle;
    }
    const a = samples[left];
    const b = samples[right];
    const fraction = (distance - a.distance) / (b.distance - a.distance);
    return { x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction };
  }

  return {
    length,
    samples,
    at(distance) {
      const point = pointAt(distance);
      const before = pointAt(distance - 5);
      const after = pointAt(distance + 5);
      return { ...point, angle: Math.atan2(after.y - before.y, after.x - before.x) };
    },
    nearest(x, y) {
      let minimum = Infinity;
      let nearest = 0;
      for (const point of samples) {
        const separation = (point.x - x) ** 2 + (point.y - y) ** 2;
        if (separation >= minimum) continue;
        minimum = separation;
        nearest = point.distance;
      }
      return nearest;
    },
  };
}

function paintMap(ctx, circuit, start) {
  const green = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  green.addColorStop(0, "#223e32");
  green.addColorStop(1, "#12271f");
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

  ctx.fillStyle = "#1b3536";
  ctx.beginPath();
  ctx.moveTo(177, HEIGHT);
  ctx.bezierCurveTo(259, 248, 355, 269, 428, 260);
  ctx.bezierCurveTo(516, 249, 554, 261, WIDTH, 236);
  ctx.lineTo(WIDTH, HEIGHT);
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

  let seed = 81;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  for (let index = 0; index < 156; index++) {
    const x = random() * WIDTH;
    const y = 42 + random() * 210;
    if (circuit.samples.some(point => (point.x - x) ** 2 + (point.y - y) ** 2 < 31 ** 2)) continue;
    const radius = 2 + random() * 10;
    ctx.beginPath();
    ctx.arc(x, y + 2, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#0c211b74";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = index % 3 ? "#59744d72" : "#6e805875";
    ctx.fill();
  }

  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  for (const point of circuit.samples) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  for (const [lineWidth, strokeStyle] of [[43, "#0e1c16"], [37, "#908364"], [33, "#c0aa83"], [30, "#3d4540"]]) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = "#f3dfaf55";
  ctx.stroke();
  ctx.setLineDash([]);

  const grid = circuit.at(start);
  ctx.save();
  ctx.translate(grid.x - Math.cos(grid.angle) * 19, grid.y - Math.sin(grid.angle) * 19);
  ctx.rotate(grid.angle);
  for (let column = 0; column < 2; column++) {
    for (let row = 0; row < 7; row++) {
      ctx.fillStyle = (row + column) % 2 ? "#d8c29c" : "#202a24";
      ctx.fillRect(column * 3.5, row * 4 - 14, 3.5, 4);
    }
  }
  ctx.restore();

  ctx.fillStyle = "#efcb907d";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText("CASINO STRAIGHT", 324, 195);
  ctx.fillText("L’ÉPINGLE", 541, 176);
  ctx.fillText("SENNA S", 56, 183);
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

  ctx.fillStyle = "#f4dfb1";
  ctx.fillRect(10, -10, 4, 20);
  ctx.fillRect(-14, -9, 4, 18);

  ctx.fillStyle = "#b64635";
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
