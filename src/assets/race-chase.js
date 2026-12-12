export function paintChase(ctx, { width, height, route, scenery, car, player, rivals, distance, lane, steering, circuitLength, map, mapScale }) {
  const heading = route.at(distance + 3, 16);
  const forwardX = Math.cos(heading.angle);
  const forwardY = Math.sin(heading.angle);
  const center = route.at(distance);
  const cameraX = center.x - forwardX * 26 - forwardY * lane;
  const cameraY = center.y - forwardY * 26 + forwardX * lane;
  const horizon = height * .34;
  const focal = Math.min(width * .98, Math.max(width * .43, height * .63));
  const cameraHeight = 16;
  const near = 1.9;

  function view({ x, y, elevation = 0 }) {
    const dx = x - cameraX;
    const dy = y - cameraY;
    return { x: -dx * forwardY + dy * forwardX, z: dx * forwardX + dy * forwardY, elevation };
  }

  function pixel(point) {
    const scale = focal / point.z;
    return { x: width / 2 + point.x * scale, y: horizon + (cameraHeight - point.elevation) * scale, scale };
  }

  function project(point) {
    const local = view(point);
    if (local.z < near) return null;
    return pixel(local);
  }

  function clip(previous, current, depth) {
    const blend = (depth - previous.z) / (current.z - previous.z);
    return { x: previous.x + (current.x - previous.x) * blend, z: depth,
      elevation: previous.elevation + (current.elevation - previous.elevation) * blend };
  }

  function trace(points, depth = near) {
    const local = points.map(view);
    let began = false;
    for (const [index, current] of local.entries()) {
      const previous = local[(index + local.length - 1) % local.length];
      if ((current.z >= depth) !== (previous.z >= depth)) add(clip(previous, current, depth));
      if (current.z >= depth) add(current);
    }
    if (began) ctx.closePath();

    function add(point) {
      const projected = pixel(point);
      if (began) ctx.lineTo(projected.x, projected.y);
      else ctx.moveTo(projected.x, projected.y);
      began = true;
    }
  }

  // On the ground, the near-plane seam can be clipped just below the screen.
  const groundNear = Math.max(near, focal * cameraHeight / (height - horizon + 12));

  function face(points, color, depth = near) {
    ctx.fillStyle = color;
    ctx.beginPath();
    trace(points, depth);
    ctx.fill();
  }

  paintIsland(ctx, width, height, horizon, heading.angle);
  const basin = ctx.createLinearGradient(0, horizon, 0, height);
  basin.addColorStop(0, "#91b0ac");
  basin.addColorStop(1, "#376c79");
  face(scenery.basin, basin, groundNear);
  for (const point of scenery.buoys) {
    const buoy = project({ ...point, elevation: .15 });
    if (!buoy || buoy.scale < .22 || buoy.x < 0 || buoy.x > width) continue;
    ctx.fillStyle = "#f2ca82";
    ctx.fillRect(buoy.x - buoy.scale, buoy.y, buoy.scale * 2, Math.max(1, buoy.scale * .24));
  }

  // Project each closed road band as one silhouette. A flat surface needs no tile ordering.
  for (const { contours, color } of scenery.lanes) {
    ctx.beginPath();
    for (const contour of contours) trace(contour, groundNear);
    ctx.fillStyle = color;
    ctx.fill("evenodd");
  }
  face(scenery.pit.shoulder, "#a49982", groundNear);
  face(scenery.pit.road, "#46514e", groundNear);
  face(scenery.pit.apron, "#71796e", groundNear);
  for (const [index, point] of scenery.pit.line.entries()) {
    if (index % 3 || view(point).z < groundNear - 6) continue;
    face(raceGroundMark(point, -1.1, 1.1, -.19, .19), "#eadab1", groundNear);
  }
  for (const { points, color } of scenery.kerbs) {
    if (view(points[0]).z < -22) continue;
    face(points, color, groundNear);
  }
  ctx.strokeStyle = "#e3ddcabc";
  ctx.lineWidth = .9;
  ctx.beginPath();
  for (const edge of scenery.edges) {
    const local = edge.map(view);
    for (let index = 0; index < local.length; index++) {
      const current = local[index];
      const next = local[(index + 1) % local.length];
      if (current.z < groundNear && next.z < groundNear) continue;
      const first = pixel(current.z < groundNear ? clip(current, next, groundNear) : current);
      const last = pixel(next.z < groundNear ? clip(current, next, groundNear) : next);
      ctx.moveTo(first.x, first.y);
      ctx.lineTo(last.x, last.y);
    }
  }
  ctx.stroke();
  for (const point of scenery.grid) {
    const z = view(point).z;
    if (z < groundNear - 5 || z > 180) continue;
    face(raceGroundMark(point, 4.8, 5.2, -4.2, 4.2), "#e9dfc5b8", groundNear);
    face(raceGroundMark(point, .5, 5.2, -4.2, -3.9), "#e9dfc5b8", groundNear);
    face(raceGroundMark(point, .5, 5.2, 3.9, 4.2), "#e9dfc5b8", groundNear);
  }

  const structures = [
    ...scenery.grandstands.map(stand => ({ ...stand, draw: paintGrandstand })),
    { ...scenery.pit, draw: paintPit },
    { ...scenery.wall, draw: paintWall },
  ];
  const visibleProps = [
    ...scenery.trees.map(tree => ({ ...tree, draw: paintTree })),
    ...structures,
  ].map(prop => ({ prop, z: view(prop).z }))
    .filter(({ prop, z }) => z > (prop.size ? 8 : -45) && z < 370)
    .sort((a, b) => b.z - a.z);
  const projectedRivals = rivals.filter(driver => {
    const ahead = ((driver.distance - distance) % circuitLength + circuitLength) % circuitLength;
    return ahead < 235;
  }).map(driver => ({ driver, local: view(driver) }))
    .filter(({ local }) => local.z >= groundNear && local.z < 290)
    .sort((a, b) => b.local.z - a.local.z);
  for (const { prop } of visibleProps) prop.draw(ctx, prop, project, face, width, height);
  for (const { local, driver } of projectedRivals) {
    const screen = pixel(local);
    const size = screen.scale * 9.9;
    if (screen.x < -size || screen.x > width + size) continue;
    paintRearCar(ctx, screen.x, screen.y, size, Math.sin(driver.angle - heading.angle) * 2.1, driver);
  }
  const nearCar = project(car);
  if (nearCar) paintRearCar(ctx, nearCar.x, nearCar.y, Math.min(width * .38, height * .28), steering, player);
  paintMiniMap(ctx, width, map, rivals, car, mapScale);
}

