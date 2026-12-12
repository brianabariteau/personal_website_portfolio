import { createSkatingSession } from "./skating-rink.js";
import { paintSkatingRink } from "./skating-scene.js";
import { SKATE_TRICKS, skateTrickStage } from "./skating-tricks.js";

export function initializeSkatingExperience(chapter, audio) {
  const launcher = chapter.querySelector("[data-skate-launch]");
  const entry = launcher.querySelector("[data-skate-enter]");
  const preview = entry.querySelector("canvas");
  const source = chapter.querySelector("[data-skate-experience]");
  const dialog = document.querySelector("[data-skate-dialog]");
  const clipboard = document.querySelector("[data-skate-clipboard]");
  const canvas = dialog.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const previewContext = preview.getContext("2d");
  if (!ctx || !previewContext || typeof dialog.showModal !== "function") return;

  const stage = dialog.querySelector(".skate-game");
  const coach = dialog.querySelector("[data-skate-coach]");
  const nearbyCoach = dialog.querySelector("[data-skate-nearby]");
  const hint = dialog.querySelector("[data-skate-hint]");
  const trickStatus = dialog.querySelector("[data-skate-trick-status]");
  const backward = dialog.querySelector("[data-skate-backward]");
  const pickers = new Map(Array.from(dialog.querySelectorAll("[data-skate-choice]"), select => [
    select.dataset.skateChoice, select,
  ]));
  for (const [kind, select] of pickers) {
    select.append(...SKATE_TRICKS[kind].map(trick => new Option(trick.name, trick.id)));
  }
  const title = clipboard.querySelector("h2");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const directions = {
    ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
    ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
  };
  const keys = new Set();
  const touches = new Map();
  let game;
  let frame;
  let previousTime;
  let active = false;
  let portal;
  let snapshot;
  let marker;
  let clipboardTrigger;
  let nudgeUntil = 0;

  paintSkatingRink(previewContext, createSkatingSession().session, false);
  clipboard.querySelector("[data-skate-clipboard-content]").append(...Array.from(source.children, element => element.cloneNode(true)));

  function clearInput() {
    keys.clear();
    touches.clear();
    previousTime = undefined;
    audio?.pauseSkating();
  }

  function resizeSkateCanvas() {
    if (!dialog.open) return;
    const { clientWidth, clientHeight } = canvas;
    const ratio = Math.min(devicePixelRatio || 1, 1400 / Math.max(clientWidth, 1), 960 / Math.max(clientHeight, 1));
    canvas.width = Math.max(1, Math.round(clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(clientHeight * ratio));
  }

  function render(time) {
    if (!dialog.open) return;
    if (previousTime !== undefined && !clipboard.open && !document.hidden && document.hasFocus()) {
      const held = new Set([...Array.from(keys, key => directions[key]), ...touches.values()]);
      const steer = Number(held.has("right")) - Number(held.has("left"));
      const glide = Number(held.has("up")) - Number(held.has("down"));
      game.tick(Math.min(.035, (time - previousTime) / 1000), steer, glide);
      const { skater, trick } = game.session;
      const trickStage = trick && skateTrickStage(trick).stage;
      const speed = trickStage === "air" ? 0 : Math.hypot(skater.vx, skater.vz) / 8.4;
      audio?.updateSkating(speed, Math.abs(skater.lean), trick?.kind === "spin" && trickStage === "hold");
    }
    previousTime = time;
    marker = paintSkatingRink(ctx, game.session, !motion.matches);
    const head = marker.coachHead;
    const visible = head && head.x > -20 && head.x < canvas.width + 20 && head.y > 0 && head.y < canvas.height;
    const close = game.nearCoach();
    coach.hidden = !visible;
    nearbyCoach.hidden = !close;
    if (visible) {
      coach.style.left = `${Math.max(10, Math.min(90, head.x / canvas.width * 100))}%`;
      coach.style.top = `${Math.max(9, Math.min(92, head.y / canvas.height * 100))}%`;
      coach.classList.toggle("is-near", close);
    }
    const instruction = close ? "Click the coach or press E." :
      game.session.time < nudgeUntil ? "Skate closer to talk to the coach." : "Find the coach by the boards.";
    if (hint.textContent !== instruction) hint.textContent = instruction;
    const { skater, trick } = game.session;
    const crossover = skater.crossover.strength > .42
      ? (skater.crossover.backward ? "Backward crossovers" : "Forward crossovers") : "";
    const move = trick?.profile.name ?? crossover;
    if (trickStatus.textContent !== move) trickStatus.textContent = move;
    trickStatus.hidden = !move;
    backward.disabled = Boolean(trick);
    frame = requestAnimationFrame(render);
  }

  function openRink() {
    if (!active || dialog.open || clipboard.open) return;
    const bounds = preview.getBoundingClientRect();
    game = createSkatingSession(height => audio?.skateLanding(height));
    clearInput();
    nudgeUntil = 0;
    marker = undefined;
    trickStatus.hidden = true;
    backward.setAttribute("aria-pressed", "false");
    backward.disabled = false;
    dialog.showModal();
    resizeSkateCanvas();
    canvas.focus({ preventScroll: true });
    if (!motion.matches && stage.animate) {
      portal = stage.animate([
        { transform: `translate(${bounds.x}px,${bounds.y}px) scale(${bounds.width / dialog.clientWidth},${bounds.height / dialog.clientHeight})` },
        { transform: "none" },
      ], { duration: 400, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
    frame = requestAnimationFrame(render);
  }

  function showClipboard(trigger) {
    if (!active || clipboard.open) return;
    clipboardTrigger = trigger;
    clearInput();
    audio?.projectOpened();
    clipboard.showModal();
    clipboard.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function talkToCoach() {
    if (game.nearCoach()) showClipboard(canvas);
    else {
      nudgeUntil = game.session.time + 1.8;
      canvas.focus({ preventScroll: true });
    }
  }

  entry.addEventListener("click", openRink);
  const shortcut = launcher.querySelector("[data-skate-record]");
  shortcut.addEventListener("click", () => showClipboard(shortcut));
  coach.addEventListener("click", talkToCoach);
  nearbyCoach.addEventListener("click", talkToCoach);
  dialog.querySelector("[data-skate-close]").addEventListener("click", () => dialog.close());
  clipboard.querySelector("[data-skate-clipboard-close]").addEventListener("click", () => clipboard.close());
  clipboard.addEventListener("close", () => {
    clearInput();
    if (active && clipboardTrigger?.isConnected) clipboardTrigger.focus({ preventScroll: true });
  });
  dialog.addEventListener("close", () => {
    portal?.cancel();
    cancelAnimationFrame(frame);
    clearInput();
    if (active) entry.focus({ preventScroll: true });
  });
  new ResizeObserver(resizeSkateCanvas).observe(canvas);

  function attemptTrick(kind) {
    if (game.startTrick(kind, pickers.get(kind).value)) {
      trickStatus.textContent = game.session.trick.profile.name;
      trickStatus.hidden = false;
    }
  }

  function toggleBackward() {
    game.toggleBackward();
    backward.setAttribute("aria-pressed", String(game.session.backward));
  }

  const actions = { " ": () => attemptTrick("jump"), x: () => attemptTrick("spin"), e: talkToCoach, b: toggleBackward };
  dialog.addEventListener("keydown", event => {
    if (clipboard.open || event.ctrlKey || event.altKey || event.metaKey || event.target.closest("select")) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (directions[key]) {
      event.preventDefault();
      keys.add(key);
    } else if (actions[key] && !(key === " " && event.target.closest("button"))) {
      event.preventDefault();
      if (!event.repeat) actions[key]();
    }
  });
  window.addEventListener("keyup", event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInput();
  });
  for (const button of dialog.querySelectorAll("[data-skate-direction]")) {
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      button.setPointerCapture(event.pointerId);
      touches.set(event.pointerId, button.dataset.skateDirection);
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(event, input => touches.delete(input.pointerId));
    }
  }
  for (const button of dialog.querySelectorAll("[data-skate-trick]")) {
    button.addEventListener("click", () => {
      attemptTrick(button.dataset.skateTrick);
      canvas.focus({ preventScroll: true });
    });
  }
  backward.addEventListener("click", () => {
    toggleBackward();
    canvas.focus({ preventScroll: true });
  });
  canvas.addEventListener("click", event => {
    const chest = marker?.coachChest;
    if (!chest) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    if (Math.abs(x - chest.x) < chest.scale * .55 && Math.abs(y - chest.y) < chest.scale * 1.03) talkToCoach();
  });

  source.hidden = true;
  launcher.hidden = false;
  return {
    setActive(showing) {
      active = showing;
      if (showing) return;
      if (clipboard.open) clipboard.close();
      if (dialog.open) dialog.close();
    },
    preparePreview(page) {
      const copy = page.querySelector("[data-skate-enter] canvas");
      if (!copy) return;
      snapshot ??= preview.toDataURL();
      const image = new Image();
      image.src = snapshot;
      image.alt = "";
      copy.replaceWith(image);
    },
  };
}
