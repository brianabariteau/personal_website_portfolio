import { ICE, HOCKEY_TEAMS, createHockeyMatch } from "./hockey-game.js";

const skateKeys = {
  arrowup: "up", w: "up", arrowleft: "left", a: "left",
  arrowdown: "down", s: "down", arrowright: "right", d: "right",
};

function paintRink(ctx) {
  const { width, height, left, right, top, bottom, centerX, centerY, corner, goalLeft, goalRight, mouth } = ICE;
  const stands = ctx.createLinearGradient(0, 0, 0, height);
  stands.addColorStop(0, "#212a38");
  stands.addColorStop(.6, "#0d1622");
  stands.addColorStop(1, "#172330");
  ctx.fillStyle = stands;
  ctx.fillRect(0, 0, width, height);

  const seatColors = ["#4c2738", "#583340", "#26384a", "#903a47", "#475262"];
  for (let row = 0; row < 3; row++) {
    for (let x = 15; x < width - 10; x += 11) {
      ctx.fillStyle = seatColors[(x * 3 + row * 7) % seatColors.length];
      ctx.fillRect(x, 8 + row * 11, 7, 6);
      ctx.fillRect(x, 522 + row * 7, 7, 4);
    }
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 14px system-ui";
  ctx.fillStyle = "#f5dcc1";
  ctx.fillText("CENTRE BELL", 174, 59);
  for (const [index, x] of [386, 574].entries()) {
    ctx.fillStyle = HOCKEY_TEAMS[index].trim;
    ctx.beginPath();
    ctx.roundRect(x - 76, 39, 152, 57, 9);
    ctx.fill();
    ctx.fillStyle = "#f7e3cd";
    ctx.font = "700 9px system-ui";
    ctx.fillText(`${HOCKEY_TEAMS[index].short} BENCH`, x, 48);
  }

  const rink = new Path2D();
  rink.roundRect(left, top, right - left, bottom - top, corner);
  const ice = ctx.createLinearGradient(left, top, right, bottom);
  ice.addColorStop(0, "#ecf7fa");
  ice.addColorStop(.52, "#f7fcfd");
  ice.addColorStop(1, "#cbdfe8");
  ctx.fillStyle = ice;
  ctx.fill(rink);
  ctx.save();
  ctx.clip(rink);
  for (let y = top + 11; y < bottom; y += 14) {
    ctx.fillStyle = "#5e84950a";
    ctx.fillRect(left, y, right - left, 1);
  }
  const line = (x, size, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x - size / 2, top, size, bottom - top);
  };
  line(goalLeft, 2, "#c24e5a");
  line(goalRight, 2, "#c24e5a");
  line(centerX, 5, "#bd3e50");
  line(325, 7, "#367baf");
  line(635, 7, "#367baf");
  for (const [x, y, center] of [[centerX, centerY, true], [208, 188], [208, 412], [752, 188], [752, 412]]) {
    ctx.beginPath();
    ctx.arc(x, y, center ? 58 : 43, 0, Math.PI * 2);
    ctx.strokeStyle = center ? "#4382ae" : "#c45a66";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
  }
  for (const [x, y] of [[350, 188], [350, 412], [610, 188], [610, 412]]) {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#c45a66";
    ctx.fill();
  }
  ctx.fillStyle = "#354b6480";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText("MONTRÉAL", centerX, 455);
  ctx.restore();

  for (const [x, direction] of [[goalLeft, 1], [goalRight, -1]]) {
    ctx.save();
    ctx.translate(x, centerY);
    ctx.scale(direction, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, mouth, 0, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = "#8cc2df9e";
    ctx.fill();
    ctx.strokeStyle = "#b74858";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-26, -mouth, 26, mouth * 2, [10, 1, 1, 10]);
    ctx.fillStyle = "#6c89914a";
    ctx.fill();
    ctx.strokeStyle = "#9a3745";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    for (let y = -mouth + 8; y < mouth; y += 8) {
      ctx.moveTo(-22, y);
      ctx.lineTo(-3, y);
    }
    for (let i = -19; i < 0; i += 6) {
      ctx.moveTo(i, -mouth + 4);
      ctx.lineTo(i, mouth - 4);
    }
    ctx.strokeStyle = "#788d9aaa";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#f7f6ed";
  ctx.stroke(rink);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#a77a3d";
  ctx.stroke(rink);
}

function paintSkater(ctx, skater, selected, phase) {
  const colors = HOCKEY_TEAMS[skater.team];
  ctx.save();
  ctx.translate(skater.x, skater.y);
  ctx.fillStyle = "#0a18274a";
  ctx.beginPath();
  ctx.ellipse(2, 3, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  if (selected || skater.controlled) {
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.lineWidth = skater.controlled ? 3 : 2;
    ctx.strokeStyle = skater.controlled ? "#e5a740" : "#bb7d22";
    ctx.stroke();
  }
  ctx.save();
  ctx.rotate(skater.facing ?? 0);
  const glide = Math.sin(phase * 16 + skater.number) * Math.min(4, Math.hypot(skater.vx ?? 0, skater.vy ?? 0) / 45);
  ctx.fillStyle = skater.goalie ? "#f0f0e4" : "#283745";
  ctx.fillRect(-12, -10, 12 + glide, skater.goalie ? 7 : 4);
  ctx.fillRect(-12, 6, 12 - glide, skater.goalie ? 7 : 4);
  if (skater.facing !== undefined) {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#493729";
    ctx.beginPath();
    ctx.moveTo(1, 10);
    ctx.lineTo(18, 8);
    ctx.lineTo(19, 1);
    ctx.stroke();
  }
  ctx.fillStyle = colors.jersey;
  ctx.strokeStyle = "#f9edda";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 11, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = skater.goalie ? "#f6f1e9" : colors.helmet;
  ctx.beginPath();
  ctx.arc(5, 0, 5.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (skater.controlled) {
    ctx.fillStyle = "#f1bb5b";
    ctx.strokeStyle = "#654421";
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.lineTo(5, -26);
    ctx.lineTo(0, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function paintHockey(ctx, rink, match, selected, portrait = false) {
  ctx.save();
  if (portrait) {
    ctx.translate(ICE.height, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(rink, 0, 0);
  const phase = 120 - match.remaining;
  for (const skater of match.benches) paintSkater(ctx, skater, selected === skater, phase);
  for (const skater of match.skaters) paintSkater(ctx, skater, selected === skater, phase);
  ctx.beginPath();
  ctx.arc(match.puck.x, match.puck.y, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = "#14202a";
  ctx.strokeStyle = "#f4faf8";
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function initializeHockeySkills(chapter, sound) {
  const launcher = chapter.querySelector("[data-hockey-launch]");
  const catalog = chapter.querySelector("[data-hockey-catalog]");
  const dialog = document.querySelector("[data-hockey-dialog]");
  const readout = document.querySelector("[data-hockey-skill-dialog]");
  const title = readout.querySelector("h2");
  const card = readout.querySelector("[data-hockey-skill-content]");
  const enter = launcher.querySelector("[data-hockey-enter]");
  const preview = enter.querySelector("canvas");
  const live = dialog.querySelector("[data-hockey-live]");
  const panel = dialog.querySelector(".hockey-game");
  const interact = dialog.querySelector("[data-hockey-interact]");
  const replay = dialog.querySelector("[data-hockey-replay]");
  const note = dialog.querySelector("[data-hockey-note]");
  const clock = dialog.querySelector("[data-hockey-clock]");
  const team = dialog.querySelector("[data-hockey-team]");
  const scores = [dialog.querySelector("[data-hockey-home]"), dialog.querySelector("[data-hockey-away]")];
  const skills = [...catalog.children].map(entry => ({
    name: entry.querySelector("dt").textContent, detail: entry.querySelector("dd").textContent,
  }));

  const rink = document.createElement("canvas");
  rink.width = ICE.width;
  rink.height = ICE.height;
  const rinkContext = rink.getContext("2d");
  const previewContext = preview.getContext("2d");
  const liveContext = live.getContext("2d");
  if (!rinkContext || !previewContext || !liveContext || typeof dialog.showModal !== "function") return;
  paintRink(rinkContext);
  paintHockey(previewContext, rink, createHockeyMatch(() => 0).match, null);
  let previewImage;

  const portrait = matchMedia("(max-width: 640px) and (orientation: portrait)");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const keysDown = new Set();
  const pointers = new Map();
  let game;
  let active = false;
  let frame = 0;
  let lastTime;
  let transition;
  let leaving = false;
  let announcer = "";
  let cardTrigger;

  function clearInput() {
    keysDown.clear();
    pointers.clear();
    lastTime = undefined;
  }

  function resizeIce() {
    live.width = portrait.matches ? ICE.height : ICE.width;
    live.height = portrait.matches ? ICE.width : ICE.height;
    if (dialog.open) paintHockey(liveContext, rink, game.match, game.nearby(), portrait.matches);
  }

  function playFrame(time) {
    const { match } = game;
    if (lastTime !== undefined && !readout.open && !leaving && document.hasFocus() && !document.hidden) {
      let remaining = Math.min((time - lastTime) / 1000, .05);
      const directions = new Set([...keysDown].map(key => skateKeys[key]).concat([...pointers.values()]));
      const x = Number(directions.has("right")) - Number(directions.has("left"));
      const y = Number(directions.has("down")) - Number(directions.has("up"));
      const input = portrait.matches ? { x: y, y: -x } : { x, y };
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        game.tick(step, input);
        remaining -= step;
      }
    }
    lastTime = time;
    const nearby = game.nearby();
    paintHockey(liveContext, rink, match, nearby, portrait.matches);
    interact.disabled = !nearby;
    replay.hidden = !match.ended;
    const seconds = Math.ceil(match.remaining);
    const timeText = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    if (clock.textContent !== timeText) clock.textContent = timeText;
    scores.forEach((score, index) => {
      if (score.textContent !== String(match.score[index])) score.textContent = match.score[index];
    });
    const status = match.ended ? "Final score" : match.faceoff ? `${HOCKEY_TEAMS[match.lastGoal].short} scores!`
      : nearby ? `Nearby skill · ${skills[nearby.skill].name}` : "";
    if (status !== announcer) {
      announcer = status;
      note.textContent = status;
      note.hidden = !status;
    }
    frame = requestAnimationFrame(playFrame);
  }

  function startMatch(randomizeTeam = true) {
    const teamChoice = randomizeTeam ? Math.random : () => game.match.playerTeam;
    game = createHockeyMatch(teamChoice);
    team.textContent = `You’re playing for the ${HOCKEY_TEAMS[game.match.playerTeam].name}`;
    team.dataset.team = game.match.playerTeam;
    clearInput();
    live.focus({ preventScroll: true });
  }

  function animatePortal(reverse) {
    const origin = enter.getBoundingClientRect();
    const compact = `translate(${origin.left}px, ${origin.top}px) scale(${origin.width / panel.offsetWidth}, ${origin.height / panel.offsetHeight})`;
    const full = "translate(0px, 0px) scale(1)";
    transition?.cancel();
    transition = panel.animate(reverse ? [full, compact].map(transform => ({ transform }))
      : [compact, full].map(transform => ({ transform })), {
      duration: reverse ? 340 : 480, easing: reverse ? "cubic-bezier(.6,0,.86,.3)" : "cubic-bezier(.18,.75,.24,1)", fill: "both",
    });
    return transition.finished;
  }

  function openGame() {
    if (!active || dialog.open) return;
    dialog.showModal();
    startMatch();
    resizeIce();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(playFrame);
    if (!motion.matches) animatePortal(false).catch(() => {});
  }

  function closeGame(restoreFocus) {
    transition?.cancel();
    leaving = false;
    if (readout.open) readout.close();
    cancelAnimationFrame(frame);
    clearInput();
    dialog.close();
    if (restoreFocus && active) enter.focus({ preventScroll: true });
  }

  function leaveGame() {
    if (!dialog.open || leaving) return;
    if (motion.matches) {
      closeGame(true);
      return;
    }
    leaving = true;
    clearInput();
    animatePortal(true).then(() => closeGame(true), () => {});
  }

  function showCard(index, trigger) {
    if (!active || leaving) return;
    card.replaceChildren();
    if (index === undefined) {
      title.textContent = "Skills list";
      const list = document.createElement("ul");
      for (const [skillIndex, skill] of skills.entries()) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = skill.name;
        button.addEventListener("click", () => showCard(skillIndex));
        item.append(button);
        list.append(item);
      }
      card.append(list);
    } else {
      title.textContent = skills[index].name;
      const details = document.createElement("p");
      details.textContent = skills[index].detail;
      const allSkills = document.createElement("button");
      allSkills.type = "button";
      allSkills.textContent = "All skills";
      allSkills.addEventListener("click", () => showCard());
      card.append(details, allSkills);
      sound?.projectOpened();
    }
    if (!readout.open) {
      cardTrigger = trigger;
      clearInput();
      readout.showModal();
    }
    title.focus();
  }

  function readNearby() {
    const nearby = game.nearby();
    if (nearby) showCard(nearby.skill, live);
  }

  enter.addEventListener("click", openGame);
  dialog.querySelector("[data-hockey-exit]").addEventListener("click", leaveGame);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    leaveGame();
  });
  for (const button of [launcher, dialog].map(root => root.querySelector("[data-hockey-list]"))) {
    button.addEventListener("click", () => showCard(undefined, button));
  }
  readout.querySelector("[data-hockey-skill-close]").addEventListener("click", () => readout.close());
  readout.addEventListener("close", () => {
    clearInput();
    if (active && !leaving) cardTrigger?.focus({ preventScroll: true });
  });
  interact.addEventListener("click", readNearby);
  dialog.querySelector("[data-hockey-shoot]").addEventListener("click", () => game.shoot());
  dialog.querySelector("[data-hockey-pass]").addEventListener("click", () => game.pass());
  replay.addEventListener("click", () => startMatch(false));

  dialog.addEventListener("keydown", event => {
    if (readout.open || leaving || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (skateKeys[key]) {
      event.preventDefault();
      if (event.target !== live) live.focus({ preventScroll: true });
      keysDown.add(key);
      return;
    }
    if (event.repeat || (key !== "x" && event.target.closest("button"))) return;
    const action = { " ": () => game.shoot(), x: () => game.pass(), enter: readNearby }[key];
    if (action) {
      event.preventDefault();
      action();
    }
  });
  window.addEventListener("keyup", event => keysDown.delete(event.key.toLowerCase()));
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", clearInput);
  portrait.addEventListener("change", resizeIce);
  for (const button of dialog.querySelectorAll("[data-hockey-direction]")) {
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0 || leaving) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, button.dataset.hockeyDirection);
    });
    for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(end, event => pointers.delete(event.pointerId));
    }
  }

  catalog.hidden = true;
  launcher.hidden = false;
  return {
    setActive(value) {
      active = value;
      if (value) return;
      if (dialog.open) closeGame(false);
      else if (readout.open) readout.close();
    },
    preparePreview(content) {
      const clone = content.querySelector(".hockey-entry canvas");
      if (!clone) return;
      const image = new Image(ICE.width, ICE.height);
      image.alt = "";
      previewImage ??= preview.toDataURL();
      image.src = previewImage;
      clone.replaceWith(image);
    },
  };
}