function raceGroundMark(point, start, end, left, right) {
  const dx = Math.cos(point.angle);
  const dy = Math.sin(point.angle);
  return [[start, left], [end, left], [end, right], [start, right]].map(([along, side]) =>
    ({ x: point.x + dx * along - dy * side, y: point.y + dy * along + dx * side }));
}

function paintIsland(ctx, width, height, horizon, heading) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  sky.addColorStop(0, "#4d7892");
  sky.addColorStop(.74, "#bcd4d5");
  sky.addColorStop(1, "#eee0bd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon + 1);

  const river = ctx.createLinearGradient(0, horizon - height * .052, 0, horizon + height * .04);
  river.addColorStop(0, "#9badac");
  river.addColorStop(1, "#769792");
  ctx.fillStyle = river;
  ctx.fillRect(0, horizon - height * .051, width, height * .09);

  const skyline = [-1, .07, .03, .064, .02, .08, .043, .02, -.01, .032, .062, .075, .024, .04, .027];
  const skylineWidth = width / skyline.length;
  ctx.fillStyle = "#82978e";
  for (const [index, heightScale] of skyline.entries()) {
    if (heightScale <= 0) continue;
    const x = (((index * skylineWidth + width * Math.sin(heading) * .18) % width) + width) % width;
    ctx.fillRect(x, horizon - height * (.05 + heightScale * .49), skylineWidth * .72, height * heightScale * .5);
  }

  const grass = ctx.createLinearGradient(0, horizon, 0, height);
  grass.addColorStop(0, "#7b9268");
  grass.addColorStop(1, "#4c674a");
  ctx.fillStyle = grass;
  ctx.fillRect(0, horizon, width, height - horizon);
}

function standPoint(a, b, side, along, back, elevation = 0) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const dx = (b.x - a.x) / length;
  const dy = (b.y - a.y) / length;
  return { x: a.x + dx * along - dy * side * back, y: a.y + dy * along + dx * side * back, elevation };
}

