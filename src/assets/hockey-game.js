export const ICE = {
  width: 960, height: 540, left: 32, right: 928, top: 90, bottom: 510,
  centerX: 480, centerY: 300, corner: 58, goalLeft: 94, goalRight: 866,
  blueLeft: 325, blueRight: 635, mouth: 42, goalDepth: 26, goalCorner: 10, postRadius: 2, puckRadius: 4,
};

function goalCorner(y, startAngle) {
  const radius = ICE.goalCorner;
  return Array.from({ length: 5 }, (_, index) => {
    const angle = startAngle + index * Math.PI / 8;
    return [ICE.goalDepth - radius + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  });
}

export const GOAL_FRAME = [
  [0, -ICE.mouth],
  ...goalCorner(-ICE.mouth + ICE.goalCorner, -Math.PI / 2),
  ...goalCorner(ICE.mouth - ICE.goalCorner, 0),
  [0, ICE.mouth],
];

const SKATER_RADIUS = 13;
const GOALIE_STANDOFF = SKATER_RADIUS + ICE.postRadius + 1;

const goalColliders = [[ICE.goalLeft, -1], [ICE.goalRight, 1]].map(([line, direction]) => {
  const vertices = GOAL_FRAME.map(([depth, y]) => ({ x: line + depth * direction, y: ICE.centerY + y }));
  const rails = vertices.slice(0, -1).map((start, index) => {
    const end = vertices[index + 1];
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    return { start, length, tx: (end.x - start.x) / length, ty: (end.y - start.y) / length };
  });
  const back = line + ICE.goalDepth * direction;
  const left = Math.min(line, back);
  const right = Math.max(line, back);
  const pathClearance = GOALIE_STANDOFF + 3;
  const skaterRails = [...rails, { start: vertices[0], length: ICE.mouth * 2, tx: 0, ty: 1 }];
  const waypoints = [left - pathClearance, right + pathClearance].flatMap(x =>
    [-1, 1].map(side => ({ x, y: ICE.centerY + side * (ICE.mouth + pathClearance) })),
  );
  return { vertices, rails, skaterRails, waypoints, left, right };
});

export const HOCKEY_TEAMS = [
  { name: "Montréal Canadiens", short: "MTL", jersey: "#a9243b", trim: "#284575", helmet: "#223957" },
  { name: "San Jose Sharks", short: "SJS", jersey: "#007a79", trim: "#152e38", helmet: "#172f35" },
];

const PERIOD_TIME = 60;
const OVERTIME_TIME = 30;
const MINOR_TIME = 8;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const stickPosition = skater => ({
  x: skater.x + Math.cos(skater.facing) * 16,
  y: skater.y + Math.sin(skater.facing) * 16,
});
const rinkCenter = { x: ICE.centerX, y: ICE.centerY };
const lineup = [
  [448, 300], [365, 208], [365, 392], [245, 246], [245, 354], [ICE.goalLeft + GOALIE_STANDOFF, 300],
];

export function createHockeyMatch(random = Math.random, onEvent) {
  const playerTeam = random() < .5 ? 0 : 1;
  const match = {
    playerTeam, skaters: [], benches: [], score: [0, 0], puck: {},
    period: 1, remaining: PERIOD_TIME, faceoff: 1, ended: false,
    message: "Period 1 · Centre ice faceoff", penalties: [], delayedPenalty: null,
    offside: null, icing: null, shootout: null, elapsed: 0, looseUntil: 0, tactic: null,
  };

  let skill = 0;
  for (const team of [0, 1]) {
    lineup.forEach((_, role) => {
      const controlled = team === playerTeam && role === 0;
      const skater = {
        team, role, controlled, goalie: role === 5, active: true,
        skill: controlled ? null : skill++, number: role === 5 ? 30 : 11 + role * 3,
      };
      match.skaters.push(skater);
      if (controlled) match.player = skater;
    });
  }
  for (const [index, x] of [360, 412, 548, 600].entries()) {
    match.benches.push({ x, y: 71, team: Number(index > 1), skill: skill++, number: 31 + index });
  }

  const outfield = match.skaters.filter(skater => !skater.goalie);
  const goalies = match.skaters.filter(skater => skater.goalie);
  const startingSkater = match.player;
  const nextTeamCheck = [0, 0];
  let dropAt = rinkCenter;
  let aim;
  let nextShootoutAttempt = false;
  let lastSkated = 0;
  let followingPass = false;
  prepareFaceoff(rinkCenter);

  function direction(team) {
    return (team === 0 ? 1 : -1) * (match.period % 2 === 1 || match.shootout ? 1 : -1);
  }

  const attackingGoal = team => direction(team) > 0 ? ICE.goalRight : ICE.goalLeft;
  const defendingGoal = team => attackingGoal(1 - team);
  const blue = team => direction(team) > 0 ? ICE.blueRight : ICE.blueLeft;
  const inZone = (point, team, margin = 0) => (point.x - blue(team)) * direction(team) > margin;
  const attackers = team => outfield.filter(skater => skater.active && skater.team === team);
  const otherGoalie = team => goalies[1 - team];
  const emit = (type, details) => onEvent?.({ type, ...details });
  const impactSound = (type, strength, x = match.puck.x) => emit(type, {
    strength, pan: clamp((x - ICE.centerX) / (ICE.right - ICE.centerX), -1, 1),
  });

  function assignControl(skater) {
    const previous = match.player;
    if (skater === previous) return;
    previous.controlled = false;
    previous.checkTime = 0;
    previous.checkTarget = null;
    // The starting skater makes the controlled skater’s card available on the ice.
    previous.skill = previous === startingSkater ? skater.skill : startingSkater.skill;
    startingSkater.skill = skater.skill;
    skater.skill = null;
    skater.controlled = true;
    skater.checkTime = 0;
    skater.checkTarget = null;
    match.player = skater;
    aim = undefined;
  }

  function updateStrength() {
    const left = [0, 1].map(team => match.penalties.filter(minor => minor.skater.team === team).length);
    for (const team of [0, 1]) {
      const skaters = outfield.filter(skater => skater.team === team);
      const count = match.period === 4
        ? 3 + Math.max(0, left[1 - team] - left[team])
        : 5 - left[team];
      const eligible = skaters.filter(skater => !match.penalties.some(minor => minor.skater === skater));
      if (team === playerTeam && !eligible.slice(0, count).includes(match.player)) assignControl(eligible[0]);
      for (const skater of skaters) {
        const slot = eligible.indexOf(skater);
        const onIce = slot >= 0 && slot < count;
        if (onIce && !skater.active) {
          Object.assign(skater, { x: ICE.centerX - direction(team) * 33, y: ICE.top + 14, vx: 0, vy: 0 });
        }
        skater.active = onIce;
      }
    }
  }

  function prepareFaceoff(spot, playerTakesDraw = true) {
    followingPass = false;
    const quickerTeam = playerTakesDraw ? null : Number(random() >= .5);
    const centers = [0, 1].map(team => team === playerTeam && playerTakesDraw ? match.player
      : match.skaters.find(skater => skater.team === team && skater.active && !skater.goalie && !skater.controlled));
    for (const skater of match.skaters) {
      const [x, y] = lineup[skater.role];
      const attack = direction(skater.team);
      const home = ICE.centerX + (x - ICE.centerX) * attack;
      const center = centers[skater.team];
      const winger = skater.controlled && !playerTakesDraw;
      const centerDepth = quickerTeam === skater.team ? 27 : 31;
      const formationX = clamp(home + (spot.x - ICE.centerX) * .53,
        ICE.goalLeft + GOALIE_STANDOFF, ICE.goalRight - GOALIE_STANDOFF);
      Object.assign(skater, {
        x: skater.goalie ? home : skater === center ? spot.x - attack * centerDepth
          : winger ? spot.x - attack * 70 : formationX,
        y: skater === center ? spot.y : winger ? spot.y + (spot.y > ICE.centerY ? -69 : 69)
          : y + (skater.goalie ? 0 : (spot.y - ICE.centerY) * .47),
        homeX: home, homeY: y, vx: 0, vy: 0, facing: attack > 0 ? 0 : Math.PI,
        recovery: 0, controlTime: 0, checkTime: 0, checkCooldown: 0, stagger: 0, lastRelease: -Infinity,
        checkTarget: null, tacticAt: 0,
      });
      keepInside(skater, SKATER_RADIUS);
    }
    Object.assign(match.puck, { ...spot, owner: null, vx: 0, vy: 0, release: 0, recipient: null, lastTeam: null, dump: null });
    match.icing = match.offside = null;
    match.looseUntil = 0;
    match.tactic = null;
  }

  function nearby() {
    let closest = null;
    let reach = 61;
    for (const skater of [...match.skaters, ...match.benches]) {
      if (skater.active === false || skater === match.player) continue;
      const distance = gap(match.player, skater);
      if (distance >= reach) continue;
      closest = skater;
      reach = distance;
    }
    return closest;
  }

  function whistle(message, spot, delay = 1.45) {
    followingPass = false;
    if (match.delayedPenalty) {
      const { skater, reason, location } = match.delayedPenalty;
      match.delayedPenalty = null;
      match.penalties.push({ skater, remaining: MINOR_TIME });
      updateStrength();
      message = `${HOCKEY_TEAMS[skater.team].short} minor · ${reason}`;
      spot = endDot(skater.team, location.y);
    }
    match.faceoff = delay;
    match.message = message;
    match.puck.vx = match.puck.vy = 0;
    dropAt = spot;
    emit("whistle");
  }

  const endDot = (defendingTeam, y) => ({
    x: direction(defendingTeam) > 0 ? 208 : 752, y: y < ICE.centerY ? 188 : 412,
  });
  const neutralDot = (team, y) => ({
    x: blue(team) - direction(team) * 25, y: y < ICE.centerY ? 188 : 412,
  });

  function advancePeriod() {
    aim = undefined;
    if (match.period < 3) {
      match.period++;
      match.remaining = PERIOD_TIME;
      whistle(`Period ${match.period} · Teams change ends`, rinkCenter, 2);
    } else if (match.score[0] !== match.score[1]) {
      finish();
    } else if (match.period === 3) {
      match.period = 4;
      match.remaining = OVERTIME_TIME;
      updateStrength();
      whistle("Overtime · 3-on-3 at even strength", rinkCenter, 2);
    } else {
      match.shootout = { attempts: [[], []], team: 0, time: 0 };
      nextShootoutAttempt = true;
      match.message = "Shootout · Three rounds";
      match.faceoff = 1.9;
      emit("whistle");
    }
  }

  function finish(winner) {
    match.ended = true;
    match.faceoff = 0;
    match.message = winner === undefined ? "Final score" : `${HOCKEY_TEAMS[winner].short} wins the shootout`;
    emit("whistle");
  }

  function startAttempt() {
    aim = undefined;
    followingPass = false;
    const { shootout } = match;
    for (const skater of match.skaters) skater.active = false;
    const shooter = shootout.team === playerTeam ? match.player : outfield.find(skater => skater.team === shootout.team);
    const goalie = otherGoalie(shootout.team);
    const attack = direction(shootout.team);
    Object.assign(shooter, {
      x: ICE.centerX, y: ICE.centerY, vx: 0, vy: 0, active: true,
      facing: attack > 0 ? 0 : Math.PI, checkTime: 0, stagger: 0,
    });
    Object.assign(goalie, { x: defendingGoal(goalie.team) - attack * GOALIE_STANDOFF, y: ICE.centerY, vx: 0, vy: 0, active: true });
    Object.assign(match.puck, {
      x: shooter.x, y: shooter.y, owner: shooter, vx: 0, vy: 0, recipient: null, lastTeam: shootout.team, dump: null,
    });
    match.icing = match.offside = null;
    match.looseUntil = 0;
    Object.assign(shootout, { shooter, time: 7, released: false });
    const round = Math.floor((shootout.attempts[0].length + shootout.attempts[1].length) / 2) + 1;
    match.message = `Shootout round ${round} · ${shootout.team === playerTeam ? "Skate in and aim" : "Opponent shooting"}`;
    nextShootoutAttempt = false;
  }

  function recordAttempt(scored) {
    const { shootout } = match;
    const team = shootout.team;
    const attempts = shootout.attempts;
    attempts[team].push(scored);
    if (scored) emit("goal", { team });
    const scores = attempts.map(results => results.filter(Boolean).length);
    const tiedAttempts = attempts[0].length === attempts[1].length;
    const winner = scores[0] > scores[1] ? 0 : 1;
    const clinched = scores[winner] > scores[1 - winner] + Math.max(0, 3 - attempts[1 - winner].length);
    if ((tiedAttempts && attempts[0].length >= 3 && scores[0] !== scores[1]) || (attempts[winner].length <= 3 && clinched)) {
      match.score[winner]++;
      finish(winner);
      return;
    }
    shootout.team = 1 - team;
    nextShootoutAttempt = true;
    match.faceoff = 1.2;
    match.message = scored ? `${HOCKEY_TEAMS[team].short} scores` : `${HOCKEY_TEAMS[team].short} misses`;
    emit("whistle");
  }

  function tickShootout(dt, input) {
    const { shootout, puck } = match;
    const { shooter, team } = shootout;
    shootout.time -= dt;
    if (shootout.time <= 0) return recordAttempt(false);
    const attack = direction(team);
    if (!shootout.released) {
      if (shooter.controlled) move(shooter, Math.max(0, input.x * attack) * attack, input.y, dt, 238);
      else {
        const lane = shootout.attempts[team].length % 2 ? -1 : 1;
        moveToward(shooter, attackingGoal(team), ICE.centerY + lane * 62, dt, 186);
        if (Math.abs(attackingGoal(team) - shooter.x) < 151) takeShot(shooter);
      }
      if ((attackingGoal(team) - shooter.x) * attack < 14) return recordAttempt(false);
    }
    moveGoalie(otherGoalie(team), puck, dt);
    const result = updatePuck(dt);
    if (shootout.released && result !== "goal" && (puck.vx * attack <= 0 || Math.hypot(puck.vx, puck.vy) < 44)) recordAttempt(false);
  }

  function tick(dt, input) {
    if (match.ended) return;
    match.elapsed += dt;
    if (Math.hypot(input.x, input.y) > .2) lastSkated = match.elapsed;
    if (match.faceoff > 0) {
      match.faceoff = Math.max(0, match.faceoff - dt);
      if (!match.faceoff) {
        if (nextShootoutAttempt) startAttempt();
        else {
          prepareFaceoff(dropAt, input.x * direction(playerTeam) > .15);
          match.message = "";
        }
      }
      return;
    }
    if (match.shootout) return tickShootout(dt, input);

    match.remaining = Math.max(0, match.remaining - dt);
    if (!match.remaining) return advancePeriod();
    for (const skater of match.skaters) {
      skater.recovery = Math.max(0, skater.recovery - dt);
      skater.checkCooldown = Math.max(0, skater.checkCooldown - dt);
      skater.stagger = Math.max(0, skater.stagger - dt);
    }
    for (const penalty of match.penalties) penalty.remaining -= dt;
    if (match.penalties.some(minor => minor.remaining <= 0)) {
      match.penalties = match.penalties.filter(minor => minor.remaining > 0);
      updateStrength();
    }

    const { puck, player } = match;
    if (!moveDuringContact(player, dt)) move(player, input.x, input.y, dt, 245);
    const carrier = puck.owner;
    const recipient = puck.recipient?.active ? puck.recipient : null;
    const dump = puck.dump;
    const source = carrier ?? puck;
    const lookAhead = carrier ? .09 : .23;
    const target = {
      x: clamp(source.x + source.vx * lookAhead, ICE.left + 15, ICE.right - 15),
      y: clamp(source.y + source.vy * lookAhead, ICE.top + 15, ICE.bottom - 15),
    };
    for (const team of [0, 1]) {
      const bots = attackers(team).filter(skater => !skater.controlled);
      const chaseTarget = dump?.team === team && !inZone(puck, team) ? dump.corner : target;
      const pressure = bots.filter(skater => skater !== carrier && !skater.stagger && skater.recovery < .7)
        .sort((a, b) => gap(a, chaseTarget) - gap(b, chaseTarget));
      const screen = carrier?.team === team && inZone(puck, team)
        ? nearestTo(bots.filter(skater => skater !== carrier && !skater.stagger && skater.role < 3), netFront(team, target.y))
        : null;
      const play = { carrier, recipient, target, dump, screen };
      for (const skater of bots) skateBot(skater, play, pressure, dt);
    }
    for (const goalie of goalies) moveGoalie(goalie, puck, dt);
    for (const skater of outfield) {
      if (match.faceoff) break;
      if (!skater.active || !skater.checkTime) continue;
      resolveBodyCheck(skater);
      skater.checkTime = Math.max(0, skater.checkTime - dt);
      if (!skater.checkTime) skater.checkTarget = null;
    }
    separateSkaters();
    if (!match.faceoff) updatePuck(dt);
  }

  function skateBot(skater, play, pressure, dt) {
    if (moveDuringContact(skater, dt)) return;
    const { puck } = match;
    const { carrier, recipient, target, dump, screen } = play;
    const { team } = skater;
    const attack = direction(team);
    const advancing = (carrier ?? recipient ?? dump)?.team === team;
    const checking = !advancing && !carrier?.goalie;
    const clearing = match.offside === team || (!inZone(puck, team) && !inZone(target, team));

    if (skater === carrier && skater === puck.owner) {
      skater.controlTime += dt;
      const nearest = nearestTo(attackers(1 - team), skater);
      const danger = gap(nearest, skater) < 89;
      const lane = nearest.y < skater.y ? 1 : -1;
      const goal = attackingGoal(team);
      const depth = (goal - skater.x) * attack;
      if (depth > 26 && depth < 205 && skater.controlTime > .25 && match.offside !== team
        && clearLane(skater, { x: goal, y: ICE.centerY + lane * 28 }) > 17) {
        takeShot(skater);
        return;
      }
      if (tryZonePlay(skater, gap(nearest, skater))) return;
      if ((danger || depth > 210) && skater.controlTime > (danger ? .23 : .48)
        && tryPass(skater, null, danger ? { minClearance: 29 } : { minClearance: 47, minAdvance: 94 })) return;
      const ahead = depth < 38 ? goal - attack * 115 : skater.x + attack * Math.min(130, depth - 22);
      const y = clamp((skater.y + ICE.centerY + lane * (danger ? 188 : 62)) / 2, ICE.top + 27, ICE.bottom - 27);
      moveToward(skater, ahead, y, dt, 211);
      return;
    }

    const chasingDump = dump?.team === team && pressure[0] === skater;
    if ((recipient === skater || chasingDump || (checking && pressure[0] === skater)) && match.offside !== team) {
      const destination = chasingDump && !inZone(puck, team) ? dump.corner : target;
      const waiting = advancing && !inZone(puck, team) && inZone(destination, team);
      moveToward(skater, waiting ? blue(team) - attack * 19 : destination.x, destination.y, dt, 233);
      if (checking && carrier && puck.owner === carrier && tryBotCheck(skater, carrier, dt)) return;
      if (carrier && puck.owner === carrier && gap(skater, carrier) < 53 && !skater.recovery && !carrier.recovery
        && random() < dt * 3.8) pokeAt(skater, carrier);
      return;
    }

    if (skater === screen && match.offside !== team) {
      const slot = netFront(team, target.y);
      moveToward(skater, slot.x, slot.y, dt, 190);
      return;
    }

    const wing = skater.role % 2 ? -1 : 1;
    const defense = skater.role >= 3;
    let x;
    let y;
    if (advancing) {
      x = target.x + attack * (defense ? -127 : 105);
      y = defense ? ICE.centerY + wing * 94 : ICE.centerY + wing * 144;
    } else if (checking && pressure[1] === skater && !defense) {
      x = target.x - attack * 74;
      y = (target.y + ICE.centerY + wing * 76) / 2;
    } else {
      x = clamp(target.x - attack * (defense ? 157 : 96), ICE.left + 119, ICE.right - 119);
      y = ICE.centerY + wing * (defense ? 90 : 153) + (target.y - ICE.centerY) * .19;
    }
    if (clearing && (x - blue(team)) * attack > -21) x = blue(team) - attack * 21;
    moveToward(skater, x, y, dt, advancing ? 205 : 201);
  }

  function netFront(team, puckY) {
    return { x: attackingGoal(team) - direction(team) * 63, y: ICE.centerY + (puckY < ICE.centerY ? 13 : -13) };
  }

  function tryZonePlay(skater, pressure) {
    const { puck } = match;
    const { team } = skater;
    const attack = direction(team);
    const approach = (blue(team) - puck.x) * attack;
    if (skater.controlTime < .27 || match.elapsed < skater.tacticAt || approach < 8 || match.offside === team) return false;
    const shortHanded = attackers(team).length < attackers(1 - team).length;
    const nearBlue = approach < 148;
    if (!nearBlue && (!shortHanded || pressure > 112)) return false;

    skater.tacticAt = match.elapsed + .54;
    const choice = random();
    if (nearBlue && choice < .69 && tryPass(skater, null, { zoneEntry: true, minClearance: 28 })) {
      match.tactic = { team, label: "Blue-line entry pass", until: match.elapsed + 1.1 };
      return true;
    }
    if (choice < .36 || pressure > 132 || (!shortHanded && (puck.x - ICE.centerX) * attack < 9)) return false;

    const rivals = attackers(1 - team);
    const cornerX = attackingGoal(team) + attack * 38;
    const corners = [ICE.top + 42, ICE.bottom - 42].map(y => ({ x: cornerX, y }));
    const space = corners.map(corner => gap(nearestTo(rivals, corner), corner));
    const corner = corners[space[0] - space[1] + (random() - .5) * 89 > 0 ? 0 : 1];
    const power = clamp(gap(puck, corner) * 1.02 + 250, 540, 765);
    releasePuck(skater, corner, power);
    puck.dump = { team, corner };
    match.tactic = { team, label: shortHanded ? "Clears the zone" : "Dump and chase", until: match.elapsed + 1.4 };
    return true;
  }

  function moveGoalie(goalie, puck, dt) {
    const attack = direction(goalie.team);
    const goal = defendingGoal(goalie.team);
    const towardGoal = puck.vx * attack < -120 && !puck.owner;
    const arrival = (goal - puck.x) / puck.vx;
    const screened = towardGoal && attackers(1 - goalie.team).some(skater => {
      const fraction = (skater.x - goalie.x) / (puck.x - goalie.x);
      return fraction > .08 && fraction < .86 && Math.abs(skater.x - goal) < 122
        && Math.abs(skater.y - (goalie.y + (puck.y - goalie.y) * fraction)) < 17;
    });
    const projected = towardGoal && arrival > 0 && arrival < .48
      ? puck.y + puck.vy * arrival * (screened ? .19 : .48) : puck.y;
    const y = ICE.centerY + clamp((projected - ICE.centerY) * .78, -ICE.mouth + 11, ICE.mouth - 11);
    const depth = Math.abs(puck.x - goal) < 148 && puck.owner ? 26 : GOALIE_STANDOFF;
    moveToward(goalie, goal + attack * depth, y, dt, towardGoal ? (screened ? 97 : 122) : 146);
  }

  function separateSkaters() {
    const lineup = match.skaters.filter(skater => skater.active);
    for (let index = 0; index < lineup.length; index++) {
      const first = lineup[index];
      for (let next = index + 1; next < lineup.length; next++) {
        const second = lineup[next];
        const distance = gap(first, second);
        if (distance <= .01 || distance >= 28) continue;
        const offset = (28 - distance) / (2 * distance);
        const dx = (second.x - first.x) * offset;
        const dy = (second.y - first.y) * offset;
        moveSkaterTo(first, first.x - dx, first.y - dy);
        moveSkaterTo(second, second.x + dx, second.y + dy);
      }
    }
  }

  function gainPuck(skater) {
    const { puck } = match;
    if (match.offside === skater.team) {
      whistle(`${HOCKEY_TEAMS[skater.team].short} offside`, neutralDot(skater.team, puck.y));
      return;
    }
    if (match.delayedPenalty?.skater.team === skater.team) {
      whistle("", rinkCenter);
      return;
    }
    if (puck.owner) puck.owner.recovery = 1.25;
    impactSound("stick", clamp(Math.hypot(puck.vx, puck.vy) / 745, .16, .64));
    Object.assign(puck, { owner: skater, recipient: null, lastTeam: skater.team, dump: null });
    const changeSkater = followingPass && skater.team === playerTeam;
    followingPass = false;
    if (changeSkater) assignControl(skater);
    skater.recovery = .38;
    skater.controlTime = 0;
    skater.tacticAt = match.elapsed + .28;
    match.icing = null;
    if (match.offside !== skater.team) match.offside = null;
  }

  function checkOffside(previousX) {
    const { puck } = match;
    if (match.offside !== null && (!inZone(puck, match.offside) || !attackers(match.offside).some(skater => inZone(skater, match.offside, 5)))) {
      match.offside = null;
    }
    const team = puck.lastTeam;
    if (team == null || !inZone(puck, team, 3) || inZone({ x: previousX }, team, 3)) return false;
    if (!attackers(team).some(skater => skater !== puck.owner && inZone(skater, team, 6))) return false;
    match.offside = team;
    if (!puck.owner) return false;
    whistle(`${HOCKEY_TEAMS[team].short} offside`, neutralDot(team, puck.y));
    return true;
  }

  function clipPuckToFrame(previousX, previousY) {
    const { puck } = match;
    const contact = goalFrameContact(previousX, previousY, puck.x, puck.y);
    if (contact) {
      puck.x = previousX + (puck.x - previousX) * contact.fraction + contact.nx * .02;
      puck.y = previousY + (puck.y - previousY) * contact.fraction + contact.ny * .02;
    }
    return contact;
  }

  function reboundFromFrame(contact) {
    const { puck } = match;
    const incoming = puck.vx * contact.nx + puck.vy * contact.ny;
    puck.vx -= incoming * contact.nx * 1.72;
    puck.vy -= incoming * contact.ny * 1.72;
    puck.recipient = null;
    if (incoming < -30) impactSound("boards", Math.min(1, -incoming / 620));
  }

  function updatePuck(dt) {
    const { puck } = match;
    const previousX = puck.x;
    const previousY = puck.y;
    puck.release = Math.max(0, puck.release - dt);
    if (puck.owner) {
      const carrier = puck.owner;
      if (!match.shootout) {
        const checker = attackers(1 - carrier.team).find(skater => !skater.checkCooldown && !skater.stagger
          && !skater.recovery && !carrier.recovery
          && gap(skater, carrier) < 30 && (carrier.x - skater.x) * skater.vx + (carrier.y - skater.y) * skater.vy > 1650);
        if (checker) gainPuck(checker);
        if (match.faceoff) return;
      }
      Object.assign(puck, stickPosition(puck.owner));
      const dx = puck.x - previousX;
      const dy = puck.y - previousY;
      const contact = clipPuckToFrame(previousX, previousY);
      if (contact) {
        const rate = Math.min(1 / dt, 245 / Math.hypot(dx, dy));
        Object.assign(puck, { owner: null, vx: dx * rate, vy: dy * rate, release: .18 });
        reboundFromFrame(contact);
      }
      keepInside(puck, ICE.puckRadius);
      if (!match.shootout) checkOffside(previousX);
      return;
    }

    puck.x += puck.vx * dt;
    puck.y += puck.vy * dt;
    const frameContact = clipPuckToFrame(previousX, previousY);
    const speed = Math.hypot(puck.vx, puck.vy);
    if (!match.shootout && checkOffside(previousX)) return;
    for (const goalie of goalies) {
      if (frameContact || !goalie.active || gap(goalie, puck) > 18 || puck.vx * direction(goalie.team) >= 0) continue;
      match.icing = null;
      followingPass = false;
      impactSound("stick", clamp(speed / 820, .2, .7));
      if (!match.shootout && speed < 330) {
        whistle("Goalie covers the puck", endDot(goalie.team, puck.y));
        return;
      }
      puck.vx = direction(goalie.team) * Math.max(168, Math.abs(puck.vx) * .63);
      const wide = random() < .76;
      puck.vy = (puck.y < ICE.centerY ? -1 : 1) * (wide ? 112 + random() * 96 : -35 - random() * 62);
      puck.release = .13;
      puck.recipient = null;
      puck.dump = null;
      puck.lastTeam = goalie.team;
      return;
    }

    for (const team of [0, 1]) {
      const line = attackingGoal(team);
      const attack = direction(team);
      if ((previousX - line) * attack > ICE.puckRadius || (puck.x - line) * attack <= ICE.puckRadius) continue;
      const atLine = (line + attack * ICE.puckRadius - previousX) / (puck.x - previousX);
      const y = previousY + (puck.y - previousY) * atLine;
      if (Math.abs(y - ICE.centerY) < ICE.mouth - 5) {
        scoreGoal(team);
        return "goal";
      }
      if (match.icing === team) {
        const race = { x: line - attack * 110, y: clamp(y, ICE.top + 25, ICE.bottom - 25) };
        if (gap(nearestTo(attackers(1 - team), race), race) <= gap(nearestTo(attackers(team), race), race) + 12) {
          whistle(`${HOCKEY_TEAMS[team].short} icing`, endDot(team, y));
          return;
        }
        match.icing = null;
      }
    }

    if (frameContact) reboundFromFrame(frameContact);
    const x = puck.x;
    const y = puck.y;
    keepInside(puck, ICE.puckRadius);
    const contact = Math.hypot(puck.x - x, puck.y - y);
    if (contact > .001) {
      const nx = (puck.x - x) / contact;
      const ny = (puck.y - y) / contact;
      const incoming = puck.vx * nx + puck.vy * ny;
      if (incoming < 0) {
        puck.vx -= incoming * nx * 1.76;
        puck.vy -= incoming * ny * 1.76;
        puck.recipient = null;
        if (incoming < -48) impactSound("boards", Math.min(1, -incoming / 620));
      }
    }
    const friction = Math.exp(-dt * .74);
    puck.vx *= friction;
    puck.vy *= friction;

    if (match.shootout || puck.release > 0) return;
    const pickup = nearestTo(outfield.filter(skater => {
      const reach = skater === puck.recipient ? 30 : speed > 360 ? 13 : 22;
      if (!skater.active || skater.stagger || skater.checkTime || gap(skater, puck) >= reach) return false;
      const stick = stickPosition(skater);
      return !goalFrameContact(puck.x, puck.y, stick.x, stick.y);
    }), puck);
    if (pickup) gainPuck(pickup);
  }

  function scoreGoal(team) {
    if (match.shootout) return recordAttempt(true);
    if (match.offside === team) {
      whistle(`${HOCKEY_TEAMS[team].short} offside · No goal`, neutralDot(team, match.puck.y));
      return;
    }
    match.score[team]++;
    emit("goal", { team });
    const shortHanded = attackers(1 - team).length < attackers(team).length;
    const minor = match.penalties.find(entry => entry.skater.team !== team);
    if (shortHanded && minor) {
      match.penalties = match.penalties.filter(entry => entry !== minor);
      updateStrength();
    } else if (match.delayedPenalty?.skater.team !== team) {
      match.delayedPenalty = null;
    }
    if (match.period === 4) return finish();
    whistle(`${HOCKEY_TEAMS[team].short} scores!`, rinkCenter);
  }

  function releasePuck(skater, target, power, recipient = null) {
    const { puck } = match;
    followingPass = skater.controlled && Boolean(recipient);
    const angle = Math.atan2(target.y - puck.y, target.x - puck.x);
    skater.facing = angle;
    skater.lastRelease = match.elapsed;
    Object.assign(puck, {
      owner: null,
      vx: Math.cos(angle) * power, vy: Math.sin(angle) * power, release: .065,
      lastTeam: skater.team, recipient, dump: null,
    });
    impactSound("stick", Math.min(1, power / 860));
    if (match.shootout) {
      match.shootout.released = true;
      return;
    }
    match.icing = (puck.x - ICE.centerX) * direction(skater.team) < -4 && puck.vx * direction(skater.team) > 0
      && attackers(skater.team).length >= attackers(1 - skater.team).length ? skater.team : null;
  }

  function takeShot(skater) {
    const goalie = otherGoalie(skater.team);
    const side = goalie.y > ICE.centerY ? -1 : 1;
    releasePuck(skater, { x: attackingGoal(skater.team), y: ICE.centerY + side * (25 + random() * 8) }, 765);
  }

  function clearLane(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    let clearance = 100;
    for (const rival of attackers(1 - from.team)) {
      const fraction = ((rival.x - from.x) * dx + (rival.y - from.y) * dy) / Math.max(1, dx * dx + dy * dy);
      if (fraction < 0 || fraction > 1.07) continue;
      clearance = Math.min(clearance, Math.hypot(from.x + dx * fraction - rival.x, from.y + dy * fraction - rival.y));
    }
    return clearance;
  }

  function chooseReceiver(skater, target, { minAdvance = -Infinity, minClearance = 0, zoneEntry = false } = {}) {
    let best;
    let max = -Infinity;
    const attack = direction(skater.team);
    for (const teammate of attackers(skater.team)) {
      if (teammate === skater) continue;
      const distance = gap(teammate, skater);
      const flight = clamp(distance / 625, .1, .42);
      const lead = { x: teammate.x + teammate.vx * flight, y: teammate.y + teammate.vy * flight };
      if (zoneEntry) {
        const fromLine = (blue(skater.team) - teammate.x) * attack;
        if (fromLine < 7 || fromLine > 90 || Math.abs(teammate.y - skater.y) < 28) continue;
        lead.x = blue(skater.team) + attack * 44;
      }
      keepInside(lead, SKATER_RADIUS);
      const ahead = (lead.x - skater.x) * attack;
      const enteringEarly = !inZone(match.puck, skater.team) && inZone(teammate, skater.team, 6);
      if (ahead < minAdvance || (!skater.controlled && (enteringEarly || unsafeBotPass(skater.team, lead)))) continue;
      const clearance = clearLane(skater, lead);
      if (clearance < minClearance) continue;
      const preferred = target ? Math.min(gap(lead, target), gap(teammate, target)) : 0;
      const stationaryPlayer = teammate.controlled && match.elapsed - lastSkated > 2;
      const value = clearance * (target ? .45 : 1.35) - distance * .2 + ahead * .28 - preferred * 1.8
        - Number(enteringEarly) * 97 - Number(stationaryPlayer) * 55;
      if (value <= max) continue;
      max = value;
      best = { teammate, lead };
    }
    return best;
  }

  function unsafeBotPass(team, lead) {
    const attack = direction(team);
    const { puck } = match;
    const travelX = (lead.x - puck.x) * attack;
    if (travelX >= 0) return false;
    const distanceFromOwnNet = (puck.x - defendingGoal(team)) * attack;
    if (distanceFromOwnNet < 150) return true;
    const crossing = (-distanceFromOwnNet - 4) / travelX;
    const y = puck.y + (lead.y - puck.y) * crossing;
    return Math.abs(y - ICE.centerY) < ICE.mouth + 12;
  }

  function tryPass(skater, target, constraints) {
    const best = chooseReceiver(skater, target, constraints);
    if (!best) return false;
    releasePuck(skater, best.lead, 630, best.teammate);
    return true;
  }

  function callMinor(skater, victim, reason) {
    if (match.delayedPenalty || match.penalties.filter(minor => minor.skater.team === skater.team).length >= 2) return;
    match.delayedPenalty = { skater, reason, location: { y: victim.y } };
    if (match.puck.owner?.team === skater.team || !match.puck.owner) whistle("", rinkCenter);
  }

  function bodyCheckFoul(victim, nx, ny) {
    if ((victim.x - ICE.left < 38 && nx < -.55) || (ICE.right - victim.x < 38 && nx > .55)
      || (victim.y - ICE.top < 38 && ny < -.55) || (ICE.bottom - victim.y < 38 && ny > .55)) return "Boarding";
    if (nx * Math.cos(victim.facing) + ny * Math.sin(victim.facing) > .72) return "Checking from behind";
    return null;
  }

  function startBodyCheck(skater, angle, target = null) {
    Object.assign(skater, {
      checkTime: .17, checkCooldown: target ? 3.4 : .85, checkTarget: target,
      checkX: Math.cos(angle), checkY: Math.sin(angle),
      vx: Math.cos(angle) * 290, vy: Math.sin(angle) * 290,
    });
  }

  function tryBotCheck(skater, carrier, dt) {
    if (carrier.goalie || carrier.stagger || carrier.recovery > .24 || skater.checkCooldown || skater.recovery
      || match.elapsed < nextTeamCheck[skater.team]) return false;
    const dx = carrier.x - skater.x;
    const dy = carrier.y - skater.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 33 || distance > 66) return false;
    const nx = dx / distance;
    const ny = dy / distance;
    const closing = (skater.vx - carrier.vx) * nx + (skater.vy - carrier.vy) * ny;
    if (closing < 70 || skater.vx * nx + skater.vy * ny < 62 || bodyCheckFoul(carrier, nx, ny)
      || goalFrameContact(skater.x, skater.y, carrier.x, carrier.y, true) || random() >= dt * 2.6) return false;

    startBodyCheck(skater, Math.atan2(dy + carrier.vy * .045, dx + carrier.vx * .045), carrier);
    nextTeamCheck[skater.team] = match.elapsed + 2.7 + random() * 1.8;
    return true;
  }

  function resolveBodyCheck(skater) {
    const victim = nearestTo(attackers(1 - skater.team).filter(candidate => {
      if (skater.checkTarget && (candidate !== skater.checkTarget || match.puck.owner !== candidate)) return false;
      const dx = candidate.x - skater.x;
      const dy = candidate.y - skater.y;
      const distance = Math.hypot(dx, dy);
      return distance > .01 && distance <= SKATER_RADIUS * 2 + 4
        && dx * skater.checkX + dy * skater.checkY > distance * .46
        && !goalFrameContact(skater.x, skater.y, candidate.x, candidate.y, true);
    }), skater);
    if (!victim) return;

    const { puck } = match;
    const distance = gap(skater, victim);
    const nx = (victim.x - skater.x) / distance;
    const ny = (victim.y - skater.y) / distance;
    const carriesPuck = puck.owner === victim;
    const foul = bodyCheckFoul(victim, nx, ny);

    skater.checkTime = 0;
    skater.checkTarget = null;
    skater.vx *= .54;
    skater.vy *= .54;
    if (!skater.controlled && foul) return;
    impactSound("check", .78, victim.x);
    if (!carriesPuck && match.elapsed - victim.lastRelease > .18) {
      callMinor(skater, victim, "Interference");
      return;
    }
    if (foul) {
      callMinor(skater, victim, foul);
      return;
    }

    if (carriesPuck) {
      Object.assign(puck, {
        owner: null, recipient: null, lastTeam: victim.team, release: .14, dump: null,
        vx: victim.vx * .43 + nx * 205, vy: victim.vy * .43 + ny * 205,
      });
      match.looseUntil = match.elapsed + .8;
    }
    victim.stagger = .3;
    victim.vx = victim.vx * .54 + nx * 176;
    victim.vy = victim.vy * .54 + ny * 176;
  }

  function pokeAt(skater, victim) {
    if (skater.recovery || skater.stagger || skater.checkTime || match.delayedPenalty) return;
    const distance = gap(skater, victim);
    if (distance > 58) return;
    const angle = Math.atan2(victim.y - skater.y, victim.x - skater.x);
    const facingTarget = Math.cos(angle - skater.facing);
    const fromBehind = Math.cos(angle - victim.facing) > .67;
    skater.recovery = .8;
    if (victim === match.puck.owner && !fromBehind && facingTarget > .12) {
      if (!victim.recovery) gainPuck(skater);
    } else if (facingTarget > .1 && (victim !== match.puck.owner || fromBehind) && (skater.controlled || random() < .55)) {
      callMinor(skater, victim, victim === match.puck.owner ? "Tripping" : "Interference");
    }
  }

  const aimPoint = () => aim ?? { x: attackingGoal(playerTeam), y: ICE.centerY };
  const hasPuck = () => !match.faceoff && !match.ended && match.puck.owner === match.player;
  function switchTarget() {
    if (match.faceoff || match.ended || match.shootout || hasPuck()) return null;
    const owner = match.puck.owner;
    if (owner?.team === playerTeam && owner.active && !owner.goalie && !owner.stagger) return owner;
    const nearest = nearestTo(attackers(playerTeam).filter(skater => !skater.stagger), match.puck);
    return nearest && nearest !== match.player ? nearest : null;
  }

  const canBodyCheck = () => match.player.active && !match.faceoff && !match.ended && !match.shootout
    && !match.player.checkCooldown && !match.player.stagger && !hasPuck();
  return {
    match, tick, nearby, aimPoint, canBodyCheck, switchTarget,
    setAim(target) { aim = target; },
    receiver() { return hasPuck() && !match.shootout ? chooseReceiver(match.player, aim)?.teammate : null; },
    shoot() {
      if (hasPuck()) releasePuck(match.player, aimPoint(), 838);
    },
    pass() {
      if (hasPuck() && !match.shootout) tryPass(match.player, aim);
    },
    switchSkater() {
      const next = switchTarget();
      if (next) assignControl(next);
    },
    bodyCheck(input = { x: 0, y: 0 }) {
      if (!canBodyCheck()) return;
      const skater = match.player;
      const angle = input.x || input.y ? Math.atan2(input.y, input.x) : skater.facing;
      startBodyCheck(skater, angle);
    },
    poke() {
      if (match.faceoff || match.ended || match.shootout || hasPuck()) return;
      const victim = nearestTo(attackers(1 - playerTeam), match.player);
      if (victim) pokeAt(match.player, victim);
    },
  };
}

