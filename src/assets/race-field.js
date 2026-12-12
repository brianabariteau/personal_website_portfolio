export const RACE_LAPS = 3;
export const RACE_MAX_SPEED = 168;
const PIT_SPEED = 49;
const GRID_ROW = 13;
const GRID_LANE = 6.7;
const RACE_LANE_LIMIT = 10.2;

// Formula 1's confirmed 2027 line-up. Antonelli retained 12; Norris returns
// to 4. Câmara selected 50 for 2027 after racing as Haas's reserve number 51.
export const RACE_TEAMS = [
  { name: "Mercedes", color: "#28c8b0", dark: "#1b363c", trim: "#d5e6e7", drivers: [["ANT", 12, "Kimi Antonelli"], ["RUS", 63, "George Russell"]] },
  { name: "Red Bull", color: "#3151a0", dark: "#182b5e", trim: "#ffcf44", drivers: [["VER", 3, "Max Verstappen"], ["HAD", 6, "Isack Hadjar"]] },
  { name: "Ferrari", color: "#e32b34", dark: "#a0192d", trim: "#ffd361", drivers: [["LEC", 16, "Charles Leclerc"], ["HAM", 44, "Lewis Hamilton"]] },
  { name: "McLaren", color: "#ff8b32", dark: "#a84b24", trim: "#82d5f0", drivers: [["NOR", 4, "Lando Norris"], ["PIA", 81, "Oscar Piastri"]] },
  { name: "Racing Bulls", color: "#e5e6ea", dark: "#536caa", trim: "#ef714e", drivers: [["LAW", 30, "Liam Lawson"], ["LIN", 41, "Arvid Lindblad"]] },
  { name: "Alpine", color: "#2c93db", dark: "#23589e", trim: "#ff88bf", drivers: [["GAS", 10, "Pierre Gasly"], ["COL", 43, "Franco Colapinto"]] },
  { name: "Haas", color: "#e4d9dc", dark: "#41434d", trim: "#ee5b59", drivers: [["BEA", 87, "Oliver Bearman"], ["CAM", 50, "Rafael Câmara"]] },
  { name: "Audi", color: "#b9c0c8", dark: "#424650", trim: "#e04e4a", drivers: [["BOR", 5, "Gabriel Bortoleto"], ["HUL", 27, "Nico Hülkenberg"]] },
  { name: "Williams", color: "#367ce8", dark: "#1b3e8b", trim: "#d9ecfa", drivers: [["ALB", 23, "Alex Albon"], ["SAI", 55, "Carlos Sainz"]] },
  { name: "Aston Martin", color: "#139471", dark: "#18574b", trim: "#d2e86e", drivers: [["ALO", 14, "Fernando Alonso"], ["STR", 18, "Lance Stroll"]] },
  { name: "Cadillac", color: "#ddc0a0", dark: "#493b38", trim: "#8855a0", drivers: [["PER", 11, "Sergio Pérez"], ["BOT", 77, "Valtteri Bottas"]] },
];

const driversByCode = new Map(RACE_TEAMS.flatMap(team => team.drivers.map(([code, number, name]) =>
  [code, { code, number, name, team }])));
const paceOrder = [
  "ANT", "VER", "NOR", "RUS", "PIA", "LEC", "HAM", "HAD", "SAI", "ALO", "GAS",
  "ALB", "BEA", "LAW", "HUL", "BOR", "LIN", "COL", "STR", "CAM", "PER", "BOT",
];

const raceWrap = (distance, length) => (distance % length + length) % length;
const raceClamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
const raceDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function raceCarPose(route, distance, lane = 0) {
  const point = route.at(distance);
  return {
    x: point.x - Math.sin(point.angle) * lane,
    y: point.y + Math.cos(point.angle) * lane,
    angle: point.angle,
  };
}