function paintGrandstand(ctx, stand, project, face, width, height) {
  const { a, b, side, span, rows, name } = stand;
  const point = (along, back, elevation) => standPoint(a, b, side, along, back, elevation);
  const fronts = ["#b7bbc0", "#d1d3cb"];
  const spectators = ["#bb4841", "#f0e4c3", "#467b9b", "#aa5537", "#464d51", "#daaf64", "#f2f0dd"];
  const tread = 2.75;
  const rise = 1.1;
  const base = 2.6;
  const rearHeight = base + rows * rise;

  for (const end of [0, span]) {
    face([point(end, 0, 0), point(end, 0, base), point(end, rows * tread, rearHeight), point(end, rows * tread, 0)], "#848d8a");
  }
  face([point(0, 0, 0), point(span, 0, 0), point(span, 0, base), point(0, 0, base)], "#aeb4ab");
  face([point(0, .08, 1.85), point(span, .08, 1.85), point(span, .08, 2.45), point(0, .08, 2.45)], "#a44639");

  for (let row = rows - 1; row >= 0; row--) {
    const back = row * tread;
    const level = base + row * rise;
    face([point(0, back, level), point(span, back, level), point(span, back + tread, level),
      point(0, back + tread, level)], fronts[row % 2]);
    face([point(0, back + tread, level), point(span, back + tread, level), point(span, back + tread, level + rise),
      point(0, back + tread, level + rise)], "#909b99");
    for (let seat = 0, along = 2; along < span - 2; seat++, along += 1.95) {
      if (seat % 13 === 0 || (seat * 7 + row * 31 + Number(name)) % 17 === 0) continue;
      const fan = project(point(along, back + 1.15, level + .68));
      if (!fan || fan.scale < .32 || fan.x < -4 || fan.x > width + 4 || fan.y < 0 || fan.y > height) continue;
      const size = Math.min(fan.scale, 12);
      ctx.fillStyle = spectators[(seat * 11 + row * 3 + Number(name)) % spectators.length];
      ctx.fillRect(fan.x - size * .43, fan.y - size * .38, size * .86, size * .78);
      ctx.fillStyle = (seat + row) % 3 ? "#e1b692" : "#87644f";
      ctx.fillRect(fan.x - size * .24, fan.y - size * .8, size * .48, size * .45);
    }
  }
  for (let along = 0; along <= span; along += 8) {
    face([point(along, 0, 0), point(along + .25, 0, 0), point(along + .25, 0, 4.2), point(along, 0, 4.2)], "#778481");
  }
  const rail = project(point(1.5, 0, 3.9));
  const endRail = project(point(span - 1.5, 0, 3.9));
  if (rail && endRail) {
    ctx.strokeStyle = "#d7dbce";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rail.x, rail.y);
    ctx.lineTo(endRail.x, endRail.y);
    ctx.stroke();
  }
  sign(ctx, project(point(span * .34, -.08, 1.25)), project(point(span * .66, -.08, 1.25)), name, "#394b46", 1.8);
}

function paintPit(ctx, pit, project, face) {
  const { a, b, depth, height, teams } = pit;
  const span = Math.hypot(b.x - a.x, b.y - a.y);
  const point = (along, back, elevation) => standPoint(a, b, -1, along, back, elevation);
  const panel = (left, right, bottom, top, back) => [point(left, back, bottom), point(right, back, bottom),
    point(right, back, top), point(left, back, top)];
  face(panel(0, span, 0, height, depth), "#b7bdb6");
  for (const end of [0, span]) {
    face([point(end, 0, 0), point(end, depth, 0), point(end, depth, height), point(end, 0, height)], "#a0a8a1");
  }
  face(panel(0, span, 0, height, 0), "#e2dfcf");
  const bay = span / teams.length;
  for (const [index, team] of teams.entries()) {
    const along = index * bay;
    face(panel(along + .65, along + bay - .65, 0, height - 2, -.07), "#485754");
    face(panel(along + 1.15, along + bay - 1.15, .18, height - 2.7, -.09), "#24342f");
    face(panel(along + .72, along + bay - .72, height - 2.45, height - .62, -.11), team.dark);
    face(panel(along + .72, along + bay - .72, height - .99, height - .62, -.14), team.color);
    sign(ctx, project(point(along + 1.7, -.17, height - 1.7)), project(point(along + bay - 1.7, -.17, height - 1.7)),
      String(index + 1), "#fff1d6", 1.4);
  }
  face([point(-1, -1, height), point(span + 1, -1, height), point(span + 1, depth + 1, height),
    point(-1, depth + 1, height)], "#eee7d4");
}

function paintWall(ctx, wall, project, face) {
  const { a, b } = wall;
  const left = { ...a, elevation: 3.75 };
  const right = { ...b, elevation: 3.75 };
  face([a, b, right, left], "#dbd8c7");
  const base = { ...a, elevation: .48 };
  const end = { ...b, elevation: .48 };
  face([a, b, end, base], "#a9463a");
  sign(ctx, project({ ...a, elevation: 2.1 }), project({ ...b, elevation: 2.1 }), "BIENVENUE AU QUÉBEC", "#4b6553", 1.4);
}

