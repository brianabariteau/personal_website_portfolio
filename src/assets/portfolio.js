import { initializeProjectRace } from "./project-race.js";
import { initializeHockeySkills } from "./hockey-skills.js";
import { initializeSoccerEducation } from "./soccer-education.js";
import { initializeSkatingExperience } from "./skating-experience.js";
import { initializeHockeyCards } from "./hockey-cards.js";
import { initializeSiteAudio } from "./site-audio.js";

const entrance = document.querySelector(".entrance");
const portfolio = document.querySelector(".portfolio");
const bookPages = portfolio.querySelector(".book-pages");
const contentsPage = bookPages.querySelector(".contents-page");
const readingPage = bookPages.querySelector(".reading-page");
const contents = contentsPage.querySelector(".contents-content");
const contentsBorder = contents.querySelector(".page-border");
const contentsTitle = contents.querySelector("h1");
const chapterTitle = contentsPage.querySelector(".chapter-title");
const contentsLinks = [...contentsPage.querySelectorAll(".chapter-nav a")];
const pageControls = portfolio.querySelector(".page-controls");
const previous = pageControls.querySelector('[data-page-step="-1"]');
const next = pageControls.querySelector('[data-page-step="1"]');
const contentsButton = pageControls.querySelector("[data-page-contents]");
const pageCount = pageControls.querySelector(".page-count");
const wash = document.querySelector(".page-wash");
const book = document.querySelector(".book");
const canvas = document.querySelector(".sparks");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const singlePage = matchMedia("(max-width: 640px)");
const siteAudio = initializeSiteAudio();
const projectRace = initializeProjectRace(portfolio.querySelector("[data-project-race]"), siteAudio);
const hockeySkills = initializeHockeySkills(portfolio.querySelector('[data-book-page="skills"]'), siteAudio);
const soccerEducation = initializeSoccerEducation(portfolio.querySelector('[data-book-page="education"]'), siteAudio);
const skatingExperience = initializeSkatingExperience(portfolio.querySelector('[data-book-page="experience"]'), siteAudio);
const hockeyCards = initializeHockeyCards(portfolio.querySelector('[data-book-page="interests"]'), siteAudio);

const pages = [...readingPage.querySelectorAll("[data-book-page]")];
const introduction = pages[0];
const chapterHeadings = pages.map(page => page.querySelector(".chapter-heading"));
const pageByHash = new Map(pages.map((page, index) => ["#" + page.dataset.bookPage, index]));

let currentPage = 0;
let drag;
let turn;
let stopSparks;
let stopPageTurns;

function updateAddress(hash) {
  if (location.hash !== hash) history.pushState(null, "", hash);
}

function resetOpening() {
  stopSparks?.();
  stopSparks = undefined;
  stopPageTurns?.();
  stopPageTurns = undefined;
  delete entrance.dataset.state;
}

function showLibrary(focus = false) {
  resetOpening();
  cancelReadingTurn();
  projectRace?.setActive(false);
  hockeySkills?.setActive(false);
  soccerEducation?.setActive(false);
  skatingExperience?.setActive(false);
  hockeyCards?.setActive(false);
  entrance.hidden = false;
  portfolio.hidden = true;
  if (focus) {
    entrance.scrollIntoView({ block: "start" });
    book.focus({ preventScroll: true });
  }
}

function showPortfolio(index, { focus = false, animated = false } = {}) {
  resetOpening();
  cancelReadingTurn();
  entrance.hidden = true;
  portfolio.hidden = false;

  if (animated) portfolio.dataset.arrival = "animated";
  else delete portfolio.dataset.arrival;

  displayPage(index, focus);
}

