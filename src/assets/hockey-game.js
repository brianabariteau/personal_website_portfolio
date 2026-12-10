export const ICE = {
  width: 960, height: 540, left: 32, right: 928, top: 90, bottom: 510,
  centerX: 480, centerY: 300, corner: 58, goalLeft: 94, goalRight: 866, mouth: 42,
};

export const HOCKEY_TEAMS = [
  { name: "Montréal Canadiens", short: "MTL", jersey: "#a9243b", trim: "#284575", helmet: "#223957" },
  { name: "San Jose Sharks", short: "SJS", jersey: "#007a79", trim: "#152e38", helmet: "#172f35" },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createHockeyMatch(random = Math.random) {
  const playerTeam = random() < .5 ? 0 : 1;
  const match = {
    playerTeam, skaters: [], benches: [], score: [0, 0],
    puck: { x: ICE.centerX, y: ICE.centerY, vx: 0, vy: 0, owner: null, release: 0 },
    remaining: 120, faceoff: 0, lastGoal: null, ended: false,
  };

  const lineup = [
    [448, 300], [365, 208], [365, 392], [245, 246], [245, 354], [102, 300],
  ];

  let skill = 0;
  for (const team of [0, 1]) {
    for (const [role, [x, y]] of lineup.entries()) {
      const controlled = team === playerTeam && role === 0;
      const skater = {
        team, role, controlled, goalie: role === 5, skill: controlled ? null : skill++,
        homeX: team === 0 ? x : ICE.width - x, homeY: y,
        facing: team === 0 ? 0 : Math.PI, number: role === 5 ? 30 : 11 + role * 3,
      };
      match.skaters.push(skater);
      if (controlled) match.player = skater;
    }
  }
  for (const [index, x] of [360, 412, 548, 600].entries()) {
    match.benches.push({ x, y: 71, team: Number(index > 1), skill: skill++, number: 31 + index });
  }
  resetFaceoff();
  const outfield = match.skaters.filter(skater => !skater.goalie);
  const targets = [...match.skaters.filter(skater => !skater.controlled), ...match.benches];

  function resetFaceoff() {
    for (const skater of match.skaters) {
      Object.assign(skater, {
        x: skater.homeX, y: skater.homeY, vx: 0, vy: 0,
        facing: skater.team === 0 ? 0 : Math.PI, controlTime: 0, recovery: 0,
      });
    }
    Object.assign(match.puck, {
      x: ICE.centerX, y: ICE.centerY,
      vx: 0, vy: 0, owner: null, release: 0,
    });
  }

  function nearby() {
    let closest = null;
    let reach = 61;
    for (const skater of targets) {
      const distance = gap(match.player, skater);
      if (distance >= reach) continue;
      closest = skater;
      reach = distance;
    }
    return closest;
  }

  function looseTarget() {
    const { puck } = match;
    return puck.owner ?? {
      x: clamp(puck.x + puck.vx * .12, ICE.left + 12, ICE.right - 12),
      y: clamp(puck.y + puck.vy * .12, ICE.top + 12, ICE.bottom - 12),
    };
  }

  function tick(dt, input) {
    if (match.ended) return;
    if (match.faceoff > 0) {
      match.faceoff = Math.max(0, match.faceoff - dt);
      if (match.faceoff === 0) resetFaceoff();
      return;
    }
    match.remaining = Math.max(0, match.remaining - dt);
    if (!match.remaining) {
      match.ended = true;
      return;
    }

    const { puck, player } = match;
    const target = looseTarget();
    const chasers = [null, null];
    for (const skater of outfield) {
      if (skater.controlled || skater === puck.owner || skater.recovery > .5) continue;
      if (!chasers[skater.team] || gap(skater, target) < gap(chasers[skater.team], target)) {
        chasers[skater.team] = skater;
      }
    }

    move(player, input.x, input.y, dt, 248);
    for (const skater of match.skaters) {
      skater.recovery = Math.max(0, skater.recovery - dt);
      if (skater.controlled) continue;
      if (skater.goalie) {
        const y = ICE.centerY + clamp((target.y - ICE.centerY) * .65, -ICE.mouth + 9, ICE.mouth - 9);
        moveToward(skater, skater.homeX + (skater.team ? -6 : 6), y, dt, 115);
      } else if (skater === puck.owner) {
        skater.controlTime += dt;
        const net = skater.team ? ICE.goalLeft : ICE.goalRight;
        const clearLane = ICE.centerY + (skater.y < ICE.centerY ? -26 : 26);
        moveToward(skater, net, clearLane, dt, 135);
        if (Math.abs(net - skater.x) < 190 && skater.controlTime > .35) takeShot(skater);
      } else if (skater === chasers[skater.team] && puck.owner?.team !== skater.team) {
        moveToward(skater, target.x, target.y, dt, 172);
      } else {
        const depth = (target.x - ICE.centerX) * (puck.owner?.team === skater.team ? .58 : .44);
        moveToward(skater, skater.homeX + depth, skater.homeY + (target.y - ICE.centerY) * .19, dt, 139);
      }
    }
    separateSkaters();
    updatePuck(dt);
  }

  function separateSkaters() {
    for (let index = 0; index < match.skaters.length; index++) {
      const first = match.skaters[index];
      for (const second of match.skaters.slice(index + 1)) {
        const distance = gap(first, second);
        if (distance <= .01 || distance >= 28) continue;
        const offset = (28 - distance) / (2 * distance);
        const dx = (second.x - first.x) * offset;
        const dy = (second.y - first.y) * offset;
        first.x -= dx;
        first.y -= dy;
        second.x += dx;
        second.y += dy;
      }
    }
    for (const skater of match.skaters) keepInside(skater, 13);
  }

  function takePossession(skater) {
    if (match.puck.owner) match.puck.owner.recovery = 1.4;
    match.puck.owner = skater;
    skater.recovery = .48;
    skater.controlTime = 0;
  }

  function updatePuck(dt) {
    const { puck } = match;
    puck.release = Math.max(0, puck.release - dt);
    if (puck.owner) {
      const carrier = puck.owner;
      const checker = outfield.find(skater => skater.team !== carrier.team && !skater.recovery
        && !carrier.recovery && gap(skater, carrier) < (skater.controlled ? 34 : 30)
        && (carrier.x - skater.x) * skater.vx + (carrier.y - skater.y) * skater.vy > 700);
      if (checker) takePossession(checker);
      puck.x = puck.owner.x + Math.cos(puck.owner.facing) * 17;
      puck.y = puck.owner.y + Math.sin(puck.owner.facing) * 17;
      keepInside(puck, 4);
      if (carrier.controlled) carrier.controlTime += dt;
      return;
    }

    const previousX = puck.x;
    puck.x += puck.vx * dt;
    puck.y += puck.vy * dt;
    const speed = Math.hypot(puck.vx, puck.vy);
    for (const goalie of match.skaters.filter(skater => skater.goalie)) {
      if (speed < 25 || gap(goalie, puck) > 19 || (goalie.team === 0 ? puck.vx >= 0 : puck.vx <= 0)) continue;
      puck.vx = (goalie.team === 0 ? 1 : -1) * Math.max(155, Math.abs(puck.vx) * .72);
      puck.vy += (puck.y < ICE.centerY ? -1 : 1) * 115;
      puck.release = .15;
      return;
    }

    if (Math.abs(puck.y - ICE.centerY) < ICE.mouth - 5) {
      if (previousX >= ICE.goalLeft && puck.x < ICE.goalLeft) scoreGoal(1);
      else if (previousX <= ICE.goalRight && puck.x > ICE.goalRight) scoreGoal(0);
      if (match.faceoff) return;
    }

    const x = puck.x;
    const y = puck.y;
    keepInside(puck, 4);
    const contact = Math.hypot(puck.x - x, puck.y - y);
    if (contact > .001) {
      const nx = (puck.x - x) / contact;
      const ny = (puck.y - y) / contact;
      const incoming = puck.vx * nx + puck.vy * ny;
      if (incoming < 0) {
        puck.vx -= incoming * nx * 1.72;
        puck.vy -= incoming * ny * 1.72;
      }
    }
    const glide = Math.exp(-dt * 1.18);
    puck.vx *= glide;
    puck.vy *= glide;

    if (puck.release > 0) return;
    let nearest = null;
    let distance = Infinity;
    for (const skater of outfield) {
      const reach = (skater.controlled ? 25 : 18) - (speed > 315 ? 5 : 0);
      const approach = gap(skater, puck);
      if (approach <= reach && approach < distance) {
        nearest = skater;
        distance = approach;
      }
    }
    if (nearest) takePossession(nearest);
  }

  function scoreGoal(team) {
    match.score[team]++;
    match.lastGoal = team;
    match.faceoff = 1.4;
    match.puck.vx = match.puck.vy = 0;
  }

  function releasePuck(skater, x, y, power) {
    const angle = Math.atan2(y - skater.y, x - skater.x);
    const { puck } = match;
    skater.facing = angle;
    Object.assign(puck, {
      owner: null, x: skater.x + Math.cos(angle) * 20, y: skater.y + Math.sin(angle) * 20,
      vx: Math.cos(angle) * power, vy: Math.sin(angle) * power, release: .15,
    });
  }

  function takeShot(skater) {
    const goalie = match.skaters.find(actor => actor.goalie && actor.team !== skater.team);
    const goal = skater.team ? ICE.goalLeft : ICE.goalRight;
    const aim = ICE.centerY + (goalie.y > ICE.centerY ? -29 : 29);
    releasePuck(skater, goal, aim, skater.controlled ? 790 : 690);
  }

  function shoot() {
    if (match.faceoff || match.ended || match.puck.owner !== match.player) return;
    takeShot(match.player);
  }

  function pass() {
    if (match.faceoff || match.ended || match.puck.owner !== match.player) return;
    const direction = match.playerTeam === 0 ? 1 : -1;
    const options = outfield.filter(skater => skater.team === match.playerTeam && !skater.controlled);
    const value = skater => gap(skater, match.player) - (skater.x - match.player.x) * direction * .5;
    const recipient = options.sort((a, b) => value(a) - value(b))[0];
    releasePuck(match.player, recipient.x + recipient.vx * .16, recipient.y + recipient.vy * .16, 446);
  }

  return { match, tick, nearby, shoot, pass };
}

function moveToward(skater, x, y, dt, speed) {
  const dx = x - skater.x;
  const dy = y - skater.y;
  const distance = Math.max(22, Math.hypot(dx, dy));
  move(skater, dx / distance, dy / distance, dt, speed);
}

function move(skater, x, y, dt, speed) {
  const ratio = Math.max(1, Math.hypot(x, y));
  const response = 1 - Math.exp(-dt * 9);
  skater.vx += (x / ratio * speed - skater.vx) * response;
  skater.vy += (y / ratio * speed - skater.vy) * response;
  skater.x += skater.vx * dt;
  skater.y += skater.vy * dt;
  if (Math.hypot(skater.vx, skater.vy) > 16 && !skater.goalie) skater.facing = Math.atan2(skater.vy, skater.vx);
  keepInside(skater, 13);
}

function keepInside(point, padding) {
  const { left, right, top, bottom, corner } = ICE;
  point.x = clamp(point.x, left + padding, right - padding);
  point.y = clamp(point.y, top + padding, bottom - padding);
  const x = clamp(point.x, left + corner, right - corner);
  const y = clamp(point.y, top + corner, bottom - corner);
  const distance = Math.hypot(point.x - x, point.y - y);
  if (distance > corner - padding) {
    const ratio = (corner - padding) / distance;
    point.x = x + (point.x - x) * ratio;
    point.y = y + (point.y - y) * ratio;
  }
}
