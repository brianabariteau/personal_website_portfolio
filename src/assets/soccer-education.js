import { PITCH, EDUCATION_MARKERS, createSoccerMatch } from "./soccer-game.js";

function paintGrandstands(ctx) {
  const { width, height, centerX, centerY } = PITCH;
  const surround = ctx.createRadialGradient(centerX, centerY, 300, centerX, centerY, 775);
  surround.addColorStop(0, "#38494a");
  surround.addColorStop(.72, "#242e3a");
  surround.addColorStop(1, "#0a121f");
  ctx.fillStyle = surround;
  ctx.fillRect(0, 0, width, height);

  const seatColors = ["#ba9180", "#577790", "#d9bd86", "#a05658", "#406b76", "#c5b8a4", "#463f63"];
  const skinColors = ["#94604e", "#d7ab88", "#684d40", "#ead5a7"];
  for (let row = 0; row < 11; row++) {
    const inset = 17 + row * 8.4;
    const rim = 13 + row * 6.8;
    const corner = 109 - row * 4.4;
    ctx.beginPath();
    ctx.roundRect(inset, rim, width - 2 * inset, height - 2 * rim, corner);
    ctx.strokeStyle = row === 5 ? "#a3947855" : "#77828d39";
    ctx.lineWidth = row === 5 ? 5 : 3;
    ctx.stroke();
    if (row === 5) continue;
    let seat = row * 271;
    function fan(x, y) {
      const seed = ((seat++ * 97) ^ (row * 711)) >>> 0;
      if (seed % 17 === 0) return;
      ctx.fillStyle = "#0b1622";
      ctx.fillRect(x - 3.6, y - 2, 7.2, 6);
      ctx.fillStyle = seatColors[seed % seatColors.length];
      ctx.fillRect(x - 2.7, y, 5.4, 3.8);
      ctx.fillStyle = skinColors[(seed >> 3) % skinColors.length];
      ctx.beginPath();
      ctx.arc(x + .4, y - 1, 1.38, 0, Math.PI * 2);
      ctx.fill();
    }

    const stagger = row % 2 * 3;
    for (let x = inset + corner + stagger; x < width - inset - corner; x += 8) {
      if (Math.abs(x - centerX) % 126 < 10) continue;
      fan(x, rim);
      fan(x, height - rim);
    }
    for (let y = rim + corner + stagger; y < height - rim - corner; y += 8) {
      if (Math.abs(y - centerY) % 108 < 10) continue;
      fan(inset, y);
      fan(width - inset, y);
    }
    for (let distance = 7 + stagger; distance < corner * Math.PI / 2 - 5; distance += 8) {
      const angle = distance / corner;
      const x = inset + corner - Math.cos(angle) * corner;
      const y = rim + corner - Math.sin(angle) * corner;
      fan(x, y);
      fan(width - x, y);
      fan(x, height - y);
      fan(width - x, height - y);
    }
  }

  ctx.beginPath();
  ctx.roundRect(109, 86, width - 218, height - 172, 14);
  ctx.fillStyle = "#223f34";
  ctx.fill();
  ctx.strokeStyle = "#987e56";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const y of [79, height - 84]) {
    for (let x = 151; x < width - 151; x += 41) {
      ctx.fillStyle = x % 3 ? "#5d8583" : "#ad8c5b";
      ctx.fillRect(x, y, 32, 4);
    }
  }
}

