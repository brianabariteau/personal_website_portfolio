const HOCKEY_CARD_SET = [
  { name: "Émile Desrosiers", club: "Montréal", role: "Centre", number: 19, palette: 0 },
  { name: "Camille Roy", club: "Montréal", role: "Left wing", number: 27, palette: 0 },
  { name: "Alex Mercier", club: "Montréal", role: "Defence", number: 42, palette: 0 },
  { name: "Luc Moreau", club: "Montréal", role: "Goaltender", number: 31, palette: 0, foil: true },
  { name: "Eric Tanaka", club: "San Jose", role: "Centre", number: 14, palette: 1 },
  { name: "Sam Rivera", club: "San Jose", role: "Right wing", number: 91, palette: 1, foil: true },
  { name: "Mila Chen", club: "San Jose", role: "Defence", number: 55, palette: 1 },
  { name: "Noah Brooks", club: "San Jose", role: "Goaltender", number: 30, palette: 1 },
  { name: "Nora Sullivan", club: "Halifax", role: "Left wing", number: 21, palette: 2 },
  { name: "Rowan Price", club: "Halifax", role: "Defence", number: 8, palette: 2 },
  { name: "Avery Flynn", club: "Halifax", role: "Goaltender", number: 35, palette: 2, foil: true },
  { name: "Alexis Laurent", club: "Halifax", role: "Right wing", number: 71, palette: 2 },
];

const CARDS_PER_PACK = 3;
const CARDS_PER_PAGE = 6;
const PACK_SLIDE_DELAY = 100;
const PACK_SLIDE_STAGGER = 65;
const SKATER_PALETTES = [
  ["#8e382e", "#e04c40", "#182f49", "#ebd1a6"],
  ["#155755", "#3b9b90", "#183037", "#e7dbc3"],
  ["#424b75", "#697bb1", "#282640", "#ebcf92"],
];

export function createHockeyCardCollection(saved, random = Math.random) {
  const binder = HOCKEY_CARD_SET.map((_, id) => {
    const count = saved?.binder?.[id];
    return Number.isSafeInteger(count) && count > 0 ? count : 0;
  });
  const validPack = Array.isArray(saved?.pack) && saved.pack.length === CARDS_PER_PACK &&
    saved.pack.every(card => Number.isInteger(card?.id) && HOCKEY_CARD_SET[card.id]) &&
    new Set(saved.pack.map(card => card.id)).size === CARDS_PER_PACK;
  const state = {
    binder,
    pack: validPack ? saved.pack.map(({ id, revealed, filed }) => ({
      id, revealed: revealed === true || filed === true, filed: filed === true && binder[id] > 0,
    })) : [],
  };

  return {
    state,
    openPack() {
      if (state.pack.some(card => !card.filed)) return false;
      const available = HOCKEY_CARD_SET.map((_, id) => id);
      state.pack = Array.from({ length: CARDS_PER_PACK }, () => {
        const [id] = available.splice(Math.floor(random() * available.length), 1);
        return { id, revealed: false, filed: false };
      });
      return true;
    },
    reveal(index) {
      const card = state.pack[index];
      if (!card || card.revealed) return false;
      card.revealed = true;
      return true;
    },
    file(index, sleeve) {
      const card = state.pack[index];
      if (!card?.revealed || card.filed || card.id !== sleeve) return false;
      binder[card.id] += 1;
      card.filed = true;
      return true;
    },
  };
}

