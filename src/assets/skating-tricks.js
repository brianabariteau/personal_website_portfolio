export const SKATE_TRICKS = {
  jump: [
    { id: "waltz", name: "Waltz jump", foot: "left", forward: true, technique: "step", edge: "outside", turns: .5, entry: .48, flight: .49, height: .57 },
    { id: "salchow", name: "Salchow", foot: "left", technique: "sweep", edge: "inside", turns: 1, entry: .52, flight: .57, height: .72 },
    { id: "toe-loop", name: "Toe loop", foot: "right", technique: "pick", edge: "outside", turns: 1, entry: .52, flight: .53, height: .69 },
    { id: "loop", name: "Loop", foot: "right", technique: "cross", edge: "outside", turns: 1, entry: .54, flight: .56, height: .73 },
    { id: "flip", name: "Flip", foot: "left", technique: "pick", edge: "inside", turns: 1, entry: .52, flight: .59, height: .78 },
    { id: "lutz", name: "Lutz", foot: "left", technique: "counter", edge: "outside", turns: 1, entry: .67, flight: .61, height: .83 },
    { id: "axel", name: "Axel", foot: "left", forward: true, technique: "drive", edge: "outside", turns: 1.5, entry: .56, flight: .69, height: .98 },
  ],
  spin: [
    { id: "two-foot", name: "Two-foot spin", turns: 2, hold: 1.47 },
    { id: "one-foot", name: "One-foot spin", turns: 3, hold: 1.68 },
    { id: "scratch", name: "Scratch spin", turns: 5, hold: 1.67 },
    { id: "backspin", name: "Backspin", turns: 4, hold: 1.68 },
    { id: "sit", name: "Sit spin", turns: 3, hold: 1.75 },
    { id: "layback", name: "Layback spin", turns: 3, hold: 1.88 },
    { id: "camel", name: "Camel spin", turns: 3, hold: 1.92 },
  ],
};

const skateFullTurn = 2 * Math.PI;
const clamp01 = value => Math.max(0, Math.min(1, value));
const easePose = value => clamp01(value) ** 2 * (3 - 2 * clamp01(value));

export function skateTrickStage(trick) {
  if (trick.elapsed < trick.entry) return { stage: "entry", fraction: trick.elapsed / trick.entry };
  const pastEntry = trick.elapsed - trick.entry;
  if (pastEntry < trick.flight) return { stage: "air", fraction: pastEntry / trick.flight };
  const pastFlight = pastEntry - trick.flight;
  if (pastFlight < trick.hold) return { stage: "hold", fraction: pastFlight / trick.hold };
  return { stage: "exit", fraction: clamp01((pastFlight - trick.hold) / trick.exit) };
}

export function skateGlideRig(stride = 0, lean = 0) {
  return {
    hip: [lean, .94, -.01], shoulder: [lean * 1.5, 1.53, .035], head: [lean * 1.55, 1.74, .055],
    leftKnee: [lean * .4 - .16, .49, .13 - stride * .2],
    rightKnee: [lean * .4 + .16, .49, .13 + stride * .2],
    leftFoot: [-.145 - Math.max(0, stride) * .15, .09 + Math.max(0, stride) * .12, -stride * .38],
    rightFoot: [.165 + Math.max(0, -stride) * .15, .09 + Math.max(0, -stride) * .12, stride * .38],
    leftElbow: [-.36, 1.29, .08 + stride * .12], rightElbow: [.39, 1.27, .07 - stride * .12],
    leftHand: [-.43, 1.13, .14 + stride * .20], rightHand: [.48, 1.09, .12 - stride * .20],
  };
}

function mixSkateRig(from, to, amount) {
  return Object.fromEntries(Object.entries(from).map(([name, values]) => [
    name, values.map((value, axis) => value + (to[name][axis] - value) * amount),
  ]));
}

