// Every pixel of Gobble Escape, drawn on one canvas: sky, farm, barn, kitchen
// and forest backdrops, the turkey and the farmer, obstacles, pickups, the HUD
// and the title / pause / caught / escaped screens. Nothing here changes state.

import { FIELD, PALETTE, FONT, STAGES, ESCAPE_DISTANCE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Low autumn sun and slow clouds.
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, 1060, 150, 52, 52);
  ctx.fillStyle = PALETTE.sun;
  ctx.globalAlpha = 0.25;
  ellipse(ctx, 1060, 150, 78, 78);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % 1500) - 110;
    const cy = 70 + i * 42;
    ctx.globalAlpha = 0.85;
    ellipse(ctx, cx, cy, 62, 18);
    ellipse(ctx, cx + 38, cy + 6, 44, 14);
    ctx.globalAlpha = 1;
  }
}

function drawHills(ctx, offset) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.lineTo(x, 520 + Math.sin((x + offset * 0.2) * 0.006) * 26);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.lineTo(x, 580 + Math.sin((x + offset * 0.45) * 0.009 + 2) * 18);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawFarmhouse(ctx, offset) {
  const x = 900 - ((offset * 0.6) % 2200);
  if (x < -260 || x > FIELD.width + 40) return;
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x, 420, 200, 140);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 14, 424);
  ctx.lineTo(x + 100, 350);
  ctx.lineTo(x + 214, 424);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x + 82, 490, 36, 70);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + 24, 450, 34, 34);
  ctx.fillRect(x + 142, 450, 34, 34);
}

function drawBarn(ctx, offset) {
  const x = 760 - ((offset * 0.6) % 2200);
  if (x < -320 || x > FIELD.width + 40) return;
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(x, 400, 260, 160);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 16, 404);
  ctx.lineTo(x + 130, 330);
  ctx.lineTo(x + 276, 404);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x + 104, 470, 52, 90);
  ctx.strokeStyle = '#f2e3c2';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 104, 470);
  ctx.lineTo(x + 156, 560);
  ctx.moveTo(x + 156, 470);
  ctx.lineTo(x + 104, 560);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ellipse(ctx, x + 130, 380, 22, 22);
}

function drawKitchen(ctx) {
  // Inside the farmhouse kitchen: tiled wall, a window, hanging pans.
  ctx.fillStyle = PALETTE.kitchenWall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  ctx.fillStyle = PALETTE.kitchenTile;
  for (let x = 0; x < FIELD.width; x += 64) {
    ctx.fillRect(x, 300, 64, 10);
  }
  ctx.fillStyle = '#8fb8d8';
  ctx.fillRect(120, 90, 190, 150);
  ctx.strokeStyle = '#5d3a52';
  ctx.lineWidth = 8;
  ctx.strokeRect(120, 90, 190, 150);
  ctx.beginPath();
  ctx.moveTo(215, 90);
  ctx.lineTo(215, 240);
  ctx.moveTo(120, 165);
  ctx.lineTo(310, 165);
  ctx.stroke();
  ctx.fillStyle = '#3a3a42';
  ellipse(ctx, 980, 150, 46, 10);
  ctx.fillRect(976, 150, 8, 44);
  ellipse(ctx, 1080, 150, 38, 9);
  ctx.fillRect(1076, 150, 7, 38);
  ctx.fillStyle = '#c65d3b';
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText('THANKSGIVING DINNER — TONIGHT!', 420, 120);
}

function drawForest(ctx, offset) {
  ctx.fillStyle = '#2a4a2a';
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 180 - offset * 0.7) % 1500 + 1500) % 1500 - 110;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x + 46, 300 + (i % 3) * 24);
    ctx.lineTo(x + 92, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2a1a';
    ctx.fillRect(x + 38, FIELD.groundY - 46, 16, 46);
    ctx.fillStyle = '#2a4a2a';
  }
}

