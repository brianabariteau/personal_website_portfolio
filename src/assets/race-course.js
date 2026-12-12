export const WORLD_SCALE = 1.38;
export const ROAD_HALF_WIDTH = 14.5;

// Opened up the chicanes and L’Épingle for the wider arcade road.
// Adapted from Firkin’s public-domain outline at https://openclipart.org/detail/291820.
const CENTERLINE = [
  "M 599 183 C 627 183 638 203 619 219 C 607 230 583 226 560 230",
  "C 533 235 508 244 478 247 C 429 250 319 248 296 248",
  "C 270 248 272 226 244 226 L 133 226",
  "C 101 226 92 223 79 213 C 64 201 55 208 49 221",
  "C 38 246 12 231 21 203 C 29 177 54 147 75 125",
  "C 91 108 100 121 115 116 C 140 107 154 78 178 76",
  "C 198 73 218 95 235 82 C 245 74 251 61 267 55",
  "C 311 38 377 70 415 99 C 437 116 430 132 453 145",
  "C 500 173 550 182 599 183 Z",
].join(" ");

const modulo = (value, length) => (value % length + length) % length;

export function createCircuit() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", CENTERLINE);
  const sourceLength = path.getTotalLength();
  const count = Math.ceil(sourceLength * WORLD_SCALE / 2);
  const length = sourceLength * WORLD_SCALE;
  const samples = Array.from({ length: count }, (_, index) => {
    const distance = length * index / count;
    const point = path.getPointAtLength(distance / WORLD_SCALE);
    return { x: point.x * WORLD_SCALE, y: point.y * WORLD_SCALE, distance };
  });

  function pointAt(value) {
    const position = modulo(value, length) / length * count;
    const index = Math.floor(position);
    const a = samples[index % count];
    const b = samples[(index + 1) % count];
    const fraction = position - index;
    return { x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction };
  }

  function at(distance, look = 6) {
    const point = pointAt(distance);
    const before = pointAt(distance - look);
    const after = pointAt(distance + look);
    return { ...point, angle: Math.atan2(after.y - before.y, after.x - before.x) };
  }

  function nearest(x, y) {
    let minimum = Infinity;
    let closest;
    for (const point of samples) {
      const separation = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (separation >= minimum) continue;
      minimum = separation;
      closest = point;
    }
    return { ...closest, clearance: Math.sqrt(minimum) };
  }

  return { length, samples, at, nearest };
}

function offset(point, width) {
  return {
    x: point.x - Math.sin(point.angle) * width,
    y: point.y + Math.cos(point.angle) * width,
  };
}

function racePitLane(circuit, garageCount) {
  const distanceAt = (x, y) => circuit.nearest(x * WORLD_SCALE, y * WORLD_SCALE).distance;
  const entry = distanceAt(271, 241);
  const exit = distanceAt(86, 219);
  const laneStart = distanceAt(233, 226);
  const laneEnd = distanceAt(130, 226);
  const smooth = fraction => {
    const t = Math.min(1, Math.max(0, fraction));
    return t * t * (3 - 2 * t);
  };
  const pitPoint = distance => {
    const along = modulo(distance, circuit.length);
    const blend = Math.min(smooth((along - entry) / (laneStart - entry)), smooth((exit - along) / (exit - laneEnd)));
    return offset(circuit.at(distance), -37 * blend);
  };
  function at(distance, look = 5) {
    const before = pitPoint(distance - look);
    const after = pitPoint(distance + look);
    return { ...pitPoint(distance), angle: Math.atan2(after.y - before.y, after.x - before.x) };
  }
  const length = laneEnd - laneStart;
  const a = offset(at(laneStart), -18);
  const b = offset(at(laneEnd), -18);
  const center = at((laneStart + laneEnd) / 2);
  const garages = Array.from({ length: garageCount }, (_, index) => laneStart + (index + .5) * length / garageCount);
  const sections = Math.ceil((exit - entry) / 3);
  const line = Array.from({ length: sections + 1 }, (_, index) => {
    const distance = entry + (exit - entry) * index / sections;
    return at(distance);
  });
  const pavement = width => [
    ...line.map(point => offset(point, width)),
    ...line.map(point => offset(point, -width)).reverse(),
  ];
  return {
    ...center, a, b, depth: 9, height: 9, line, at, entry, exit, garages,
    apron: [a, b, offset(at(laneEnd), 2), offset(at(laneStart), 2)],
    shoulder: pavement(10), road: pavement(8.5),
  };
}