function paintHockeyCard(canvas, player, id) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [dark, light, navy, cream] = SKATER_PALETTES[player.palette];
  const rink = ctx.createLinearGradient(0, 0, 165, 190);
  rink.addColorStop(0, light);
  rink.addColorStop(1, dark);
  ctx.fillStyle = rink;
  ctx.fillRect(0, 0, 180, 190);

  function shape(color, coordinates) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...coordinates[0]);
    for (const point of coordinates.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }

  function stroke(color, width, coordinates) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...coordinates[0]);
    for (const point of coordinates.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  shape("#ffffff22", [[0, 108], [154, 0], [180, 0], [180, 28], [0, 157]]);
  shape("#ffffff13", [[44, 190], [180, 75], [180, 91], [68, 190]]);
  shape("#17232962", [[0, 153], [180, 122], [180, 190], [0, 190]]);
  ctx.strokeStyle = "#fff5d98a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(93, 156, 69, 17, -.1, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#fff4dc6b";
  ctx.font = "bold 69px Georgia";
  ctx.fillText(player.number, 12, 73);

  const goalie = player.role === "Goaltender";
  const stance = goalie ? 0 : id % 3 - 1;
  ctx.save();
  if (!goalie && id % 2) {
    ctx.translate(180, 0);
    ctx.scale(-1, 1);
  }

  const frontKnee = 113 + stance * 10;
  const frontFoot = goalie ? 119 : 121 + stance * 12;
  const rearFoot = goalie ? 63 : 52 - stance * 12;
  const head = 96 + stance * 10;

  stroke(navy, 24, [[80, 104], [65, 130], [rearFoot, 157]]);
  stroke(navy, 25, [[99, 104], [frontKnee, 129], [frontFoot, 159]]);
  stroke(cream, goalie ? 20 : 11, [[65, 133], [rearFoot, 155]]);
  stroke(cream, goalie ? 20 : 12, [[frontKnee, 132], [frontFoot, 156]]);
  if (!goalie) {
    stroke(light, 4, [[62, 145], [rearFoot, 151]]);
    stroke(light, 4, [[frontKnee + 3, 145], [frontFoot - 1, 150]]);
  }
  for (const [foot, height] of [[rearFoot, 157], [frontFoot, 159]]) {
    stroke(navy, 10, [[foot - 5, height], [foot + 9, height + 1]]);
    stroke("#d1dbe0", 2, [[foot - 8, height + 5], [foot + 11, height + 6], [foot + 16, height + 3]]);
  }

  const glove = [goalie ? 62 : 100 + stance * 15, 99 - stance * 7];
  const lowerGlove = [goalie ? 127 : 120 + stance * 8, 118 - stance * 4];
  stroke(navy, 7, [glove, [142, 159], [159, 162]]);
  stroke(cream, 2, [glove, [142, 159], [159, 162]]);

  stroke(dark, 17, [[head - 17, 72], [71, 85], glove]);
  shape(light, [[head - 16, 60], [head + 12, 62], [111, 86], [107, 110], [77, 110], [72, 101]]);
  shape(dark, [[head + 6, 63], [111, 86], [107, 110], [94, 110], [101, 77]]);
  shape(cream, [[74, 96], [109, 98], [107, 104], [75, 102]]);
  stroke(cream, 2, [[head - 2, 64], [head + 3, 70], [head + 9, 65]]);
  ctx.fillStyle = "#fff2cd";
  ctx.font = "bold 15px system-ui";
  ctx.save();
  ctx.translate(89, 91);
  if (!goalie && id % 2) ctx.scale(-1, 1);
  ctx.textAlign = "center";
  ctx.fillText(player.number, 0, 0);
  ctx.restore();
  stroke(light, 15, [[head + 11, 72], [119, 96], lowerGlove]);
  stroke(cream, 4, [[119, 98], [lowerGlove[0], lowerGlove[1] - 5]]);
  for (const hand of [glove, lowerGlove]) {
    stroke(navy, goalie ? 15 : 10, [hand, [hand[0] + 4, hand[1] + 2]]);
  }

  shape(["#d3a781", "#ac7358", "#ebc8a0", "#84604f"][id % 4], [[head - 10, 43], [head + 13, 44], [head + 10, 57], [head + 4, 63], [head - 5, 60]]);
  ctx.fillStyle = navy;
  ctx.beginPath();
  ctx.ellipse(head, 43, 16, 12, .18, Math.PI, 2 * Math.PI);
  ctx.fill();
  shape(navy, [[head - 16, 43], [head + 16, 43], [head + 14, 47], [head - 11, 49], [head - 12, 56], [head - 15, 54]]);
  stroke("#ffffff90", 1.5, [[head - 11, 40], [head - 5, 36], [head + 7, 36]]);
  if (goalie) {
    shape(cream, [[head - 11, 46], [head + 13, 46], [head + 10, 58], [head + 3, 64], [head - 5, 59]]);
    stroke(navy, 1, [[head - 7, 50], [head + 10, 52], [head - 4, 55], [head + 6, 58]]);
  }
  ctx.restore();

  for (let i = 0; i < 1150; i += 1) {
    const x = (i * 73 + (i * i % 157)) % 180;
    const y = (i * 51 + (i * i % 173)) % 190;
    ctx.fillStyle = i % 2 ? "#ffefd426" : "#2a201837";
    ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, 1);
  }
}

