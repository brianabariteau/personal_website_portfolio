import { createCardCollection, HOCKEY_CARD_SETS } from "./hockey-card-sets.js";
import { LIVERPOOL_CARD_SET } from "./football-card-set.js";
import { BARCELONA_CARD_SET } from "./barcelona-card-set.js";
import { BAYERN_CARD_SET } from "./bayern-card-set.js";
import { ROMA_CARD_SET } from "./roma-card-set.js";
import { footballCareer, footballSeasonRanges, FOOTBALL_CAREER_DATE } from "./football-card-careers.js";
import { barcelonaCareer, BARCELONA_CAREER_DATE } from "./barcelona-card-careers.js";
import { bayernCareer, BAYERN_CAREER_DATE } from "./bayern-card-careers.js";
import { romaCareer, ROMA_CAREER_DATE } from "./roma-card-careers.js";
import { FOOTBALL_FOIL_HIGHLIGHTS, BARCELONA_FOIL_HIGHLIGHTS, BAYERN_FOIL_HIGHLIGHTS, ROMA_FOIL_HIGHLIGHTS } from "./football-foil-highlights.js";
import { HOCKEY_CARD_PHOTOS } from "./hockey-card-photos.js";
import { HOCKEY_FOIL_HIGHLIGHTS } from "./hockey-foil-highlights.js";
import { HOCKEY_PLAYER_STATS, HOCKEY_STATS_DATE } from "./hockey-player-stats.js";

const CARDS_PER_PAGE = 6;
const PACK_SLIDE_DELAY = 100;
const PACK_SLIDE_STAGGER = 65;

const FOIL_ARTWORK = {
  canadiens: new URL("./canadiens-card-illustrations-v2.webp", import.meta.url).href,
  sharks: new URL("./sharks-card-illustrations-v2.webp", import.meta.url).href,
};
const FOIL_PORTRAITS = {
  "kaiden-guhle": new URL("./foil-kaiden-guhle.webp", import.meta.url).href,
  "tyler-toffoli": new URL("./foil-tyler-toffoli.webp", import.meta.url).href,
};
const FOOTBALL_CRESTS = {
  "liverpool-crest": new URL("./liverpool-crest.svg", import.meta.url).href,
  "barcelona-crest": new URL("./barcelona-crest.svg", import.meta.url).href,
  "bayern-crest": new URL("./bayern-crest.webp", import.meta.url).href,
  "roma-crest": new URL("./roma-crest.svg", import.meta.url).href,
};
const FOOTBALL_CAREERS = {
  liverpool: { read: footballCareer, date: FOOTBALL_CAREER_DATE },
  barcelona: { read: barcelonaCareer, date: BARCELONA_CAREER_DATE },
  bayern: { read: bayernCareer, date: BAYERN_CAREER_DATE },
  roma: { read: romaCareer, date: ROMA_CAREER_DATE },
};
const FOOTBALL_HIGHLIGHTS = {
  liverpool: FOOTBALL_FOIL_HIGHLIGHTS,
  barcelona: BARCELONA_FOIL_HIGHLIGHTS,
  bayern: BAYERN_FOIL_HIGHLIGHTS,
  roma: ROMA_FOIL_HIGHLIGHTS,
};
const NHL_STATS_DATE_LABEL = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "medium", timeZone: "UTC",
}).format(new Date(HOCKEY_STATS_DATE + "T00:00:00Z"));

function cardLink(url, label) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = label;
  link.target = "_blank";
  link.rel = "noopener";
  link.draggable = false;
  return link;
}

function hockeyProfileLink(stats, label) {
  return cardLink("https://www.nhl.com/player/" + stats.profile, label);
}

function cardEdition(card, set) {
  return card.edition ?? set.seriesInfo[card.series].name;
}

function footballCardPhoto(card) {
  if (card.crest) return { url: FOOTBALL_CRESTS[card.player] };
  if (card.series === "illustrated" || card.series === "special") {
    return { url: new URL("./football-foils/" + card.player + ".webp", import.meta.url).href };
  }
  return { url: new URL("./football-photos/" + card.player + ".webp", import.meta.url).href };
}