export function createRaceScenery(circuit, start, garageCount = 11) {
  const kerbs = [];
  const corners = [];
  const road = [[], []];
  const shoulder = [[], []];
  const edges = [[], []];
  const step = 3.8;

  for (let distance = 0; distance < circuit.length; distance += step) {
    const point = circuit.at(distance, 9);
    const before = circuit.at(distance - 14).angle;
    const after = circuit.at(distance + 14).angle;
    const turn = Math.atan2(Math.sin(after - before), Math.cos(after - before));
    const direction = Math.abs(turn) > .21 ? Math.sign(turn) : 0;
    corners.push({ point, direction });
    for (const side of [-1, 1]) {
      const index = side === -1 ? 0 : 1;
      road[index].push(offset(point, side * ROAD_HALF_WIDTH));
      shoulder[index].push(offset(point, side * (ROAD_HALF_WIDTH + 2.4)));
      edges[index].push(offset(point, side * (ROAD_HALF_WIDTH - .55)));
    }
  }
  const lanes = [{ contours: shoulder, color: "#627759" }, { contours: road, color: "#414947" }];

  for (let index = 0; index < corners.length; index++) {
    const { point, direction } = corners[index];
    const next = corners[(index + 1) % corners.length].point;
    if (!direction) continue;
    const inner = ROAD_HALF_WIDTH - .2;
    const outer = ROAD_HALF_WIDTH + 2;
    kerbs.push({
      points: [offset(point, direction * inner), offset(next, direction * inner),
        offset(next, direction * outer), offset(point, direction * outer)],
      color: Math.floor(index / 2) % 2 ? "#d0d2c5" : "#b33d30",
    });
  }
  const startPoint = circuit.at(start);
  const axis = { x: Math.cos(startPoint.angle), y: Math.sin(startPoint.angle) };
  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 12; column++) {
      const across = ROAD_HALF_WIDTH * (column / 6 - 1);
      const depth = row * 2.4;
      const first = offset(startPoint, across);
      const last = offset(startPoint, across + ROAD_HALF_WIDTH / 6);
      kerbs.push({
        points: [first, last, { x: last.x + axis.x * 2.4, y: last.y + axis.y * 2.4 },
          { x: first.x + axis.x * 2.4, y: first.y + axis.y * 2.4 }]
          .map(point => ({ x: point.x - axis.x * depth, y: point.y - axis.y * depth })),
        color: (column + row) % 2 ? "#e5ded0" : "#303a34",
      });
    }
  }

  // Schematic placement based on the Canadian GP’s grandstand map and the park’s aerial photos.
  const grandstands = [
    { name: "1", a: [83, 186], b: [168, 193], side: -1, rows: 6 },
    { name: "21", a: [504, 143], b: [572, 153], side: -1, rows: 6 },
    { name: "15", a: [652, 163], b: [651, 227], side: -1, rows: 8 },
    { name: "24", a: [618, 246], b: [559, 252], side: -1, rows: 5 },
  ].map(stand => {
    const a = mapPoint(stand.a);
    const b = mapPoint(stand.b);
    const span = Math.hypot(b.x - a.x, b.y - a.y);
    return {
      ...stand, a, b, span,
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
    };
  });

  const basin = [[260, 280], [620, 278], [692, 278], [692, 410], [260, 410]].map(mapPoint);
  const buoys = Array.from({ length: 24 }, (_, index) =>
    mapPoint([294 + (index % 12) * 26, 299 + Math.floor(index / 12) * 23]));
  const pit = racePitLane(circuit, garageCount);
  const wall = {
    a: mapPoint([290, 266]), b: mapPoint([246, 250]),
    x: 268 * WORLD_SCALE, y: 259 * WORLD_SCALE,
  };
  const trees = [];
  for (let distance = 0; distance < circuit.length; distance += 19) {
    const point = circuit.at(distance);
    for (const side of [-1, 1]) {
      const size = 8 + Math.abs(Math.sin(distance * .031 + side)) * 11;
      const tree = offset(point, side * (29 + Math.abs(Math.sin(distance * .067 + side)) * 29));
      const clearance = circuit.nearest(tree.x, tree.y).clearance;
      if (clearance < ROAD_HALF_WIDTH + 6 + size * .52) continue;
      if (tree.x > 255 * WORLD_SCALE && tree.y > 270 * WORLD_SCALE) continue;
      if (grandstands.some(stand => Math.hypot(tree.x - stand.x, tree.y - stand.y) < stand.span * .57 + 13)) continue;
      if (tree.y > 230 * WORLD_SCALE && tree.x > 70 * WORLD_SCALE && tree.x < 285 * WORLD_SCALE) continue;
      if (Math.hypot(tree.x - wall.x, tree.y - wall.y) < 45) continue;
      if (trees.some(prior => Math.hypot(tree.x - prior.x, tree.y - prior.y) < 13)) continue;
      trees.push({ ...tree, size });
    }
  }

  return { lanes, edges, kerbs, trees, basin, buoys, pit, wall, grandstands };
}

function mapPoint([x, y]) {
  return { x: x * WORLD_SCALE, y: y * WORLD_SCALE };
}
