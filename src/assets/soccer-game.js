export const PITCH = {
  width: 1320, height: 880, left: 135, right: 1185, top: 100, bottom: 780,
  centerX: 660, centerY: 440, goalHalf: 36.6,
  penaltyDepth: 165, goalAreaDepth: 55, penaltySpot: 110, circleRadius: 91.5, cornerRadius: 10,
};

export const EDUCATION_MARKERS = [
  { x: 408, y: 202 }, { x: 912, y: 202 }, { x: 408, y: 678 }, { x: 912, y: 678 },
];

const soccerHalfDuration = 60;
const soccerLineup = [
  { band: "forward", x: 625, y: 440, number: 9 },
  { band: "forward", x: 601, y: 218, number: 11 },
  { band: "forward", x: 601, y: 662, number: 7 },
  { band: "midfield", x: 500, y: 310, number: 8 },
  { band: "midfield", x: 479, y: 440, number: 6 },
  { band: "midfield", x: 500, y: 570, number: 10 },
  { band: "defence", x: 369, y: 204, number: 3 },
  { band: "defence", x: 332, y: 357, number: 4 },
  { band: "defence", x: 332, y: 523, number: 5 },
  { band: "defence", x: 369, y: 676, number: 2 },
  { band: "goalkeeper", x: PITCH.left + 26, y: 440, number: 1 },
];
const soccerDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inRange = (value, min, max) => Math.max(min, Math.min(max, value));

