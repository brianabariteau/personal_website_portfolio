import { SKATE_TRICKS, skateTrickStage } from "./skating-tricks.js";

export const SKATE_RINK = { halfWidth: 18, halfLength: 29, corner: 6 };
export const SKATE_COACH = { x: 15.6, z: 11, heading: -Math.PI / 2 };

export function skateBoundary(inset = 0) {
  const { halfWidth, halfLength, corner } = SKATE_RINK;
  const centers = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  return centers.flatMap(([side, end], quadrant) => Array.from({ length: 9 }, (_, index) => {
    const angle = (quadrant + index / 8) * Math.PI / 2;
    return {
      x: side * (halfWidth - corner) + Math.cos(angle) * (corner - inset),
      z: end * (halfLength - corner) + Math.sin(angle) * (corner - inset),
    };
  }));
}

function stayOnIce(skater) {
  const { halfWidth, halfLength, corner } = SKATE_RINK;
  const margin = .75;
  const x = Math.min(halfWidth - margin, Math.abs(skater.x));
  const z = Math.min(halfLength - margin, Math.abs(skater.z));
  const dx = Math.max(0, x - (halfWidth - corner));
  const dz = Math.max(0, z - (halfLength - corner));
  const distance = Math.hypot(dx, dz);
  const scale = distance > corner - margin ? (corner - margin) / distance : 1;
  const nextX = Math.sign(skater.x) * (x - dx * (1 - scale));
  const nextZ = Math.sign(skater.z) * (z - dz * (1 - scale));
  if (nextX !== skater.x) skater.vx *= .45;
  if (nextZ !== skater.z) skater.vz *= .45;
  skater.x = nextX;
  skater.z = nextZ;
}

export function createSkatingSession(onLanding) {
  const skater = { x: -3, z: -9, heading: .68, vx: 0, vz: 0, lean: 0, stride: 0 };
  const session = { skater, cameraHeading: skater.heading, time: 0, trick: null, marks: [] };
  const nearCoach = () => Math.hypot(skater.x - SKATE_COACH.x, skater.z - SKATE_COACH.z) < 4.4;
  let markAt = 0;

  return {
    session,
    nearCoach,
    startTrick(kind, id = SKATE_TRICKS[kind]?.[0].id) {
      if (session.trick) return false;
      const profile = SKATE_TRICKS[kind]?.find(trick => trick.id === id);
      if (!profile) return false;
      const entry = profile.entry ?? .46;
      const flight = profile.flight ?? 0;
      const hold = profile.hold ?? .66;
      const exit = kind === "spin" ? .49 : .38;
      session.trick = {
        kind, profile, entry, flight, hold, exit, elapsed: 0, duration: entry + flight + hold + exit,
        speed: Math.max(1.45, Math.hypot(skater.vx, skater.vz)),
      };
      return true;
    },
    tick(dt, steer, glide) {
      session.time += dt;
      const trick = session.trick;
      const spinning = trick?.kind === "spin";
      let landingHeight;
      if (trick) {
        const touchdown = trick.entry + trick.flight;
        if (trick.kind === "jump" && trick.elapsed < touchdown && trick.elapsed + dt >= touchdown) {
          landingHeight = trick.profile.height;
        }
        trick.elapsed += dt;
        if (trick.elapsed >= trick.duration) session.trick = null;
      }
      const stage = trick && skateTrickStage(trick).stage;
      const speed = Math.hypot(skater.vx, skater.vz);
      const steerScale = stage === "air" || spinning ? .36 : 1;
      skater.heading += steer * steerScale * (1.95 - Math.min(speed, 8) * .065) * dt;
      session.cameraHeading += (skater.heading - session.cameraHeading) * (1 - Math.exp(-dt * 7));
      skater.lean += (steer * Math.min(speed / 4, 1) - skater.lean) * (1 - Math.exp(-dt * 8));
      skater.stride += speed * dt * 1.35;

      const cruise = glide * (glide > 0 ? 8.4 : 3.3);
      const target = spinning ? (stage === "entry" ? cruise * .2 : stage === "exit" ? cruise * .45 : 0)
        : trick ? Math.max(1.25, trick.speed * (stage === "hold" ? .76 : .90)) : cruise;
      const grip = 1 - Math.exp(-dt * (spinning ? 7.5 : trick ? 3.4 : glide ? 3.65 : nearCoach() ? 7 : .96));
      skater.vx += (Math.sin(skater.heading) * target - skater.vx) * grip;
      skater.vz += (Math.cos(skater.heading) * target - skater.vz) * grip;
      if (!target && speed < .045) skater.vx = skater.vz = 0;
      skater.x += skater.vx * dt;
      skater.z += skater.vz * dt;
      stayOnIce(skater);

      if (session.time >= markAt && (speed > .8 || spinning) && stage !== "air") {
        const edge = Math.sin(skater.stride) * .24;
        const angle = spinning ? skater.heading + trick.elapsed * trick.profile.turns * 2 * Math.PI / trick.duration : skater.heading;
        const reach = spinning ? (trick.profile.id === "two-foot" ? .34 : .16) : stage === "hold" ? -.13 : edge;
        session.marks.push({
          x: skater.x + Math.cos(angle) * reach,
          z: skater.z - Math.sin(angle) * reach,
          time: session.time,
        });
        if (session.marks.length > 32) session.marks.shift();
        markAt = session.time + .055;
      }
      if (landingHeight !== undefined) onLanding?.(landingHeight);
    },
  };
}