function sign(ctx, first, last, label, color, size) {
  if (!first || !last) return;
  const [left, right] = first.x <= last.x ? [first, last] : [last, first];
  const span = Math.hypot(right.x - left.x, right.y - left.y);
  const font = Math.min(size * (left.scale + right.scale) / 2, span / (label.length * .64));
  if (font < 5 || span < 12) return;
  ctx.save();
  ctx.translate((left.x + right.x) / 2, (left.y + right.y) / 2);
  ctx.rotate(Math.atan2(right.y - left.y, right.x - left.x));
  ctx.font = "800 " + font + "px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(label, 0, 0);
  ctx.restore();
}

function paintTree(ctx, tree, project, _, width) {
  const point = project(tree);
  const size = tree.size * point.scale;
  if (point.x + size < 0 || point.x - size > width) return;
  ctx.fillStyle = "#5b4f38";
  ctx.fillRect(point.x - size * .057, point.y - size * .64, size * .114, size * .64);
  for (const [x, y, radius, color] of [
    [-.16, -.64, .24, "#476344"], [.18, -.66, .26, "#416044"],
    [-.025, -.835, .27, "#52754c"], [-.16, -.87, .16, "#5d8052"],
  ]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(point.x + size * x, point.y + size * y, size * radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function paintRearCar(ctx, x, y, size, steering, driver) {
  const { color, dark, trim } = driver.team;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(steering * .045);
  ctx.scale(size, size);
  ctx.fillStyle = "#101b1790";
  ctx.beginPath();
  ctx.ellipse(0, .025, .53, .1, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    shape(ctx, "#131b1d", [[.28,-.34],[.43,-.34],[.46,-.24],[.29,-.23]]);
    shape(ctx, "#1c2427", [[.32,-.155],[.49,-.15],[.5,.045],[.32,.045]]);
    shape(ctx, "#353c3e", [[.35,-.14],[.47,-.14],[.48,-.093],[.35,-.093]]);
    shape(ctx, dark, [[.12,-.38],[.25,-.24],[.34,-.19],[.32,-.07],[.1,-.025]]);
    shape(ctx, color, [[.08,-.42],[.16,-.34],[.3,-.19],[.28,-.14],[.11,-.17]]);
    shape(ctx, trim, [[.165,-.286],[.212,-.26],[.204,-.23],[.18,-.232],[.158,-.253]]);
    shape(ctx, "#30201f", [[.175,-.264],[.186,-.274],[.193,-.266],[.185,-.252],[.173,-.25]]);
    ctx.restore();
  }

  shape(ctx, color, [[-.08,-.46],[.08,-.46],[.13,-.31],[.18,-.13],[.12,.015],[-.12,.015],[-.18,-.13],[-.13,-.31]]);
  shape(ctx, trim, [[-.035,-.46],[.035,-.46],[.041,-.25],[-.041,-.25]]);
  shape(ctx, "#231e23", [[-.05,-.36],[.05,-.36],[.075,-.28],[.045,-.19],[-.045,-.19],[-.075,-.28]]);
  shape(ctx, "#d9ae76", [[-.024,-.31],[.025,-.31],[.03,-.268],[-.037,-.266]]);

  shape(ctx, "#252427", [[-.39,-.18],[.39,-.18],[.38,-.062],[-.38,-.062]]);
  shape(ctx, color, [[-.43,-.188],[.43,-.188],[.39,-.153],[-.39,-.153]]);
  shape(ctx, "#3a3539", [[-.38,-.146],[.38,-.146],[.365,-.094],[-.365,-.094]]);
  shape(ctx, "#fb473e", [[-.053,-.03],[.053,-.03],[.049,.002],[-.049,.002]]);
  if (size >= 24) {
    ctx.scale(.01, .01);
    ctx.fillStyle = "#fff6e3";
    ctx.font = "900 11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(driver.number, 0, -8.8);
  }
  ctx.restore();
}

function paintMiniMap(ctx, width, map, rivals, car, mapScale) {
  const size = Math.min(width * .31, 232);
  const margin = Math.min(width * .035, 26);
  const height = size * 284 / 640;
  ctx.save();
  ctx.translate(margin, 62);
  ctx.fillStyle = "#e5c181a0";
  ctx.fillRect(-1, -1, size + 2, height + 2);
  ctx.globalAlpha = .9;
  ctx.drawImage(map, 0, 0, size, height);
  ctx.scale(size / 640, height / 284);
  for (const point of rivals) {
    ctx.fillStyle = point.team.color;
    ctx.beginPath();
    ctx.arc(point.x / mapScale, point.y / mapScale, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff6d8";
  ctx.beginPath();
  ctx.arc(car.x / mapScale, car.y / mapScale, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
