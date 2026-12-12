import { createSkatingSession } from "./skating-rink.js";
import { paintSkatingRink } from "./skating-scene.js";
import { SKATE_TRICKS, skateTrickStage } from "./skating-tricks.js";

export function initializeSkatingExperience(chapter, audio) {
  const launcher = chapter.querySelector("[data-skate-launch]");
  const entry = launcher.querySelector("[data-skate-enter]");
  const preview = entry.querySelector("canvas");
  const source = chapter.querySelector("[data-skate-experience]");
  const dialog = document.querySelector("[data-skate-dialog]");
  const movePicker = document.querySelector("[data-skate-move-picker]");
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
  const moveTitle = movePicker.querySelector("h2");
  const moveOptions = movePicker.querySelector("[data-skate-move-options]");
  const choiceLabels = { jump: "Jump type", spin: "Spin type" };
  const pickers = new Map(Array.from(dialog.querySelectorAll("[data-skate-choice]"), button => [
    button.dataset.skateChoice, button,
  ]));
  const selectedMoves = new Map();
  for (const kind of pickers.keys()) chooseMove(kind, SKATE_TRICKS[kind][0]);
  const title = clipboard.querySelector("h2");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const directions = {
    ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
    ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
  };
  const keys = new Map();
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
    const heldPointers = Array.from(touches);
    touches.clear();
    for (const [id, { button }] of heldPointers) {
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    }
    previousTime = undefined;
    audio?.pauseSkating();
  }

  function canSkate() {
    return dialog.open && !movePicker.open && !clipboard.open && !document.hidden && document.hasFocus();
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
    const skating = canSkate();
    if (skating && previousTime !== undefined) {
      const held = new Set([...keys.values(), ...Array.from(touches.values(), touch => touch.direction)]);
      const steer = Number(held.has("right")) - Number(held.has("left"));
      const glide = Number(held.has("up")) - Number(held.has("down"));
      game.tick(Math.min(.035, (time - previousTime) / 1000), steer, glide);
      const { skater, trick } = game.session;
      const trickStage = trick && skateTrickStage(trick).stage;
      const speed = trickStage === "air" ? 0 : Math.hypot(skater.vx, skater.vz) / 8.4;
      audio?.updateSkating(speed, Math.abs(skater.lean), trick?.kind === "spin" && trickStage === "hold");
    }
    if (!skating && previousTime !== undefined) clearInput();
    if (skating) previousTime = time;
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
    if (!active || dialog.open || clipboard.open || movePicker.open) return;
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

  function chooseMove(kind, move) {
    selectedMoves.set(kind, move);
    const trigger = pickers.get(kind);
    trigger.textContent = move.name;
    trigger.setAttribute("aria-label", `${choiceLabels[kind]} · ${move.name}`);
  }

  function showMovePicker(kind) {
    if (!canSkate()) return;
    clearInput();
    moveTitle.textContent = choiceLabels[kind];
    const selected = selectedMoves.get(kind);
    const buttons = SKATE_TRICKS[kind].map(move => {
      const option = document.createElement("button");
      option.type = "button";
      option.textContent = move.name;
      option.setAttribute("aria-pressed", String(move === selected));
      option.addEventListener("click", () => {
        chooseMove(kind, move);
        movePicker.close();
      });
      return option;
    });
    moveOptions.replaceChildren(...buttons);
    movePicker.showModal();
    buttons.find(option => option.getAttribute("aria-pressed") === "true")?.focus();
  }

  for (const [kind, button] of pickers) button.addEventListener("click", () => showMovePicker(kind));
  movePicker.querySelector("[data-skate-picker-close]").addEventListener("click", () => movePicker.close());
  movePicker.addEventListener("close", () => {
    clearInput();
    if (active && dialog.open && !clipboard.open) canvas.focus({ preventScroll: true });
  });
  moveOptions.addEventListener("keydown", event => {
    const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!direction) return;
    const options = Array.from(moveOptions.children);
    const current = options.indexOf(document.activeElement);
    event.preventDefault();
    options[(current + direction + options.length) % options.length].focus();
  });

  function attemptTrick(kind) {
    if (game.startTrick(kind, selectedMoves.get(kind).id)) {
      trickStatus.textContent = game.session.trick.profile.name;
      trickStatus.hidden = false;
    }
  }

  function toggleBackward() {
    game.toggleBackward();
    backward.setAttribute("aria-pressed", String(game.session.backward));
  }

  const actions = { " ": () => attemptTrick("jump"), x: () => attemptTrick("spin"), e: talkToCoach, b: toggleBackward };
  const inputKey = event => event.code || event.key.toLowerCase();
  dialog.addEventListener("keydown", event => {
    if (!canSkate() || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (directions[key]) {
      event.preventDefault();
      if (!event.repeat) keys.set(inputKey(event), directions[key]);
    } else if (actions[key] && !(key === " " && event.target.closest("button"))) {
      event.preventDefault();
      if (!event.repeat) actions[key]();
    }
  });
  window.addEventListener("keyup", event => keys.delete(inputKey(event)), { capture: true });
  dialog.addEventListener("focusout", event => {
    if (!(event.relatedTarget instanceof Node) || !dialog.contains(event.relatedTarget)) clearInput();
  });
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInput();
  });
  for (const button of dialog.querySelectorAll("[data-skate-direction]")) {
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !canSkate()) return;
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      button.setPointerCapture(event.pointerId);
      touches.set(event.pointerId, { button, direction: button.dataset.skateDirection });
    });
    button.addEventListener("lostpointercapture", event => touches.delete(event.pointerId));
  }
  for (const event of ["pointerup", "pointercancel"]) {
    window.addEventListener(event, input => touches.delete(input.pointerId), { capture: true });
  }
  window.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && !(event.buttons & 1)) touches.delete(event.pointerId);
  }, { capture: true });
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
      if (movePicker.open) movePicker.close();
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