function createCardFace(card, set, thumbnail = false) {
  const face = document.createElement("div");
  const isFootball = set.sport === "football";
  const isCrest = card.crest;
  const isFoil = card.series === "illustrated" || (card.series === "special" && !isCrest);
  face.className = "cards-face cards-face-" + (isFoil ? "illustrated" : card.series);
  face.dataset.cardId = card.id;
  face.dataset.cardSeries = card.series;
  if (isCrest) face.classList.add("cards-face-crest");
  if (thumbnail) face.setAttribute("aria-hidden", "true");

  const edition = document.createElement("div");
  edition.className = "cards-edition";
  const kind = document.createElement("span");
  kind.textContent = cardEdition(card, set);
  const number = document.createElement("small");
  number.textContent = card.number;
  edition.append(kind, number);

  const art = document.createElement("div");
  art.className = "cards-card-art";
  const hockeyFoil = !isFootball && isFoil;
  const foilPortrait = hockeyFoil && FOIL_PORTRAITS[card.player];
  const photo = isFootball ? footballCardPhoto(card) : HOCKEY_CARD_PHOTOS[card.player];
  if (hockeyFoil || photo) {
    art.setAttribute("aria-hidden", "true");
    const portrait = document.createElement("img");
    portrait.src = hockeyFoil ? foilPortrait || FOIL_ARTWORK[set.id] : photo.url;
    if (!isFoil && photo.position) portrait.style.objectPosition = photo.position;
    portrait.alt = "";
    portrait.draggable = false;
    if (isFoil) {
      const tile = document.createElement("div");
      tile.className = "cards-art-tile";
      if (hockeyFoil && !foilPortrait) {
        art.classList.add("cards-art-atlas");
        tile.style.setProperty("--art-column", card.index % 3);
        tile.style.setProperty("--art-row", Math.floor(card.index / 3));
      }
      tile.append(portrait);
      art.append(tile);
    } else {
      art.append(portrait);
    }
  } else {
    art.classList.add("cards-art-missing");
    const initials = document.createElement("strong");
    initials.setAttribute("aria-hidden", "true");
    initials.textContent = card.name.split(" ").map(word => word[0]).join("");
    const stats = HOCKEY_PLAYER_STATS[card.player];
    const label = !thumbnail && stats ? hockeyProfileLink(stats, "NHL profile ↗") : document.createElement("span");
    if (label.matches("a")) label.setAttribute("aria-label", card.name + " NHL profile");
    else label.textContent = "Photo unavailable";
    art.append(initials, label);
  }

  const details = document.createElement("div");
  details.className = "cards-card-details";
  const name = document.createElement("strong");
  name.textContent = card.name;
  const position = document.createElement("span");
  position.textContent = set.code + " · " + card.position;
  details.append(name, position);
  face.append(edition, art, details);
  return face;
}

const SKATER_CARD_COLUMNS = [
  ["GP", "Games played"], ["G", "Goals"], ["A", "Assists"], ["PTS", "Points"], ["+/−", "Plus/minus"],
];
const GOALIE_CARD_COLUMNS = [
  ["GP", "Games played"], ["W", "Wins"], ["SV%", "Save percentage"], ["GAA", "Goals-against average"], ["SO", "Shutouts"],
];

function cardHighlight(set, player) {
  return (FOOTBALL_HIGHLIGHTS[set.id] ?? HOCKEY_FOIL_HIGHLIGHTS)[player];
}

function appendCardHighlight(reverse, card, highlight) {
  const section = document.createElement("div");
  section.className = "cards-career-highlight";
  const heading = document.createElement("strong");
  heading.textContent = "Career highlight";
  const text = document.createElement("p");
  text.textContent = highlight.text;
  const actions = document.createElement("div");
  actions.className = "cards-highlight-actions";
  if (highlight.video) {
    const watch = document.createElement("button");
    watch.type = "button";
    watch.textContent = "Watch highlight";
    watch.dataset.cardsWatchHighlight = card.player;
    watch.setAttribute("aria-haspopup", "dialog");
    actions.append(watch);
  }
  if (!highlight.video || highlight.clipUrl) actions.append(cardLink(highlight.url, "Read more ↗"));
  section.append(heading, text, actions);
  reverse.append(section);
}

