const entrance = document.querySelector(".entrance");
const portfolio = document.querySelector(".portfolio");
const portfolioTitle = document.querySelector("#portfolio-title");
const wash = document.querySelector(".page-wash");
const book = document.querySelector(".book");
const canvas = document.querySelector(".sparks");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

const chapters = new Map(
  [...portfolio.querySelectorAll(".chapter h2")].map((heading) => ["#" + heading.id, heading]),
);
const firstChapter = chapters.values().next().value;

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
  entrance.hidden = false;
  portfolio.hidden = true;
  if (focus) {
    entrance.scrollIntoView({ block: "start" });
    book.focus({ preventScroll: true });
  }
}

function showPortfolio(hash, { focus = false, animated = false } = {}) {
  resetOpening();
  entrance.hidden = true;
  portfolio.hidden = false;

  if (animated) portfolio.dataset.arrival = "animated";
  else delete portfolio.dataset.arrival;

  const chapter = chapters.get(hash);
  for (const heading of chapters.values()) {
    heading.parentElement.classList.toggle("is-current", heading === (chapter ?? firstChapter));
  }
  if (focus) (chapter ?? portfolioTitle).focus({ preventScroll: true });
}

function followAddress(focus = false) {
  if (location.hash === "#portfolio" || chapters.has(location.hash)) {
    showPortfolio(location.hash, { focus });
  } else {
    showLibrary(focus);
  }
}

function enterPortfolio(animated = false) {
  updateAddress("#portfolio");
  showPortfolio("#portfolio", { focus: true, animated });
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

motion.addEventListener("change", () => {
  if (motion.matches && entrance.dataset.state === "opening") enterPortfolio();
});
window.addEventListener("hashchange", () => followAddress(true));
followAddress();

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
      if (page.progress < 0) page.leaf.style.visibility = "visible";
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

function placePageSegments(segments, width, depth, progress) {
  const stripWidth = width / segments.length;
  const turn = 176 * progress * progress * (3 - 2 * progress);
  const lift = Math.sin(Math.PI * progress);
  const curl = 97 * lift;
  const edgeRise = width * .14 * lift;
  let x = 0;
  let y = 0;
  let z = depth;

  // Each strip begins where its neighbor ends, so the sheet bends without gaps.
  for (const [index, segment] of segments.entries()) {
    const across = (index + .5) / segments.length;
    const angle = Math.max(0, Math.min(176, turn + curl * (across - .38)));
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
