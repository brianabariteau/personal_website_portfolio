export const PITCH = {
  width: 960, height: 540, left: 88, right: 872, top: 67, bottom: 473,
  centerX: 480, centerY: 270, goalHalf: 38,
};

export const EDUCATION_MARKERS = [
  { x: 271, y: 102 }, { x: 689, y: 102 }, { x: 271, y: 438 }, { x: 689, y: 438 },
];

const soccerLineup = [[450, 270], [343, 153], [343, 387], [202, 270], [117, 270]];
const soccerDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inRange = (value, min, max) => Math.max(min, Math.min(max, value));

export function createSoccerMatch(random = Math.random) {
  const match = {
    players: [], score: [0, 0], ball: {}, time: 75, pause: .8,
    status: "Kick-off", ended: false, phase: 0,
  };
  let restart;
  for (const team of [0, 1]) {
    soccerLineup.forEach(([x, y], role) => {
      const player = { team, role, homeX: team ? PITCH.width - x : x, homeY: y, keeper: role === 4 };
      match.players.push(player);
      if (!team && role === 0) match.controlled = player;
    });
  }
  const outfield = match.players.filter(player => !player.keeper);
  const keepers = match.players.filter(player => player.keeper);
  lineupSoccer(0, false);

  function lineupSoccer(team, withBall = true) {
    for (const player of match.players) {
      Object.assign(player, {
        x: player.homeX, y: player.homeY, vx: 0, vy: 0,
        facing: player.team ? Math.PI : 0, recover: 0, held: 0,
      });
    }
    const taker = outfield.find(player => player.team === team && player.role === 0);
    Object.assign(match.ball, { x: PITCH.centerX, y: PITCH.centerY, vx: 0, vy: 0, owner: null, lastTeam: team, release: 0, receiver: null, follow: false });
    if (withBall) {
      taker.x = PITCH.centerX - (team ? -16 : 16);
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
    const target = closestSoccer(outfield.filter(teammate => teammate.team === player.team), aim, player);
    if (target) releaseSoccer(player, { x: target.x + target.vx * .19, y: target.y + target.vy * .19 }, 500, target);
  }

  function playSoccerBot(player, target, chaser, dt) {
    const { ball } = match;
    const direction = player.team ? -1 : 1;
    if (ball.owner === player) {
      player.held += dt;
      const goal = player.team ? PITCH.left : PITCH.right;
      if (Math.abs(player.x - goal) < 146 && Math.abs(player.y - PITCH.centerY) < 132 && player.held > .34) {
        const keeper = keepers[1 - player.team];
        const side = keeper.y > PITCH.centerY ? -1 : 1;
        releaseSoccer(player, { x: goal, y: PITCH.centerY + side * (23 + random() * 13) }, 650 + random() * 40);
      } else if (player.held > .62 && player.role === 3 && Math.abs(player.y - PITCH.centerY) < 83) {
        passSoccer(player, { x: player.x + direction * 105, y: player.y < PITCH.centerY ? 372 : 168 });
      } else {
        soccerMoveToward(player, player.x + direction * 128, PITCH.centerY + player.wing * 74, dt, 157);
      }
    } else if (player === ball.receiver || (player === chaser && ball.owner?.team !== player.team)) {
      soccerMoveToward(player, target.x, target.y, dt, 187);
    } else {
      const possession = ball.owner?.team === player.team;
      const shift = (target.x - PITCH.centerX) * .49 + (possession ? direction * 42 : 0);
      soccerMoveToward(player, player.homeX + shift, player.homeY + (target.y - PITCH.centerY) * .21, dt, 150);
    }
  }

  function restartSoccer(team, x, y, label) {
    match.status = label;
    match.pause = .75;
    restart = () => {
      const player = closestSoccer(outfield.filter(actor => actor.team === team), { x, y });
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
        restartSoccer(keeper.team, keeper.homeX + (keeper.team ? -35 : 35), keeper.y, "Keeper collects");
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
      const keeper = keepers.find(actor => soccerDistance(actor, ball) < 16 && speed > 28 && ball.vx * (actor.team ? 1 : -1) > 0);
      if (keeper && ball.x > PITCH.left && ball.x < PITCH.right) {
        Object.assign(ball, { vx: (keeper.team ? -1 : 1) * 275, vy: ball.y > PITCH.centerY ? 123 : -123, lastTeam: keeper.team, receiver: null, follow: false, release: .12 });
      }
      if (!ball.release && ball.x > PITCH.left && ball.x < PITCH.right && ball.y > PITCH.top && ball.y < PITCH.bottom) {
        const receiver = closestSoccer(outfield, ball);
        if (soccerDistance(receiver, ball) < (speed > 360 ? 14 : 19)) soccerPossession(receiver);
      }
    }

    if (ball.x < PITCH.left || ball.x > PITCH.right) {
      const side = Number(ball.x > PITCH.right);
      const line = side ? PITCH.right : PITCH.left;
      const atLine = ball.x === beforeX ? 1 : inRange((line - beforeX) / (ball.x - beforeX), 0, 1);
      const crossingY = beforeY + (ball.y - beforeY) * atLine;
      if (Math.abs(crossingY - PITCH.centerY) < PITCH.goalHalf - 4) {
        const team = 1 - side;
        match.score[team]++;
        match.pause = 1.65;
        match.status = team ? "Goal for the visitors" : "Goal for your team";
        restart = () => lineupSoccer(side);
        ball.x = line + (side ? 9 : -9);
        ball.y = crossingY;
      } else if (ball.lastTeam === side) {
        restartSoccer(1 - side, line + (side ? -13 : 13), crossingY < PITCH.centerY ? PITCH.top + 13 : PITCH.bottom - 13, "Corner kick");
      } else {
        restartSoccer(side, line + (side ? -81 : 81), PITCH.centerY, "Goal kick");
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
        match.ended = true;
        match.status = "Full time";
        return;
      }
      const { ball } = match;
      const target = ball.owner ?? { x: ball.x + ball.vx * .16, y: ball.y + ball.vy * .16 };
      for (const player of match.players) player.recover = Math.max(0, player.recover - dt);
      soccerMove(match.controlled, x, y, dt, ball.owner === match.controlled ? 184 : 216);
      for (const team of [0, 1]) {
        const bots = outfield.filter(player => player.team === team && player !== match.controlled);
        const chaser = closestSoccer(bots, target, ball.owner);
        for (const player of bots) playSoccerBot(player, target, chaser, dt);
      }
      for (const keeper of keepers) {
        const trackingY = ball.owner ? target.y : ball.y + ball.vy * .08;
        const reach = PITCH.goalHalf - 8;
        soccerMoveToward(keeper, keeper.homeX, inRange(trackingY, PITCH.centerY - reach, PITCH.centerY + reach), dt, ball.owner ? 115 : 146);
      }
      advanceSoccerBall(dt);
      spaceSoccerPlayers(match.players);
    },
    marker() {
      return EDUCATION_MARKERS.findIndex(marker => soccerDistance(marker, match.controlled) < 38);
    },
    shoot(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      releaseSoccer(match.controlled, aim ?? { x: PITCH.right + 4, y: PITCH.centerY }, 724);
    },
    pass(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      passSoccer(match.controlled, aim ?? { x: match.controlled.x + 115, y: match.controlled.y });
    },
    tackle() {
      const { ball, controlled } = match;
      if (match.pause || match.ended || controlled.recover || ball.owner?.team !== 1) return;
      if (soccerDistance(controlled, ball.owner) < 33) soccerPossession(controlled);
      else controlled.recover = .22;
    },
    switchPlayer() {
      if (match.pause || match.ended || match.ball.owner === match.controlled) return;
      match.controlled = closestSoccer(outfield.filter(player => player.team === 0), match.ball);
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
