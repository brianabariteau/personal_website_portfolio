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

export function createSkatingSession() {
  const skater = { x: -3, z: -9, heading: .68, vx: 0, vz: 0, lean: 0, stride: 0 };
  const session = { skater, cameraHeading: skater.heading, time: 0, trick: null, marks: [] };
  const nearCoach = () => Math.hypot(skater.x - SKATE_COACH.x, skater.z - SKATE_COACH.z) < 4.4;
  let markAt = 0;

  return {
    session,
    nearCoach,
    startTrick(kind) {
      if (session.trick) return;
      session.trick = { kind, elapsed: 0, duration: kind === "spin" ? 1.25 : .88 };
    },
    tick(dt, steer, glide) {
      session.time += dt;
      const trick = session.trick;
      const spinning = trick?.kind === "spin";
      if (trick) {
        trick.elapsed += dt;
        if (trick.elapsed >= trick.duration) session.trick = null;
      }
      const speed = Math.hypot(skater.vx, skater.vz);
      skater.heading += steer * (spinning ? .48 : 1) * (1.95 - Math.min(speed, 8) * .065) * dt;
      session.cameraHeading += (skater.heading - session.cameraHeading) * (1 - Math.exp(-dt * 7));
      skater.lean += (steer * Math.min(speed / 4, 1) - skater.lean) * (1 - Math.exp(-dt * 8));
      skater.stride += speed * dt * 1.35;

      const target = glide * (glide > 0 ? 8.4 : 3.3) * (spinning ? .23 : 1);
      const grip = 1 - Math.exp(-dt * (glide ? 3.65 : nearCoach() ? 7 : spinning ? 3.2 : .96));
      skater.vx += (Math.sin(skater.heading) * target - skater.vx) * grip;
      skater.vz += (Math.cos(skater.heading) * target - skater.vz) * grip;
      if (!glide && speed < .045) skater.vx = skater.vz = 0;
      skater.x += skater.vx * dt;
      skater.z += skater.vz * dt;
      stayOnIce(skater);

      if (session.time >= markAt && (speed > .8 || spinning) && trick?.kind !== "jump") {
        const edge = Math.sin(skater.stride) * .24;
        const angle = spinning ? skater.heading + trick.elapsed * 11 : skater.heading;
        const reach = spinning ? .5 : edge;
        session.marks.push({
          x: skater.x + Math.cos(angle) * reach,
          z: skater.z - Math.sin(angle) * reach,
          time: session.time,
        });
        if (session.marks.length > 32) session.marks.shift();
        markAt = session.time + .055;
      }
    },
  };
}