export function createSoccerMatch(random = Math.random) {
  const match = {
    players: [], score: [0, 0], ball: {}, time: soccerHalfDuration, half: 1, pause: .8,
    status: "Kick-off", ended: false, phase: 0,
  };
  let restart;
  for (const team of [0, 1]) {
    soccerLineup.forEach(({ band, x, y, number }, role) => {
      const player = { team, role, band, number, startingX: x, startingY: y, keeper: band === "goalkeeper" };
      match.players.push(player);
      if (!team && role === 0) match.controlled = player;
    });
  }
  const outfield = match.players.filter(player => !player.keeper);
  const keepers = match.players.filter(player => player.keeper);
  const sides = [0, 1].map(team => outfield.filter(player => player.team === team));
  const attackDirection = team => (team ? -1 : 1) * (match.half === 1 ? 1 : -1);
  const soccerGoal = team => attackDirection(team) > 0 ? PITCH.right : PITCH.left;
  lineupSoccer(0, false);

  function lineupSoccer(team, withBall = true) {
    for (const player of match.players) {
      const direction = attackDirection(player.team);
      const homeX = direction > 0 ? player.startingX : PITCH.width - player.startingX;
      const homeY = direction > 0 ? player.startingY : PITCH.height - player.startingY;
      Object.assign(player, {
        x: homeX, homeX, y: homeY, homeY, vx: 0, vy: 0,
        facing: direction > 0 ? 0 : Math.PI, recover: 0, held: 0,
      });
    }
    const taker = sides[team][0];
    Object.assign(match.ball, { x: PITCH.centerX, y: PITCH.centerY, vx: 0, vy: 0, owner: null, lastTeam: team, release: 0, receiver: null, follow: false });
    if (withBall) {
      taker.x = PITCH.centerX - attackDirection(team) * 16;
      soccerPossession(taker);
      if (!team) match.controlled = taker;
    }
  }

  function closestSoccer(players, point, exclude) {
    let closest;
    let best = Infinity;
    for (const player of players) {
      if (player === exclude) continue;
      const distance = soccerDistance(player, point);
      if (distance >= best) continue;
      closest = player;
      best = distance;
    }
    return closest;
  }

  function soccerPossession(player) {
    const { follow, owner } = match.ball;
    if (owner && owner !== player) owner.recover = .67;
    Object.assign(match.ball, { owner: player, lastTeam: player.team, receiver: null, follow: false, vx: 0, vy: 0 });
    player.held = 0;
    player.recover = .62;
    player.wing = random() < .5 ? -1 : 1;
    if (follow && player.team === 0) match.controlled = player;
  }

  function releaseSoccer(player, point, speed, receiver = null) {
    const { ball } = match;
    const angle = Math.atan2(point.y - ball.y, point.x - ball.x);
    player.facing = angle;
    Object.assign(ball, {
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, owner: null, lastTeam: player.team, release: .085,
      receiver, follow: Boolean(receiver && player === match.controlled),
    });
  }

  function passSoccer(player, aim) {
    const target = closestSoccer(sides[player.team], aim, player);
    if (target) releaseSoccer(player, { x: target.x + target.vx * .17, y: target.y + target.vy * .17 }, 615, target);
  }

  function playSoccerBot(player, target, chaser, cover, dt) {
    const { ball } = match;
    const direction = attackDirection(player.team);
    if (ball.owner === player) {
      player.held += dt;
      const goal = soccerGoal(player.team);
      if (Math.abs(player.x - goal) < 172 && Math.abs(player.y - PITCH.centerY) < 155 && player.held > .34) {
        const keeper = keepers[1 - player.team];
        const side = keeper.y > PITCH.centerY ? -1 : 1;
        releaseSoccer(player, { x: goal, y: PITCH.centerY + side * (22 + random() * 13) }, 765 + random() * 47);
      } else if (player.held > .7 && player.band === "defence") {
        passSoccer(player, {
          x: player.x + direction * 178,
          y: PITCH.centerY + (player.y < PITCH.centerY ? -87 : 87),
        });
      } else {
        soccerMoveToward(player, player.x + direction * 174, PITCH.centerY + player.wing * 94, dt, 202);
      }
    } else if (player === ball.receiver || (player === chaser && ball.owner?.team !== player.team)) {
      soccerMoveToward(player, target.x, target.y, dt, 234);
    } else if (player === cover && ball.owner && ball.owner.team !== player.team) {
      const goalSide = target.x - direction * 74;
      soccerMoveToward(player, goalSide, target.y * .78 + PITCH.centerY * .22, dt, 193);
    } else {
      const possession = ball.owner?.team === player.team;
      const bandShift = player.band === "forward" ? 98 : player.band === "midfield" ? 63 : 31;
      const lineShift = (target.x - PITCH.centerX) * .46 + (possession ? direction * bandShift : 0);
      const x = inRange(player.homeX + lineShift, PITCH.left + 58, PITCH.right - 58);
      const widthShift = (target.y - PITCH.centerY) * (player.band === "defence" ? .24 : .16);
      soccerMoveToward(player, x, player.homeY + widthShift, dt, 187);
    }
  }

  function restartSoccer(team, x, y, label) {
    match.status = label;
    match.pause = .75;
    restart = () => {
      const player = closestSoccer(sides[team], { x, y });
      Object.assign(player, { x, y, vx: 0, vy: 0 });
      Object.assign(match.ball, { x, y, owner: null, receiver: null, follow: false });
      soccerPossession(player);
      if (!team) match.controlled = player;
    };
  }

  function advanceSoccerBall(dt) {
    const { ball } = match;
    const beforeX = ball.x;
    const beforeY = ball.y;
    ball.release = Math.max(0, ball.release - dt);
    if (ball.owner) {
      const carrier = ball.owner;
      ball.x = carrier.x + Math.cos(carrier.facing) * 13;
      ball.y = carrier.y + Math.sin(carrier.facing) * 13;
      const keeper = keepers[1 - carrier.team];
      if (soccerDistance(keeper, ball) < 19) {
        restartSoccer(keeper.team, keeper.homeX + attackDirection(keeper.team) * 46, keeper.y, "Keeper collects");
        return;
      }
      if (!carrier.recover) {
        const defender = closestSoccer(outfield.filter(actor => actor.team !== carrier.team && actor !== match.controlled && !actor.recover), carrier);
        if (defender && soccerDistance(defender, carrier) < 23) {
          const dx = carrier.x - defender.x;
          const dy = carrier.y - defender.y;
          const closing = (defender.vx - carrier.vx) * dx + (defender.vy - carrier.vy) * dy;
          const behind = dx * Math.cos(carrier.facing) + dy * Math.sin(carrier.facing);
          if (closing > 620 && behind < Math.hypot(dx, dy) * .82) soccerPossession(defender);
        }
      }
    } else {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      const speed = Math.hypot(ball.vx, ball.vy);
      ball.vx *= Math.exp(-.91 * dt);
      ball.vy *= Math.exp(-.91 * dt);
      const keeper = keepers.find(actor => soccerDistance(actor, ball) < 16 && speed > 28 && ball.vx * attackDirection(actor.team) < 0);
      if (keeper && ball.x > PITCH.left && ball.x < PITCH.right) {
        Object.assign(ball, { vx: attackDirection(keeper.team) * 315, vy: ball.y > PITCH.centerY ? 142 : -142, lastTeam: keeper.team, receiver: null, follow: false, release: .12 });
      }
      if (!ball.release && ball.x > PITCH.left && ball.x < PITCH.right && ball.y > PITCH.top && ball.y < PITCH.bottom) {
        const receiver = closestSoccer(outfield, ball);
        if (soccerDistance(receiver, ball) < (speed > 360 ? 14 : 19)) soccerPossession(receiver);
      }
    }

    if (ball.x < PITCH.left || ball.x > PITCH.right) {
      const side = Number(ball.x > PITCH.right);
      const defending = match.half === 1 ? side : 1 - side;
      const line = side ? PITCH.right : PITCH.left;
      const atLine = ball.x === beforeX ? 1 : inRange((line - beforeX) / (ball.x - beforeX), 0, 1);
      const crossingY = beforeY + (ball.y - beforeY) * atLine;
      if (Math.abs(crossingY - PITCH.centerY) < PITCH.goalHalf - 4) {
        const team = 1 - defending;
        match.score[team]++;
        match.pause = 1.65;
        match.status = team ? "Goal for the visitors" : "Goal for your team";
        restart = () => lineupSoccer(defending);
        ball.x = line + (side ? 9 : -9);
        ball.y = crossingY;
      } else if (ball.lastTeam === defending) {
        restartSoccer(1 - defending, line + (side ? -13 : 13), crossingY < PITCH.centerY ? PITCH.top + 13 : PITCH.bottom - 13, "Corner kick");
      } else {
        restartSoccer(defending, line + (side ? -81 : 81), PITCH.centerY, "Goal kick");
      }
    } else if (ball.y < PITCH.top || ball.y > PITCH.bottom) {
      restartSoccer(1 - ball.lastTeam, inRange(ball.x, PITCH.left + 14, PITCH.right - 14), ball.y < PITCH.top ? PITCH.top + 13 : PITCH.bottom - 13, "Throw-in");
    }
  }

  return {
    match,
    tick(dt, x, y) {
      if (match.ended) return;
      match.phase += dt;
      if (match.pause) {
        match.pause = Math.max(0, match.pause - dt);
        if (!match.pause) {
          if (restart) restart();
          else lineupSoccer(0);
          restart = null;
          match.status = "";
        }
        return;
      }
      match.time = Math.max(0, match.time - dt);
      if (!match.time) {
        if (match.half === 1) {
          match.status = "Half-time · Teams switch ends";
          match.pause = 1.9;
          restart = () => {
            match.half = 2;
            match.time = soccerHalfDuration;
            lineupSoccer(1);
          };
        } else {
          match.ended = true;
          match.status = "Full time";
        }
        return;
      }
      const { ball } = match;
      const target = ball.owner ?? { x: ball.x + ball.vx * .16, y: ball.y + ball.vy * .16 };
      for (const player of match.players) player.recover = Math.max(0, player.recover - dt);
      soccerMove(match.controlled, x, y, dt, ball.owner === match.controlled ? 232 : 264);
      for (const team of [0, 1]) {
        const bots = sides[team].filter(player => player !== match.controlled);
        const chaser = closestSoccer(bots, target, ball.owner);
        const cover = ball.owner && ball.owner.team !== team ? closestSoccer(
          bots.filter(player => player.band !== "forward"),
          { x: target.x - attackDirection(team) * 74, y: target.y },
          chaser,
        ) : null;
        for (const player of bots) playSoccerBot(player, target, chaser, cover, dt);
      }
      for (const keeper of keepers) {
        const arrival = (keeper.homeX - ball.x) / ball.vx;
        const shot = !ball.owner && ball.vx * attackDirection(keeper.team) < -165 && arrival > 0 && arrival < .46;
        const trackingY = ball.owner ? target.y : ball.y + ball.vy * (shot ? arrival * .92 : .06);
        const reach = PITCH.goalHalf - 8;
        soccerMoveToward(keeper, keeper.homeX, inRange(trackingY, PITCH.centerY - reach, PITCH.centerY + reach), dt, shot ? 207 : 119);
      }
      advanceSoccerBall(dt);
      spaceSoccerPlayers(match.players);
    },
    marker() {
      return EDUCATION_MARKERS.findIndex(marker => soccerDistance(marker, match.controlled) < 38);
    },
    shoot(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      releaseSoccer(match.controlled, aim ?? { x: soccerGoal(0) + attackDirection(0) * 4, y: PITCH.centerY }, 856);
    },
    pass(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      passSoccer(match.controlled, aim ?? { x: match.controlled.x + attackDirection(0) * 150, y: match.controlled.y });
    },
    tackle() {
      const { ball, controlled } = match;
      if (match.pause || match.ended || controlled.recover || ball.owner?.team !== 1) return;
      if (soccerDistance(controlled, ball.owner) < 33) soccerPossession(controlled);
      else controlled.recover = .22;
    },
    switchPlayer() {
      if (match.pause || match.ended || match.ball.owner === match.controlled) return;
      match.controlled = closestSoccer(sides[0], match.ball);
    },
  };
}