function createHockeyCardFace(id) {
  const card = HOCKEY_CARD_SET[id];
  const face = document.createElement("div");
  face.className = card.foil ? "cards-face cards-foil" : "cards-face";

  const portrait = document.createElement("canvas");
  portrait.width = 180;
  portrait.height = 190;
  portrait.setAttribute("aria-hidden", "true");
  paintHockeyCard(portrait, card, id);

  const name = document.createElement("strong");
  name.textContent = card.name;
  const details = document.createElement("span");
  details.textContent = card.club + " · " + card.role;
  const number = document.createElement("small");
  number.textContent = String(id + 1).padStart(2, "0") + (card.foil ? " / Foil" : "");
  face.append(portrait, name, details, number);
  return face;
}

export function initializeHockeyCards(chapter, audio) {
  const entry = chapter?.querySelector("[data-cards-enter]");
  const dialog = document.querySelector("[data-cards-dialog]");
  if (!entry || !dialog) return;

  const get = name => dialog.querySelector("[data-cards-" + name + "]");
  const close = get("close");
  const pulls = get("pulls");
  const sleeves = get("sleeves");
  const unopened = get("unopened");
  const packet = get("packet");
  const seal = get("open");
  const peeledStrip = seal.querySelector(".cards-seal-peel");
  const instructions = get("instructions");
  const status = get("status");
  const count = get("count");
  const progress = get("progress");
  const pageCount = get("page-count");
  const previous = dialog.querySelector('[data-cards-page="-1"]');
  const next = dialog.querySelector('[data-cards-page="1"]');
  const pageTotal = Math.ceil(HOCKEY_CARD_SET.length / CARDS_PER_PAGE);
  const storageKey = "portfolio-hockey-cards-v1";
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    // A blocked or unreadable save leaves the collection playable for this visit.
  }
  const collection = createHockeyCardCollection(saved);
  const { state } = collection;
  let binderPage = 0;
  let dragged;
  let active = false;
  let tear;
  let cardTap;
  let openingAnimations;

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // The in-memory collection is still available until the page is closed.
    }
  }

  function updateBinder() {
    const collected = state.binder.filter(Boolean).length;
    count.textContent = collected + " of " + HOCKEY_CARD_SET.length + " collected";
    progress.max = HOCKEY_CARD_SET.length;
    progress.value = collected;
    const start = binderPage * CARDS_PER_PAGE;
    const items = HOCKEY_CARD_SET.slice(start, start + CARDS_PER_PAGE).map((player, offset) => {
      const id = start + offset;
      const copies = state.binder[id];
      const sleeve = document.createElement("li");
      sleeve.className = "cards-sleeve";
      sleeve.dataset.sleeve = id;
      sleeve.classList.toggle("is-ready", state.pack.some(card => card.id === id && card.revealed && !card.filed));
      if (copies) {
        sleeve.append(createHockeyCardFace(id));
        if (copies > 1) {
          const quantity = document.createElement("span");
          quantity.className = "cards-quantity";
          quantity.textContent = "×" + copies;
          quantity.setAttribute("aria-label", copies + " copies");
          sleeve.append(quantity);
        }
      } else {
        const label = document.createElement("span");
        label.className = "cards-empty";
        const number = document.createElement("strong");
        number.textContent = String(id + 1).padStart(2, "0");
        const name = document.createElement("span");
        name.textContent = player.name;
        label.append(number, name);
        sleeve.append(label);
      }
      return sleeve;
    });
    sleeves.replaceChildren(...items);
    previous.disabled = binderPage === 0;
    next.disabled = binderPage === pageTotal - 1;
    pageCount.textContent = "Page " + (binderPage + 1) + " of " + pageTotal;
  }

  function updatePack(animateIndex, opening = false) {
    const inProgress = state.pack.some(card => !card.filed);
    pulls.hidden = !inProgress;
    pulls.inert = opening;
    unopened.hidden = inProgress && !opening;
    unopened.inert = opening;
    unopened.classList.toggle("is-opening", opening);
    const anyRevealed = state.pack.some(card => card.revealed && !card.filed);
    if (opening) {
      instructions.textContent = "Sliding the cards out…";
    } else if (!inProgress) {
      instructions.textContent = state.pack.length ? "Pack filed. Tear across the top to open another." :
        "Drag across the top to tear open the pack.";
    } else {
      instructions.textContent = anyRevealed ? "File a card with its button or drag it into its sleeve." :
        "Flip the cards over one at a time.";
    }

    if (!inProgress) {
      pulls.replaceChildren();
      return;
    }

    pulls.replaceChildren(...state.pack.map(({ id, revealed, filed }, index) => {
      const card = HOCKEY_CARD_SET[id];
      const item = document.createElement("li");
      if (!revealed) {
        const turn = document.createElement("button");
        turn.type = "button";
        turn.className = "cards-back";
        turn.dataset.reveal = index;
        turn.setAttribute("aria-label", "Reveal card " + (index + 1));
        turn.innerHTML = '<span aria-hidden="true">Rinkside</span><small>Reveal</small>';
        item.append(turn);
        return item;
      }
      const face = createHockeyCardFace(id);
      face.classList.toggle("is-fresh", animateIndex === index);
      if (!filed) {
        face.draggable = true;
        face.dataset.dragCard = index;
      }
      const action = document.createElement(filed ? "span" : "button");
      if (filed) {
        action.className = "cards-filed";
        action.textContent = "In binder";
      } else {
        action.type = "button";
        action.dataset.file = index;
        action.textContent = "File card";
        action.setAttribute("aria-label", "File " + card.name);
      }
      item.append(face, action);
      return item;
    }));
  }

  function focusNextCard() {
    (pulls.querySelector("[data-reveal], [data-file]") || seal).focus({ preventScroll: true });
  }

  function showTear(amount, direction = 1) {
    seal.style.setProperty("--tear", `${amount * 100}%`);
    seal.style.setProperty("--peel-lift", `${amount * -12}px`);
    seal.style.setProperty("--peel-angle", `${amount * direction * 13}deg`);
    seal.classList.toggle("is-reverse", direction < 0);
  }

  function cancelTear() {
    const pointer = tear?.id;
    tear = undefined;
    if (pointer !== undefined && seal.hasPointerCapture(pointer)) seal.releasePointerCapture(pointer);
    showTear(0);
  }

  function cancelOpening() {
    const animations = openingAnimations;
    openingAnimations = undefined;
    for (const animation of animations ?? []) animation.cancel();
    cancelTear();
  }

  function finishOpening() {
    updatePack();
    showTear(0);
    status.textContent = "Pack opened. Three cards ready to reveal.";
    focusNextCard();
  }

  function openPack(direction) {
    if (!dialog.open || !collection.openPack()) return;
    save();
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    audio?.tearCardFoil(true);
    audio?.shuffleCards(state.pack.length, reducedMotion ? 45 : PACK_SLIDE_DELAY, PACK_SLIDE_STAGGER);
    if (reducedMotion) {
      finishOpening();
      return;
    }

    showTear(1, direction);
    updatePack(undefined, true);
    const wrapper = packet.getBoundingClientRect();
    const mouth = wrapper.top + 9;
    const currentPeel = getComputedStyle(peeledStrip).transform;
    const strip = peeledStrip.animate([
      { transform: currentPeel, opacity: 1 },
      { transform: `translate(${direction * 54}px, -43px) rotate(${direction * 32}deg)`, opacity: 0 },
    ], { duration: 250, easing: "ease-out", fill: "both" });
    const foil = packet.querySelector(".cards-wrapper").animate([
      { opacity: 1 },
      { opacity: 1, offset: .28 },
      { opacity: 0, transform: "translateY(23px) scale(.95)" },
    ], { duration: 490, easing: "ease-in", fill: "both" });
    const cards = [...pulls.querySelectorAll("[data-reveal]")].map((card, index) => {
      const destination = card.getBoundingClientRect();
      const center = wrapper.left + wrapper.width / 2 - destination.left - destination.width / 2;
      const scale = Math.min(.9, wrapper.width * .81 / destination.width);
      const start = mouth - destination.top + destination.height * (scale - 1) / 2;
      return card.animate([
        { transform: `translate(${center}px, ${start}px) scale(${scale})`, clipPath: "inset(0 0 100% 0)", opacity: 0 },
        { transform: `translate(${center}px, ${start - 38}px) scale(${scale})`, clipPath: "inset(0 0 56% 0)", opacity: 1, offset: .36 },
        { transform: `translate(${center * .55}px, -24px) scale(.94)`, clipPath: "inset(0)", offset: .68 },
        { transform: "none", clipPath: "inset(0)" },
      ], { delay: PACK_SLIDE_DELAY + index * PACK_SLIDE_STAGGER, duration: 560, easing: "ease-in-out", fill: "both" });
    });
    const animations = [strip, foil, ...cards];
    openingAnimations = animations;
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (openingAnimations !== animations) return;
      cancelOpening();
      if (dialog.open) finishOpening();
    });
  }

  function fileCard(index, id, keepFocus) {
    if (!collection.file(index, id)) return;
    audio?.sleeveCard();
    save();
    binderPage = Math.floor(id / CARDS_PER_PAGE);
    updateBinder();
    updatePack();
    status.textContent = HOCKEY_CARD_SET[id].name + " added to the binder." +
      (state.binder[id] > 1 ? " " + state.binder[id] + " copies." : "");
    if (keepFocus) focusNextCard();
  }

  entry.hidden = false;
  entry.addEventListener("click", () => {
    if (!active || dialog.open) return;
    cancelOpening();
    updatePack();
    updateBinder();
    status.textContent = "";
    dialog.showModal();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dragged = undefined;
    cardTap = undefined;
    cancelOpening();
    audio?.pauseCards();
    if (active) entry.focus({ preventScroll: true });
  });

  seal.addEventListener("pointerdown", event => {
    if (tear || !event.isPrimary || event.button !== 0) return;
    const { left, right, width } = packet.getBoundingClientRect();
    const direction = event.clientX <= left + width / 2 ? 1 : -1;
    const edge = direction > 0 ? right : left;
    tear = {
      id: event.pointerId, x: event.clientX, direction,
      distance: Math.max(width * .45, Math.abs(edge - event.clientX) - 6),
      nextCrackle: .12,
    };
    seal.setPointerCapture(event.pointerId);
  });
  function tearProgress(event) {
    return Math.max(0, Math.min(1, (event.clientX - tear.x) * tear.direction / tear.distance));
  }
  seal.addEventListener("pointermove", event => {
    if (event.pointerId !== tear?.id) return;
    const amount = tearProgress(event);
    showTear(amount, tear.direction);
    if (amount >= tear.nextCrackle && amount < 1) {
      audio?.tearCardFoil();
      tear.nextCrackle = amount + .23;
    }
  });
  seal.addEventListener("pointerup", event => {
    if (event.pointerId !== tear?.id) return;
    const { direction } = tear;
    const complete = tearProgress(event) === 1;
    cancelTear();
    if (complete) openPack(direction);
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    seal.addEventListener(type, event => {
      if (event.pointerId === tear?.id) cancelTear();
    });
  }
  seal.addEventListener("click", event => {
    if (event.detail === 0) openPack(1);
  });

  function revealCard(index) {
    if (openingAnimations || !collection.reveal(index)) return;
    audio?.flipCard();
    save();
    const { id } = state.pack[index];
    binderPage = Math.floor(id / CARDS_PER_PAGE);
    updateBinder();
    updatePack(index);
    pulls.querySelector('[data-file="' + index + '"]').focus({ preventScroll: true });
    const card = HOCKEY_CARD_SET[id];
    status.textContent = "Revealed " + card.name + (card.foil ? ", foil edition." : ".");
  }

  pulls.addEventListener("click", event => {
    const reveal = event.target.closest("[data-reveal]");
    if (reveal) revealCard(Number(reveal.dataset.reveal));
    const file = event.target.closest("[data-file]");
    if (file) {
      const index = Number(file.dataset.file);
      fileCard(index, state.pack[index].id, true);
    }
  });

  // Touch activation can arrive before the browser resumes click synthesis after a swipe.
  pulls.addEventListener("pointerdown", event => {
    const card = event.target.closest("[data-reveal]");
    if (card && event.pointerType === "touch" && event.isPrimary) {
      cardTap = { id: event.pointerId, card, x: event.clientX, y: event.clientY };
    }
  });
  pulls.addEventListener("pointerup", event => {
    if (cardTap?.id !== event.pointerId) return;
    const { card, x, y } = cardTap;
    cardTap = undefined;
    if (card.contains(event.target) && Math.hypot(event.clientX - x, event.clientY - y) < 12) {
      revealCard(Number(card.dataset.reveal));
    }
  });
  pulls.addEventListener("pointercancel", event => {
    if (cardTap?.id === event.pointerId) cardTap = undefined;
  });

  for (const [button, direction] of [[previous, -1], [next, 1]]) {
    button.addEventListener("click", () => {
      binderPage += direction;
      updateBinder();
      if (button.disabled) (direction < 0 ? next : previous).focus({ preventScroll: true });
    });
  }

  pulls.addEventListener("dragstart", event => {
    const face = event.target.closest("[data-drag-card]");
    if (!face) return;
    dragged = Number(face.dataset.dragCard);
    event.dataTransfer.setData("text/plain", HOCKEY_CARD_SET[state.pack[dragged].id].name);
    event.dataTransfer.effectAllowed = "move";
    const destination = Math.floor(state.pack[dragged].id / CARDS_PER_PAGE);
    if (binderPage !== destination) {
      binderPage = destination;
      updateBinder();
    }
  });
  pulls.addEventListener("dragend", () => { dragged = undefined; });
  sleeves.addEventListener("dragover", event => {
    const sleeve = event.target.closest("[data-sleeve]");
    if (sleeve && state.pack[dragged]?.id === Number(sleeve.dataset.sleeve)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    }
  });
  sleeves.addEventListener("drop", event => {
    const sleeve = event.target.closest("[data-sleeve]");
    if (dragged === undefined || !sleeve) return;
    event.preventDefault();
    fileCard(dragged, Number(sleeve.dataset.sleeve), pulls.contains(document.activeElement));
    dragged = undefined;
  });

  return {
    setActive(enabled) {
      active = enabled;
      if (!active && dialog.open) dialog.close();
    },
  };
}
