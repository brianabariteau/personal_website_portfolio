import { SKATE_COACH, skateBoundary } from "./skating-rink.js";

const rinkEdge = skateBoundary();
const rinkBoards = rinkEdge.flatMap((a, index) => {
  const b = rinkEdge[(index + 1) % rinkEdge.length];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const panes = Math.ceil(Math.hypot(dx, dz) / 4.2);
  return Array.from({ length: panes }, (_, pane) => [
    { x: a.x + dx * pane / panes, z: a.z + dz * pane / panes },
    { x: a.x + dx * (pane + 1) / panes, z: a.z + dz * (pane + 1) / panes },
  ]);
});
const practiceCircles = [-14, 0, 14].map(z => Array.from({ length: 48 }, (_, index) => ({
  x: Math.cos(index * Math.PI / 24) * 3.25,
  z: z + Math.sin(index * Math.PI / 24) * 3.25,
})));

function rinkProjection(ctx, session) {
  const { width, height } = ctx.canvas;
  const heading = session.cameraHeading;
  const sin = Math.sin(heading);
  const cos = Math.cos(heading);
  const cameraX = session.skater.x - sin * 6.8;
  const cameraZ = session.skater.z - cos * 6.8;
  const focal = Math.min(width * .84, height * .99);
  const horizon = height * .395;
  const near = .85;

  function view({ x, z, y = 0 }) {
    const dx = x - cameraX;
    const dz = z - cameraZ;
    return { x: dx * cos - dz * sin, z: dx * sin + dz * cos, y };
  }

  function screen(local) {
    const scale = focal / local.z;
    return { x: width / 2 + local.x * scale, y: horizon + (3.45 - local.y) * scale, scale };
  }

  function clip(a, b) {
    const mix = (near - a.z) / (b.z - a.z);
    return { x: a.x + (b.x - a.x) * mix, z: near, y: a.y + (b.y - a.y) * mix };
  }

  function trace(points, closed = false) {
    const local = points.map(view);
    ctx.beginPath();
    for (let index = 0; index < local.length - (closed ? 0 : 1); index++) {
      const a = local[index];
      const b = local[(index + 1) % local.length];
      if (a.z < near && b.z < near) continue;
      const first = screen(a.z < near ? clip(a, b) : a);
      const last = screen(b.z < near ? clip(a, b) : b);
      if (!closed) ctx.moveTo(first.x, first.y);
      else if (!index || a.z < near) ctx.lineTo(first.x, first.y);
      ctx.lineTo(last.x, last.y);
    }
    if (closed) ctx.closePath();
  }

  return {
    view, horizon,
    point(point) {
      const local = view(point);
      return local.z < near ? null : screen(local);
    },
    face(points, fill) {
      trace(points, true);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    line(points, color, weight = 1, closed = false) {
      trace(points, closed);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    },
  };
}

function paintRinkHall(ctx, camera) {
  const { width, height } = ctx.canvas;
  const ceiling = ctx.createLinearGradient(0, 0, 0, height);
  ceiling.addColorStop(0, "#101d2c");
  ceiling.addColorStop(.58, "#395361");
  ceiling.addColorStop(1, "#243940");
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, width, height);

  const walls = [
    { x: -25, z: 0, alongX: 0, alongZ: 1, span: 37 },
    { x: 25, z: 0, alongX: 0, alongZ: -1, span: 37 },
    { x: 0, z: 37, alongX: 1, alongZ: 0, span: 25 },
    { x: 0, z: -37, alongX: -1, alongZ: 0, span: 25 },
  ].sort((a, b) => camera.view(b).z - camera.view(a).z);
  for (const wall of walls) {
    const { x, z, alongX, alongZ, span } = wall;
    const point = (u, y) => ({ x: x + alongX * u, z: z + alongZ * u, y });
    const panel = (from, to, low, high, color) => camera.face([point(from, low), point(to, low), point(to, high), point(from, high)], color);
    panel(-span, span, 0, 13, "#3c535e");
    panel(-span, span, 0, 2.9, "#4b534b");
    panel(-span, span, 2.8, 3.05, "#b1996e");
    panel(-span, span, 10.2, 10.48, "#8c826d");
    for (let center = -span + 5; center < span - 2; center += 7.1) {
      panel(center - 3.3, center - 3.03, 0, 12.7, "#273943");
      const arch = Array.from({ length: 13 }, (_, index) => {
        const angle = index * Math.PI / 12;
        return point(center + Math.cos(angle) * 2.3, 7.95 + Math.sin(angle) * 2.25);
      });
      const panes = [point(center - 2.3, 3.8), point(center + 2.3, 3.8), ...arch];
      camera.face(panes, "#a9cad8");
      camera.line(panes, "#263845", 3, true);
      panel(center - 2.3, center + 2.3, 3.9, 5.05, "#86aab9");
      for (const mullion of [-1.16, 0, 1.16]) {
        camera.line([point(center + mullion, 3.8), point(center + mullion, 9.9 - Math.abs(mullion) * .55)], "#4b6574", 1.6);
      }
      for (const level of [5.2, 6.6, 7.95]) {
        camera.line([point(center - 2.3, level), point(center + 2.3, level)], "#4b6574", 1.6);
      }
      panel(center - 2.7, center + 2.7, 3.62, 3.84, "#ccb389");
    }
  }
  for (let z = -36; z <= 36; z += 7.2) {
    const beam = [{ x: -25, z, y: 11 }, { x: 0, z, y: 14.2 }, { x: 25, z, y: 11 }];
    camera.line(beam, "#172a36", 6);
    camera.line(beam, "#71848a", 1.1);
    camera.line([{ x: -8, z, y: 10.9 }, { x: 8, z, y: 10.9 }], "#252f38", 6.5);
    camera.line([{ x: -7.5, z, y: 10.85 }, { x: 7.5, z, y: 10.85 }], "#f5e1b4", 2.2);
  }
}