function appendFootballVeteranCareer(reverse, career) {
  const heading = document.createElement("strong");
  heading.className = "cards-football-career-heading";
  heading.textContent = career.topFlight + " top-flight league " + (career.topFlight === 1 ? "season" : "seasons");

  const table = document.createElement("table");
  table.className = "cards-stat-table cards-club-career";
  table.createCaption().textContent = "Senior first-team clubs";
  const header = table.createTHead().insertRow();
  for (const label of ["Club", "Years", "Seasons"]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    header.append(th);
  }
  const body = table.createTBody();
  for (const [club, played, league = played] of career.clubs) {
    const row = body.insertRow();
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = club;
    row.append(name);
    row.insertCell().textContent = footballSeasonRanges(played);
    const count = row.insertCell();
    count.textContent = played.length;
    if (league.length !== played.length) {
      const topFlight = document.createElement("small");
      topFlight.textContent = league.length + " top flight";
      count.append(topFlight);
    }
  }
  reverse.append(heading, table);
}

function appendFootballCardDetails(reverse, card, set, highlight) {
  const careers = FOOTBALL_CAREERS[set.id];
  const career = card.series === "special" ? null : careers.read(card.player);
  if (card.note) {
    const tribute = document.createElement("p");
    tribute.className = "cards-football-note";
    tribute.textContent = card.note;
    reverse.append(tribute);
  } else if (card.series === "veteran") {
    appendFootballVeteranCareer(reverse, career);
  } else if (card.series === "young") {
    const academy = document.createElement("p");
    academy.className = "cards-football-note";
    academy.textContent = career.academy;
    const heading = document.createElement("strong");
    heading.className = "cards-football-career-heading";
    heading.textContent = "Academy years";
    reverse.append(heading, academy);
  } else if (card.series === "base") {
    const details = document.createElement("dl");
    details.className = "cards-football-details";
    const facts = [["Country", card.country], [set.shortName + " first-team seasons", career.firstTeam.length]];
    if (career.firstTeam.length) facts.push(["Seasons played", footballSeasonRanges(career.firstTeam)]);
    for (const [label, value] of facts) {
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value;
      details.append(term, description);
    }
    reverse.append(details);
  }
  if (highlight) appendCardHighlight(reverse, card, highlight);
  const source = document.createElement("p");
  source.className = "cards-reverse-source";
  if (card.series === "base" || card.series === "veteran") source.append("Through " + careers.date + " · ");
  const careerStats = "https://en.wikipedia.org/wiki/" + encodeURIComponent(card.statsPage ?? card.name.replaceAll(" ", "_")) + "#Career_statistics";
  if (card.series === "veteran") source.append(cardLink(careerStats, "Career stats"));
  else source.append(cardLink(card.url ?? set.profileUrl(card.player), card.sourceLabel ?? set.profileLabel ?? set.team + " profile"));
  reverse.append(source);
}