function goalFrameContact(x, y, nextX, nextY, forSkater = false) {
  // The front of the cage is open for the puck.
  const radius = (forSkater ? SKATER_RADIUS : ICE.puckRadius) + ICE.postRadius;
  const dx = nextX - x;
  const dy = nextY - y;
  const travelSquared = dx * dx + dy * dy;
  if (!travelSquared || Math.min(y, nextY) > ICE.centerY + ICE.mouth + radius
    || Math.max(y, nextY) < ICE.centerY - ICE.mouth - radius) return null;

  let contact = null;
  let earliest = 1;
  for (const goal of goalColliders) {
    if (Math.min(x, nextX) > goal.right + radius || Math.max(x, nextX) < goal.left - radius) continue;
    for (const { start, length, tx, ty } of forSkater ? goal.skaterRails : goal.rails) {
      const distance = (y - start.y) * tx - (x - start.x) * ty;
      const approach = dy * tx - dx * ty;
      const side = Math.sign(distance);
      if (side * approach >= 0) continue;
      const fraction = (side * radius - distance) / approach;
      if (fraction < 0 || fraction > earliest) continue;
      const along = (x + dx * fraction - start.x) * tx + (y + dy * fraction - start.y) * ty;
      if (along < 0 || along > length) continue;
      earliest = fraction;
      contact = { fraction, nx: -ty * side, ny: tx * side, goal };
    }
    for (const vertex of goal.vertices) {
      const offsetX = x - vertex.x;
      const offsetY = y - vertex.y;
      const approach = offsetX * dx + offsetY * dy;
      if (approach >= 0) continue;
      const distance = offsetX * offsetX + offsetY * offsetY - radius * radius;
      const discriminant = approach * approach - travelSquared * distance;
      if (discriminant < 0) continue;
      const fraction = (-approach - Math.sqrt(discriminant)) / travelSquared;
      if (fraction < 0 || fraction > earliest) continue;
      earliest = fraction;
      contact = { fraction, nx: (offsetX + dx * fraction) / radius, ny: (offsetY + dy * fraction) / radius, goal };
    }
  }
  return contact;
}

