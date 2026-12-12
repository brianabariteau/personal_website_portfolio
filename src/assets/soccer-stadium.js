const bowls = {
  BAY: {
    radius: 156, deck: "#422530", seats: ["#aa2b42", "#e74a5b", "#ad2539", "#f3ddd8"],
    rows: [28, 34, 40, 49, 55, 61, 71, 77], trim: "#b63e51", roof: "#d52646",
  },
  BAR: {
    radius: 113, deck: "#2a2546", seats: ["#4e64b4", "#c23267", "#7289d4", "#e6b43f"],
    rows: [19, 26, 33, 45, 52, 59, 70, 77, 83], trim: "#69386c", roof: "#692856",
  },
  ROM: {
    radius: 193, deck: "#404650", seats: ["#a6703e", "#d9a34d", "#a03f56", "#b7b9c6"],
    rows: [14, 20, 26, 32], trim: "#a4957b", roof: "#b7bac5",
  },
  PSG: {
    radius: 121, deck: "#273751", seats: ["#3968a7", "#7298d3", "#36578d", "#d84661", "#d3dbea"],
    rows: [30, 37, 51, 58, 65, 72, 79], trim: "#c13755", roof: "#8b9bb1",
  },
  FLU: {
    radius: 177, deck: "#374b4f", seats: ["#5f9cb2", "#e2bc5c", "#d9da9a", "#4b8976", "#9d465f"],
    rows: [37, 44, 51, 60, 67, 74, 81], trim: "#466a5d", roof: "#d4d7c8",
  },
};

// Straight stands run clockwise from the north touchline.
const straightStands = {
  LIV: {
    deck: "#4a242e", seats: ["#b23745", "#dd565a", "#a42037", "#deaa9e"],
    depths: [76, 60, 52, 82], roofs: ["#b9b9bd", "#79505a", "#a28280", "#9d353e"],
    trim: "#df5562", sign: "THE KOP",
  },
  POR: {
    deck: "#243853", seats: ["#2c5cb2", "#4582d5", "#80b4e9", "#d7eafa"],
    depths: [67, 42, 67, 42], roofs: ["#b7d6eb", null, "#b7d6eb", null],
    trim: "#72a9e2", translucent: true,
  },
  PSV: {
    deck: "#422a32", seats: ["#ad2737", "#d44254", "#eee1dd", "#b04b52"],
    depths: [63, 62, 63, 62], roofs: ["#85868e", "#85868e", "#85868e", "#85868e"],
    trim: "#d26364", whiteBlocks: true,
  },
  BOC: {
    deck: "#243764", seats: ["#3966aa", "#447cc3", "#eec849", "#efc744"],
    depths: [29, 78, 72, 78], roofs: ["#e9b83b", null, null, null],
    trim: "#e8b635", boxes: true,
  },
  MTL: {
    deck: "#324453", seats: ["#3d76a9", "#579ace", "#73a9cc", "#203b68"],
    depths: [49, 32, 42, 25], roofs: ["#a8bacc", null, null, null],
    trim: "#5b93bf", compact: true,
  },
};

const fanSkin = ["#94604e", "#d7ab88", "#785346", "#ead5a7"];

function paintFan(ctx, x, y, colors, row) {
  const seed = Math.imul(Math.round(x * 3), 15731) ^ Math.imul(Math.round(y * 7), 789221) ^ (row * 149);
  const index = (seed ^ (seed >>> 11)) >>> 0;
  if (index % 15 === 0) return;
  ctx.fillStyle = "#111b27a8";
  ctx.fillRect(x - 3.2, y - 1.8, 6.4, 5.8);
  ctx.fillStyle = colors[index % colors.length];
  ctx.fillRect(x - 2.6, y, 5.2, 3.8);
  if (index % 6 === 0) return;
  ctx.fillStyle = fanSkin[(index >>> 5) & 3];
  ctx.fillRect(x - .9, y - 2, 2.4, 2.2);
}

function bowlOutline(pitch, inset, radius) {
  const path = new Path2D();
  path.roundRect(inset * 1.36, inset, pitch.width - inset * 2.72, pitch.height - inset * 2, radius);
  return path;
}

function aroundBowl(pitch, inset, radius, spacing, visit) {
  const { width, height } = pitch;
  const left = inset * 1.36;
  const right = width - left;
  const bottom = height - inset;
  for (let x = left + radius + spacing / 2; x < right - radius; x += spacing) {
    visit(x, inset, 0, -1);
    visit(x, bottom, 0, 1);
  }
  for (let y = inset + radius + spacing / 2; y < bottom - radius; y += spacing) {
    visit(left, y, -1, 0);
    visit(right, y, 1, 0);
  }
  for (let arc = spacing / 2; arc < radius * Math.PI / 2; arc += spacing) {
    const dx = Math.cos(arc / radius);
    const dy = Math.sin(arc / radius);
    const x = left + radius * (1 - dx);
    const y = inset + radius * (1 - dy);
    visit(x, y, -dx, -dy);
    visit(width - x, y, dx, -dy);
    visit(x, height - y, -dx, dy);
    visit(width - x, height - y, dx, dy);
  }
}