function drawGround(ctx, offset, stageName) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
  ctx.fillStyle = PALETTE.grass;
  const step = 46;
  const start = -((offset % step) + step) % step;
  for (let x = start; x < FIELD.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY + 12);
    ctx.lineTo(x + 8, FIELD.groundY - 6);
    ctx.lineTo(x + 16, FIELD.groundY + 12);
    ctx.closePath();
    ctx.fill();
  }
  if (stageName === 'Kitchen') {
    ctx.fillStyle = '#b5773a';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = '#8a5a2e';
    for (let x = 0; x < FIELD.width; x += 90) {
      ctx.fillRect(x, FIELD.groundY + 40, 90, 6);
    }
  }
}

function drawCorn(ctx, x, y, size, bob) {
  const cy = y + Math.sin(bob) * 4;
  ctx.fillStyle = '#3a7a2a';
  ctx.beginPath();
  ctx.moveTo(x + size / 2, cy + size);
  ctx.lineTo(x + size / 2 - 10, cy + size + 12);
  ctx.lineTo(x + size / 2 + 10, cy + size + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ellipse(ctx, x + size / 2, cy + size / 2, size / 2, size / 2 + 4);
  ctx.strokeStyle = '#d8a020';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + size / 2 + i * 7, cy + 4);
    ctx.lineTo(x + size / 2 + i * 7, cy + size - 2);
    ctx.stroke();
  }
}

function drawFeather(ctx, x, y, size, bob) {
  const cy = y + Math.sin(bob) * 6;
  ctx.save();
  ctx.translate(x + size / 2, cy + size / 2);
  ctx.rotate(-0.5);
  ctx.fillStyle = PALETTE.feather;
  ellipse(ctx, 0, 0, size / 2, size / 5);
  ctx.strokeStyle = '#d8a020';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-size / 2, 0);
  ctx.lineTo(size / 2, 0);
  ctx.stroke();
  ctx.restore();
}

function drawFence(ctx, o) {
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(o.x, o.y + 8, o.width, 10);
  ctx.fillRect(o.x, o.y + 34, o.width, 10);
  ctx.fillRect(o.x + 4, o.y, 8, o.height);
  ctx.fillRect(o.x + o.width - 12, o.y, 8, o.height);
  ctx.fillStyle = '#a06a3a';
  ctx.fillRect(o.x + 4, o.y - 4, 8, 8);
  ctx.fillRect(o.x + o.width - 12, o.y - 4, 8, 8);
}

function drawHaybale(ctx, o) {
  ctx.fillStyle = PALETTE.hay;
  ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
  ctx.strokeStyle = '#c9a020';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2 - 8, o.height / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 4, o.height / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBranch(ctx, o) {
  ctx.fillStyle = PALETTE.branch;
  ctx.fillRect(o.x, o.y, o.width, o.height);
  ctx.fillStyle = '#5d8a35';
  for (let i = 0; i < 5; i += 1) {
    ellipse(ctx, o.x + 10 + i * 18, o.y + o.height - 4, 14, 8);
  }
  ctx.fillStyle = '#e5534b';
  ellipse(ctx, o.x + 20, o.y + o.height / 2, 6, 6);
  ellipse(ctx, o.x + 66, o.y + o.height / 2 + 6, 6, 6);
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = PALETTE.oven;
  roundRect(ctx, o.x, o.y, o.width, o.height, 8);
  ctx.fill();
  ctx.fillStyle = '#14141a';
  roundRect(ctx, o.x + 10, o.y + 14, o.width - 20, 44, 6);
  ctx.fill();
  // Fire licking inside the oven door.
  const flick = Math.sin(time * 14) * 4;
  ctx.fillStyle = PALETTE.ovenFire;
  ctx.beginPath();
  ctx.moveTo(o.x + 22, o.y + 52);
  ctx.quadraticCurveTo(o.x + 34, o.y + 22 + flick, o.x + 48, o.y + 52);
  ctx.quadraticCurveTo(o.x + 62, o.y + 26 - flick, o.x + 74, o.y + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(o.x + 14, o.y + 68, o.width - 28, 8);
  ctx.fillStyle = '#e5534b';
  ellipse(ctx, o.x + 20, o.y + 72, 4, 4);
  ellipse(ctx, o.x + 34, o.y + 72, 4, 4);
}

function drawKnife(ctx, o) {
  // Red warning marker on the ground while the knife is still falling.
  if (o.y < FIELD.groundY - o.height - 40) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 30px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('!', o.x + o.width / 2, FIELD.groundY - 8);
    ctx.textAlign = 'left';
    ctx.strokeStyle = PALETTE.danger;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(o.x + o.width / 2, o.y + o.height);
    ctx.lineTo(o.x + o.width / 2, FIELD.groundY);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save();
  ctx.translate(o.x + o.width / 2, o.y + o.height / 2);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-6, -o.height / 2);
  ctx.lineTo(10, -o.height / 2 + 26);
  ctx.lineTo(10, o.height / 2 - 26);
  ctx.lineTo(-6, o.height / 2 - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-8, o.height / 2 - 26, 18, 22);
  ctx.restore();
}

function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') drawFence(ctx, o);
  else if (o.kind === 'haybale') drawHaybale(ctx, o);
  else if (o.kind === 'branch') drawBranch(ctx, o);
  else if (o.kind === 'oven') drawOven(ctx, o, time);
  else if (o.kind === 'knife') drawKnife(ctx, o);
}

