// Rain streaks on a see-through canvas over the picture.
export function createRain(under) {
  let canvas, drops = [];
  const make = () => {
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
    under.after(canvas);
    drops = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), speed: 0.9 + Math.random() * 0.8, long: 0.02 + Math.random() * 0.03 }));
  };
  return {
    /** on: is it raining; speed 0 to 1.2 and steer -1 to 1 slant and stretch the streaks. */
    draw(on, { speed, steer }, dt) {
      if (!on) { canvas?.remove(); canvas = undefined; return; }
      if (!canvas) make();
      const w = Math.round(innerWidth * 0.75), h = Math.round(innerHeight * 0.75), g = canvas.getContext('2d'), slant = 0.12 + steer * 0.15;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(200,215,235,0.34)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (const d of drops) {
        d.y += d.speed * dt * (1.6 + speed * 1.4);
        d.x += slant * d.speed * dt * (0.6 + speed);
        if (d.y > 1.05 || d.x > 1.05 || d.x < -0.05) { d.y = -0.05; d.x = Math.random() * 1.1 - 0.05; }
        const long = d.long * (1 + speed * 1.5);
        g.moveTo(d.x * w, d.y * h);
        g.lineTo((d.x - slant * long * 0.6) * w, (d.y - long) * h);
      }
      g.stroke();
    },
  };
}