function paintBowl(ctx, pitch, bowl, code) {
  const { radius, deck, seats, rows, trim, roof } = bowl;
  ctx.fillStyle = deck;
  ctx.fill(bowlOutline(pitch, 8, radius));
  ctx.strokeStyle = roof;
  ctx.lineWidth = code === "FLU" ? 21 : code === "ROM" ? 8 : 12;
  ctx.stroke(bowlOutline(pitch, code === "FLU" ? 20 : 13, radius));
  ctx.strokeStyle = "#101b2999";
  ctx.lineWidth = 2;
  ctx.stroke(bowlOutline(pitch, 9, radius + 4));
  const aisles = code === "BAR" ? 13 : 8;
  for (const [row, inset] of rows.entries()) {
    const turn = Math.max(26, radius - inset * .76);
    const colors = code === "BAR" ? seats.slice(row < 3 ? 0 : 1, row < 3 ? 3 : 4) : seats;
    ctx.strokeStyle = trim + "80";
    ctx.lineWidth = 3;
    ctx.stroke(bowlOutline(pitch, inset, turn));
    aroundBowl(pitch, inset, turn, 8, (x, y, nx) => {
      if ((nx === 0 ? x : y) % 116 < aisles) return;
      paintFan(ctx, x, y, colors, row);
    });
  }
}

function paintCushions(ctx, pitch) {
  aroundBowl(pitch, 13, 156, 27, (x, y, nx, ny) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(ny, nx));
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(9, -6, 10, 0);
    ctx.quadraticCurveTo(9, 6, 0, 12);
    ctx.quadraticCurveTo(-9, 6, -10, 0);
    ctx.quadraticCurveTo(-9, -6, 0, -12);
    ctx.fillStyle = "#f34a67";
    ctx.fill();
    ctx.strokeStyle = "#fa879290";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  });
}

function paintTrack(ctx, pitch) {
  const { width, height } = pitch;
  ctx.fillStyle = "#3572a6";
  ctx.beginPath();
  ctx.roundRect(45, 39, width - 90, height - 78, 148);
  ctx.fill();
  ctx.strokeStyle = "#d2e9efb8";
  ctx.lineWidth = 1.4;
  for (let lane = 0; lane < 9; lane++) {
    const x = 48 + lane * 5.1;
    const y = 42 + lane * 4.55;
    ctx.beginPath();
    ctx.roundRect(x, y, width - 2 * x, height - 2 * y, 145 - lane * 5.5);
    ctx.stroke();
  }
  ctx.fillStyle = "#293f42";
  ctx.beginPath();
  ctx.roundRect(91, 81, width - 182, height - 162, 95);
  ctx.fill();
  ctx.stroke();
}

function paintRoofRibs(ctx, pitch, radius, concrete) {
  ctx.beginPath();
  aroundBowl(pitch, concrete ? 12 : 20, radius, concrete ? 47 : 34, (x, y, dx, dy) => {
    ctx.moveTo(x + dx * 17, y + dy * 17);
    ctx.lineTo(x - dx * (concrete ? 28 : 12), y - dy * (concrete ? 28 : 12));
  });
  ctx.strokeStyle = concrete ? "#c4ccdc" : "#f3ecd8a6";
  ctx.lineWidth = concrete ? 4.8 : 1.6;
  ctx.stroke();
}

