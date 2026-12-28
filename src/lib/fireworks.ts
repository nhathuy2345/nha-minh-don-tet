// Coordinates are in CSS pixels, time in seconds. Each shell has its own clock.
type Pattern = 'peony' | 'willow' | 'rings' | 'mai' | 'heart' | 'star';
type Point = { x: number; y: number };
type Ember = Point & { color: string; delay: number; life: number; seed: number; size: number };
type Shell = Point & { start: number; pattern: Pattern; colors: string[]; stars: Ember[] };

const TAU = Math.PI * 2;
const palettes = [
  ['#ff396e', '#ffb287', '#ffcf52'],
  ['#22edcf', '#4c95ff', '#ffe688'],
  ['#ffad32', '#ff6124', '#fff1a6'],
  ['#af68ff', '#ff62bc', '#6edaff'],
];
const patterns: Pattern[] = ['peony', 'rings', 'willow', 'mai', 'star', 'heart'];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const random = (min: number, max: number) => min + Math.random() * (max - min);

function scatter(pattern: Pattern, colors: string[], compact: boolean) {
  const stars: Ember[] = [];
  const count = compact ? 80 : 135;
  const add = (x: number, y: number, color: string, delay: number, life: number, size = 1) => {
    stars.push({ x, y, color, delay, life, size, seed: Math.random() * TAU });
  };
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count;
    const x = Math.cos(a), y = Math.sin(a);
    let r = random(0.92, 1.06);
    let color = colors[i % 5 === 0 ? 1 : 0];
    switch (pattern) {
      case 'heart':
        add(y ** 3, -(13 * x - 5 * Math.cos(2*a) - 2 * Math.cos(3*a) - Math.cos(4*a)) / 17,
          i % 4 ? '#ff3065' : '#ff99ae', 0, random(1.35, 1.8));
        continue;
      case 'star': {
        const step = i * 10 / count;
        const k = Math.floor(step);
        const edge = (j: number, fn: (angle: number) => number) =>
          fn(j * Math.PI / 5 - Math.PI / 2) * (j % 2 ? 0.46 : 1);
        const lerp = (fn: (angle: number) => number) =>
          edge(k, fn) * (1 - step + k) + edge(k + 1, fn) * (step - k);
        add(lerp(Math.cos), lerp(Math.sin), '#ffbd40', 0, random(1.35, 1.8));
        continue;
      }
      case 'mai':
        r = (0.73 + 0.27 * Math.cos(5 * (a + Math.PI / 2))) * random(0.97, 1.02);
        color = i % 4 ? '#ffb627' : '#fff59a';
        break;
      case 'rings':
        r = i % 2 ? 1 : 0.64;
        color = i % 2 ? colors[0] : colors[2];
        break;
      case 'willow':
        r *= random(0.6, 1.09);
        add(x*r, y*r - 0.23, i % 3 ? '#ffa12f' : '#ffe78e', 0, random(1.7, 2.55), 0.85);
        continue;
      case 'peony':
        // Project a Fibonacci sphere, preserving the bright outer rim.
        r *= Math.sqrt(1 - (2 * i / count - 1) ** 2);
        add(Math.cos(i * 2.4)*r, Math.sin(i * 2.4)*r, color, 0, random(1.1, 1.85));
        continue;
    }
    add(x*r, y*r, color, 0, random(1.25, 1.8));
  }
  // A second ignition opens a contrasting centre.
  for (let i = 0; i < count / 3; i++) {
    const a = random(0, TAU), r = random(0.08, pattern === 'mai' ? 0.3 : 0.44);
    add(Math.cos(a)*r, Math.sin(a)*r, pattern === 'mai' ? '#ff5926' : colors[2],
      random(0.07, 0.19), random(0.5, 1.1), 0.8);
  }
  return stars;
}

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Pre-render the night sky, riverside houses and lanterns once per resize.
function skyline(w: number, h: number, scale: number) {
  const sky = surface(Math.round(w * scale), Math.round(h * scale));
  const ctx = sky.getContext('2d')!;
  ctx.scale(scale, scale);
  const night = ctx.createLinearGradient(0, 0, 0, h);
  night.addColorStop(0, '#03071b');
  night.addColorStop(0.48, '#111438');
  night.addColorStop(0.76, '#44204b');
  night.addColorStop(0.84, '#ad4450');
  night.addColorStop(0.86, '#301730');
  night.addColorStop(1, '#060c22');
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff4d7';
  for (let i = 0; i < w * h / 1700; i++) {
    ctx.globalAlpha = random(0.15, 0.75);
    const size = random(0.45, 1.6);
    ctx.fillRect(Math.random()*w, Math.random()*h*0.74, size, size);
  }
  ctx.globalAlpha = 1;
  const shore = h * 0.855;
  const unit = Math.min(w * 0.09, h * 0.075);
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -unit; x < w;) {
      const width = unit * random(0.5, 1.2);
      const y = shore - unit * (layer ? random(0.22, 0.72) : random(0.6, 1.35));
      ctx.fillStyle = layer ? '#100d22' : '#301a3c';
      ctx.fillRect(x, y, width + 1, shore - y);
      ctx.beginPath();
      ctx.moveTo(x - 0.12*width, y - width*0.08);
      ctx.quadraticCurveTo(x + width*0.18, y + width*0.04, x + width*0.5, y - width*0.36);
      ctx.quadraticCurveTo(x + width*0.82, y + width*0.04, x + width*1.12, y - width*0.08);
      ctx.lineTo(x + width, y + 2);
      ctx.lineTo(x, y + 2);
      ctx.fill();
      ctx.fillStyle = layer ? '#ffb853' : '#e36a49';
      for (let j = 1; j < 5; j++) {
        if (Math.random() < 0.35) continue;
        ctx.fillRect(x + width*j/5, y + 3, width*0.08, unit*0.09);
      }
      if (layer && Math.random() > 0.25) {
        ctx.fillStyle = '#ff4934';
        ctx.beginPath();
        ctx.ellipse(x, y+3, unit*0.07, unit*0.09, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffad53';
        for (let j = 0; j < 16; j++) {
          ctx.globalAlpha = random(0.05, 0.5);
          ctx.fillRect(x + random(-6, 6), shore + random(1, h*0.14), random(1, 8), 1);
        }
        ctx.globalAlpha = 1;
      }
      x += width;
    }
  }
  return sky;
}