function spaceSoccerPlayers(players) {
  for (let a = 0; a < players.length; a++) {
    const first = players[a];
    for (let b = a + 1; b < players.length; b++) {
      const second = players[b];
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= .01 || distance >= 19) continue;
      const overlap = (19 - distance) / (distance * 2);
      first.x = inRange(first.x - dx * overlap, PITCH.left + 11, PITCH.right - 11);
      first.y = inRange(first.y - dy * overlap, PITCH.top + 11, PITCH.bottom - 11);
      second.x = inRange(second.x + dx * overlap, PITCH.left + 11, PITCH.right - 11);
      second.y = inRange(second.y + dy * overlap, PITCH.top + 11, PITCH.bottom - 11);
    }
  }
}

function soccerMoveToward(player, x, y, dt, speed) {
  const dx = x - player.x;
  const dy = y - player.y;
  const scale = Math.max(21, Math.hypot(dx, dy));
  soccerMove(player, dx / scale, dy / scale, dt, speed);
}

function soccerMove(player, x, y, dt, speed) {
  const scale = Math.max(1, Math.hypot(x, y));
  const grip = 1 - Math.exp(-dt * 10);
  player.vx += (x * speed / scale - player.vx) * grip;
  player.vy += (y * speed / scale - player.vy) * grip;
  player.x = inRange(player.x + player.vx * dt, PITCH.left + 11, PITCH.right - 11);
  player.y = inRange(player.y + player.vy * dt, PITCH.top + 11, PITCH.bottom - 11);
  if (Math.hypot(player.vx, player.vy) > 12) player.facing = Math.atan2(player.vy, player.vx);
}