function paintStraightStands(ctx, pitch, stand) {
  const { width, height, centerX, centerY } = pitch;
  const edges = [[centerX, 89], [width - 103, centerY], [centerX, height - 89], [103, centerY]];
  for (const [edge, [x, y]] of edges.entries()) {
    const depth = stand.depths[edge];
    const span = edge % 2 ? (stand.compact ? 513 : 656) : (stand.compact ? 934 : 1040);
    const paleSeats = stand.seats.slice(2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(edge * Math.PI / 2);
    ctx.fillStyle = stand.deck;
    ctx.fillRect(-span / 2 - 6, -depth - 4, span + 12, depth + 7);
    for (let row = 7; row < depth - 4; row += 7) {
      if (depth > 52 && Math.abs(row - depth * .52) < 4) {
        ctx.fillStyle = stand.trim;
        ctx.fillRect(-span / 2, -row - 2, span, 4);
        continue;
      }
      for (let seat = 4 + (row % 2) * 3; seat < span - 3; seat += 8) {
        if (seat % 112 < 9) continue;
        const strip = stand.translucent && Math.floor(seat / 41) % 3 === 0;
        const gold = stand.boxes && edge !== 0 && row > depth * .54 && row < depth * .76;
        const white = stand.whiteBlocks && (seat + row / 2) % 112 > 84;
        const colors = strip || gold || white ? paleSeats : stand.seats;
        paintFan(ctx, seat - span / 2, -row, colors, row);
      }
    }
    if (stand.roofs[edge]) {
      const roofDepth = stand.translucent ? 26 : 11;
      ctx.fillStyle = stand.roofs[edge] + (stand.translucent ? "c0" : "");
      ctx.fillRect(-span / 2 - 5, -depth - 5, span + 10, roofDepth);
      ctx.fillStyle = "#f3f2ed90";
      for (let beam = -span / 2; beam < span / 2; beam += 47) ctx.fillRect(beam, -depth - 5, 2, roofDepth);
    }
    if (stand.boxes && edge === 0) {
      for (let box = -span / 2 + 8; box < span / 2 - 15; box += 24) {
        ctx.fillStyle = "#e4b33f";
        ctx.fillRect(box, -depth + 6, 20, 11);
        ctx.fillStyle = "#456da8";
        ctx.fillRect(box + 2, -depth + 8, 16, 7);
      }
    }
    if (stand.sign && edge === 3) {
      ctx.fillStyle = "#762635";
      ctx.fillRect(-96, -depth + 10, 192, 25);
      ctx.fillStyle = "#fdf3e9";
      ctx.font = "700 16px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(stand.sign, 0, -depth + 22);
    }
    ctx.restore();
  }
}

function paintBocaCorners(ctx, pitch, stand) {
  for (const direction of [1, -1]) {
    ctx.save();
    ctx.translate(direction > 0 ? 0 : pitch.width, pitch.height);
    ctx.scale(direction, -1);
    ctx.beginPath();
    ctx.arc(145, 132, 113, Math.PI, Math.PI * 1.5);
    ctx.arc(145, 132, 44, Math.PI * 1.5, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = stand.deck;
    ctx.fill();
    for (let radius = 48; radius < 111; radius += 7) {
      const colors = radius > 77 && radius < 100 ? stand.seats.slice(2) : stand.seats;
      for (let angle = Math.PI + 4 / radius; angle < Math.PI * 1.5; angle += 8 / radius) {
        paintFan(ctx, 145 + radius * Math.cos(angle), 132 + radius * Math.sin(angle), colors, radius);
      }
    }
    ctx.restore();
  }
}

function paintFloodlights(ctx, pitch) {
  for (const x of [76, pitch.width - 76]) {
    for (const y of [61, pitch.height - 61]) {
      ctx.fillStyle = "#182731";
      ctx.fillRect(x - 14, y - 9, 28, 29);
      ctx.strokeStyle = "#a8aab2";
      ctx.lineWidth = 2.6;
      ctx.strokeRect(x - 9, y - 8, 18, 23);
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 8);
      ctx.lineTo(x + 9, y + 15);
      ctx.moveTo(x + 9, y - 8);
      ctx.lineTo(x - 9, y + 15);
      ctx.stroke();
      ctx.fillStyle = "#fff0c9";
      ctx.fillRect(x - 17, y - 15, 34, 6);
    }
  }
}

function paintOlympicTower(ctx, pitch) {
  ctx.save();
  ctx.translate(pitch.width - 62, 68);
  ctx.fillStyle = "#718091";
  ctx.beginPath();
  ctx.ellipse(-11, 8, 26, 16, -.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9dedb";
  ctx.beginPath();
  ctx.moveTo(-14, 11);
  ctx.quadraticCurveTo(0, -1, 11, -45);
  ctx.lineTo(27, -51);
  ctx.quadraticCurveTo(19, -4, -2, 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#526577";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -43);
  ctx.lineTo(25, -47);
  ctx.stroke();
  ctx.restore();
}

export function paintSoccerStands(ctx, pitch, code) {
  const { width, height, left, right, top, bottom, centerX, centerY } = pitch;
  const surround = ctx.createRadialGradient(centerX, centerY, 295, centerX, centerY, 780);
  surround.addColorStop(0, "#354850");
  surround.addColorStop(1, code === "MTL" ? "#233934" : "#101a29");
  ctx.fillStyle = surround;
  ctx.fillRect(0, 0, width, height);

  const bowl = bowls[code];
  const stand = straightStands[code] ?? straightStands.MTL;
  if (stand.boxes) paintBocaCorners(ctx, pitch, stand);
  if (bowl) paintBowl(ctx, pitch, bowl, code);
  else paintStraightStands(ctx, pitch, stand);

  if (code === "BAY") paintCushions(ctx, pitch);
  if (code === "ROM") paintTrack(ctx, pitch);
  if (code === "PSG" || code === "FLU") paintRoofRibs(ctx, pitch, bowl.radius, code === "PSG");
  if (code === "PSV") paintFloodlights(ctx, pitch);
  if (code === "MTL") paintOlympicTower(ctx, pitch);
  if (code === "BAR") {
    ctx.fillStyle = "#342846";
    ctx.fillRect(centerX - 91, 34, 182, 20);
    ctx.fillStyle = "#ebbe52";
    ctx.font = "700 17px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MÉS QUE UN CLUB", centerX, 43);
  }

  ctx.beginPath();
  ctx.roundRect(left - 26, top - 12, right - left + 52, bottom - top + 24, 15);
  ctx.fillStyle = code === "PSG" ? "#294f7b" : "#274b3d";
  ctx.fill();
  ctx.strokeStyle = (bowl ?? stand).trim;
  ctx.lineWidth = 2;
  ctx.stroke();
}