/** The turkey: a plump brown bird with a fanned tail, mid-stride. */
function drawTurkey(ctx, t, time) {
  const groundY = FIELD.groundY;
  const height = t.sliding > 0 ? 34 : 58;
  // The turkey's drawn top follows its real height: t.y while airborne,
  // tucked low while sliding.
  const top = t.sliding > 0 ? groundY - 34 : t.y;
  const cx = t.x + 32;
  const blink = t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  // Tail fan.
  const tailColors = PALETTE.tail;
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(cx - 18, top + 34);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i % tailColors.length];
    ellipse(ctx, -26, 0, 26, 9);
    ctx.restore();
  }
  // Body and belly.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, cx, top + 32, 30, 24);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, cx + 8, top + 38, 18, 14);
  // Wing, flapping while airborne.
  const flap = t.y < groundY - 58 ? Math.sin(time * 18) * 0.5 : Math.sin(t.runPhase) * 0.12;
  ctx.save();
  ctx.translate(cx - 2, top + 30);
  ctx.rotate(-0.3 + flap);
  ctx.fillStyle = '#6e3d1e';
  ellipse(ctx, -6, 0, 18, 10);
  ctx.restore();
  // Neck, head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fillRect(cx + 16, top + 2, 10, 22);
  ctx.fillStyle = PALETTE.head;
  ellipse(ctx, cx + 24, top + 6, 13, 11);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(cx + 34, top + 2);
  ctx.lineTo(cx + 48, top + 7);
  ctx.lineTo(cx + 34, top + 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, cx + 30, top + 16, 4, 7);
  ctx.fillStyle = '#14141a';
  ellipse(ctx, cx + 28, top + 3, 2.5, 2.5);
  // Legs: two-step run cycle, tucked while sliding or jumping.
  ctx.strokeStyle = PALETTE.leg;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (t.sliding > 0) {
    ctx.beginPath();
    ctx.moveTo(cx - 8, top + 52);
    ctx.lineTo(cx + 18, groundY);
    ctx.moveTo(cx + 8, top + 52);
    ctx.lineTo(cx + 30, groundY);
    ctx.stroke();
  } else if (t.y < groundY - 58) {
    // Airborne: legs tucked under the body, never stretched to the ground.
    ctx.beginPath();
    ctx.moveTo(cx - 6, top + 50);
    ctx.lineTo(cx - 10, top + 62);
    ctx.moveTo(cx + 10, top + 50);
    ctx.lineTo(cx + 14, top + 62);
    ctx.stroke();
  } else {
    const swing = Math.sin(t.runPhase) * 10;
    ctx.beginPath();
    ctx.moveTo(cx - 6, top + 50);
    ctx.lineTo(cx - 6 + swing, groundY);
    ctx.moveTo(cx + 10, top + 50);
    ctx.lineTo(cx + 10 - swing, groundY);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** The farmer: red-faced, hat on, closing in from the left. */
function drawFarmer(ctx, turkeyX, gap, time) {
  const x = Math.max(8, turkeyX - (50 + gap * 1.55));
  const y = FIELD.groundY;
  const bob = Math.abs(Math.sin(time * 9)) * 6;
  // Legs mid-chase.
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const swing = Math.sin(time * 9) * 12;
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 58);
  ctx.lineTo(x + 14 + swing, y);
  ctx.moveTo(x + 30, y - 58);
  ctx.lineTo(x + 30 - swing, y);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x, y - 108 + bob, 44, 54);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(x - 2, y - 108 + bob, 48, 22);
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, x + 22, y - 122 + bob, 15, 15);
  // Hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, x + 22, y - 134 + bob, 24, 7);
  ctx.fillRect(x + 8, y - 152 + bob, 28, 18);
  // Angry eyes and a pointing arm.
  ctx.fillStyle = '#14141a';
  ellipse(ctx, x + 28, y - 124 + bob, 2, 2);
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 100 + bob);
  ctx.lineTo(x + 62, y - 112 + bob);
  ctx.stroke();
  // Shout bubble when he is close.
  if (gap < 45) {
    ctx.fillStyle = '#fff3e0';
    roundRect(ctx, x + 40, y - 196 + bob, 150, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#a63a2e';
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText('COME BACK HERE!', x + 50, y - 170 + bob);
  }
}