function paintRinkIce(ctx, camera, session) {
  camera.face([{ x: -25, z: -37 }, { x: 25, z: -37 }, { x: 25, z: 37 }, { x: -25, z: 37 }], "#556b70");
  const ice = ctx.createLinearGradient(0, camera.horizon, 0, ctx.canvas.height);
  ice.addColorStop(0, "#a6c8d6");
  ice.addColorStop(.47, "#d8e9eb");
  ice.addColorStop(1, "#f1f6ed");
  camera.face(rinkEdge, ice);
  for (let z = -24; z < 26; z += 8) {
    camera.face([{ x: -15, z }, { x: 15, z: z + 2 }, { x: 15, z: z + 4 }, { x: -15, z: z + 1.8 }], "#f2fbf831");
  }
  for (const [index, circle] of practiceCircles.entries()) {
    camera.line(circle, index === 1 ? "#9f697c35" : "#6999aa39", 1.4, true);
  }
  for (let index = 0; index < 33; index++) {
    const x = ((index * 23) % 55) * .58 - 15.8;
    const z = (index * 29) % 49 - 24;
    camera.line([{ x, z }, { x: x + .55, z: z + 1.2 }, { x: x + 1.4, z: z + 2.1 }], "#698c9e24", .8);
  }
  for (let index = 1; index < session.marks.length; index++) {
    const mark = session.marks[index];
    const previous = session.marks[index - 1];
    const fade = 1 - (session.time - mark.time) / 1.6;
    if (fade > 0 && mark.time - previous.time < .12) {
      camera.line([previous, mark], `rgba(83, 126, 155, ${fade * .53})`, 1.5);
    }
  }
}

function paintRinkRail(camera, a, b, depth) {
  const strip = (low, high, color) => camera.face([{ ...a, y: low }, { ...b, y: low }, { ...b, y: high }, { ...a, y: high }], color);
  if (depth < 4) {
    strip(.12, .96, "#eee8d140");
    return;
  }
  strip(0, .15, "#9d784a");
  strip(.15, .94, "#f0ead9");
  strip(.94, 1.07, "#633c3a");
  strip(1.07, 2.24, "#a8d4da17");
  camera.line([{ ...a, y: 1.07 }, { ...a, y: 2.24 }], "#78929a8c", 1);
  camera.line([{ ...a, y: 2.24 }, { ...b, y: 2.24 }], "#9aadad75", .8);
}

function paintCoachBench(camera) {
  const x = 20.3;
  const z = SKATE_COACH.z;
  const plank = (low, high, distance, color) => camera.face([
    { x: x - distance, z: z - 2.65, y: low }, { x: x - distance, z: z + 2.65, y: low },
    { x: x + .48, z: z + 2.65, y: high }, { x: x + .48, z: z - 2.65, y: high },
  ], color);
  for (const leg of [z - 2.1, z + 2.1]) {
    camera.line([{ x, z: leg }, { x, z: leg, y: .55 }], "#423e40", 3);
  }
  plank(.52, .52, .55, "#b28b59");
  plank(.59, 1.14, -.39, "#806746");
  camera.line([{ x: x + .48, z: z - 2.65, y: 1.14 }, { x: x + .48, z: z + 2.65, y: 1.14 }], "#d3ad70", 2);
}