function displayPage(index, focus) {
  currentPage = index;
  const activePage = pages[index];
  portfolio.dataset.currentPage = activePage.dataset.bookPage;
  for (const page of pages) page.hidden = page !== activePage;
  contents.hidden = index !== 0;
  arrangeSpread();
  projectRace?.setActive(activePage.dataset.bookPage === "projects");
  hockeySkills?.setActive(activePage.dataset.bookPage === "skills");
  soccerEducation?.setActive(activePage.dataset.bookPage === "education");
  skatingExperience?.setActive(activePage.dataset.bookPage === "experience");
  hockeyCards?.setActive(activePage.dataset.bookPage === "interests");
  previous.disabled = contentsButton.disabled = index === 0;
  next.disabled = index === pages.length - 1;
  pageCount.textContent = `Page ${index + 1} of ${pages.length}`;
  if (focus) (index === 0 ? contentsTitle : chapterHeadings[index].querySelector("h2")).focus({ preventScroll: true });
}

function arrangeSpread() {
  const focused = document.activeElement;
  const introParent = singlePage.matches ? contentsBorder : readingPage;
  if (introduction.parentElement !== introParent) introParent.prepend(introduction);

  const currentHeading = chapterTitle.firstElementChild;
  const nextHeading = singlePage.matches ? null : chapterHeadings[currentPage];
  if (currentHeading !== nextHeading) {
    if (currentHeading) pages[chapterHeadings.indexOf(currentHeading)].prepend(currentHeading);
    if (nextHeading) chapterTitle.append(nextHeading);
  }
  chapterTitle.hidden = !nextHeading;
  if (focused?.isConnected && focused !== document.activeElement) focused.focus({ preventScroll: true });
}

function followAddress(focus = false) {
  const index = pageByHash.get(location.hash);
  if (index !== undefined) {
    showPortfolio(index, { focus });
  } else {
    showLibrary(focus);
  }
}

function enterPortfolio(animated = false) {
  if (!animated) siteAudio.pageFlip();
  updateAddress("#portfolio");
  showPortfolio(0, { focus: true, animated });
}