function nearestTo(skaters, target) {
  let closest;
  let distance = Infinity;
  for (const skater of skaters) {
    const approach = gap(skater, target);
    if (approach >= distance) continue;
    closest = skater;
    distance = approach;
  }
  return closest;
}

function moveToward(skater, x, y, dt, speed) {
  const blocked = goalFrameContact(skater.x, skater.y, x, y, true);
  if (blocked) {
    let shortest = Infinity;
    let next;
    for (const waypoint of blocked.goal.waypoints) {
      const reach = gap(skater, waypoint);
      if (reach < 5 || goalFrameContact(skater.x, skater.y, waypoint.x, waypoint.y, true)) continue;
      const courseBlocked = goalFrameContact(waypoint.x, waypoint.y, x, y, true);
      const distance = reach + Math.hypot(waypoint.x - x, waypoint.y - y) + (courseBlocked ? ICE.mouth : 0);
      if (distance >= shortest) continue;
      shortest = distance;
      next = waypoint;
    }
    if (next) ({ x, y } = next);
  }
  const dx = x - skater.x;
  const dy = y - skater.y;
  const distance = Math.max(22, Math.hypot(dx, dy));
  move(skater, dx / distance, dy / distance, dt, speed);
}

function moveDuringContact(skater, dt) {
  if (skater.stagger) move(skater, 0, 0, dt, 0);
  else if (skater.checkTime) move(skater, skater.checkX, skater.checkY, dt, 325);
  else return false;
  return true;
}

