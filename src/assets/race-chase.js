export function paintChase(ctx, { width, height, circuit, car, distance, lane, steering, checkpoints, map }) {
  const heading = circuit.at(distance);
  const forwardX = Math.cos(heading.angle);
  const forwardY = Math.sin(heading.angle);
  const cameraX = heading.x - forwardX * 30 - forwardY * lane * .36;
  const cameraY = heading.y - forwardY * 30 + forwardX * lane * .36;
  const horizon = height * .32;
  const focal = Math.min(width * .98, Math.max(width * .43, height * .63));

  function cameraPoint(x, y) {
    const dx = x - cameraX;
    const dy = y - cameraY;
    return { x: -dx * forwardY + dy * forwardX, z: dx * forwardX + dy * forwardY };
  }

  function project(point, elevation = 0) {
    const scale = focal / point.z;
    return { x: width / 2 + point.x * scale, y: horizon + (15 - elevation) * scale, scale };
  }

  function roadQuad(first, second, left, right, color) {
    function edge(point, offset) {
      return cameraPoint(point.x - Math.sin(point.angle) * offset, point.y + Math.cos(point.angle) * offset);
    }
    const corners = [edge(first, left), edge(first, right), edge(second, right), edge(second, left)];
    const visible = [];
    const near = 1.8;
    for (const [index, current] of corners.entries()) {
      const previous = corners[(index + 3) % 4];
      if ((current.z >= near) !== (previous.z >= near)) {
        const blend = (near - previous.z) / (current.z - previous.z);
        visible.push({ x: previous.x + (current.x - previous.x) * blend, z: near });
      }
      if (current.z >= near) visible.push(current);
    }
    if (visible.length < 3) return;
    shape(ctx, color, visible.map(point => {
      const pixel = project(point);
      return [pixel.x, pixel.y];
    }));
    ctx.strokeStyle = color;
    ctx.lineWidth = .7;
    ctx.stroke();
  }

  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 65);
  sky.addColorStop(0, "#303e50");
  sky.addColorStop(.65, "#a88a77");
  sky.addColorStop(1, "#f2c489");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon + 2);
  const grass = ctx.createLinearGradient(0, horizon, 0, height);
  grass.addColorStop(0, "#50604a");
  grass.addColorStop(1, "#253a30");
  ctx.fillStyle = grass;
  ctx.fillRect(0, horizon, width, height - horizon);

  for (let layer = 0; layer < 2; layer++) {
    const hills = [];
    for (let index = 0; index <= 20; index++) {
      const drift = heading.angle * 1.5 + layer * 4;
      const slope = Math.sin(index * .63 + drift) * .65 + Math.sin(index * 1.63 + drift) * .35;
      hills.push([width * index / 20, horizon - (height * (.035 + .026 * slope)) + layer * height * .02]);
    }
    shape(ctx, layer ? "#495748" : "#666c61", [...hills, [width, horizon + 1], [0, horizon + 1]]);
  }

  const strips = [];
  const spacing = 5;
  const first = Math.floor((distance - 46) / spacing);
  let previous = circuit.at(first * spacing);
  for (let index = first + 1; index * spacing <= distance + 305; index++) {
    const next = circuit.at(index * spacing);
    const depth = (cameraPoint(previous.x, previous.y).z + cameraPoint(next.x, next.y).z) / 2;
    strips.push({ first: previous, next, index, depth });
    previous = next;
  }
  strips.sort((a, b) => b.depth - a.depth);
  for (const strip of strips) {
    const { first, next, index } = strip;
    const curb = index % 4 < 2 ? "#ba5a45" : "#e9cfa2";
    roadQuad(first, next, -20, 20, index % 4 < 2 ? "#4b6048" : "#405640");
    roadQuad(first, next, -17.4, 17.4, curb);
    roadQuad(first, next, -14.7, 14.7, index % 6 < 3 ? "#3e4443" : "#414745");
    roadQuad(first, next, -14.5, -14.15, "#c7b695");
    roadQuad(first, next, 14.15, 14.5, "#c7b695");
  }

  const scenery = [];
  for (let index = Math.ceil((distance - 20) / 18); index * 18 < distance + 260; index++) {
    const point = circuit.at(index * 18);
    for (const side of [-1, 1]) {
      const lateral = side * (26 + Math.abs(Math.sin(index * 2.1 + side) * 29));
      const location = cameraPoint(point.x - Math.sin(point.angle) * lateral, point.y + Math.cos(point.angle) * lateral);
      if (location.z > 9) scenery.push({ ...location, size: 6 + Math.abs(Math.sin(index * 1.4)) * 11 });
    }
  }
  scenery.sort((a, b) => b.z - a.z);
  for (const tree of scenery) {
    const point = project(tree);
    const size = tree.size * point.scale;
    if (point.x + size < 0 || point.x - size > width) continue;
    ctx.fillStyle = "#463c30";
    ctx.fillRect(point.x - size * .065, point.y - size * .6, size * .13, size * .6);
    shape(ctx, "#2b473c", [
      [point.x - size * .42, point.y - size * .27], [point.x - size * .23, point.y - size * .63],
      [point.x - size * .29, point.y - size * .58], [point.x, point.y - size * 1.06],
      [point.x + size * .29, point.y - size * .58], [point.x + size * .23, point.y - size * .63],
      [point.x + size * .42, point.y - size * .27],
    ]);
    shape(ctx, "#355445", [
      [point.x - size * .42, point.y - size * .27], [point.x, point.y - size * 1.06],
      [point.x - size * .1, point.y - size * .3],
    ]);
  }

  for (const [index, marker] of checkpoints.entries()) {
    const ahead = (marker.distance - distance % circuit.length + circuit.length) % circuit.length;
    if (ahead > 190 && ahead < circuit.length - 17) continue;
    const location = cameraPoint(marker.x, marker.y);
    if (location.z < 6) continue;
    const foot = project(location);
    const pin = project(location, 7);
    const radius = Math.min(52, 3.7 * pin.scale);
    ctx.save();
    ctx.strokeStyle = "#ffdf90ad";
    ctx.lineWidth = Math.max(1, pin.scale * .18);
    ctx.beginPath();
    ctx.moveTo(pin.x, pin.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.stroke();
    ctx.shadowColor = "#ffba45";
    ctx.shadowBlur = Math.min(28, radius);
    ctx.fillStyle = marker.discovered ? "#eee2a1" : "#ffda77";
    ctx.beginPath();
    ctx.arc(pin.x, pin.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#fff1c9";
    ctx.stroke();
    ctx.fillStyle = "#48291a";
    ctx.font = "800 " + Math.max(9, radius * 1.1) + "px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(index + 1, pin.x, pin.y);
    ctx.restore();
  }

  const nearCar = project(cameraPoint(car.x, car.y));
  paintRearCar(ctx, nearCar.x, nearCar.y, Math.min(width * .31, height * .23), steering);
  paintMiniMap(ctx, width, map, checkpoints, car);
}

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function paintRearCar(ctx, x, y, size, steering) {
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
    shape(ctx, "#733326", [[.12,-.38],[.25,-.24],[.34,-.19],[.32,-.07],[.1,-.025]]);
    shape(ctx, "#b34d39", [[.08,-.42],[.16,-.34],[.3,-.19],[.28,-.14],[.11,-.17]]);
    ctx.restore();
  }

  shape(ctx, "#bf5540", [[-.08,-.46],[.08,-.46],[.13,-.31],[.18,-.13],[.12,.015],[-.12,.015],[-.18,-.13],[-.13,-.31]]);
  shape(ctx, "#edb274", [[-.015,-.465],[.015,-.465],[.033,-.22],[-.033,-.22]]);
  shape(ctx, "#231e23", [[-.05,-.36],[.05,-.36],[.075,-.28],[.045,-.19],[-.045,-.19],[-.075,-.28]]);
  shape(ctx, "#d9ae76", [[-.024,-.31],[.025,-.31],[.03,-.268],[-.037,-.266]]);

  shape(ctx, "#4d241f", [[-.39,-.18],[.39,-.18],[.38,-.062],[-.38,-.062]]);
  shape(ctx, "#ebbd82", [[-.43,-.188],[.43,-.188],[.39,-.153],[-.39,-.153]]);
  shape(ctx, "#a73e30", [[-.38,-.146],[.38,-.146],[.365,-.094],[-.365,-.094]]);
  shape(ctx, "#e16c46", [[-.053,-.03],[.053,-.03],[.049,.002],[-.049,.002]]);
  ctx.restore();
}

function paintMiniMap(ctx, width, map, checkpoints, car) {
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
  for (const point of checkpoints) {
    ctx.fillStyle = point.discovered ? "#d8cd95" : "#ffe08a";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff6d8";
  ctx.beginPath();
  ctx.arc(car.x, car.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
