import { ICE, GOAL_FRAME, HOCKEY_TEAMS, createHockeyMatch } from "./hockey-game.js";

const skateKeys = {
  arrowup: "up", w: "up", arrowleft: "left", a: "left",
  arrowdown: "down", s: "down", arrowright: "right", d: "right",
};

const arena = { width: 1120, height: 670, x: 80, y: 64 };

function paintStands(ctx) {
  const { width, height, x, y } = arena;
  const light = ctx.createRadialGradient(width / 2, height / 2, 190, width / 2, height / 2, 610);
  light.addColorStop(0, "#342738");
  light.addColorStop(.68, "#222336");
  light.addColorStop(1, "#0b1222");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(x + ICE.centerX, y + ICE.centerY);
  const colors = ["#a82b49", "#dc3d56", "#eeebe4", "#354e82", "#502e44", "#502e44", "#315063", "#1a7372"];
  for (let row = 10; row >= 0; row--) {
    const rx = 474 + row * 7.5;
    const ry = 218 + row * 6.7;
    const corner = 76 + row * 6.5;
    ctx.beginPath();
    ctx.roundRect(-rx, -ry, rx * 2, ry * 2, corner);
    ctx.strokeStyle = row === 3 || row === 7 ? "#805970" : "#61334a";
    ctx.lineWidth = row === 3 || row === 7 ? 2.5 : 5;
    ctx.stroke();
    if (row === 3 || row === 7) continue;
    let seat = 0;
    function paintFan(placeX, placeY) {
      const seed = (seat++ * 67 + row * 97) % 43;
      ctx.fillStyle = "#0d1225";
      ctx.fillRect(placeX - 4, placeY - 2, 9, 5);
      ctx.fillStyle = colors[seed % colors.length];
      ctx.beginPath();
      ctx.ellipse(placeX, placeY + 1, 3.8, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ["#ba8a70", "#865c50", "#dbc5a5", "#64443c"][seed % 4];
      ctx.beginPath();
      ctx.arc(placeX + .2, placeY - 1.6, 1.55, 0, Math.PI * 2);
      ctx.fill();
    }
    const stagger = row % 2 * 3;
    for (const side of [-1, 1]) {
      for (let x = -rx + corner + 4 + stagger; x < rx - corner - 4; x += 9) {
        if (Math.abs(x) % 147 > 12) paintFan(x, ry * side);
      }
      for (let y = -ry + corner + 4 + stagger; y < ry - corner - 4; y += 9) {
        if (Math.abs(y) % 92 > 9) paintFan(rx * side, y);
      }
      for (let distance = 5 + stagger; distance < corner * Math.PI / 2 - 4; distance += 9) {
        const angle = distance / corner;
        const y = ry - corner + Math.sin(angle) * corner;
        const x = (rx - corner + Math.cos(angle) * corner) * side;
        paintFan(x, y);
        paintFan(x, -y);
      }
    }
  }
  ctx.restore();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ebd9d4";
  ctx.font = "700 12px system-ui";
  ctx.fillText("GO HABS GO", width / 2, height - 23);
}

function paintRink(ctx) {
  const { left, right, top, bottom, centerX, centerY, corner, goalLeft, goalRight, mouth } = ICE;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 14px system-ui";
  ctx.fillStyle = "#f5dcc1";
  ctx.fillText("CENTRE BELL", 174, 63);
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
  line(ICE.blueLeft, 7, "#367baf");
  line(ICE.blueRight, 7, "#367baf");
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
    ctx.moveTo(0, -mouth);
    for (const [depth, y] of GOAL_FRAME.slice(1)) ctx.lineTo(-depth, y);
    ctx.fillStyle = "#6c89914a";
    ctx.fill();
    ctx.strokeStyle = "#9a3745";
    ctx.lineWidth = ICE.postRadius * 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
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
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(left - 6, top - 6, right - left + 12, bottom - top + 12, corner + 6);
  ctx.strokeStyle = "#86b7c296";
  ctx.stroke();
}

function paintSkater(ctx, skater, selected, phase, recipient) {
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
  if (recipient) {
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "#008f7c";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (skater.stagger > .16) {
    ctx.beginPath();
    ctx.arc(0, 0, 23 - skater.stagger * 13, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 250, 213, ${(skater.stagger - .16) * 5})`;
    ctx.lineWidth = 2.5;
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

function clockText(match) {
  const seconds = Math.ceil(match.shootout ? match.shootout.time : match.remaining);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function periodText(match) {
  return match.shootout ? "SO" : match.period === 4 ? "OT" : `P${match.period}`;
}

function paintScoreboard(ctx, match, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#434656";
  ctx.beginPath();
  ctx.moveTo(-147, -59);
  ctx.lineTo(-127, -37);
  ctx.moveTo(147, -59);
  ctx.lineTo(127, -37);
  ctx.stroke();
  ctx.shadowColor = "#080c1bdd";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#090e19";
  ctx.beginPath();
  ctx.roundRect(-168, -44, 336, 91, [9, 9, 14, 14]);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#822741";
  ctx.fillRect(-163, -34, 326, 20);
  ctx.fillStyle = "#ffe8e4";
  ctx.font = "800 11px system-ui";
  ctx.fillText("CENTRE BELL", 0, -24);
  ctx.fillStyle = "#182132";
  ctx.fillRect(-159, -10, 318, 43);
  for (const [team, x] of [[0, -107], [1, 107]]) {
    ctx.fillStyle = HOCKEY_TEAMS[team].jersey;
    ctx.fillRect(x - 46, -10, 92, 43);
    ctx.fillStyle = "#fff3ec";
    ctx.font = "800 12px system-ui";
    ctx.fillText(HOCKEY_TEAMS[team].short, x - 18, 11);
    ctx.font = "800 23px system-ui";
    ctx.fillText(match.score[team], x + 19, 11);
    if (match.shootout) {
      const attempts = match.shootout.attempts[team].slice(-3);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = attempts[i] === true ? "#adf2cd" : attempts[i] === false ? "#fd9d85" : "#b9afbe55";
        ctx.beginPath();
        ctx.arc(x + (i - 1) * 10, 38, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.fillStyle = "#ffe1a4";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText(clockText(match), 0, 8);
  ctx.font = "700 9px system-ui";
  ctx.fillText(periodText(match), 0, 25);
  ctx.fillStyle = match.faceoff && match.message.includes("scores") ? "#ffbc79" : "#b14966";
  if (!match.shootout) ctx.fillRect(-141, 37, 282, 2);
  ctx.restore();
}

function paintHockey(ctx, rink, game, selected, portrait = false, bookPreview = false) {
  const { match } = game;
  ctx.save();
  if (portrait) {
    ctx.translate(arena.height, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(rink, bookPreview ? -arena.x : 0, bookPreview ? -arena.y : 0);
  if (!bookPreview) {
    ctx.translate(arena.x, arena.y);
    if (!portrait) paintScoreboard(ctx, match, ICE.centerX, -8);
  }
  const phase = match.elapsed;
  const recipient = game.receiver();
  for (const skater of match.benches) paintSkater(ctx, skater, selected === skater, phase);
  for (const skater of match.skaters) {
    if (skater.active) paintSkater(ctx, skater, selected === skater, phase, skater === recipient);
  }
  if (!bookPreview && match.puck.owner === match.player && !match.ended && !match.faceoff) {
    const aim = game.aimPoint();
    ctx.beginPath();
    ctx.moveTo(match.player.x, match.player.y);
    ctx.lineTo(aim.x, aim.y);
    ctx.setLineDash([5, 7]);
    ctx.strokeStyle = "#65447bb5";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 8, 0, Math.PI * 2);
    ctx.strokeStyle = "#673e7b";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(match.puck.x, match.puck.y, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = "#14202a";
  ctx.strokeStyle = "#f4faf8";
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  if (portrait) paintScoreboard(ctx, match, arena.height / 2, 55, .94);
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
  const shootButton = dialog.querySelector("[data-hockey-shoot]");
  const switchButton = dialog.querySelector("[data-hockey-switch]");
  const passButton = dialog.querySelector("[data-hockey-pass]");
  const pokeButton = dialog.querySelector("[data-hockey-poke]");
  const checkButton = dialog.querySelector("[data-hockey-check]");
  const replay = dialog.querySelector("[data-hockey-replay]");
  const note = dialog.querySelector("[data-hockey-note]");
  const clock = dialog.querySelector("[data-hockey-clock]");
  const period = dialog.querySelector("[data-hockey-period]");
  const advantage = dialog.querySelector("[data-hockey-advantage]");
  const team = dialog.querySelector("[data-hockey-team]");
  const scores = [dialog.querySelector("[data-hockey-home]"), dialog.querySelector("[data-hockey-away]")];
  const skills = [...catalog.children].map(entry => ({
    name: entry.querySelector("dt").textContent, detail: entry.querySelector("dd").textContent,
  }));

  const rink = document.createElement("canvas");
  rink.width = arena.width;
  rink.height = arena.height;
  const rinkContext = rink.getContext("2d");
  const previewContext = preview.getContext("2d");
  const liveContext = live.getContext("2d");
  if (!rinkContext || !previewContext || !liveContext || typeof dialog.showModal !== "function") return;
  paintStands(rinkContext);
  rinkContext.save();
  rinkContext.translate(arena.x, arena.y);
  paintRink(rinkContext);
  rinkContext.restore();
  paintHockey(previewContext, rink, createHockeyMatch(() => 0), null, false, true);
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
  let fixedAim = false;
  let controlledSkater;

  function clearInput() {
    keysDown.clear();
    pointers.clear();
    lastTime = undefined;
    sound?.pauseHockey();
  }

  function resizeIce() {
    live.width = portrait.matches ? arena.height : arena.width;
    live.height = portrait.matches ? arena.width : arena.height;
    if (dialog.open) paintHockey(liveContext, rink, game, game.nearby(), portrait.matches);
  }

  function pointOnIce(event) {
    const bounds = live.getBoundingClientRect();
    const scale = Math.min(bounds.width / live.width, bounds.height / live.height);
    const x = (event.clientX - bounds.left - (bounds.width - live.width * scale) / 2) / scale;
    const y = (event.clientY - bounds.top - (bounds.height - live.height * scale) / 2) / scale;
    return {
      x: Math.max(ICE.left, Math.min(ICE.right, (portrait.matches ? y : x) - arena.x)),
      y: Math.max(ICE.top, Math.min(ICE.bottom, (portrait.matches ? arena.height - x : y) - arena.y)),
    };
  }

  function steerAim(turn) {
    const from = game.match.player;
    const aim = game.aimPoint();
    const angle = Math.atan2(aim.y - from.y, aim.x - from.x) + turn;
    const distance = Math.max(115, Math.hypot(aim.x - from.x, aim.y - from.y));
    game.setAim({ x: from.x + Math.cos(angle) * distance, y: from.y + Math.sin(angle) * distance });
    fixedAim = true;
  }

  function skateInput() {
    const directions = new Set([...keysDown].map(key => skateKeys[key]).concat([...pointers.values()]));
    const x = Number(directions.has("right")) - Number(directions.has("left"));
    const y = Number(directions.has("down")) - Number(directions.has("up"));
    return portrait.matches ? { x: y, y: -x } : { x, y };
  }

  function playFrame(time) {
    const { match } = game;
    const playing = !readout.open && !leaving && document.hasFocus() && !document.hidden;
    let pushing = false;
    if (lastTime !== undefined && playing) {
      let remaining = Math.min((time - lastTime) / 1000, .05);
      const input = skateInput();
      pushing = Boolean(input.x || input.y);
      const turn = Number(keysDown.has("e")) - Number(keysDown.has("q"));
      if (turn) steerAim(turn * remaining * 2.35);
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        game.tick(step, input);
        remaining -= step;
      }
    }
    if (playing) {
      const onIce = match.player.active && !match.faceoff && !match.ended;
      const speed = onIce ? Math.min(1, Math.hypot(match.player.vx, match.player.vy) / 245) : 0;
      sound?.updateHockey(speed, onIce && pushing);
    }
    lastTime = time;
    if (controlledSkater !== match.player) {
      controlledSkater = match.player;
      fixedAim = false;
    }
    const nearby = game.nearby();
    paintHockey(liveContext, rink, game, nearby, portrait.matches);
    interact.toggleAttribute("disabled", !nearby);
    replay.toggleAttribute("hidden", !match.ended);
    const hasPuck = !match.ended && !match.faceoff && match.puck.owner === match.player;
    shootButton.toggleAttribute("disabled", !hasPuck);
    switchButton.toggleAttribute("disabled", !game.switchTarget());
    passButton.toggleAttribute("disabled", !hasPuck || Boolean(match.shootout));
    pokeButton.toggleAttribute("disabled", hasPuck || Boolean(match.faceoff || match.ended || match.shootout));
    checkButton.toggleAttribute("disabled", !game.canBodyCheck());
    const timeText = clockText(match);
    if (clock.textContent !== timeText) clock.textContent = timeText;
    const periodLabel = periodText(match);
    if (period.textContent !== periodLabel) period.textContent = periodLabel;
    scores.forEach((score, index) => {
      if (score.textContent !== String(match.score[index])) score.textContent = match.score[index];
    });
    const numbers = [0, 1].map(team => match.skaters.filter(skater => skater.active && !skater.goalie && skater.team === team).length);
    const extra = numbers[0] > numbers[1] ? 0 : 1;
    const strength = numbers[0] === numbers[1] || match.shootout ? ""
      : `${HOCKEY_TEAMS[extra].short} power play · ${numbers[extra]} on ${numbers[1 - extra]}`;
    if (advantage.textContent !== strength) advantage.textContent = strength;
    advantage.toggleAttribute("hidden", !strength);
    const puckLoose = !match.puck.owner && match.looseUntil > match.elapsed;
    const tactic = match.tactic?.until > match.elapsed
      ? `${HOCKEY_TEAMS[match.tactic.team].short} · ${match.tactic.label}` : "";
    const status = match.message || (match.delayedPenalty ? "Delayed penalty" : match.offside !== null
      ? `${HOCKEY_TEAMS[match.offside].short} delayed offside · Tag up`
      : puckLoose ? "Puck knocked loose"
      : tactic || (nearby ? `Nearby skill · ${skills[nearby.skill].name}` : ""));
    if (status !== announcer) {
      announcer = status;
      note.textContent = status;
      note.hidden = !status;
    }
    frame = requestAnimationFrame(playFrame);
  }

  function startMatch(randomizeTeam = true) {
    const teamChoice = randomizeTeam ? Math.random : () => game.match.playerTeam;
    game = createHockeyMatch(teamChoice, event => {
      if (portrait.matches) event.pan = 0;
      sound?.hockeyEvent(event);
    });
    team.textContent = `You’re playing for the ${HOCKEY_TEAMS[game.match.playerTeam].name}`;
    team.dataset.team = game.match.playerTeam;
    fixedAim = false;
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
  function shoot() {
    game.shoot();
    fixedAim = false;
  }
  function pass() {
    game.pass();
    fixedAim = false;
  }
  function switchSkater() {
    game.switchSkater();
    live.focus({ preventScroll: true });
  }
  shootButton.addEventListener("click", shoot);
  switchButton.addEventListener("click", switchSkater);
  passButton.addEventListener("click", pass);
  pokeButton.addEventListener("click", () => game.poke());
  const bodyCheck = () => game.bodyCheck(skateInput());
  checkButton.addEventListener("click", bodyCheck);
  live.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && !leaving && !fixedAim) game.setAim(pointOnIce(event));
  });
  live.addEventListener("pointerdown", event => {
    if (leaving) return;
    game.setAim(pointOnIce(event));
    fixedAim = true;
  });
  replay.addEventListener("click", () => startMatch(false));

  dialog.addEventListener("keydown", event => {
    if (readout.open || leaving || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (skateKeys[key] || key === "q" || key === "e") {
      event.preventDefault();
      if (event.target !== live) live.focus({ preventScroll: true });
      keysDown.add(key);
      return;
    }
    if (event.repeat || ((key === " " || key === "enter") && event.target.closest("button"))) return;
    const action = { " ": shoot, x: pass, z: switchSkater, c: () => game.poke(), v: bodyCheck, enter: readNearby }[key];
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