function backwardGlideRig(stride, lean) {
  const rig = skateGlideRig(0, lean);
  const leftPush = Math.max(0, stride);
  const rightPush = Math.max(0, -stride);
  rig.hip = [lean, .86, -.09];
  rig.shoulder = [lean * 1.4, 1.44, .11];
  rig.head = [lean * 1.5, 1.67, .14];
  rig.leftKnee = [-.16 - leftPush * .16, .43, .19 + leftPush * .12];
  rig.rightKnee = [.16 + rightPush * .16, .43, .19 + rightPush * .12];
  rig.leftFoot = [-.16 - leftPush * .40, .09 + leftPush * .035, -.12 + leftPush * .49];
  rig.rightFoot = [.16 + rightPush * .40, .09 + rightPush * .035, -.12 + rightPush * .49];
  rig.leftHand = [-.49, 1.13, .16 + stride * .12];
  rig.rightHand = [.49, 1.13, .16 - stride * .12];
  return rig;
}

// Each row gives the cycle fraction, ankle, and knee. Positive x is toward the circle.
const forwardCrossSteps = {
  inside: [
    [0, [.19, .09, .12], [.19, .39, .32]],
    [.29, [.19, .09, .035], [.20, .40, .29]],
    [.48, [.105, .09, -.20], [.14, .41, .06]],
    [.66, [-.35, .105, -.46], [-.18, .43, -.20]],
    [.85, [.04, .22, -.09], [.07, .56, .17]],
    [1, [.19, .09, .12], [.19, .39, .32]],
  ],
  outside: [
    [0, [-.36, .16, -.40], [-.23, .52, -.10]],
    [.29, [.03, .27, .32], [.025, .57, .42]],
    [.48, [.27, .09, .31], [.21, .43, .43]],
    [.66, [.245, .09, .13], [.20, .43, .34]],
    [.85, [-.13, .09, -.12], [-.10, .42, .11]],
    [1, [-.36, .16, -.40], [-.23, .52, -.10]],
  ],
};
const backwardCrossSteps = {
  inside: [
    [0, [.18, .09, -.10], [.18, .38, .18]],
    [.29, [.17, .09, -.16], [.18, .38, .17]],
    [.48, [-.06, .09, -.21], [.035, .38, .10]],
    [.66, [-.36, .10, -.28], [-.23, .38, .025]],
    [.85, [.07, .19, -.26], [.12, .50, .07]],
    [1, [.18, .09, -.10], [.18, .38, .18]],
  ],
  outside: [
    [0, [-.38, .09, .33], [-.27, .39, .40]],
    [.29, [-.12, .12, .24], [-.13, .43, .36]],
    [.48, [.24, .09, .25], [.18, .40, .41]],
    [.66, [.24, .09, .10], [.185, .40, .34]],
    [.85, [-.135, .09, .18], [-.12, .40, .33]],
    [1, [-.38, .09, .33], [-.27, .39, .40]],
  ],
};

function crossoverRig(stride, backwards, base) {
  const { side, phase, strength } = stride;
  const inward = backwards ? -side : side;
  const steps = backwards ? backwardCrossSteps : forwardCrossSteps;
  const rig = {
    ...base, hip: [inward * .075, backwards ? .77 : .81, -.11],
    shoulder: [inward * .26, backwards ? 1.31 : 1.36, .065],
    head: [inward * .30, backwards ? 1.54 : 1.59, .11],
    leftElbow: [-.32 + inward * .10, 1.24, .21], rightElbow: [.32 + inward * .10, 1.24, .21],
    leftHand: [-.50 + inward * .10, 1.16, .35 * inward], rightHand: [.50 + inward * .10, 1.17, -.35 * inward],
  };
  for (const [position, frames] of Object.entries(steps)) {
    const end = frames.findIndex(frame => frame[0] > phase);
    const [startTime, startFoot, startKnee] = frames[end - 1];
    const [endTime, endFoot, endKnee] = frames[end];
    const amount = easePose((phase - startTime) / (endTime - startTime));
    const mirror = (start, target) => {
      const [x, y, z] = start.map((value, axis) => value + (target[axis] - value) * amount);
      return [x * inward, y, z];
    };
    const anatomical = (position === "inside" ? inward : -inward) < 0 ? "left" : "right";
    rig[anatomical + "Foot"] = mirror(startFoot, endFoot);
    rig[anatomical + "Knee"] = mirror(startKnee, endKnee);
  }
  return mixSkateRig(base, rig, strength);
}

