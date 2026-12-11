export const PITCH = {
  width: 1320, height: 880, left: 135, right: 1185, top: 100, bottom: 780,
  centerX: 660, centerY: 440, goalHalf: 36.6,
  penaltyDepth: 165, goalAreaDepth: 55, penaltySpot: 110, circleRadius: 91.5, cornerRadius: 10,
};

export const EDUCATION_MARKERS = [
  { x: 408, y: 202 }, { x: 408, y: 440 }, { x: 408, y: 678 },
  { x: 660, y: 202, award: true }, { x: 746, y: 440, award: true }, { x: 660, y: 678, award: true },
  { x: 912, y: 202, award: true }, { x: 912, y: 440, award: true }, { x: 912, y: 678, award: true },
];

const soccerHalfDuration = 60;
const soccerCardHold = 1.05;
export const SOCCER_CLUBS = [
  { name: "Bayern Munich FC", code: "BAY", stadium: "Allianz Arena", city: "Munich", home: "#b8183d", away: "#f4ece4", trim: "#df3352" },
  { name: "FC Barcelona", code: "BAR", stadium: "Spotify Camp Nou", city: "Barcelona", home: "#263a8b", away: "#e9d778", trim: "#a72b58" },
  { name: "AS Roma", code: "ROM", stadium: "Stadio Olimpico", city: "Rome", home: "#832d3f", away: "#f7e4bd", trim: "#eea643" },
  { name: "PSG", code: "PSG", stadium: "Parc des Princes", city: "Paris", home: "#213255", away: "#e6ebf7", trim: "#e44862" },
  { name: "Liverpool FC", code: "LIV", stadium: "Anfield", city: "Liverpool", home: "#b02337", away: "#dbece3", trim: "#e44b5c" },
  { name: "FC Porto", code: "POR", stadium: "Estádio do Dragão", city: "Porto", home: "#264b9b", away: "#e2f0fb", trim: "#6593ed" },
  { name: "PSV Eindhoven", code: "PSV", stadium: "Philips Stadion", city: "Eindhoven", home: "#a93545", away: "#e8d8fa", trim: "#f0868b" },
  { name: "Boca Juniors", code: "BOC", stadium: "La Bombonera", city: "Buenos Aires", home: "#203569", away: "#ffe098", trim: "#eec249" },
  { name: "Fluminense FC", code: "FLU", stadium: "Maracanã", city: "Rio de Janeiro", home: "#326250", away: "#f3e5ed", trim: "#a74a62" },
  { name: "CF Montreal", code: "MTL", stadium: "Stade Saputo", city: "Montréal", home: "#222e44", away: "#d6e8ff", trim: "#598cdb" },
];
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