export function createFireworkScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const shells: Shell[] = [];
  const glows = new Map<string, HTMLCanvasElement>();
  let sequence = 0;
  let w = 0, h = 0;
  let sky: HTMLCanvasElement;
  const resize = () => {
    w = Math.max(1, canvas.clientWidth);
    h = Math.max(1, canvas.clientHeight);
    const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w*h)));
    sky = skyline(w, h, scale);
    canvas.width = sky.width;
    canvas.height = sky.height;
    ctx.scale(canvas.width/w, canvas.height/h);
  };
  resize();

  function glowSprite(color: string) {
    let sprite = glows.get(color);
    if (!sprite) {
      sprite = surface(96, 96);
      const brush = sprite.getContext('2d')!;
      const light = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
      light.addColorStop(0, '#fffcea');
      light.addColorStop(0.12, color);
      light.addColorStop(0.38, color + '55');
      light.addColorStop(1, color + '00');
      brush.fillStyle = light;
      brush.fillRect(0, 0, 96, 96);
      glows.set(color, sprite);
    }
    return sprite;
  }

  const launch = (now: number, x: number, y: number, pattern?: Pattern) => {
    if (shells.length >= (w < 650 ? 7 : 11)) shells.shift();
    const colors = palettes[(sequence + Math.floor(sequence / patterns.length)) % palettes.length];
    const kind = pattern ?? patterns[sequence % patterns.length];
    sequence++;
    if (typeof x !== 'number' || !Number.isFinite(x)) x = 0.5;
    if (typeof y !== 'number' || !Number.isFinite(y)) y = 0.35;
    shells.push({ start: now, x: clamp(x), y: clamp(y), pattern: kind, colors,
      stars: scatter(kind, colors, w < 650) });
  };

  const draw = (now: number) => {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(sky, 0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const glow = (x: number, y: number, color: string, radius: number, alpha: number) => {
      ctx.globalAlpha = clamp(alpha);
      ctx.drawImage(glowSprite(color), x-radius, y-radius, radius*2, radius*2);
    };
    const unit = Math.min(w*0.32, h*0.268);
    const dot = Math.min(1.4, Math.max(0.72, unit / 145));
    for (let i = shells.length-1; i >= 0; i--) {
      const shell = shells[i];
      const elapsed = now - shell.start;
      if (elapsed < 0) continue;
      const age = elapsed - 0.78;
      if (age > 2.6) {
        shells.splice(i, 1);
        continue;
      }
      const x = shell.x*w, y = shell.y*h;
      // The launcher sits nearer the centre, with a decelerating ascent.
      if (age < 0.3) {
        ctx.strokeStyle = '#ffce64';
        ctx.lineWidth = 1.35*dot;
        let last: Point | undefined;
        for (let j = 0; j < 30; j++) {
          const t = (elapsed - j*0.011)/0.78;
          if (t < 0 || t > 1) continue;
          const px = x + (w*0.5-x)*0.36*(1-t) + Math.sin(j*13)*j*0.07;
          const py = y + (h*0.85-y)*(1-t)**1.65;
          if (last) {
            ctx.globalAlpha = (1-j/30)**2;
            ctx.beginPath();
            ctx.moveTo(last.x, last.y);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
          last = { x: px, y: py };
          glow(px, py, '#ffac36', (j ? 5 : 16)*dot, (1-j/30)**2);
        }
      }
      if (age < 0) continue;
      const willow = shell.pattern === 'willow';
      const hue = willow || shell.pattern === 'mai' || shell.pattern === 'star'
        ? '#ffad32' : shell.pattern === 'heart' ? '#ff396e' : shell.colors[0];
      const fade = clamp(1-age/2);
      glow(x, y, hue, unit*1.65, 0.19*fade);
      glow(x, y, '#ffd272', unit*0.47, Math.exp(-age*8));
      // Rippling reflection beneath each burst.
      ctx.fillStyle = hue;
      for (let j = 0; j < 38; j++) {
        const dx = Math.sin(j*26.3 + now*1.8) * (0.05+j*0.006)*unit;
        ctx.globalAlpha = fade*(1-j/40)*0.56;
        ctx.fillRect(x + dx - unit*0.06, h*(0.858 + j*0.0037), unit*(0.05+0.1*Math.sin(j*5)**2), dot);
      }
      const drag = willow ? 1.8 : 2.9;
      const gravity = willow ? 0.27 : 0.105;
      for (const star of shell.stars) {
        const t = age-star.delay;
        if (t < 0 || t > star.life) continue;
        const progress = t/star.life;
        // Avoid burning out the centre while all sparks still overlap.
        const ignition = 0.15 + 0.85 * clamp(t / 0.32);
        const bright = ignition * clamp((1-progress)*2.1) * (0.78 + 0.22*Math.cos(21*t + star.seed));
        const radius = unit*(1-Math.exp(-drag*t));
        const px = x + radius*star.x + unit*0.024*t*t;
        const py = y + radius*star.y + unit*gravity*t*t;
        const width = star.size * dot * (0.5 + 0.5 * ignition);
        ctx.strokeStyle = star.color;
        // Sample earlier positions on the same trajectory to taper the curved trails.
        let ax = px, ay = py;
        const steps = willow ? 6 : 3;
        const tail = Math.min(t * 0.82, willow ? 0.62 : 0.32);
        for (let j = 1; j <= steps; j++) {
          const past = t - tail*j/steps;
          const distance = unit*(1-Math.exp(-drag*past));
          const bx = x + distance*star.x + unit*0.024*past*past;
          const by = y + distance*star.y + unit*gravity*past*past;
          ctx.globalAlpha = bright*(1-(j-1)/steps)*0.72;
          ctx.lineWidth = width*(1.86-j/steps);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
          if (willow && j % 2 === 0 && t > 0.42) {
            const glint = Math.sin(star.seed*18 + t*9 + j*5);
            ctx.fillStyle = '#ffe98e';
            ctx.globalAlpha = bright * glint**6;
            ctx.fillRect(bx + glint*3, by + Math.sin(j + star.seed)*4, width*1.6, width*1.6);
          }
          ax = bx;
          ay = by;
        }
        glow(px, py, star.color, width * (6.3 + 2*bright), bright);
        ctx.globalAlpha = bright;
        ctx.fillStyle = '#fff6cc';
        if (t > 0.42 && Math.cos(12*t + star.seed*9) > 0.97) {
          const ray = width * 4.5;
          ctx.globalAlpha = bright * 0.68;
          ctx.fillRect(px - ray, py - 0.4, ray * 2, 0.8);
          ctx.fillRect(px - 0.4, py - ray, 0.8, ray * 2);
        }
        ctx.fillRect(px-width*0.65, py-width*0.65, width*1.3, width*1.3);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
  return { resize, launch, draw };
}