function paintStadium(ctx) {
  const {
    left, right, top, bottom, centerX, centerY, goalHalf,
    penaltyDepth, goalAreaDepth, penaltySpot, circleRadius, cornerRadius,
  } = PITCH;
  paintGrandstands(ctx);
  for (let stripe = 0; stripe < 14; stripe++) {
    const pitchWidth = (right - left) / 14;
    ctx.fillStyle = stripe % 2 ? "#38684a" : "#3f7451";
    ctx.fillRect(left + stripe * pitchWidth, top, pitchWidth + .5, bottom - top);
  }
  const lights = ctx.createRadialGradient(centerX, centerY, 50, centerX, centerY, 465);
  lights.addColorStop(0, "#bad57616");
  lights.addColorStop(1, "#06110e35");
  ctx.fillStyle = lights;
  ctx.fillRect(left, top, right - left, bottom - top);

  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e3eacdbb";
  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.beginPath();
  ctx.moveTo(centerX, top);
  ctx.lineTo(centerX, bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centerX, centerY, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = "#eef0d5";
  ctx.fill();

  const penaltyHalf = goalHalf + penaltyDepth;
  const arcAngle = Math.acos((penaltyDepth - penaltySpot) / circleRadius);
  for (const direction of [1, -1]) {
    const line = direction > 0 ? left : right;
    ctx.save();
    ctx.translate(line, centerY);
    ctx.scale(direction, 1);
    ctx.strokeRect(0, -penaltyHalf, penaltyDepth, penaltyHalf * 2);
    const goalAreaHalf = goalHalf + goalAreaDepth;
    ctx.strokeRect(0, -goalAreaHalf, goalAreaDepth, goalAreaHalf * 2);
    ctx.beginPath();
    ctx.arc(penaltySpot, 0, circleRadius, -arcAngle, arcAngle);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(penaltySpot, 0, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#eef0d5";
    ctx.fill();
    for (const corner of [-1, 1]) {
      const y = corner * (bottom - top) / 2;
      ctx.beginPath();
      ctx.arc(0, y, cornerRadius, corner < 0 ? 0 : -Math.PI / 2, corner < 0 ? Math.PI / 2 : 0);
      ctx.stroke();
      ctx.fillStyle = "#e0b560";
      ctx.fillRect(-2.2, y - 3, 4.4, 6);
    }
    ctx.fillStyle = "#e0dbc025";
    ctx.fillRect(-22, -goalHalf, 22, goalHalf * 2);
    ctx.beginPath();
    for (let y = -goalHalf + 5; y < goalHalf; y += 6) {
      ctx.moveTo(-22, y);
      ctx.lineTo(0, y);
    }
    for (let x = -18; x < 0; x += 5) {
      ctx.moveTo(x, -goalHalf);
      ctx.lineTo(x, goalHalf);
    }
    ctx.lineWidth = .8;
    ctx.strokeStyle = "#cbd8c262";
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#f5eed5";
    ctx.beginPath();
    ctx.moveTo(0, -goalHalf);
    ctx.lineTo(-22, -goalHalf);
    ctx.lineTo(-22, goalHalf);
    ctx.lineTo(0, goalHalf);
    ctx.stroke();
    ctx.restore();
  }
}

function paintSoccerReferee(ctx, referee, phase, rotate, animate) {
  const booking = referee.booking;
  const showing = booking && booking.shownAt !== null;
  const stride = animate ? Math.sin(phase * 25) * Math.min(4.4, Math.hypot(referee.vx, referee.vy) * .03) : 0;
  ctx.save();
  ctx.translate(referee.x, referee.y);
  ctx.fillStyle = "#071d22b8";
  ctx.beginPath();
  ctx.ellipse(1, 4, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(referee.facing);
  ctx.fillStyle = "#112128";
  ctx.fillRect(-13 - stride, -6, 12, 4);
  ctx.fillRect(-13 + stride, 2, 12, 4);
  ctx.fillStyle = "#67eee2";
  ctx.strokeStyle = "#12363c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-7, -9, 13, 18, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#17353a";
  ctx.fillRect(-4.5, -7, 2, 14);
  ctx.fillStyle = "#c39574";
  ctx.beginPath();
  ctx.arc(5, 0, 4.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (showing) {
    if (rotate) ctx.rotate(-Math.PI / 2);
    const progress = animate ? Math.min(1, (phase - booking.shownAt) / .2) : 1;
    const handY = -8 - 19 * Math.sin(progress * Math.PI / 2);
    const lift = new Path2D();
    lift.moveTo(6, -1);
    lift.quadraticCurveTo(13, -5, 10, handY);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#153437";
    ctx.lineWidth = 6;
    ctx.stroke(lift);
    ctx.strokeStyle = "#c39574";
    ctx.lineWidth = 3.5;
    ctx.stroke(lift);
    ctx.translate(10, handY - 9);
    ctx.rotate(.17);
    ctx.fillStyle = booking.red ? "#ff485e" : "#ffe14f";
    ctx.strokeStyle = "#322223";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 20, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function paintSoccer(ctx, background, game, { rotate = false, animate = true, aim = null, visited = new Set() } = {}) {
  const { match } = game;
  const booking = match.referee.booking;
  ctx.save();
  if (rotate) {
    ctx.translate(PITCH.height, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(background, 0, 0);
  const selected = game.marker();
  for (let index = 0; index < EDUCATION_MARKERS.length; index++) {
    const { x, y, award } = EDUCATION_MARKERS[index];
    ctx.save();
    ctx.translate(x, y);
    if (rotate) ctx.rotate(-Math.PI / 2);
    const pulse = animate ? Math.sin(match.phase * 3.6 + index * .7) * 2 : 0;
    ctx.beginPath();
    ctx.arc(0, 0, (selected === index ? 17 : 14) + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = selected === index ? "#fff3cf" : "#dcba70b0";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.shadowColor = "#ffdd8f";
    ctx.shadowBlur = selected === index ? 18 : 11;
    ctx.fillStyle = visited.has(index) ? "#c3d6a9" : "#f6d491";
    ctx.beginPath();
    if (award) {
      ctx.moveTo(-6, -8); ctx.lineTo(-2, -8); ctx.lineTo(2, 0); ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.moveTo(2, -8); ctx.lineTo(6, -8); ctx.lineTo(2, 0); ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.moveTo(5.5, 4);
      ctx.arc(0, 4, 5.5, 0, Math.PI * 2);
    } else {
      ctx.moveTo(0, -8); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  if (aim && match.ball.owner === match.controlled && !match.pause && !match.ended) {
    const targetX = match.setPiece?.kind === "penalty" ? (match.half === 1 ? PITCH.right : PITCH.left) : aim.x;
    ctx.save();
    ctx.strokeStyle = "#fff1adca";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(match.ball.x, match.ball.y);
    ctx.lineTo(targetX, aim.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(targetX, aim.y, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const dismissed = booking?.red ? booking.player : null;
  const onPitch = dismissed ? [...match.players, dismissed] : match.players;
  for (const player of onPitch) {
    const club = match.clubs[player.team];
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = "#09140eb0";
    ctx.beginPath();
    ctx.ellipse(1, 5, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (player === match.controlled) {
      ctx.strokeStyle = "#ffdf8b";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, 13.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (player === booking?.player) {
      ctx.strokeStyle = booking.red ? "#ff6776" : "#ffe27b";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (player.booked) {
      ctx.save();
      if (rotate) ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = "#ffdc5d";
      ctx.strokeStyle = "#253526";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-3.5, -23, 7, 10);
      ctx.strokeRect(-3.5, -23, 7, 10);
      ctx.restore();
    }
    ctx.rotate(player.facing);
    const stride = animate && !booking ? Math.sin(match.phase * 22 + player.role) * Math.min(3.7, Math.hypot(player.vx, player.vy) * .03) : 0;
    ctx.fillStyle = player.team ? club.away : "#172127";
    ctx.fillRect(-9 - stride, -7, 8, 4);
    ctx.fillRect(-9 + stride, 3, 8, 4);
    ctx.fillStyle = player.keeper ? (player.team ? "#a78cea" : "#f5a622") : player.team ? club.away : club.home;
    ctx.strokeStyle = player.keeper ? "#242634" : club.trim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-6.5, -9, 11, 18, 3);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(1.5, -7);
    ctx.moveTo(-4, 7);
    ctx.lineTo(1.5, 7);
    ctx.stroke();
    ctx.fillStyle = player.team || player.keeper ? "#1d2130" : "#fff7dc";
    ctx.font = "bold 6px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(player.number, -2.8, 2);
    ctx.fillStyle = ["#d9b394", "#965e48", "#c58056", "#eed2ae", "#764c3f"][player.role % 5];
    ctx.beginPath();
    ctx.arc(3, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(match.ball.x, match.ball.y, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = "#fff9df";
  ctx.fill();
  ctx.strokeStyle = "#263531";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  paintSoccerReferee(ctx, match.referee, match.phase, rotate, animate);
  ctx.restore();
}

export function initializeSoccerEducation(chapter, audio) {
  const launch = chapter.querySelector("[data-soccer-launch]");
  const entry = launch.querySelector("button");
  const stadiums = chapter.querySelector("[data-soccer-stadiums]");
  const stadiumList = document.querySelector("[data-soccer-stadium-list]");
  const overview = chapter.querySelector("[data-soccer-catalog]");
  const records = Array.from(overview.querySelectorAll("dl > div"), item => ({
    title: item.querySelector("dt").textContent,
    detail: item.querySelector("dd"),
  }));
  const dialog = document.querySelector("[data-soccer-dialog]");
  const details = document.querySelector("[data-soccer-details]");
  const content = details.querySelector(".soccer-record");
  const title = details.querySelector("h2");
  const all = details.querySelector("[data-soccer-all]");
  const closeDetails = details.querySelector("[data-soccer-details-close]");
  const preview = launch.querySelector("canvas");
  const live = dialog.querySelector("canvas");
  const liveContext = live.getContext("2d");
  const previewContext = preview.getContext("2d");
  if (!liveContext || !previewContext || typeof dialog.showModal !== "function") return;

  const pitch = document.createElement("canvas");
  pitch.width = PITCH.width;
  pitch.height = PITCH.height;
  paintStadium(pitch.getContext("2d"));
  const previewScale = preview.width / PITCH.width;
  previewContext.save();
  previewContext.translate(0, (preview.height - PITCH.height * previewScale) / 2);
  previewContext.scale(previewScale, previewScale);
  paintSoccer(previewContext, pitch, createSoccerMatch(() => .27), { animate: false });
  previewContext.restore();

  const notice = dialog.querySelector(".soccer-note");
  const cardNotice = dialog.querySelector("[data-soccer-card]");
  const score = dialog.querySelector("[data-soccer-score]");
  const venue = dialog.querySelector("[data-soccer-venue]");
  const clubLabels = dialog.querySelectorAll("[data-soccer-club]");
  const sizes = dialog.querySelectorAll("[data-soccer-team-size]");
  const timer = dialog.querySelector("time");
  const half = dialog.querySelector("[data-soccer-half]");
  const read = dialog.querySelector("[data-soccer-read]");
  const replay = dialog.querySelector("[data-soccer-replay]");
  const passButton = dialog.querySelector('[data-soccer-action="x"]');
  const shootButton = dialog.querySelector('[data-soccer-action=" "]');
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(orientation: portrait) and (max-width: 700px)");
  const keys = new Set();
  const touches = new Map();
  const visited = new Set();
  const soccerKeys = {
    ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
    ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
  };
  let game;
  let aim = null;
  let currentSetPiece;
  let displayedCard;
  let animation;
  let previousTime;
  let active = false;
  let entryAnimation;
  let focusAfterDetails;
  let snapshot;

  function resetInputs() {
    keys.clear();
    touches.clear();
    previousTime = undefined;
    audio?.pauseSoccer();
  }

  function resizePitch() {
    live.width = portrait.matches ? PITCH.height : PITCH.width;
    live.height = portrait.matches ? PITCH.width : PITCH.height;
  }

  function soccerFrame(now) {
    if (!dialog.open) return;
    const { match } = game;
    if (previousTime !== undefined && !details.open && !document.hidden && document.hasFocus()) {
      const directions = [...Array.from(keys, key => soccerKeys[key]), ...touches.values()];
      const x = Number(directions.includes("right")) - Number(directions.includes("left"));
      const y = Number(directions.includes("down")) - Number(directions.includes("up"));
      let remaining = Math.min((now - previousTime) / 1000, .05);
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        game.tick(step, portrait.matches ? y : x, portrait.matches ? -x : y);
        remaining -= step;
      }
    }
    previousTime = now;
    const marker = game.marker();
    const text = match.status || records[marker]?.title || "";
    if (notice.textContent !== text) notice.textContent = text;
    notice.hidden = !text;
    const card = match.card && match.card.until > match.phase ? match.card : null;
    if (card !== displayedCard) {
      displayedCard = card;
      cardNotice.hidden = !card;
      if (card) {
        const { player, red, reason } = card;
        cardNotice.dataset.color = red ? "red" : "yellow";
        cardNotice.textContent = `${red ? "Red card" : "Yellow card"} · ${match.clubs[player.team].name} #${player.number} · ${reason}`;
        if (red) {
          sizes.forEach((label, team) => {
            label.textContent = `${match.players.filter(actor => actor.team === team).length} players`;
            label.hidden = false;
          });
        }
      }
    }
    const result = `${match.score[0]} – ${match.score[1]}`;
    if (score.textContent !== result) score.textContent = result;
    const seconds = Math.ceil(match.time);
    const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    if (timer.textContent !== clock) timer.textContent = clock;
    const period = match.half === 1 ? "1st half" : "2nd half";
    if (half.textContent !== period) {
      half.textContent = period;
      aim = null;
    }
    read.toggleAttribute("disabled", marker < 0);
    if (currentSetPiece !== match.setPiece) {
      currentSetPiece = match.setPiece;
      aim = null;
    }
    const canKick = !match.pause && !match.ended && match.ball.owner === match.controlled;
    passButton.toggleAttribute("disabled", !canKick || match.setPiece?.kind === "penalty");
    shootButton.toggleAttribute("disabled", !canKick || match.setPiece?.kind === "indirect");
    replay.hidden = !match.ended || Boolean(match.referee.booking);
    paintSoccer(liveContext, pitch, game, { rotate: portrait.matches, aim, visited, animate: !motionQuery.matches });
    animation = requestAnimationFrame(soccerFrame);
  }

  function resetMatch() {
    game = createSoccerMatch(Math.random, event => audio?.soccerEvent(event));
    const home = game.match.clubs[0];
    venue.textContent = `${home.stadium} · ${home.city}`;
    game.match.clubs.forEach((club, team) => {
      const label = clubLabels[team];
      label.querySelector("b").textContent = club.code;
      label.querySelector("small").textContent = club.name;
      label.title = team ? `${club.name} · Away` : `${club.name} · Your team`;
      label.setAttribute("aria-label", label.title);
      label.style.setProperty("--club-color", team ? club.away : club.trim);
    });
    sizes.forEach(label => { label.hidden = true; });
    cardNotice.hidden = true;
    live.setAttribute("aria-label", `Eleven-a-side soccer pitch at ${home.stadium} in ${home.city}. You control ${home.name}.`);
    resetInputs();
    audio?.prepareSoccer();
    aim = null;
    live.focus({ preventScroll: true });
  }

  function openPitch() {
    if (!active || dialog.open || details.open) return;
    dialog.showModal();
    resizePitch();
    resetMatch();
    const stage = dialog.querySelector(".soccer-game");
    if (!motionQuery.matches && stage.animate) {
      const bounds = preview.getBoundingClientRect();
      entryAnimation = stage.animate([
        { transform: `translate(${bounds.left}px,${bounds.top}px) scale(${bounds.width / dialog.clientWidth},${bounds.height / dialog.clientHeight})` },
        { transform: "none" },
      ], { duration: 425, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
    animation = requestAnimationFrame(soccerFrame);
  }

  function closePitch() {
    if (dialog.open) dialog.close();
    stopPitch();
  }

  function stopPitch() {
    entryAnimation?.cancel();
    cancelAnimationFrame(animation);
    resetInputs();
  }

  function openRecord(index, trigger) {
    const single = index >= 0;
    if (single) {
      visited.add(index);
      audio?.projectOpened();
    }
    title.textContent = single ? records[index].title : "Education record";
    const source = single ? records[index].detail : overview;
    content.replaceChildren(...Array.from(source.children, child => child.cloneNode(true)));
    all.hidden = !single;
    showDetails(trigger);
  }

  function showDetails(trigger, closeLabel = "Close education record") {
    closeDetails.setAttribute("aria-label", closeLabel);
    if (!details.open) {
      focusAfterDetails = trigger;
      resetInputs();
      details.showModal();
    }
    details.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function readNearby() {
    const marker = game.marker();
    if (marker >= 0) openRecord(marker, live);
  }

  const controls = {
    " ": () => game.shoot(aim), x: () => game.pass(aim), c: () => game.tackle(),
    z: () => game.switchPlayer(), Enter: readNearby,
  };
  dialog.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || details.open) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const direction = soccerKeys[key];
    if (direction) {
      keys.add(key);
      event.preventDefault();
    } else if (!event.repeat && controls[key] && (!event.target.closest("button") || ![" ", "Enter"].includes(key))) {
      event.preventDefault();
      controls[key]();
    }
  });
  window.addEventListener("keyup", event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  window.addEventListener("blur", resetInputs);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dialog.open) resetInputs();
  });
  portrait.addEventListener("change", resizePitch);
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    stopPitch();
    if (active && !details.open) entry.focus({ preventScroll: true });
  });
  dialog.querySelector("[data-soccer-close]").addEventListener("click", closePitch);
  closeDetails.addEventListener("click", () => details.close());
  details.addEventListener("close", () => {
    previousTime = undefined;
    if (active && focusAfterDetails?.isConnected) focusAfterDetails.focus({ preventScroll: true });
  });
  all.addEventListener("click", () => openRecord(-1));
  stadiums.addEventListener("click", () => {
    title.textContent = "Home stadiums";
    content.replaceChildren(stadiumList.content.cloneNode(true));
    all.hidden = true;
    showDetails(stadiums, "Close stadium list");
  });
  entry.addEventListener("click", openPitch);
  for (const trigger of [launch.querySelector("[data-soccer-list]"), dialog.querySelector("[data-soccer-list]")]) {
    trigger.addEventListener("click", () => openRecord(-1, trigger));
  }
  for (const button of dialog.querySelectorAll("[data-soccer-action]")) {
    button.addEventListener("click", () => {
      controls[button.dataset.soccerAction]();
      if (!details.open) live.focus({ preventScroll: true });
    });
  }
  for (const button of dialog.querySelectorAll("[data-soccer-direction]")) {
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      touches.set(event.pointerId, button.dataset.soccerDirection);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, event => touches.delete(event.pointerId));
    }
  }
  live.addEventListener("pointerdown", event => {
    const bounds = live.getBoundingClientRect();
    const scale = Math.min(bounds.width / live.width, bounds.height / live.height);
    const x = (event.clientX - bounds.left - (bounds.width - live.width * scale) / 2) / scale;
    const y = (event.clientY - bounds.top - (bounds.height - live.height * scale) / 2) / scale;
    if (x >= 0 && x <= live.width && y >= 0 && y <= live.height) aim = portrait.matches ? { x: y, y: PITCH.height - x } : { x, y };
  });
  replay.addEventListener("click", resetMatch);
  overview.hidden = true;
  launch.hidden = false;
  stadiums.hidden = false;

  return {
    setActive(showing) {
      active = showing;
      if (showing) return;
      if (details.open) details.close();
      if (dialog.open) closePitch();
    },
    preparePreview(page) {
      const canvas = page.querySelector("[data-soccer-launch] canvas");
      if (!canvas) return;
      snapshot ??= preview.toDataURL();
      const image = new Image();
      image.src = snapshot;
      image.alt = "";
      canvas.replaceWith(image);
    },
  };
}