function createCardReverse(card, set) {
  const isFootball = set.sport === "football";
  const stats = isFootball ? undefined : HOCKEY_PLAYER_STATS[card.player];
  const highlight = (card.series === "illustrated" || card.series === "special") && cardHighlight(set, card.player);
  const reverse = document.createElement("div");
  reverse.className = "cards-card-reverse";

  const edition = document.createElement("div");
  edition.className = "cards-reverse-edition";
  const team = document.createElement("span");
  team.textContent = set.label;
  const number = document.createElement("span");
  number.textContent = card.number;
  edition.append(team, number);

  const name = document.createElement("strong");
  name.className = "cards-reverse-name";
  name.textContent = card.name;
  const position = document.createElement("p");
  position.className = "cards-reverse-position";
  const shirt = card.shirt ?? stats?.number;
  position.textContent = card.position + (shirt ? " · #" + shirt : "");
  if (isFootball && card.country && card.series !== "base") position.textContent += " · " + card.country;
  reverse.append(edition, name, position);

  if (isFootball) {
    reverse.classList.add("cards-football-reverse");
    if (card.series === "veteran" || card.player === "diogo-jota") reverse.tabIndex = 0;
    appendFootballCardDetails(reverse, card, set, highlight);
    return reverse;
  }

  if (!stats) {
    const notice = document.createElement("p");
    notice.textContent = "NHL stats unavailable for this card.";
    reverse.append(notice);
    return reverse;
  }

  const goalie = card.position === "Goaltender";
  const columns = goalie ? GOALIE_CARD_COLUMNS : SKATER_CARD_COLUMNS;
  const table = document.createElement("table");
  table.className = "cards-stat-table";
  table.createCaption().textContent = "NHL regular season";
  const headings = table.createTHead().insertRow();
  for (const [short, label] of [["Season", "Season"], ...columns]) {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.setAttribute("aria-label", label);
    heading.textContent = short;
    headings.append(heading);
  }
  function addRow(section, label, values) {
    const row = section.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    row.append(heading);
    values.forEach((value, index) => {
      const abbreviation = columns[index][0];
      const cell = row.insertCell();
      if (value === null) cell.textContent = "—";
      else if (abbreviation === "SV%") cell.textContent = (value * 100).toFixed(1) + "%";
      else if (abbreviation === "GAA") cell.textContent = value.toFixed(2);
      else if (abbreviation === "+/−" && value > 0) cell.textContent = "+" + value;
      else cell.textContent = String(value);
    });
  }
  const seasons = table.createTBody();
  for (const [season, ...values] of stats.seasons) addRow(seasons, season, values);
  addRow(table.createTFoot(), "Career", stats.career);
  reverse.append(table);
  if (highlight) appendCardHighlight(reverse, card, highlight);
  const source = document.createElement("p");
  source.className = "cards-reverse-source";
  source.append("As of " + NHL_STATS_DATE_LABEL + " · ", hockeyProfileLink(stats, "NHL.com"));
  reverse.append(source);
  return reverse;
}