export function createSoccerMatch(random = Math.random, onEvent) {
  const home = Math.floor(random() * SOCCER_CLUBS.length);
  const visitor = Math.floor(random() * (SOCCER_CLUBS.length - 1));
  const referee = { booking: null };
  const match = {
    clubs: [SOCCER_CLUBS[home], SOCCER_CLUBS[visitor + Number(visitor >= home)]],
    players: [], score: [0, 0], ball: {}, time: soccerHalfDuration, half: 1, pause: .8,
    status: "Kick-off", ended: false, phase: 0, setPiece: null, card: null, referee,
  };
  let restart;
  for (const team of [0, 1]) {
    soccerLineup.forEach(({ band, x, y, number }, role) => {
      const player = {
        team, role, band, number, startingX: x, startingY: y, keeper: band === "goalkeeper",
        booked: false, foulsSinceCard: 0,
      };
      match.players.push(player);
      if (!team && role === 0) match.controlled = player;
    });
  }
  const keepers = match.players.filter(player => player.keeper);
  const sides = [0, 1].map(team => match.players.filter(player => player.team === team && !player.keeper));
  const attackDirection = team => (team ? -1 : 1) * (match.half === 1 ? 1 : -1);
  const soccerGoal = team => attackDirection(team) > 0 ? PITCH.right : PITCH.left;
  const emit = (type, details) => onEvent?.({ type, ...details });
  const penaltyHalfWidth = PITCH.goalHalf + PITCH.penaltyDepth;
  lineupSoccer(0, false);

  function lineupSoccer(team, withBall = true) {
    for (const player of match.players) {
      const direction = attackDirection(player.team);
      const homeX = direction > 0 ? player.startingX : PITCH.width - player.startingX;
      const homeY = direction > 0 ? player.startingY : PITCH.height - player.startingY;
      Object.assign(player, {
        x: homeX, homeX, y: homeY, homeY, vx: 0, vy: 0,
        facing: direction > 0 ? 0 : Math.PI, recover: 0, held: 0, tackleAt: 0,
      });
    }
    const taker = sides[team][0];
    Object.assign(referee, { x: PITCH.centerX - 82, y: PITCH.centerY + 104, vx: 0, vy: 0, facing: -Math.PI / 3 });
    match.setPiece = null;
    Object.assign(match.ball, {
      x: PITCH.centerX, y: PITCH.centerY, vx: 0, vy: 0, owner: null, lastTeam: team, release: 0,
      receiver: null, follow: false, offside: [], needsTouch: false, lastKicker: null, restartTaker: null, penalty: false,
    });
    if (withBall) {
      taker.x = PITCH.centerX - attackDirection(team) * 16;
      soccerPossession(taker);
      if (!team) match.controlled = taker;
    }
  }

  function followSoccerPlay(target, dt) {
    const team = match.ball.owner?.team ?? match.ball.lastTeam;
    const x = target.x - attackDirection(team) * 82;
    const y = PITCH.centerY + (target.y - PITCH.centerY) * .7 + 97;
    soccerMoveToward(referee, inRange(x, PITCH.left + 24, PITCH.right - 24), inRange(y, PITCH.top + 24, PITCH.bottom - 24), dt, 232);
  }

  function showSoccerCard(dt) {
    const card = referee.booking;
    if (card.shownAt !== null) {
      if (match.phase >= card.shownAt + soccerCardHold) referee.booking = null;
      return;
    }

    const dx = card.officialX - referee.x;
    const dy = card.officialY - referee.y;
    const distance = Math.hypot(dx, dy);
    const step = Math.min(distance, dt * Math.min(365, 95 + distance * 4));
    if (step < distance) {
      referee.vx = dx / distance * step / dt;
      referee.vy = dy / distance * step / dt;
      referee.x += referee.vx * dt;
      referee.y += referee.vy * dt;
      referee.facing = Math.atan2(dy, dx);
      return;
    }

    Object.assign(referee, {
      x: card.officialX, y: card.officialY, vx: 0, vy: 0,
      facing: Math.atan2(card.player.y - card.officialY, card.player.x - card.officialX),
    });
    card.shownAt = match.phase;
    card.until = match.phase + 4;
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
    const { follow, owner, offside, restartTaker } = match.ball;
    if (offside.includes(player) || restartTaker === player) {
      const label = restartTaker === player ? "Double touch · Indirect free kick" : "Offside · Indirect free kick";
      restartSoccer(1 - player.team, player.x, player.y, label, "indirect");
      return;
    }
    if (owner && owner !== player) owner.recover = .67;
    Object.assign(match.ball, {
      owner: player, lastTeam: player.team, receiver: null, follow: false, vx: 0, vy: 0,
      offside: [], needsTouch: false, lastKicker: null, restartTaker: null, penalty: false,
    });
    player.held = 0;
    player.nextPass = .45 + random() * .18;
    player.recover = .62;
    player.wing = random() < .5 ? -1 : 1;
    if (follow && player.team === 0) match.controlled = player;
  }

  function offsideLine(team) {
    const direction = attackDirection(team);
    let last = -Infinity;
    let secondLast = -Infinity;
    for (const opponent of match.players) {
      if (opponent.team === team) continue;
      const position = opponent.x * direction;
      if (position > last) {
        secondLast = last;
        last = position;
      } else {
        secondLast = Math.max(position, secondLast);
      }
    }
    return Math.max(secondLast, PITCH.centerX * direction, match.ball.x * direction);
  }

  function releaseSoccer(player, point, speed, receiver = null) {
    const { ball } = match;
    const angle = Math.atan2(point.y - ball.y, point.x - ball.x);
    const direction = attackDirection(player.team);
    const kind = match.setPiece?.kind;
    const exempt = kind === "corner" || kind === "throw" || kind === "goal-kick";
    const line = offsideLine(player.team);
    const offside = exempt ? [] : sides[player.team].filter(
      teammate => teammate !== player && teammate.x * direction > line,
    );
    player.facing = angle;
    Object.assign(ball, {
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, owner: null, lastTeam: player.team,
      release: .085, receiver, follow: Boolean(receiver && player === match.controlled), offside,
      needsTouch: kind === "indirect" || kind === "throw", lastKicker: player, restartTaker: kind ? player : null,
      penalty: kind === "penalty",
    });
    if (kind) {
      match.setPiece = null;
      match.status = "";
    }
    if (kind !== "throw") emit("kick", { strength: inRange(speed / 995, 0, 1) });
  }

  function passSoccer(player, target) {
    const speed = inRange(soccerDistance(match.ball, target) * 1.03 + 350, 435, 790);
    const lead = match.setPiece ? 0 : .20;
    releaseSoccer(player, { x: target.x + target.vx * lead, y: target.y + target.vy * lead }, speed, target);
  }

  function pickSoccerPass(player, pressured) {
    const direction = attackDirection(player.team);
    const opponents = sides[1 - player.team];
    const line = offsideLine(player.team);
    const { ball, setPiece } = match;
    const exempt = setPiece && ["corner", "throw", "goal-kick"].includes(setPiece.kind);
    let best = pressured ? -26 : 36;
    let receiver = null;
    for (const teammate of sides[player.team]) {
      if (teammate === player || (!exempt && teammate.x * direction > line)) continue;
      const dx = teammate.x - ball.x;
      const dy = teammate.y - ball.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 51 || distance > 455) continue;
      const gain = dx * direction;
      if (!setPiece && !pressured && gain < 52) continue;
      let risk = 0;
      for (const opponent of opponents) {
        const along = ((opponent.x - ball.x) * dx + (opponent.y - ball.y) * dy) / (distance ** 2);
        if (along < .10 || along > 1.12) continue;
        const gap = Math.hypot(opponent.x - ball.x - dx * along, opponent.y - ball.y - dy * along);
        risk = Math.max(risk, (51 - gap) * 2);
      }
      const space = soccerDistance(teammate, closestSoccer(opponents, teammate));
      const forward = inRange(gain, -150, 205);
      const width = Math.min(Math.abs(dy), 204);
      const score = forward * .83 + width * .14 + Math.min(115, space) * .32
        - Math.abs(distance - 170) * .22 - Math.max(0, 56 - space) - risk + random() * 10;
      if (score <= best) continue;
      best = score;
      receiver = teammate;
    }
    return receiver;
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
      } else {
        const marker = closestSoccer(sides[1 - player.team], player);
        const pressure = soccerDistance(marker, player);
        if (player.held >= player.nextPass && (pressure < 77 || player.held > 1.05)) {
          const receiver = pickSoccerPass(player, pressure < 77);
          player.nextPass = player.held + .38;
          if (receiver) {
            passSoccer(player, receiver);
            return;
          }
        }
        const crowdedAhead = (marker.x - player.x) * direction > 0 && soccerDistance(marker, player) < 120;
        const lane = crowdedAhead ? player.y + (marker.y > player.y ? -125 : 125) : PITCH.centerY + player.wing * 120;
        soccerMoveToward(player, player.x + direction * 174, inRange(lane, PITCH.top + 27, PITCH.bottom - 27), dt, 202);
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
      let x = player.homeX + lineShift;
      if (possession && player.band === "forward") {
        x = Math.min(x * direction + 32, offsideLine(player.team) - 14) * direction;
      }
      const flank = Math.sign(player.homeY - PITCH.centerY);
      const widthShift = possession && player.band !== "defence" ? flank * 30 : (target.y - PITCH.centerY) * .24;
      soccerMoveToward(player, inRange(x, PITCH.left + 44, PITCH.right - 44), player.homeY + widthShift, dt, 187);
    }
  }

  function restartSoccer(team, x, y, label, kind) {
    match.status = label;
    match.pause = referee.booking ? .16 : .75;
    if (kind === "direct" || kind === "indirect" || kind === "penalty") emit("whistle");
    restart = () => {
      const player = closestSoccer(sides[team], { x, y });
      const direction = attackDirection(team);
      Object.assign(player, { x: x - (kind ? direction * 13 : 0), y, vx: 0, vy: 0, facing: direction > 0 ? 0 : Math.PI });
      Object.assign(match.ball, { x, y, owner: null, follow: false, offside: [], restartTaker: null, release: 0 });
      soccerPossession(player);
      if (!team) match.controlled = player;
      if (!kind) return;

      const automatic = team || kind === "corner" || kind === "throw" || kind === "goal-kick";
      match.setPiece = { team, kind, wait: automatic ? 1.1 : Infinity };
      if (automatic) {
        match.status = team ? `${label} · ${match.clubs[team].name}` : label;
      } else {
        const instruction = kind === "penalty" ? "Aim and shoot" : kind === "indirect" ? "Pass to restart" : "Shoot or pass";
        match.status = `${label} · ${instruction}`;
      }
      for (const actor of match.players) Object.assign(actor, { vx: 0, vy: 0 });
      if (kind === "penalty") {
        const keeper = keepers[1 - team];
        const goal = soccerGoal(team);
        Object.assign(keeper, { x: goal, y: PITCH.centerY, facing: direction > 0 ? Math.PI : 0 });
        let spot = 0;
        for (const actor of match.players) {
          if (actor.keeper || actor === player) continue;
          const ahead = (actor.x - x) * direction >= 0;
          const inBox = Math.abs(actor.x - goal) <= PITCH.penaltyDepth && Math.abs(actor.y - y) <= penaltyHalfWidth;
          if (!ahead && !inBox && soccerDistance(actor, match.ball) >= PITCH.circleRadius) continue;
          actor.x = goal - direction * (PITCH.penaltySpot + PITCH.circleRadius + 11 + Math.floor(spot / 12) * 26);
          actor.y = PITCH.centerY + (spot % 12 - 5.5) * 29;
          spot++;
        }
      } else if (kind === "direct" || kind === "indirect") {
        for (const actor of sides[1 - team]) {
          if (soccerDistance(actor, match.ball) >= PITCH.circleRadius) continue;
          const retreat = x - attackDirection(actor.team) * PITCH.circleRadius;
          actor.x = inRange(retreat, PITCH.left + 11, PITCH.right - 11);
          const across = Math.sqrt(Math.max(0, PITCH.circleRadius ** 2 - (actor.x - x) ** 2));
          const side = y < PITCH.top + across ? 1 : y > PITCH.bottom - across ? -1 : Math.sign(actor.y - y) || 1;
          if (across) actor.y = y + across * side;
        }
      }
    };
  }

  function takeSoccerSetPiece(aim, pass = false) {
    const { setPiece, ball } = match;
    const player = ball.owner;
    const { team, kind } = setPiece;
    const goal = soccerGoal(team);
    const direction = attackDirection(team);
    if (kind === "penalty") {
      if (pass) return;
      const y = aim?.y ?? PITCH.centerY + (random() < .5 ? -27 : 27);
      releaseSoccer(player, { x: goal + direction * 4, y }, 995);
    } else if (!pass && kind === "direct" && (!team || Math.abs(ball.x - goal) < 260)) {
      const side = keepers[1 - team].y > PITCH.centerY ? -1 : 1;
      releaseSoccer(player, aim ?? { x: goal + direction * 4, y: PITCH.centerY + side * 25 }, 856);
    } else {
      const receiver = aim ? closestSoccer(sides[team], aim, player) : pickSoccerPass(player, true);
      passSoccer(player, receiver ?? closestSoccer(sides[team], ball, player));
    }
  }

  function cardSoccerFoul(player, behind, late, approach) {
    player.foulsSinceCard++;
    const serious = (behind && approach >= 220) || (late && approach >= 285);
    const reckless = approach >= (late ? 105 : behind ? 130 : 180);
    if (!serious && !reckless && player.foulsSinceCard < 3) return;

    const red = serious || player.booked;
    const reason = serious ? "Serious foul play" : red ? "Second yellow" : reckless ? "Reckless tackle" : "Persistent fouling";
    const angle = Math.atan2(referee.y - player.y, referee.x - player.x);
    match.card = {
      player, red, reason, shownAt: null, until: 0,
      officialX: inRange(player.x + Math.cos(angle) * 34, PITCH.left + 19, PITCH.right - 19),
      officialY: inRange(player.y + Math.sin(angle) * 34, PITCH.top + 19, PITCH.bottom - 19),
    };
    referee.booking = match.card;
    player.booked = true;
    player.foulsSinceCard = 0;
    if (!red) return;

    match.players = match.players.filter(actor => actor !== player);
    sides[player.team] = sides[player.team].filter(actor => actor !== player);
    if (match.controlled === player) match.controlled = closestSoccer(sides[0], player);

    // Outfield players plus the goalkeeper must meet the seven-player minimum.
    if (sides[player.team].length < 6) {
      match.ended = true;
      match.status = `Match abandoned · ${match.clubs[player.team].name} have fewer than 7 players`;
      emit("whistle");
    }
  }

  function soccerTackle(defender, victim) {
    const { ball } = match;
    defender.tackleAt = match.phase + .65;
    if (!victim || victim.keeper) return;
    const dx = victim.x - defender.x;
    const dy = victim.y - defender.y;
    const forwardX = Math.cos(victim.facing);
    const forwardY = Math.sin(victim.facing);
    const behind = dx * forwardX + dy * forwardY > Math.hypot(dx, dy) * .75;
    if (defender !== match.controlled && behind && random() >= .08) return;
    const ballDistance = Math.hypot(dx + forwardX * 13, dy + forwardY * 13);
    if (!behind && ballDistance < 31 && ball.owner === victim) {
      soccerPossession(defender);
      return;
    }
    const approach = ((defender.vx - victim.vx) * dx + (defender.vy - victim.vy) * dy) / Math.max(1, Math.hypot(dx, dy));
    cardSoccerFoul(defender, behind, ball.owner !== victim, approach);
    if (match.ended) return;

    const ownGoal = soccerGoal(victim.team);
    const inBox = Math.abs(victim.x - ownGoal) <= PITCH.penaltyDepth && Math.abs(victim.y - PITCH.centerY) <= penaltyHalfWidth;
    if (inBox) {
      restartSoccer(victim.team, ownGoal - attackDirection(victim.team) * PITCH.penaltySpot, PITCH.centerY, "Penalty", "penalty");
    } else {
      restartSoccer(victim.team, victim.x, victim.y, "Foul · Direct free kick", "direct");
    }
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
        const defender = closestSoccer(sides[1 - carrier.team].filter(
          actor => actor !== match.controlled && !actor.recover && actor.tackleAt <= match.phase,
        ), carrier);
        if (defender && soccerDistance(defender, carrier) < 24) {
          const dx = carrier.x - defender.x;
          const dy = carrier.y - defender.y;
          const closing = (defender.vx - carrier.vx) * dx + (defender.vy - carrier.vy) * dy;
          if (closing > 620) {
            soccerTackle(defender, carrier);
            if (match.pause || match.ended) return;
          }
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
        const goalLine = soccerGoal(1 - keeper.team);
        const goalY = ball.y + ball.vy / ball.vx * (goalLine - ball.x);
        const bigSave = speed >= 330 && Math.abs(goalY - PITCH.centerY) < PITCH.goalHalf - 4 && !ball.needsTouch;
        Object.assign(ball, {
          vx: attackDirection(keeper.team) * 315, vy: ball.y > PITCH.centerY ? 142 : -142, lastTeam: keeper.team,
          receiver: null, follow: false, release: .12, needsTouch: false, restartTaker: null, lastKicker: null, penalty: false,
        });
        if (bigSave) emit("save", { team: keeper.team });
      }
      if (!ball.release && ball.x > PITCH.left && ball.x < PITCH.right && ball.y > PITCH.top && ball.y < PITCH.bottom) {
        const receiver = closestSoccer(match.players.filter(player => !player.keeper), ball);
        if (soccerDistance(receiver, ball) < (speed > 360 ? 14 : 19)) soccerPossession(receiver);
        if (match.pause) return;
      }
    }

    if (ball.x < PITCH.left || ball.x > PITCH.right) {
      const side = Number(ball.x > PITCH.right);
      const defending = match.half === 1 ? side : 1 - side;
      const line = side ? PITCH.right : PITCH.left;
      const atLine = ball.x === beforeX ? 1 : inRange((line - beforeX) / (ball.x - beforeX), 0, 1);
      const crossingY = beforeY + (ball.y - beforeY) * atLine;
      if (Math.abs(crossingY - PITCH.centerY) < PITCH.goalHalf - 4 && !ball.needsTouch) {
        const team = 1 - defending;
        match.score[team]++;
        match.pause = 1.65;
        match.status = `Goal for ${match.clubs[team].name}`;
        restart = () => lineupSoccer(defending);
        ball.x = line + (side ? 9 : -9);
        ball.y = crossingY;
        emit("goal", { team });
      } else if (ball.lastTeam === defending) {
        restartSoccer(1 - defending, line + (side ? -6 : 6), crossingY < PITCH.centerY ? PITCH.top + 6 : PITCH.bottom - 6, "Corner kick", "corner");
      } else {
        restartSoccer(defending, line + (side ? -PITCH.goalAreaDepth : PITCH.goalAreaDepth), PITCH.centerY, "Goal kick", "goal-kick");
      }
    } else if (ball.y < PITCH.top || ball.y > PITCH.bottom) {
      restartSoccer(1 - ball.lastTeam, inRange(ball.x, PITCH.left + 14, PITCH.right - 14), ball.y < PITCH.top ? PITCH.top : PITCH.bottom, "Throw-in", "throw");
    }
  }

  return {
    match,
    tick(dt, x, y) {
      if (match.ended && !referee.booking) return;
      match.phase += dt;
      if (referee.booking) {
        showSoccerCard(dt);
        return;
      }
      if (match.pause) {
        match.pause = Math.max(0, match.pause - dt);
        if (!match.pause) {
          match.status = "";
          if (restart) restart();
          else lineupSoccer(0);
          restart = null;
        }
        return;
      }
      if (match.setPiece) {
        match.setPiece.wait -= dt;
        if (match.setPiece.wait <= 0) takeSoccerSetPiece();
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
      followSoccerPlay(target, dt);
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
        const keeperX = ball.penalty && shot ? keeper.x : keeper.homeX;
        soccerMoveToward(keeper, keeperX, inRange(trackingY, PITCH.centerY - reach, PITCH.centerY + reach), dt, shot ? 207 : 119);
      }
      advanceSoccerBall(dt);
      spaceSoccerPlayers(match.players);
    },
    marker() {
      return EDUCATION_MARKERS.findIndex(marker => soccerDistance(marker, match.controlled) < 38);
    },
    shoot(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      if (match.setPiece) {
        if (match.setPiece.kind !== "indirect") takeSoccerSetPiece(aim);
        return;
      }
      releaseSoccer(match.controlled, aim ?? { x: soccerGoal(0) + attackDirection(0) * 4, y: PITCH.centerY }, 856);
    },
    pass(aim) {
      if (match.pause || match.ended || match.ball.owner !== match.controlled) return;
      if (match.setPiece) {
        takeSoccerSetPiece(aim, true);
        return;
      }
      const target = closestSoccer(sides[0], aim ?? { x: match.controlled.x + attackDirection(0) * 150, y: match.controlled.y }, match.controlled);
      passSoccer(match.controlled, target);
    },
    tackle() {
      const { ball, controlled } = match;
      if (match.pause || match.setPiece || match.ended || controlled.recover || controlled.tackleAt > match.phase) return;
      const opponent = ball.owner?.team === 1 ? ball.owner : !ball.owner && ball.release > 0 && ball.lastKicker?.team === 1 ? ball.lastKicker : null;
      soccerTackle(controlled, opponent && soccerDistance(controlled, opponent) < 30 ? opponent : null);
    },
    switchPlayer() {
      if (match.pause || match.setPiece || match.ended || match.ball.owner === match.controlled) return;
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