function jumpEntryRig(move) {
  const side = move.foot === "left" ? -1 : 1;
  const counter = move.technique === "counter";
  const edge = move.edge === "inside" ? -side : side;
  const load = move.technique === "cross" ? .20 : .235;
  const rig = skateGlideRig();
  rig.hip = [side * .13, .94 - load, -.19];
  rig.shoulder = [side * .13 + edge * .12, 1.51 - load, .09];
  rig.head = [side * .15 + edge * .12, 1.72 - load, .17];
  rig[move.foot + "Knee"] = [side * .15 + edge * .10, .50 - load * .39, .28];
  rig[move.foot + "Foot"] = [side * .17, .09, 0];
  const free = side < 0 ? "right" : "left";
  const pick = move.technique === "pick" || counter;
  if (move.technique === "cross") {
    rig[free + "Knee"] = [.075, .62, .35];
    rig[free + "Foot"] = [.26, .27, .30];
  } else {
    rig[free + "Knee"] = [-side * (move.technique === "sweep" ? .29 : .18), .49, counter ? -.44 : -.27];
    rig[free + "Foot"] = [-side * (move.technique === "sweep" ? .43 : .25), pick ? .125 : .20, counter ? -.79 : pick ? -.65 : -.62];
  }
  rig.leftElbow = [-.44, 1.19 - load, counter ? .26 : -.16];
  rig.rightElbow = [.47, 1.19 - load, counter ? -.30 : .20];
  rig.leftHand = [-.62, 1.11 - load, counter ? .38 : -.28];
  rig.rightHand = [.64, 1.11 - load, counter ? -.42 : .31];
  return rig;
}

function jumpDriveRig(move) {
  const side = move.foot === "left" ? -1 : 1;
  const highKnee = move.technique === "drive" || move.technique === "step";
  const sweeping = move.technique === "sweep";
  const free = side < 0 ? "right" : "left";
  const drive = skateGlideRig();
  drive.hip = [side * .052, 1, .02];
  drive.shoulder = [side * .05, 1.58, .055];
  drive.head = [side * .05, 1.79, .07];
  drive[move.foot + "Knee"] = [side * .13, .55, .065];
  drive[move.foot + "Foot"] = [side * .13, .09, -.12];
  drive[free + "Knee"] = [sweeping ? .28 : -side * .06, highKnee ? .93 : .77, highKnee ? .43 : .29];
  drive[free + "Foot"] = [sweeping ? .27 : -side * .055, highKnee ? .42 : .31, highKnee ? .25 : .15];
  drive.leftElbow = [-.35, 1.50, .23];
  drive.rightElbow = [.35, 1.55, .24];
  drive.leftHand = [-.25, highKnee ? 1.83 : 1.66, .31];
  drive.rightHand = [.22, highKnee ? 1.89 : 1.72, .36];
  return drive;
}

const tuckedJump = {
  hip: [.04, .94, 0], shoulder: [.04, 1.53, .045], head: [.045, 1.735, .065],
  leftKnee: [.023, .55, .12], rightKnee: [.13, .52, .02],
  leftFoot: [.15, .29, .14], rightFoot: [.091, .145, -.015],
  leftElbow: [-.21, 1.24, .13], rightElbow: [.24, 1.25, .15],
  leftHand: [.11, 1.38, .24], rightHand: [-.084, 1.44, .24],
};
const skatingLanding = {
  hip: [.15, .86, -.10], shoulder: [.12, 1.42, .13], head: [.10, 1.64, .21],
  rightKnee: [.19, .50, .20], rightFoot: [.16, .09, .01],
  leftKnee: [-.12, .63, -.47], leftFoot: [-.25, .50, -.91],
  leftElbow: [-.49, 1.34, .20], rightElbow: [.48, 1.32, .12],
  leftHand: [-.80, 1.25, .31], rightHand: [.79, 1.26, .15],
};
const softLanding = {
  ...skatingLanding, hip: [.14, .69, -.18], shoulder: [.12, 1.23, .22], head: [.11, 1.45, .30],
  rightKnee: [.20, .42, .28], leftKnee: [-.10, .55, -.40], leftFoot: [-.23, .43, -.77],
  leftElbow: [-.47, 1.18, .21], rightElbow: [.48, 1.17, .15],
  leftHand: [-.74, 1.12, .34], rightHand: [.73, 1.12, .22],
};

