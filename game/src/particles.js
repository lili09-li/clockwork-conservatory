// Ambient particles for the conservatory: fireflies drifting between
// the benches, fountain spray, and a burst of leaves when the vines
// are cut. A seeded generator keeps screenshot renders reproducible.

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Fireflies {
  constructor(width, height, seed = 7, count = 46) {
    const rand = seededRandom(seed);
    this.width = width;
    this.height = height;
    this.flies = Array.from({ length: count }, () => ({
      x: rand() * width,
      y: 140 + rand() * (height - 320),
      phase: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.7,
      radius: 1.1 + rand() * 1.9,
      hue: 42 + rand() * 26,
    }));
  }

  draw(ctx, time) {
    ctx.save();
    for (const fly of this.flies) {
      const x = fly.x + Math.sin(time * 0.0004 * fly.speed + fly.phase) * 34;
      const y = fly.y + Math.cos(time * 0.0006 * fly.speed + fly.phase * 1.7) * 20;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.0011 * fly.speed + fly.phase));
      const grad = ctx.createRadialGradient(x, y, 0, x, y, fly.radius * 6);
      grad.addColorStop(0, `hsla(${fly.hue}, 95%, 72%, ${0.75 * glow})`);
      grad.addColorStop(1, 'hsla(50, 95%, 60%, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, fly.radius * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `hsla(${fly.hue}, 100%, 86%, ${glow})`;
      ctx.beginPath();
      ctx.arc(x, y, fly.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class FountainSpray {
  constructor(x, y, seed = 21, count = 130) {
    const rand = seededRandom(seed);
    this.x = x;
    this.y = y;
    this.drops = Array.from({ length: count }, () => ({
      angle: -Math.PI / 2 + (rand() - 0.5) * 1.15,
      speed: 120 + rand() * 150,
      offset: rand(),
      size: 0.8 + rand() * 1.7,
    }));
  }

  draw(ctx, time) {
    ctx.save();
    for (const drop of this.drops) {
      const t = ((time * 0.00055) + drop.offset) % 1;
      const flight = t * 1.15;
      const x = this.x + Math.cos(drop.angle) * drop.speed * flight;
      const y = this.y + Math.sin(drop.angle) * drop.speed * flight + 260 * flight * flight;
      const alpha = 0.75 * (1 - t * 0.55);
      ctx.fillStyle = `rgba(168, 216, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, drop.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class LeafBurst {
  constructor() {
    this.leaves = [];
    this.bornAt = 0;
  }

  burst(x, y, time, seed = 99) {
    const rand = seededRandom(seed + Math.floor(time));
    this.bornAt = time;
    this.leaves = Array.from({ length: 60 }, () => ({
      x, y,
      vx: (rand() - 0.5) * 260,
      vy: -40 - rand() * 190,
      spin: rand() * Math.PI * 2,
      spinSpeed: (rand() - 0.5) * 9,
      size: 4 + rand() * 8,
      hue: 95 + rand() * 55,
    }));
  }

  draw(ctx, time) {
    if (!this.leaves.length) return;
    const age = (time - this.bornAt) / 1000;
    if (age > 2.6) { this.leaves = []; return; }
    ctx.save();
    for (const leaf of this.leaves) {
      const x = leaf.x + leaf.vx * age;
      const y = leaf.y + leaf.vy * age + 190 * age * age;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(leaf.spin + leaf.spinSpeed * age);
      ctx.fillStyle = `hsla(${leaf.hue}, 55%, 38%, ${Math.max(0, 1 - age / 2.6)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

/** Slow moonbeam dust motes inside the glasshouse. */
export class DustMotes {
  constructor(width, height, seed = 4, count = 70) {
    const rand = seededRandom(seed);
    this.motes = Array.from({ length: count }, () => ({
      x: rand() * width,
      y: rand() * height,
      drift: 4 + rand() * 12,
      size: 0.6 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
    }));
    this.width = width;
    this.height = height;
  }

  draw(ctx, time) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
    for (const mote of this.motes) {
      const x = (mote.x + time * 0.001 * mote.drift) % this.width;
      const y = mote.y + Math.sin(time * 0.0005 + mote.phase) * 9;
      ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(time * 0.0008 + mote.phase));
      ctx.beginPath();
      ctx.arc(x, y, mote.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
