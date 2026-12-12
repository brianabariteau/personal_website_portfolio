import { paintChase } from "./race-chase.js";
import { createCircuit, createRaceScenery, WORLD_SCALE } from "./race-course.js";
import { createRaceField, raceCarPose, RACE_TEAMS, RACE_LAPS, RACE_MAX_SPEED } from "./race-field.js";

const WIDTH = 640;
const HEIGHT = 284;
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
  const startLine = stopAt(139, 226);
  const scenery = createRaceScenery(circuit, startLine, RACE_TEAMS.length);
  const field = createRaceField(circuit, startLine, scenery.pit);
  const { player } = field;
  scenery.pit.teams = RACE_TEAMS;
  scenery.grid = field.cars.map(car => raceCarPose(circuit, car.gridDistance, car.gridLane));
  paintMap(mapContext, circuit, scenery);

  const panel = race.querySelector("[data-race-panel]");
  const dialogue = document.querySelector(".race-immersive");
  const windowFrame = race.querySelector(".race-window");
  const enterButton = race.querySelector("[data-race-enter]");
  const exitButton = race.querySelector("[data-race-exit]");
  const panelTitle = race.querySelector("#race-panel-title");
  const projectIndex = race.querySelector("[data-race-project-index]");
  const projects = new Map([...race.querySelectorAll("[data-race-project]")]
    .map(project => [Number(project.dataset.raceProject), project]));
  const pitButton = race.querySelector("[data-race-pit]");
  const nearGarage = race.querySelector("[data-race-near-garage]");
  const orderButton = race.querySelector("[data-race-order]");
  const position = race.querySelector("[data-race-position]");
  const timing = race.querySelector("[data-race-timing]");
  const results = race.querySelector("[data-race-results]");
  const resultsList = race.querySelector("[data-race-results-list]");
  const restart = race.querySelector("[data-race-restart]");
  const hint = race.querySelector("[data-race-hint]");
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
  let steering = 0;
  let returnFocus = track;
  let timingKey = "";
  let garageIndex = -1;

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
    player.speed = steering = 0;
    heldKeys.clear();
    // A held button keeps pointer capture until release so the card cannot receive the tap.
    pointers.clear();
    sound.pauseRace();
    syncControls();
    render();
  }

  function drive() {
    syncControls();
    if (active && immersive && started && !returning && panel.hidden && !document.hidden && frame === undefined) {
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    frame = undefined;
    const step = Math.min(.04, (time - (lastTime ?? time)) / 1000);
    lastTime = time;
    const throttle = driving("throttle");
    const brake = driving("brake");
    steering = Number(driving("right")) - Number(driving("left"));
    field.advance(step, { throttle, brake, steer: steering });
    const car = raceCarPose(player.pit ? scenery.pit : circuit, player.distance, player.lane);
    updateDrivingSound(throttle, brake, car);
    render(car);
    if (field.racing || throttle || player.speed > 0) frame = requestAnimationFrame(tick);
    else lastTime = undefined;
  }

  function updateDrivingSound(throttle = false, braking = false, car = raceCarPose(player.pit ? scenery.pit : circuit, player.distance, player.lane)) {
    if (!active || !immersive || !started || returning || !panel.hidden || document.hidden) return;
    const speedFraction = player.speed / RACE_MAX_SPEED;
    const crowd = grandstandSound(car, scenery.grandstands);
    sound.updateRace({
      speed: speedFraction,
      throttle: throttle && !braking,
      braking,
      cheer: crowd.level * (.60 + .40 * speedFraction),
      pan: crowd.pan,
    });
  }

  function updateRaceHud() {
    const order = field.order();
    const place = order.indexOf(player) + 1;
    const positionLabel = "P" + place + " / " + order.length;
    if (position.textContent !== positionLabel) position.textContent = positionLabel;
    const lap = player.finishedAt === null ? "Lap " + field.lap() + " / " + RACE_LAPS : "Finished";
    if (progress.textContent !== lap) progress.textContent = lap;
    const pitting = field.pitRequested;
    const buttonText = player.pit ? "Garages" : pitting ? "Pit queued" : "Pit lane";
    if (pitButton.textContent !== buttonText) {
      pitButton.textContent = buttonText;
      if (player.pit) {
        pitButton.removeAttribute("aria-pressed");
        pitButton.setAttribute("aria-haspopup", "dialog");
      } else {
        pitButton.setAttribute("aria-pressed", String(pitting));
        pitButton.removeAttribute("aria-haspopup");
      }
    }
    const lapDistance = ((player.distance % circuit.length) + circuit.length) % circuit.length;
    const nearest = immersive && player.pit ?
      scenery.pit.garages.findIndex(distance => Math.abs(distance - lapDistance) < 6.8) : -1;
    const project = projects.get(nearest);
    let message = "Leclerc · Ferrari #16";
    if (player.pit) message = nearest >= 0 && !project ? "Garage " + (nearest + 1) + " · No project" : "Pit limiter · Open the project garages";
    else if (pitting) message = "Pit entry on the next approach";
    else if (player.finishedAt !== null) message = "Race complete · Pit lane stays open";
    if (hint.textContent !== message) hint.textContent = message;
    if (garageIndex !== nearest) {
      garageIndex = nearest;
      nearGarage.hidden = !project;
      if (project) nearGarage.textContent = "Garage " + (nearest + 1) + " · " + project.dataset.title;
    }
    const leaders = order.slice(0, 3);
    if (place > 3) leaders.push(player);
    const nextKey = leaders.map(car => car.code).join() + place;
    if (timingKey === nextKey) return;
    timingKey = nextKey;
    timing.replaceChildren(...leaders.map(car => raceOrderRow(car, order.indexOf(car) + 1, true)));
  }

  function raceOrderRow(car, place, compact = false) {
    const row = document.createElement(compact ? "div" : "li");
    row.style.setProperty("--race-team", car.team.color);
    row.classList.toggle("is-player", car === player);
    const positionCell = document.createElement("span");
    positionCell.textContent = place;
    const driver = document.createElement("strong");
    driver.textContent = compact ? car.code : car.name;
    const details = document.createElement("span");
    details.textContent = "#" + car.number + (compact ? "" : " · " + car.team.name);
    row.append(positionCell, driver, details);
    return row;
  }

  function render(car) {
    const route = player.pit ? scenery.pit : circuit;
    const position = car ?? raceCarPose(route, player.distance, player.lane);
    if (immersive) {
      const rivals = field.cars.filter(car => car !== player).map(car => ({ ...car, ...raceCarPose(circuit, car.distance, car.lane) }));
      paintChase(context, { width: viewWidth, height: viewHeight, route, scenery, car: position, player, rivals,
        distance: player.distance, lane: player.lane, steering, circuitLength: circuit.length, map, mapScale: WORLD_SCALE });
    } else paintOverhead(context, position);
    updateRaceHud();
    const label = Math.round(player.speed / RACE_MAX_SPEED * 276) + " km/h";
    if (speedReading.textContent !== label) speedReading.textContent = label;
  }

  function paintOverhead(target, car = raceCarPose(player.pit ? scenery.pit : circuit, player.distance, player.lane)) {
    target.drawImage(map, 0, 0, WIDTH, HEIGHT);
    for (const rival of field.cars) {
      if (rival !== player) paintCar(target, onMap(raceCarPose(circuit, rival.distance, rival.lane)), rival, false);
    }
    paintCar(target, onMap(car), player, true);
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
      pitButton.disabled = false;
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
    field.reset();
    pitButton.disabled = true;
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
    timing.hidden = false;
    orderButton.disabled = false;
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
    timing.hidden = true;
    orderButton.disabled = true;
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
    track.inert = drivingArea.inert = nearGarage.inert = pitButton.inert = orderButton.inert = enterButton.inert = open;
  }

  function openPanel(section, opener, index) {
    if (!active || !immersive || returning || (section !== "order" && !player.pit)) return;
    const selectedProject = projects.get(index);
    if (section === "project" && !selectedProject) return;
    if (panel.hidden) returnFocus = opener;
    pause();
    projectIndex.hidden = section !== "garages";
    results.hidden = section !== "order";
    for (const project of projects.values()) project.hidden = project !== selectedProject;
    if (section === "order") {
      const order = field.order();
      panelTitle.textContent = player.finishedAt === null ? "Race order" : "Race results";
      resultsList.replaceChildren(...order.map((car, position) => raceOrderRow(car, position + 1)));
      restart.hidden = player.finishedAt === null;
    } else if (section === "garages") {
      panelTitle.textContent = "Pit lane garages";
    } else {
      panelTitle.textContent = selectedProject.dataset.title;
      sound.projectOpened();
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
      drive();
    }
  }

  function usePit() {
    if (!started || !immersive || returning || !panel.hidden) return;
    if (player.pit) openPanel("garages", pitButton);
    else {
      field.togglePitRequest();
      render();
    }
  }

  race.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      closePanel();
      return;
    }
    if (!panel.hidden) return;
    const key = event.key.toLowerCase();
    if (key === "enter" && event.target === track && !nearGarage.hidden) {
      event.preventDefault();
      openPanel("project", track, garageIndex);
      return;
    }
    if (key === "p" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
      usePit();
      return;
    }
    if (!immersive || !keys.has(key) || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat) {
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
  pitButton.addEventListener("click", usePit);
  nearGarage.addEventListener("click", () => {
    openPanel("project", nearGarage, garageIndex);
  });
  orderButton.addEventListener("click", () => openPanel("order", orderButton));
  restart.addEventListener("click", () => {
    closePanel(false);
    resetRace();
    track.focus({ preventScroll: true });
    startSignal.hidden = false;
    startCountdown();
  });
  closeButton.addEventListener("click", () => closePanel());
  for (const button of projectIndex.querySelectorAll("[data-race-stop]")) {
    button.addEventListener("click", () => openPanel("project", pitButton, Number(button.dataset.raceStop)));
  }
  for (const button of race.querySelectorAll("[data-race-garages]")) {
    button.addEventListener("click", () => openPanel("garages", pitButton));
  }
  window.addEventListener("blur", () => { if (active) pause(); });
  window.addEventListener("focus", () => { updateDrivingSound(); drive(); });
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) pause();
    else { updateDrivingSound(); drive(); }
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
  for (const [points, color] of [[scenery.pit.shoulder, "#af9f7f"], [scenery.pit.road, "#465450"], [scenery.pit.apron, "#676f61"]]) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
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
  for (const point of scenery.grid) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(point.angle);
    ctx.strokeStyle = "#eee2c59c";
    ctx.lineWidth = .7;
    ctx.strokeRect(-5, -4.5, 10, 9);
    ctx.restore();
  }
  ctx.strokeStyle = "#ead1a2";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(scenery.pit.a.x, scenery.pit.a.y);
  ctx.lineTo(scenery.pit.b.x, scenery.pit.b.y);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#efcb908a";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText("CASINO STRAIGHT", 337, 212);
  ctx.fillText("L’ÉPINGLE", 540, 162);
  ctx.fillText("SENNA S", 58, 167);
  ctx.fillText("PIT LANE", 153, 279);
}

function paintCar(ctx, car, driver, player) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  ctx.scale(player ? .46 : .32, player ? .46 : .32);

  ctx.fillStyle = "#141e1b";
  for (const x of [-11, 5]) {
    ctx.fillRect(x, -10, 7, 5);
    ctx.fillRect(x, 5, 7, 5);
  }

  ctx.fillStyle = "#313034";
  ctx.fillRect(10, -10, 4, 20);
  ctx.fillRect(-14, -9, 4, 18);

  ctx.fillStyle = driver.team.color;
  ctx.strokeStyle = player ? "#fff0bd" : driver.team.trim;
  ctx.lineWidth = 2;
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
  ctx.fillStyle = driver.team.trim;
  ctx.fillRect(-1, -1.5, 2, 3);
  ctx.restore();
}