function shouldIntercept(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

book.addEventListener("click", (event) => {
  if (!shouldIntercept(event)) return;
  event.preventDefault();
  if (entrance.dataset.state === "opening") return;
  if (motion.matches) {
    enterPortfolio();
    return;
  }

  stopSparks = drawSpiral(canvas, book.querySelector(".book-photo"));
  entrance.dataset.state = "opening";
  const reveal = wash.getAnimations?.()[0];
  if (!reveal) {
    enterPortfolio();
    return;
  }
  stopPageTurns = turnBookPages(reveal);
  reveal.finished.then(() => enterPortfolio(true), () => {});
});

portfolio.querySelector("[data-return-to-library]").addEventListener("click", (event) => {
  if (!shouldIntercept(event)) return;
  event.preventDefault();
  updateAddress("#library");
  showLibrary(true);
});

for (const link of contentsLinks) {
  link.addEventListener("click", (event) => {
    if (!shouldIntercept(event)) return;
    event.preventDefault();
    const index = pageByHash.get(link.hash);
    if (index === currentPage) displayPage(index, true);
    else turnTo(index);
  });
}
previous.addEventListener("click", () => turnTo(currentPage - 1));
next.addEventListener("click", () => turnTo(currentPage + 1));
contentsButton.addEventListener("click", () => turnTo(0));
pageControls.hidden = false;

window.addEventListener("keydown", (event) => {
  if (portfolio.hidden || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (document.querySelector("dialog[open]")) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  if (!event.repeat) turnTo(currentPage + direction);
});

bookPages.addEventListener("pointerdown", (event) => {
  if (turn || drag || !event.isPrimary || !shouldIntercept(event)) return;
  if (event.target.closest("[data-project-race], [data-hockey-launch], [data-soccer-launch], [data-skate-launch], button, input, textarea, select, [contenteditable]")) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, width: leafWidth(), progress: 0 };
});

bookPages.addEventListener("dragstart", (event) => event.preventDefault());
window.addEventListener("pointermove", (event) => {
  if (drag?.id !== event.pointerId) return;
  const distance = drag.x - event.clientX;
  if (drag.target === undefined) {
    if (Math.abs(distance) < 10 || Math.abs(distance) < Math.abs(drag.y - event.clientY)) return;
    const target = currentPage + Math.sign(distance);
    if (!pages[target]) return;
    drag.target = target;
    bookPages.setPointerCapture(event.pointerId);
    if (!motion.matches) beginTurn(target, "drag");
  }
  const travel = distance * Math.sign(drag.target - currentPage);
  drag.progress = Math.max(0, Math.min(travel / (drag.width * .85), 1));
  if (turn) paintTurn(drag.progress);
});
window.addEventListener("pointerup", (event) => endDrag(event, true));
window.addEventListener("pointercancel", (event) => endDrag(event, false));
bookPages.addEventListener("lostpointercapture", (event) => {
  if (event.target === bookPages) endDrag(event, false);
});
window.addEventListener("blur", cancelReadingTurn);
window.addEventListener("resize", cancelReadingTurn);
singlePage.addEventListener("change", arrangeSpread);

motion.addEventListener("change", () => {
  if (!motion.matches) return;
  if (entrance.dataset.state === "opening") enterPortfolio();
  if (turn?.committing) finishTurn(turn.target);
  else clearTurn();
});
window.addEventListener("hashchange", () => followAddress(true));
followAddress();

function leafWidth() {
  return bookPages.clientWidth / (singlePage.matches ? 1 : 2);
}

function endDrag(event, released) {
  if (drag?.id !== event.pointerId) return;
  const { target, progress, width } = drag;
  drag = undefined;
  if (target === undefined) return;
  const commit = released && progress * width * .85 >= Math.min(96, Math.max(40, width * .22));
  if (turn) settleTurn(commit);
  else if (commit) finishTurn(target);
}

function turnTo(target) {
  if (!pages[target] || target === currentPage || turn || drag) return;
  if (motion.matches) {
    finishTurn(target);
    return;
  }
  beginTurn(target);
  settleTurn(true);
}

function previewPage(index, leftFace = false) {
  const showLeftPage = leftFace || (singlePage.matches && index === 0);
  const source = showLeftPage ? contentsPage : readingPage;
  const panel = source.cloneNode(false);
  const content = (showLeftPage ? (index === 0 ? contents : chapterTitle) : pages[index]).cloneNode(true);
  if (showLeftPage && index !== 0) {
    content.replaceChildren(chapterHeadings[index].cloneNode(true));
  } else if (!singlePage.matches && !showLeftPage) {
    content.querySelector(".chapter-heading")?.remove();
  }
  content.hidden = false;
  content.removeAttribute("data-book-page");
  content.removeAttribute("aria-labelledby");
  for (const element of content.querySelectorAll("[id]")) element.removeAttribute("id");
  projectRace?.preparePreview(content);
  hockeySkills?.preparePreview(content);
  soccerEducation?.preparePreview(content);
  skatingExperience?.preparePreview(content);
  panel.append(content);
  return panel;
}

function beginTurn(target, phase = "settle") {
  projectRace?.pause();
  const forward = target > currentPage;
  const width = leafWidth();
  const front = previewPage(forward ? currentPage : target);
  const back = singlePage.matches ? null : previewPage(forward ? target : currentPage, true);
  const sheet = document.createElement("div");
  const leaf = document.createElement("div");
  const segmentCount = 20;
  sheet.className = "turn-sheet";
  sheet.setAttribute("aria-hidden", "true");
  sheet.inert = true;
  sheet.style.setProperty("--turn-width", `${width}px`);
  leaf.className = "turn-leaf";
  leaf.style.setProperty("--segment-count", segmentCount);

  // Each face is clipped to its strip and offset so text bends with the paper.
  const segments = Array.from({ length: segmentCount }, (_, index) => {
    const strip = document.createElement("div");
    strip.className = "turn-strip";
    const frontFace = document.createElement("div");
    frontFace.className = "turn-face";
    frontFace.style.setProperty("--face-offset", `${-width * index / segmentCount}px`);
    frontFace.append(front.cloneNode(true));

    const backFace = document.createElement("div");
    backFace.className = "turn-face turn-back";
    backFace.style.setProperty("--face-offset", `${-width * (segmentCount - 1 - index) / segmentCount}px`);
    if (back) backFace.append(back.cloneNode(true));
    strip.append(frontFace, backFace);
    return strip;
  });
  leaf.append(...segments);
  sheet.append(leaf);

  let underlay;
  if (forward || !singlePage.matches) {
    underlay = previewPage(target, !forward);
    underlay.classList.add("turn-underlay");
    underlay.classList.toggle("turn-underlay-left", !forward);
    underlay.setAttribute("aria-hidden", "true");
    underlay.inert = true;
    bookPages.append(underlay);
  }
  bookPages.append(sheet);
  bookPages.dataset.turning = phase;
  turn = { target, forward, width, segments, sheet, underlay, progress: 0 };
  paintTurn(0);
}

function paintTurn(progress) {
  turn.progress = progress;
  if (progress >= .13 && !turn.sounded) {
    turn.sounded = true;
    siteAudio.pageFlip();
  }
  placePageSegments(turn.segments, turn.width, 1, turn.forward ? progress : 1 - progress, {
    angleLimit: 180,
    edgeLift: .028,
  });
}

function settleTurn(commit) {
  bookPages.dataset.turning = "settle";
  const activeTurn = turn;
  activeTurn.committing = commit;
  const from = activeTurn.progress;
  const to = commit ? 1 : 0;
  const duration = Math.max(125, Math.abs(to - from) * 490);
  const start = performance.now();

  function tick(now) {
    const fraction = Math.min(1, (now - start) / duration);
    paintTurn(from + (to - from) * (1 - (1 - fraction) ** 2));
    if (fraction < 1) activeTurn.frame = requestAnimationFrame(tick);
    else if (commit) finishTurn(activeTurn.target);
    else clearTurn();
  }
  activeTurn.frame = requestAnimationFrame(tick);
}

function finishTurn(index) {
  if (!turn?.sounded) siteAudio.pageFlip();
  updateAddress("#" + pages[index].dataset.bookPage);
  displayPage(index, true);
  clearTurn();
}

function cancelReadingTurn() {
  const pointerId = drag?.id;
  drag = undefined;
  if (pointerId !== undefined && bookPages.hasPointerCapture(pointerId)) {
    bookPages.releasePointerCapture(pointerId);
  }
  clearTurn();
}

function clearTurn() {
  if (!turn) return;
  cancelAnimationFrame(turn.frame);
  turn.sheet.remove();
  turn.underlay?.remove();
  delete bookPages.dataset.turning;
  turn = undefined;
}

function turnBookPages(clock) {
  const style = getComputedStyle(entrance);
  const firstTurn = parseFloat(style.getPropertyValue("--first-turn"));
  const duration = parseFloat(style.getPropertyValue("--turn-duration"));
  const stagger = parseFloat(style.getPropertyValue("--turn-stagger"));
  const segmentCount = 14;
  const pages = [...book.querySelectorAll(".book-leaf")].map((leaf, index) => {
    const segments = Array.from({ length: segmentCount }, (_, segmentIndex) => {
      const segment = document.createElement("span");
      segment.className = "leaf-segment";
      segment.style.setProperty("--segment-position", `${100 * segmentIndex / (segmentCount - 1)}%`);
      return segment;
    });
    leaf.style.setProperty("--segment-count", segmentCount);
    leaf.replaceChildren(...segments);
    return {
      leaf,
      index,
      segments,
      start: firstTurn + index * stagger,
      depth: 2 + index * .55,
      width: 0,
      progress: -1,
    };
  });
  let frame;

  function paint() {
    const elapsed = clock.currentTime ?? 0;
    const width = pages[0].leaf.offsetWidth;
    for (const page of pages) {
      const progress = Math.min((elapsed - page.start) / duration, 1);
      if (progress < 0) continue;
      if (page.progress === progress && page.width === width) continue;
      placePageSegments(page.segments, width, page.depth, progress);
      if (page.progress < 0) {
        page.leaf.style.visibility = "visible";
        siteAudio.pageFlip(page.index);
      }
      page.width = width;
      page.progress = progress;
    }
    frame = requestAnimationFrame(paint);
  }

  frame = requestAnimationFrame(paint);
  return () => {
    cancelAnimationFrame(frame);
    for (const { leaf } of pages) {
      leaf.style.removeProperty("visibility");
      leaf.replaceChildren();
    }
  };
}

function placePageSegments(segments, width, depth, progress, { angleLimit = 176, edgeLift = .14 } = {}) {
  const stripWidth = width / segments.length;
  const angleAtSpine = angleLimit * progress * progress * (3 - 2 * progress);
  const lift = Math.sin(Math.PI * progress);
  const curl = 97 * lift;
  const edgeRise = width * edgeLift * lift;
  let x = 0;
  let y = 0;
  let z = depth;

  // Each strip begins where its neighbor ends, so the sheet bends without gaps.
  for (const [index, segment] of segments.entries()) {
    const across = (index + .5) / segments.length;
    const angle = Math.max(0, Math.min(angleLimit, angleAtSpine + curl * (across - .38)));
    const radians = angle * Math.PI / 180;
    const nextY = -edgeRise * ((index + 1) / segments.length) ** 2;
    const shear = Math.atan2(nextY - y, stripWidth) * 180 / Math.PI;
    segment.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${-angle}deg) skewY(${shear}deg)`;
    segment.style.setProperty("--segment-shade", (.04 + .26 * Math.sin(radians) ** 2).toFixed(3));
    x += Math.cos(radians) * stripWidth;
    y = nextY;
    z += Math.sin(radians) * stripWidth;
  }
}

function drawSpiral(surface, origin) {
  const context = surface.getContext("2d");
  if (!context) return;

  const canvasBounds = surface.getBoundingClientRect();
  const originBounds = origin.getBoundingClientRect();
  const resolution = Math.min(devicePixelRatio || 1, 2);
  surface.width = Math.ceil(canvasBounds.width * resolution);
  surface.height = Math.ceil(canvasBounds.height * resolution);
  context.setTransform(resolution, 0, 0, resolution, 0, 0);

  const center = {
    x: originBounds.left - canvasBounds.left + originBounds.width / 2,
    y: originBounds.top - canvasBounds.top + originBounds.height * .52,
  };
  const baseRadius = originBounds.width * .86;
  const sparks = Array.from({ length: 83 }, () => ({
    angle: Math.random() * Math.PI * 2,
    orbit: .47 + Math.random() * .72,
    offset: Math.random() * 830,
    life: 770 + Math.random() * 700,
    lift: 28 + Math.random() * 76,
    size: .65 + Math.random() * 1.7,
    twinkle: 12 + Math.random() * 20,
    colour: Math.random() > .3 ? "#ffdc91" : "#fff2cf",
  }));

  const start = performance.now();
  let frame;

  function paint(now) {
    const elapsed = now - start;
    context.clearRect(0, 0, canvasBounds.width, canvasBounds.height);
    context.globalCompositeOperation = "lighter";
    for (const spark of sparks) {
      const age = (elapsed - spark.offset) / spark.life;
      if (age <= 0 || age >= 1) continue;

      const angle = spark.angle + .0054 * elapsed + age * 2.4;
      const radius = baseRadius * spark.orbit * (.25 + Math.sin(age * 2.1));
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius * .49 - spark.lift * age;
      const brightness = .68 + Math.sin(age * spark.twinkle) * .23;
      context.globalAlpha = Math.sin(age * Math.PI) * brightness;
      context.strokeStyle = spark.colour;
      context.fillStyle = spark.colour;
      context.shadowColor = "#f2a64e";
      context.shadowBlur = 8;
      context.lineWidth = spark.size * .42;
      context.beginPath();
      context.moveTo(center.x + Math.cos(angle - .1) * radius, center.y + Math.sin(angle - .1) * radius * .49 - spark.lift * age);
      context.lineTo(x, y);
      context.stroke();
      context.beginPath();
      context.arc(x, y, spark.size, 0, Math.PI * 2);
      context.fill();
    }

    if (elapsed < 2360) frame = requestAnimationFrame(paint);
  }

  frame = requestAnimationFrame(paint);
  return () => {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvasBounds.width, canvasBounds.height);
  };
}