function skatePose(session, animate) {
  const { skater, trick } = session;
  const progress = trick ? Math.min(1, trick.elapsed / trick.duration) : 0;
  const spin = trick?.kind === "spin";
  const jumping = trick?.kind === "jump";
  const airborne = jumping ? Math.max(0, Math.min(1, (progress - .13) / .76)) : 0;
  const lift = .95 * Math.sin(Math.PI * airborne);
  const crouch = jumping ? .21 * Math.max(0, 1 - Math.abs(progress - .12) / .13, 1 - Math.abs(progress - .91) / .09) : 0;
  const yaw = spin ? 4 * Math.PI * (.65 * progress + .35 * (1 - Math.cos(Math.PI * progress)) / 2) : airborne * Math.PI * 2;
  const stroke = Math.min(1, Math.hypot(skater.vx, skater.vz) / 4.9);
  return {
    heading: skater.heading + yaw, lift, crouch, spin, jump: jumping, lean: skater.lean * .14,
    stride: animate && !trick ? Math.sin(skater.stride) * stroke : 0,
  };
}

function paintRinkFigure(ctx, camera, actor, pose, coach = false) {
  const { heading, lift, stride, crouch, lean, spin, jump } = pose;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const local = (side, forward, y) => ({
    x: actor.x + (side + lean * y) * cos + forward * sin,
    z: actor.z - (side + lean * y) * sin + forward * cos,
    y: y + lift,
  });
  const foot = camera.point(actor);
  const chest = camera.point(local(0, 0, 1.35 - crouch));
  if (!foot || !chest || chest.x < -200 || chest.x > ctx.canvas.width + 200) return;
  const scale = chest.scale;
  const cloth = coach ? "#264656" : "#713f69";
  const seam = coach ? "#7796a1" : "#ca9cbb";
  const bottom = coach ? "#27343b" : "#dbceda";
  const skin = coach ? "#c89975" : "#d4a482";

  ctx.fillStyle = lift > .1 ? "#2b53632e" : "#2b53634c";
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y, foot.scale * .42, foot.scale * .115, 0, 0, Math.PI * 2);
  ctx.fill();

  function limb(a, b, c, color, size) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    camera.line([a, b, c], "#2d2c3a", Math.max(1.3, scale * (size + .038)));
    camera.line([a, b, c], color, Math.max(1, scale * size));
  }

  function fabric(panels, paint) {
    const ordered = panels.map(panel => ({
      panel, depth: panel.reduce((sum, point) => sum + camera.view(point).z, 0),
    })).sort((a, b) => b.depth - a.depth);
    for (const { panel } of ordered) paint(panel);
  }

  for (const side of [-1, 1]) {
    const swing = stride * side;
    const stagger = spin || jump ? side * .08 : side * (side > 0 ? .17 : .135);
    limb(local(side * .15, 0, .94 - crouch), local(stagger + side * Math.abs(swing) * .12, swing * .18 + crouch, .49),
      local(stagger + side * Math.max(0, -swing) * .16, swing * .41, .095 + (jump ? .12 : Math.max(0, -swing) * .10)), bottom, coach ? .17 : .136);
    const blade = jump ? .15 : Math.max(0, -swing) * .10;
    const toe = stagger + side * Math.max(0, -swing) * .16;
    camera.line([local(toe, swing * .41 - .10, blade + .034), local(toe, swing * .41 + .16, blade + .034)], "#5e7785", scale * .041);
    camera.line([local(toe, swing * .41 - .09, blade + .092), local(toe, swing * .41 + .14, blade + .092)], coach ? "#253740" : "#ffefd8", scale * .105);
  }
  if (!coach) {
    const flare = spin ? .39 : .30;
    const pleats = Array.from({ length: 8 }, (_, index) => [index, index + 1].map(step => {
      const angle = step * Math.PI / 4;
      return { x: Math.cos(angle), z: Math.sin(angle) };
    })).map(([a, b]) => [
      local(a.x * .17, a.z * .105, 1.05 - crouch), local(b.x * .17, b.z * .105, 1.05 - crouch),
      local(b.x * flare, b.z * flare * .72, .79 - crouch), local(a.x * flare, a.z * flare * .72, .79 - crouch),
    ]);
    fabric(pleats, panel => {
      camera.face(panel, "#8a4b7d");
      camera.line(panel.slice(2), seam, scale * .032);
    });
  }
  const shoulders = 1.54 - crouch;
  const shoulderWidth = coach ? .31 : .24;
  const waist = coach ? .24 : .165;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const jacket = corners.map(([a, b], index) => {
    const [c, d] = corners[(index + 1) % corners.length];
    return [
      local(a * shoulderWidth, b * .121, shoulders), local(c * shoulderWidth, d * .121, shoulders),
      local(c * waist, d * .107, 1.01 - crouch), local(a * waist, b * .107, 1.01 - crouch),
    ];
  });
  fabric(jacket, panel => {
    camera.face(panel, cloth);
    camera.line(panel, "#392b43", scale * .025, true);
  });
  for (const side of [-1, 1]) {
    const shoulder = local(side * shoulderWidth, 0, shoulders);
    const handReach = coach ? .26 : spin ? .15 : jump ? .47 : .43 + Math.abs(stride) * .25 + side * .035;
    const handY = coach ? 1.19 : spin ? 1.31 - crouch : jump ? 1.79 - crouch : 1.12 - crouch + Math.abs(stride) * .25 - side * .035;
    const hand = local(side * handReach, coach || spin ? .31 : -stride * side * .17, handY);
    limb(shoulder, local(side * (spin ? .34 : handReach * .83), .10, shoulders - .13), hand, cloth, .125);
    const palm = camera.point(hand);
    if (palm) {
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(palm.x, palm.y, Math.max(1, scale * .061), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const head = camera.point(local(0, .01, 1.735 - crouch));
  if (!head) return;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(head.x, head.y, scale * .121, scale * .144, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = coach ? "#c7c9c0" : "#342431";
  ctx.beginPath();
  ctx.ellipse(head.x, head.y - scale * .055, scale * .127, scale * (coach ? .085 : .104), 0, 0, Math.PI * 2);
  ctx.fill();
  if (coach) {
    camera.line([local(-.18, .12, 1.49), local(0, .155, 1.46), local(.20, .11, 1.49)], "#e0ca9a", scale * .08);
    camera.face([local(-.20, .334, 1.40), local(.16, .334, 1.40), local(.17, .35, 1.03), local(-.21, .35, 1.03)], "#c99d61");
    camera.line([local(-.13, .34, 1.33), local(.11, .34, 1.33)], "#fff0bf", scale * .032);
  } else {
    ctx.fillStyle = "#4b3340";
    ctx.beginPath();
    ctx.arc(head.x, head.y - scale * .115, scale * .074, 0, Math.PI * 2);
    ctx.fill();
    camera.line([local(-.16, -.14, 1.42 - crouch), local(0, -.145, 1.35 - crouch), local(.16, -.14, 1.42 - crouch)], seam, scale * .026);
  }
}

export function paintSkatingRink(ctx, session, animate = true) {
  const camera = rinkProjection(ctx, session);
  paintRinkHall(ctx, camera);
  paintRinkIce(ctx, camera, session);
  const items = rinkBoards.map(([a, b]) => ({
    depth: camera.view({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }).z,
    draw: depth => paintRinkRail(camera, a, b, depth),
  })).filter(item => item.depth > 0);
  items.push({
    depth: camera.view({ x: 20.3, z: SKATE_COACH.z }).z,
    draw: () => paintCoachBench(camera),
  }, {
    depth: camera.view(SKATE_COACH).z,
    draw: () => paintRinkFigure(ctx, camera, SKATE_COACH, { heading: SKATE_COACH.heading, stride: 0, lift: 0, crouch: 0, lean: 0 }, true),
  }, {
    depth: camera.view(session.skater).z,
    draw: () => paintRinkFigure(ctx, camera, session.skater, skatePose(session, animate)),
  });
  items.sort((a, b) => b.depth - a.depth);
  for (const { depth, draw } of items) draw(depth);
  return {
    coachHead: camera.point({ ...SKATE_COACH, y: 2.18 }),
    coachChest: camera.point({ ...SKATE_COACH, y: 1.0 }),
  };
}