function drawHud(ctx, state, stage, muted) {
  ctx.fillStyle = 'rgba(20, 14, 28, 0.78)';
  roundRect(ctx, 16, 14, 420, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px ' + FONT;
  ctx.fillText('SCORE ' + state.score, 32, 50);
  ctx.font = '20px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(Math.floor(state.distance) + ' m / ' + ESCAPE_DISTANCE + ' m  ·  ' + stage.name, 32, 80);
  ctx.fillText('BEST ' + (state.best || 0), 32, 100 - 4);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    const hx = 470 + i * 36;
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 12, 38, hx - 26, 50, hx, 66);
    ctx.bezierCurveTo(hx + 26, 50, hx + 12, 38, hx, 52);
    ctx.fill();
  }
  // Farmer gap bar: how far behind the farmer is.
  ctx.fillStyle = 'rgba(20, 14, 28, 0.78)';
  roundRect(ctx, FIELD.width - 316, 14, 300, 56, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 15px ' + FONT;
  ctx.fillText('FARMER', FIELD.width - 300, 36);
  const barW = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(FIELD.width - 216, 44, barW, 12);
  ctx.fillStyle = state.gap < 30 ? PALETTE.danger : PALETTE.good;
  ctx.fillRect(FIELD.width - 216, 44, barW * (state.gap / 100), 12);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '15px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText(Math.round(state.gap) + '%', FIELD.width - 28, 56);
  ctx.textAlign = 'left';
  if (muted) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'bold 16px ' + FONT;
    ctx.fillText('MUTED (M)', FIELD.width - 120, 96);
  }
  // Distance progress: farmyard → barn → kitchen → forest gate.
  const pw = 460;
  const px = (FIELD.width - pw) / 2;
  const py = FIELD.height - 26;
  ctx.fillStyle = 'rgba(20, 14, 28, 0.78)';
  roundRect(ctx, px - 10, py - 8, pw + 20, 22, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(px, py, pw, 6);
  ctx.fillStyle = PALETTE.good;
  ctx.fillRect(px, py, pw * Math.min(1, state.distance / ESCAPE_DISTANCE), 6);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '13px ' + FONT;
  ctx.fillStyle = PALETTE.corn; ctx.fillText('YOU', px - 34, py + 10);
  ctx.fillText('FOREST GATE', px + pw + 8, py + 10);
}