export function createRaceField(circuit, start, pit, random = Math.random) {
  const finish = start + circuit.length * RACE_LAPS;
  const cars = paceOrder.map((code, index) => ({
    ...driversByCode.get(code),
    pace: .91 - index * .0035 + Math.sin(index * 7.127) * .028,
  }));
  const player = cars.find(car => car.code === "LEC");
  let elapsed = 0;
  let pitRequested = false;

  function reset() {
    elapsed = 0;
    pitRequested = false;
    for (let slot = cars.length - 1; slot > 0; slot--) {
      const pick = Math.floor(random() * (slot + 1));
      [cars[slot], cars[pick]] = [cars[pick], cars[slot]];
    }
    for (const [slot, car] of cars.entries()) {
      car.gridDistance = car.distance = start - 10 - Math.floor(slot / 2) * GRID_ROW - slot % 2 * 4;
      car.gridLane = car.lane = slot % 2 ? GRID_LANE : -GRID_LANE;
      car.speed = 0;
      car.finishedAt = null;
      car.pit = false;
    }
  }

  function trackLimit(distance) {
    const bend = Math.abs(raceDelta(circuit.at(distance + 13).angle, circuit.at(distance - 7).angle));
    return RACE_MAX_SPEED * (1 - Math.min(.41, bend * .45));
  }

  function leadingCar(car, lane, traffic) {
    let closest = null;
    for (const other of traffic) {
      if (other.code === car.code || other.pit || Math.abs(lane - other.lane) > 5.3) continue;
      const gap = raceWrap(other.distance - car.distance, circuit.length);
      if (gap < 28 && (!closest || gap < closest.gap)) closest = { gap, speed: other.speed };
    }
    return closest;
  }

  function moveRival(car, step, traffic) {
    let target = trackLimit(car.distance + 11) * car.pace;
    target += Math.sin(elapsed * .92 + car.number * 2) * 4.2;
    if (car.finishedAt !== null) target *= .72;
    let lane = car.lane;
    const lead = leadingCar(car, lane, traffic);
    if (lead && lead.speed < target - 4) {
      const candidates = [-8.3, 0, 8.3].sort((a, b) => Math.abs(lane - a) - Math.abs(lane - b));
      const passingLane = candidates.find(next => Math.abs(lane - next) > 4 && traffic.every(other => {
        if (other.code === car.code || other.pit || Math.abs(next - other.lane) > 5.3) return true;
        const gap = raceWrap(other.distance - car.distance, circuit.length);
        return gap > 20 && gap < circuit.length - 9;
      }));
      if (passingLane !== undefined) lane += raceClamp(passingLane - lane, -13 * step, 13 * step);
    }
    car.lane = lane;
    const blocking = leadingCar(car, lane, traffic);
    if (blocking) target = Math.min(target, blocking.speed + Math.max(0, blocking.gap - 12) * 3.4);
    car.speed = raceClamp(target, Math.max(0, car.speed - 185 * step), car.speed + 85 * step);
  }

  function movePlayer(step, { throttle, brake, steer }, traffic) {
    const acceleration = brake ? -285 : throttle ? 134 : -72;
    const limit = player.pit ? PIT_SPEED : trackLimit(player.distance);
    const speed = raceClamp(player.speed + acceleration * step, 0, limit);
    if (player.pit) {
      player.speed = speed;
      player.lane *= Math.max(0, 1 - step * 8);
      return;
    }
    player.lane = raceClamp(player.lane + steer * speed * step * .28, -RACE_LANE_LIMIT, RACE_LANE_LIMIT);
    const lead = leadingCar(player, player.lane, traffic);
    player.speed = lead ? Math.min(speed, lead.speed + Math.max(0, lead.gap - 12) * 5) : speed;
  }

  function advance(step, controls) {
    if (step <= 0) return;
    const traffic = cars.map(({ code, distance, speed, lane, pit }) => ({ code, distance, speed, lane, pit }));
    elapsed += step;
    for (const car of cars) {
      const before = car.distance;
      if (car === player) movePlayer(step, controls, traffic);
      else moveRival(car, step, traffic);
      car.distance += car.speed * step;
      if (car === player) {
        const from = raceWrap(before, circuit.length);
        const to = from + car.distance - before;
        if (pitRequested && from <= pit.entry && to >= pit.entry) {
          pitRequested = false;
          car.pit = true;
          car.speed = Math.min(car.speed, PIT_SPEED);
        }
        if (car.pit && to >= pit.exit) car.pit = false;
      }
      if (car.finishedAt === null && car.distance >= finish) {
        car.finishedAt = elapsed - step + step * (finish - before) / (car.distance - before);
      }
    }
  }

  reset();
  return {
    cars, player, reset, advance,
    get pitRequested() { return pitRequested; },
    get racing() { return cars.some(car => car !== player && car.finishedAt === null); },
    togglePitRequest() { pitRequested = !pitRequested; },
    lap() { return raceClamp(Math.floor((player.distance - start) / circuit.length) + 1, 1, RACE_LAPS); },
    order() {
      return [...cars].sort((a, b) => (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity) || b.distance - a.distance);
    },
  };
}