function move(skater, x, y, dt, speed) {
  const ratio = Math.max(1, Math.hypot(x, y));
  const response = 1 - Math.exp(-dt * 9);
  skater.vx += (x / ratio * speed - skater.vx) * response;
  skater.vy += (y / ratio * speed - skater.vy) * response;
  moveSkaterTo(skater, skater.x + skater.vx * dt, skater.y + skater.vy * dt);
  if (Math.hypot(skater.vx, skater.vy) > 16 && !skater.goalie) skater.facing = Math.atan2(skater.vy, skater.vx);
}

function moveSkaterTo(skater, x, y) {
  let dx = x - skater.x;
  let dy = y - skater.y;
  for (let attempt = 0; attempt < 2; attempt++) {
    const contact = goalFrameContact(skater.x, skater.y, skater.x + dx, skater.y + dy, true);
    if (!contact) {
      skater.x += dx;
      skater.y += dy;
      break;
    }
    skater.x += dx * contact.fraction + contact.nx * .03;
    skater.y += dy * contact.fraction + contact.ny * .03;
    const inward = Math.min(0, skater.vx * contact.nx + skater.vy * contact.ny);
    skater.vx -= inward * contact.nx * 1.16;
    skater.vy -= inward * contact.ny * 1.16;
    const againstFrame = dx * contact.nx + dy * contact.ny;
    dx = (dx - againstFrame * contact.nx) * (1 - contact.fraction);
    dy = (dy - againstFrame * contact.ny) * (1 - contact.fraction);
  }
  keepInside(skater, SKATER_RADIUS);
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