function drawPanel(ctx, lines, title) {
  ctx.fillStyle = 'rgba(16, 10, 24, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 640;
  const h = 120 + lines.length * 36;
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2 - 20;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.font = 'bold 44px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(title, FIELD.width / 2, y + 66);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px ' + FONT;
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, y + 116 + i * 36);
  });
  ctx.textAlign = 'left';
}

export function renderTitle(ctx, state, best) {
  drawSky(ctx, state.time);
  drawHills(ctx, state.groundOffset);
  drawFarmhouse(ctx, state.groundOffset);
  drawGround(ctx, state.groundOffset, 'Farmyard');
  drawTurkey(ctx, state.turkey, state.time);
  drawFarmer(ctx, state.turkey.x, 78, state.time);
  drawPanel(ctx, [
    'Thanksgiving is tonight — and YOU are the main course.',
    'Run ' + ESCAPE_DISTANCE + ' m from the farmyard, through the barn and',
    'the kitchen, to the forest gate. Dodge fences, hay bales, branches,',
    'ovens and carving knives. Gobble corn, grab golden feathers.',
    '',
    '← → / A D  move      SPACE / ↑ / W  jump (twice!)      ↓ / S  slide',
    'Click also jumps.  P pause · M mute · R restart',
    best > 0 ? 'Best score: ' + best : 'No best score yet — make this turkey proud.',
    '',
    'Press SPACE or click to start running!',
  ], 'GOBBLE ESCAPE');
}

export function renderPaused(ctx, state) {
  drawPanel(ctx, [
    'Take a breath. The farmer is waiting.',
    '',
    'Press P or SPACE to keep running.',
  ], 'PAUSED');
}

export function renderCaught(ctx, state) {
  drawPanel(ctx, [
    'The farmer caught you at ' + Math.floor(state.distance) + ' m.',
    'Score ' + state.score + '  ·  Corn ' + state.cornEaten + '  ·  Dodges ' + state.dodges,
    'Best score: ' + (state.best || 0),
    '',
    'Press R or SPACE to try again — the forest is still out there.',
  ], 'CAUGHT!');
}

export function renderEscaped(ctx, state) {
  drawPanel(ctx, [
    'You made it to the forest gate — free!',
    'Score ' + state.score + '  (includes +' + state.lives * 100 + ' for ' + state.lives + ' lives left)',
    'Corn ' + state.cornEaten + '  ·  Golden feathers ' + state.feathers + '  ·  Time ' + state.time.toFixed(1) + ' s',
    'Best score: ' + (state.best || 0),
    '',
    'Press R or SPACE to run again.',
  ], 'ESCAPED!');
}

export function renderWorld(ctx, world, muted) {
  const state = world.state;
  const stage = world.stageAt();
  if (stage.name === 'Kitchen') drawKitchen(ctx);
  else {
    drawSky(ctx, state.time);
    drawHills(ctx, state.groundOffset);
    if (stage.name === 'Farmyard') drawFarmhouse(ctx, state.groundOffset);
    if (stage.name === 'Barn') drawBarn(ctx, state.groundOffset);
    if (stage.name === 'Forest Gate') drawForest(ctx, state.groundOffset);
  }
  drawGround(ctx, state.groundOffset, stage.name);
  for (const p of state.pickups) {
    if (!p.active) continue;
    if (p.kind === 'feather') drawFeather(ctx, p.x, p.y, p.size, p.bob);
    else drawCorn(ctx, p.x, p.y, p.size, p.bob);
  }
  for (const o of state.obstacles) {
    if (o.active) drawObstacle(ctx, o, state.time);
  }
  drawFarmer(ctx, state.turkey.x, state.gap, state.time);
  drawTurkey(ctx, state.turkey, state.time);
  drawHud(ctx, state, stage, muted);
}