function jumpPose(move, trick, base, heading, stance) {
  const { stage, fraction } = skateTrickStage(trick);
  const takeoffHeading = move.forward ? 0 : -Math.PI;
  const landingHeading = takeoffHeading - move.turns * skateFullTurn;
  const shortestTurn = delta => Math.atan2(Math.sin(delta), Math.cos(delta));
  if (stage === "entry") {
    const loaded = jumpEntryRig(move);
    const drive = jumpDriveRig(move);
    const dip = easePose(fraction / .77);
    const push = easePose((fraction - .78) / .22);
    const rotation = stance + shortestTurn(takeoffHeading - stance) * easePose(fraction / .52);
    const unwind = move.technique === "counter" ? .38 * Math.sin(Math.PI * fraction) : 0;
    const toe = (move.technique === "pick" || move.technique === "counter") && fraction > .62 && fraction < .94;
    return {
      rig: mixSkateRig(mixSkateRig(base, loaded, dip), drive, push),
      heading: heading + rotation + unwind, lift: 0, sharpness: 0, toe: toe ? (move.foot === "left" ? "right" : "left") : null,
    };
  }
  if (stage === "air") {
    const tucked = move.id === "waltz" ? {
      ...tuckedJump, leftFoot: [-.06, .39, -.45], leftKnee: [.015, .64, -.17],
      rightKnee: [.12, .55, .15], rightFoot: [.13, .13, .20],
      leftHand: [-.61, 1.39, .20], rightHand: [.58, 1.41, .22],
    } : tuckedJump;
    const inAir = mixSkateRig(jumpDriveRig(move), tucked, easePose(fraction / .27));
    return {
      rig: mixSkateRig(inAir, softLanding, easePose((fraction - .76) / .24)),
      heading: heading + takeoffHeading - move.turns * skateFullTurn * (.42 * fraction + .58 * easePose(fraction)),
      lift: move.height * 4 * fraction * (1 - fraction), sharpness: move.id === "waltz" ? .15 : .52,
    };
  }
  if (stage === "hold") {
    return {
      rig: mixSkateRig(softLanding, skatingLanding, easePose(fraction / .61)),
      heading: heading + landingHeading, lift: 0, sharpness: 0,
    };
  }
  return {
    rig: mixSkateRig(skatingLanding, base, easePose(fraction)),
    heading: heading + landingHeading + shortestTurn(stance - landingHeading) * easePose(fraction), lift: 0, sharpness: 0,
  };
}