export function initializeHockeyCards(chapter, audio) {
  const entry = chapter?.querySelector("[data-cards-enter]");
  const dialog = document.querySelector("[data-cards-dialog]");
  if (!entry || !dialog) return;

  const get = name => dialog.querySelector("[data-cards-" + name + "]");
  const close = get("close");
  const pulls = get("pulls");
  const fileAll = get("file-all");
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
  const binderTitle = get("binder-title");
  const seriesSelect = get("series");
  const wrapperCity = get("wrapper-city");
  const wrapperTeam = get("wrapper-team");
  const wrapperLabel = get("wrapper-label");
  const sportButtons = [...dialog.querySelectorAll("[data-cards-sport]")];
  const teamButtons = [...dialog.querySelectorAll("[data-cards-set]")];
  const odds = get("odds");
  const seriesNote = get("series-note");
  const hockeyCredits = get("hockey-credits");
  const footballCredits = [...dialog.querySelectorAll("[data-cards-football-credits]")];
  const inspector = get("inspector");
  const inspectorTitle = get("inspector-title");
  const inspectedCard = get("inspector-card");
  const flip = get("inspector-flip");
  const highlightDialog = get("highlight-dialog");
  const highlightTitle = get("highlight-title");
  const highlightPlayer = get("highlight-player");
  const highlightSource = get("highlight-source");
  let highlightedFrom;
  let inspectedSleeve;
  const previous = dialog.querySelector('[data-cards-page="-1"]');
  const next = dialog.querySelector('[data-cards-page="1"]');
  const storageKey = "portfolio-hockey-cards-v2";
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    // A blocked or unreadable save leaves the collection playable for this visit.
  }
  const sets = [...HOCKEY_CARD_SETS, LIVERPOOL_CARD_SET, BARCELONA_CARD_SET, BAYERN_CARD_SET, ROMA_CARD_SET];
  const collection = createCardCollection(sets, saved);
  const { state } = collection;
  const lastTeamBySport = new Map([[collection.activeSet().sport, state.selected]]);
  const binderViews = new Map();
  function currentView() {
    if (!binderViews.has(state.selected)) binderViews.set(state.selected, { series: "base", page: 0 });
    return binderViews.get(state.selected);
  }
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

  function showSleeve(card) {
    const view = currentView();
    view.series = card.series;
    view.page = Math.floor(card.index / CARDS_PER_PAGE);
  }

  function updateBinder() {
    const set = collection.activeSet();
    const { binder, pack } = collection.current();
    const { series, page } = currentView();
    const cards = set.series[series];
    const pageTotal = Math.max(1, Math.ceil(cards.length / CARDS_PER_PAGE));
    const collected = Object.values(binder).filter(Boolean).length;
    binderTitle.textContent = set.team + " binder";
    seriesSelect.value = series;
    count.textContent = collected + " of " + set.cards.length + " collected";
    progress.max = set.cards.length;
    progress.value = collected;
    const start = page * CARDS_PER_PAGE;
    const items = cards.slice(start, start + CARDS_PER_PAGE).map(card => {
      const copies = binder[card.id];
      const sleeve = document.createElement("li");
      sleeve.className = "cards-sleeve";
      sleeve.dataset.sleeve = card.id;
      sleeve.classList.toggle("is-ready", pack.some(pull => pull.id === card.id && pull.revealed && !pull.filed));
      if (copies) {
        const inspect = document.createElement("button");
        inspect.type = "button";
        inspect.className = "cards-inspect";
        inspect.dataset.inspectCard = card.id;
        inspect.setAttribute("aria-label", "Inspect " + card.name + ", " + cardEdition(card, set));
        inspect.setAttribute("aria-haspopup", "dialog");
        sleeve.append(createCardFace(card, set, true), inspect);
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
        number.textContent = card.number;
        const name = document.createElement("span");
        name.textContent = card.name;
        label.append(number, name);
        sleeve.append(label);
      }
      return sleeve;
    });
    sleeves.replaceChildren(...items);
    previous.disabled = page === 0;
    next.disabled = page === pageTotal - 1;
    pageCount.textContent = "Page " + (page + 1) + " of " + pageTotal;
  }

  function updatePack(animateIndex, opening = false) {
    const set = collection.activeSet();
    const { pack } = collection.current();
    const inProgress = pack.some(card => !card.filed);
    pulls.hidden = !inProgress;
    pulls.inert = opening;
    fileAll.hidden = !inProgress || opening;
    unopened.hidden = inProgress && !opening;
    unopened.inert = opening;
    unopened.classList.toggle("is-opening", opening);
    const anyRevealed = pack.some(card => card.revealed && !card.filed);
    if (opening) {
      instructions.textContent = "Sliding the cards out…";
    } else if (!inProgress) {
      instructions.textContent = pack.length ? "Pack filed. Tear across the top to open another." :
        "Drag across the top to tear open the pack.";
    } else {
      instructions.textContent = anyRevealed ? "File or drag individual cards, or file the whole pack." :
        "Reveal cards one at a time, or file the whole pack.";
    }

    if (!inProgress) {
      pulls.replaceChildren();
      return;
    }

    pulls.replaceChildren(...pack.map(({ id, revealed, filed }, index) => {
      const card = set.byId.get(id);
      const item = document.createElement("li");
      if (!revealed) {
        const turn = document.createElement("button");
        turn.type = "button";
        turn.className = "cards-back";
        turn.dataset.reveal = index;
        turn.setAttribute("aria-label", "Reveal card " + (index + 1));
        const mark = document.createElement("span");
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = set.shortName ?? "Rinkside";
        const label = document.createElement("small");
        label.textContent = "Reveal";
        turn.append(mark, label);
        item.append(turn);
        return item;
      }
      const face = createCardFace(card, set);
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

  function updateSet() {
    const set = collection.activeSet();
    const isFootball = set.sport === "football";
    dialog.dataset.cardSet = set.id;
    wrapperCity.textContent = set.city;
    wrapperTeam.textContent = set.team;
    wrapperLabel.textContent = isFootball ? "Football cards" : "Hockey cards";
    for (const button of sportButtons) button.setAttribute("aria-pressed", String(button.dataset.cardsSport === set.sport));
    for (const button of teamButtons) {
      button.hidden = button.dataset.teamSport !== set.sport;
      button.setAttribute("aria-pressed", String(button.dataset.cardsSet === set.id));
    }
    seriesSelect.replaceChildren(...Object.entries(set.seriesInfo).map(([series, { name }]) => new Option(name, series)));
    odds.textContent = "Two base cards, plus one card from these odds. " +
      Object.values(set.seriesInfo).map(({ name, odds }) => name + " " + odds + "%").join(" · ");
    seriesNote.textContent = isFootball
      ? "Young Guns are 23 and under. " + set.specialNote
      : "Young Guns are generally 23 and under in this edition. Illustration Foils use photo-referenced artwork.";
    for (const credit of footballCredits) credit.hidden = credit.dataset.cardsFootballCredits !== set.id;
    hockeyCredits.hidden = isFootball;
    updatePack();
    updateBinder();
  }

  function focusNextCard() {
    (pulls.querySelector("[data-reveal], [data-file]") || seal).focus({ preventScroll: true });
  }

  function showInspectedSide(showBack) {
    const [face, reverse] = inspectedCard.children;
    inspectedCard.classList.toggle("is-flipped", showBack);
    face.inert = showBack;
    reverse.inert = !showBack;
    flip.textContent = showBack ? "Flip to front" : "Flip to back";
  }

  function flipInspectedCard() {
    showInspectedSide(!inspectedCard.classList.contains("is-flipped"));
    audio?.flipCard();
  }

  sleeves.addEventListener("click", event => {
    const button = event.target.closest("[data-inspect-card]");
    if (!button || inspector.open) return;
    const set = collection.activeSet();
    const card = set.byId.get(button.dataset.inspectCard);
    inspectedSleeve = button;
    inspectorTitle.textContent = card.name;
    inspectedCard.replaceChildren(createCardFace(card, set), createCardReverse(card, set));
    showInspectedSide(false);
    inspector.showModal();
  });
  flip.addEventListener("click", flipInspectedCard);
  inspectedCard.addEventListener("click", event => {
    const watch = event.target.closest("[data-cards-watch-highlight]");
    if (watch) {
      if (highlightDialog.open) return;
      const highlight = cardHighlight(collection.activeSet(), watch.dataset.cardsWatchHighlight);
      highlightedFrom = watch;
      highlightTitle.textContent = inspectorTitle.textContent + " · " + (highlight.clipTitle || "Game highlight");
      highlightSource.href = highlight.clipUrl || highlight.url;
      if (highlight.needsWebReferrer && location.protocol === "file:") {
        const notice = document.createElement("p");
        notice.textContent = "Open this clip on YouTube. Embedded playback is available when the portfolio is served from a web address.";
        highlightSource.textContent = "Open on YouTube ↗";
        highlightPlayer.replaceChildren(notice);
      } else {
        const player = document.createElement("iframe");
        player.title = highlightTitle.textContent;
        player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
        player.allowFullscreen = true;
        if (highlight.needsWebReferrer) player.referrerPolicy = "strict-origin-when-cross-origin";
        player.src = highlight.video;
        highlightSource.textContent = "Original source ↗";
        highlightPlayer.replaceChildren(player);
      }
      highlightDialog.showModal();
      return;
    }
    if (!event.target.closest("a, .cards-football-reverse") && window.getSelection()?.isCollapsed !== false) flipInspectedCard();
  });
  get("highlight-close").addEventListener("click", () => highlightDialog.close());
  highlightDialog.addEventListener("close", () => {
    if (highlightDialog.open) return;
    highlightPlayer.replaceChildren();
    if (inspector.open && dialog.open) highlightedFrom?.focus({ preventScroll: true });
    highlightedFrom = undefined;
  });
  get("inspector-close").addEventListener("click", () => inspector.close());
  inspector.addEventListener("close", () => {
    if (highlightDialog.open) highlightDialog.close();
    if (dialog.open && inspectedSleeve?.isConnected) inspectedSleeve.focus({ preventScroll: true });
    inspectedSleeve = undefined;
  });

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
    audio?.shuffleCards(collection.current().pack.length, reducedMotion ? 45 : PACK_SLIDE_DELAY, PACK_SLIDE_STAGGER);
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

  function finishFiling(card, message, keepFocus) {
    audio?.sleeveCard();
    save();
    showSleeve(card);
    updateBinder();
    updatePack();
    status.textContent = message;
    if (keepFocus) focusNextCard();
  }

  function fileCard(index, id, keepFocus) {
    if (!collection.file(index, id)) return;
    const set = collection.activeSet();
    const card = set.byId.get(id);
    const copies = collection.current().binder[id];
    const message = card.name + ", " + cardEdition(card, set) + " added to the binder." +
      (copies > 1 ? " " + copies + " copies." : "");
    finishFiling(card, message, keepFocus);
  }

  fileAll.addEventListener("click", () => {
    if (fileAll.hidden) return;
    const filed = collection.filePack();
    if (!filed.length) return;
    const last = collection.activeSet().byId.get(filed.at(-1));
    finishFiling(last, filed.length + (filed.length === 1 ? " card added" : " cards added") + " to the binder.", true);
  });

  entry.hidden = false;
  entry.addEventListener("click", () => {
    if (!active || dialog.open) return;
    cancelOpening();
    updateSet();
    status.textContent = "";
    dialog.showModal();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (inspector.open) inspector.close();
    dragged = undefined;
    cardTap = undefined;
    cancelOpening();
    audio?.pauseCards();
    if (active) entry.focus({ preventScroll: true });
  });

  function selectSet(id) {
    if (!collection.select(id)) return;
    const set = collection.activeSet();
    lastTeamBySport.set(set.sport, id);
    dragged = undefined;
    cardTap = undefined;
    cancelOpening();
    audio?.pauseCards();
    save();
    updateSet();
    status.textContent = set.label + " pack and binder selected.";
  }

  for (const button of teamButtons) button.addEventListener("click", () => selectSet(button.dataset.cardsSet));
  for (const button of sportButtons) {
    button.addEventListener("click", () => {
      const sport = button.dataset.cardsSport;
      selectSet(lastTeamBySport.get(sport) ?? sets.find(set => set.sport === sport).id);
    });
  }

  seriesSelect.addEventListener("change", () => {
    const view = currentView();
    view.series = seriesSelect.value;
    view.page = 0;
    updateBinder();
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
    const { id } = collection.current().pack[index];
    const set = collection.activeSet();
    const card = set.byId.get(id);
    showSleeve(card);
    updateBinder();
    updatePack(index);
    pulls.querySelector('[data-file="' + index + '"]').focus({ preventScroll: true });
    status.textContent = "Revealed " + card.name + ", " + cardEdition(card, set) + ".";
  }

  pulls.addEventListener("click", event => {
    const reveal = event.target.closest("[data-reveal]");
    if (reveal) revealCard(Number(reveal.dataset.reveal));
    const file = event.target.closest("[data-file]");
    if (file) {
      const index = Number(file.dataset.file);
      fileCard(index, collection.current().pack[index].id, true);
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
      currentView().page += direction;
      updateBinder();
      if (button.disabled) (direction < 0 ? next : previous).focus({ preventScroll: true });
    });
  }

  pulls.addEventListener("dragstart", event => {
    const face = event.target.closest("[data-drag-card]");
    if (!face) return;
    dragged = Number(face.dataset.dragCard);
    const { id } = collection.current().pack[dragged];
    const card = collection.activeSet().byId.get(id);
    event.dataTransfer.setData("text/plain", card.name);
    event.dataTransfer.effectAllowed = "move";
    const { page, series } = currentView();
    if (series !== card.series || page !== Math.floor(card.index / CARDS_PER_PAGE)) {
      showSleeve(card);
      updateBinder();
    }
  });
  pulls.addEventListener("dragend", () => { dragged = undefined; });
  sleeves.addEventListener("dragover", event => {
    const sleeve = event.target.closest("[data-sleeve]");
    if (sleeve && collection.current().pack[dragged]?.id === sleeve.dataset.sleeve) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    }
  });
  sleeves.addEventListener("drop", event => {
    const sleeve = event.target.closest("[data-sleeve]");
    if (dragged === undefined || !sleeve) return;
    event.preventDefault();
    fileCard(dragged, sleeve.dataset.sleeve, pulls.contains(document.activeElement));
    dragged = undefined;
  });

  return {
    setActive(enabled) {
      active = enabled;
      if (!active && inspector.open) inspector.close();
      if (!active && dialog.open) dialog.close();
    },
  };
}