const spinUpright = {
  hip: [-.12, .95, -.015], shoulder: [-.095, 1.54, .025], head: [-.09, 1.752, .028],
  leftKnee: [-.16, .53, .095], leftFoot: [-.15, .09, -.02],
  rightKnee: [.20, .77, .25], rightFoot: [.04, .45, .08],
  leftElbow: [-.32, 1.38, .21], rightElbow: [.30, 1.36, .23],
  leftHand: [-.16, 1.34, .36], rightHand: [.13, 1.36, .39],
};
const scratchSpin = {
  ...spinUpright, rightKnee: [.06, .56, .18], rightFoot: [-.17, .22, .16],
  leftElbow: [-.275, 1.30, .13], rightElbow: [.21, 1.28, .16],
  leftHand: [.085, 1.41, .23], rightHand: [-.14, 1.43, .25],
};
const spinPositions = {
  "two-foot": {
    ...skateGlideRig(), hip: [0, .91, 0], shoulder: [0, 1.50, .07],
    leftFoot: [-.21, .09, .08], rightFoot: [.21, .09, -.07],
    leftElbow: [-.45, 1.43, .16], rightElbow: [.45, 1.43, .16],
    leftHand: [-.62, 1.34, .35], rightHand: [.62, 1.34, .35],
  },
  "one-foot": spinUpright,
  scratch: scratchSpin,
  backspin: {
    ...scratchSpin, hip: [.13, .97, -.02], shoulder: [.11, 1.55, .02], head: [.13, 1.76, .04],
    rightKnee: [.16, .55, .08], rightFoot: [.16, .09, -.025],
    leftKnee: [.01, .67, -.15], leftFoot: [.13, .31, -.105],
    leftHand: [-.045, 1.51, .22], rightHand: [-.06, 1.29, .24],
  },
  sit: {
    ...spinUpright, hip: [-.13, .49, -.26], shoulder: [-.12, .91, .13], head: [-.11, 1.12, .32],
    leftKnee: [-.22, .48, .19], leftFoot: [-.19, .09, .08],
    rightKnee: [.11, .44, .27], rightFoot: [.17, .38, .70],
    leftElbow: [-.36, .81, .34], rightElbow: [.24, .78, .35],
    leftHand: [-.26, .67, .64], rightHand: [.20, .65, .66],
  },
  layback: {
    ...spinUpright, hip: [-.12, .99, .06], shoulder: [-.11, 1.49, -.25], head: [-.11, 1.64, -.48],
    leftKnee: [-.17, .54, .13], leftFoot: [-.16, .09, .01],
    rightKnee: [.38, .81, -.17], rightFoot: [.30, .51, -.44],
    leftElbow: [-.39, 1.68, -.31], rightElbow: [.31, 1.67, -.34],
    leftHand: [-.20, 1.89, -.43], rightHand: [.14, 1.87, -.46],
  },
  camel: {
    ...spinUpright, hip: [-.07, 1.04, -.025], shoulder: [-.06, 1.08, .55], head: [-.06, 1.18, .76],
    leftKnee: [-.15, .57, .10], leftFoot: [-.14, .09, .01],
    rightKnee: [.13, 1.13, -.49], rightFoot: [.20, 1.16, -.99],
    leftElbow: [-.42, 1.12, .50], rightElbow: [.36, 1.15, .24],
    leftHand: [-.69, 1.09, .30], rightHand: [.61, 1.11, -.13],
  },
};

function spinPose(trick, base, heading) {
  const { stage, fraction } = skateTrickStage(trick);
  const position = spinPositions[trick.profile.id];
  const ready = stage === "entry" ? easePose(fraction) : stage === "exit" ? 1 - easePose(fraction) : 1;
  const total = trick.elapsed / trick.duration;
  const emphasizeMiddle = trick.profile.id === "scratch" ? .67 : .32;
  const rotation = (1 - emphasizeMiddle) * total + emphasizeMiddle * easePose(total);
  const rig = mixSkateRig(base, position, ready);
  if (trick.profile.id !== "two-foot") {
    const [x, , z] = rig[trick.profile.id === "backspin" ? "rightFoot" : "leftFoot"];
    for (const joint of Object.values(rig)) {
      joint[0] -= x * ready;
      joint[2] -= z * ready;
    }
  }
  return {
    rig, heading: heading - trick.profile.turns * skateFullTurn * rotation,
    lift: 0, sharpness: ready * .86,
  };
}

export function getSkatePose(session, animate = true) {
  const { skater, trick } = session;
  const moving = Math.min(1, Math.hypot(skater.vx, skater.vz) / 4.9);
  const stride = animate && !trick ? Math.sin(skater.stride) * moving : 0;
  const lean = skater.lean * (skater.facing > .5 ? -.12 : .12);
  const backwards = skater.backwardStroke;
  const neutral = backwards ? backwardGlideRig(stride, lean) : skateGlideRig(stride, lean);
  const stance = Math.PI * easePose(skater.facing);
  if (!trick) {
    const cross = skater.crossover;
    const rig = cross.strength > .012 ? crossoverRig(cross, cross.backward, neutral) : neutral;
    return { rig, heading: skater.heading + stance, lift: 0, sharpness: 0 };
  }
  return trick.kind === "jump" ? jumpPose(trick.profile, trick, neutral, skater.heading, stance) : spinPose(trick, neutral, skater.heading + stance);
}
