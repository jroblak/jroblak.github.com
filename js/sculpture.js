(() => {
  const viewer = document.querySelector('.viewer');
  const canvas = viewer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  viewer.hidden = false;

  const { sin, cos, PI } = Math;
  const shapes = [
    ['Trefoil', t => [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -sin(3*t)], .47],
    ['J / O', null],
    ['Orbit', t => [2.5*cos(t), 2.5*sin(t), 1.25*sin(4*t)], .49],
    ['Figure 8', t => [(2+cos(2*t))*cos(3*t), (2+cos(2*t))*sin(3*t), sin(4*t)], .45]
  ];
  const unit = v => {
    const length = Math.hypot(...v);
    return v.map(n => n / length);
  };
  const cross = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a];

  // Sweep a circular section along the curve. Store position and normal per sample.
  function tube(curve, radius) {
    const points = [];
    for (let i = 0; i < 720; i++) {
      const t = i * 2 * PI / 720;
      const p = curve(t);
      const tangent = unit(curve(t + .001).map((v,j) => v - p[j]));
      const u = unit(cross(tangent, [0,0,1]));
      const v = cross(tangent, u);
      for (let j = 0; j < 88; j++) {
        const angle = j * 2 * PI / 88;
        const n = u.map((a,k) => a*cos(angle) + v[k]*sin(angle));
        points.push(p[0]+radius*n[0], p[1]+radius*n[1], p[2]+radius*n[2], ...n);
      }
    }
    return new Float32Array(points);
  }

  // Intersect two letter silhouettes. Viewed down Z the solid reads J,
  // and down X the same solid reads O.
  function monogram() {
    const points = [];
    function inside(x,y,z) {
      const j = (Math.abs(x) < 1.85 && y >= 1.7 && y < 2.65) ||
        (x > .48 && x < 1.55 && y >= -1) ||
        (y < -1 && Math.abs(Math.hypot(x + .13,y + 1) - 1.14) < .54);
      const o = Math.abs(Math.hypot(z, Math.max(0,Math.abs(y) - .8)) - 1.36) < .53;
      return j && o;
    }
    const step = .048;
    for (let x=-2; x<=2; x+=step) {
      for (let y=-2.7; y<=2.7; y+=step) {
        for (let z=-2; z<=2; z+=step) {
          if (!inside(x,y,z)) continue;
          const nx = inside(x-step,y,z) - inside(x+step,y,z);
          const ny = inside(x,y-step,z) - inside(x,y+step,z);
          const nz = inside(x,y,z-step) - inside(x,y,z+step);
          if (nx || ny || nz) points.push(x,y,z, ...unit([nx,ny,nz]));
        }
      }
    }
    return new Float32Array(points);
  }

  let index = 0, yaw = .12, pitch = -.12, points;
  let columns, rows, depth, shades;
  // Rasterize the glyphs once at double resolution, then stamp the lit cells.
  const atlas = document.createElement('canvas');
  const glyphs = '.,:;-~=+!*oO0JX%#@';
  atlas.width = 12 * glyphs.length;
  atlas.height = 20;
  const pen = atlas.getContext('2d');
  pen.font = 'bold 19px monospace';
  for (let i = 0; i < glyphs.length; i++) {
    const t = i / (glyphs.length - 1);
    pen.fillStyle = 'rgb(' + [28+199*t, 82+173*t, 42+105*t].join(',') + ')';
    pen.fillText(glyphs[i], 12*i, 16);
  }

  function draw() {
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
    const scale = rows / 7.25;
    depth.fill(-Infinity);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (let i = 0; i < points.length; i += 6) {
      const nx = a*points[i+3] + b*points[i+5];
      const nz0 = a*points[i+5] - b*points[i+3];
      const ny = c*points[i+4] - d*nz0;
      const nz = d*points[i+4] + c*nz0;
      if (nz <= 0) continue;
      const x = a*points[i] + b*points[i+2];
      const z0 = a*points[i+2] - b*points[i];
      const y = c*points[i+1] - d*z0;
      const z = d*points[i+1] + c*z0;
      const col = Math.floor(columns/2 + x*scale*20/12);
      const row = Math.floor(rows/2 - y*scale);
      const cell = row*columns + col;
      if (depth[cell] >= z) continue;
      depth[cell] = z;
      const diffuse = Math.max(0, -.48*nx + .64*ny + .6*nz);
      const light = .27 + .69*diffuse + .4*(1-nz)**3 + .048*z;
      shades[cell] = Math.max(0, Math.min(glyphs.length-1, Math.floor(light * glyphs.length)));
    }
    for (let i = 0; i < depth.length; i++) {
      if (depth[i] === -Infinity) continue;
      ctx.drawImage(atlas, shades[i]*12,0,12,20, (i%columns)*12, Math.floor(i/columns)*20,12,20);
    }
  }

  function resize() {
    columns = Math.max(78, Math.round(canvas.clientWidth/5));
    rows = Math.round(columns * .6 / 1.16);
    canvas.width = columns*12;
    canvas.height = rows*20;
    depth = new Float32Array(columns*rows);
    shades = new Uint8Array(columns*rows);
    draw();
  }
  function select(step) {
    index = (index + step + shapes.length) % shapes.length;
    const [name, curve, radius] = shapes[index];
    document.querySelector('#shape').textContent = '0' + (index + 1) + ' / ' + name;
    points = curve ? tube(curve, radius) : monogram();
    yaw = curve ? .12 : 0;
    pitch = curve ? -.12 : 0;
    if (depth) draw();
  }
  select(0);
  resize();
  new ResizeObserver(resize).observe(canvas);
  document.querySelector('#next').onclick = () => select(1);
  document.querySelector('#previous').onclick = () => select(-1);

  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing, visible = false, frame, last = 0;
  function animate(time) {
    if (time-last >= 48) {
      yaw += Math.min(time-last, 100) * .00021;
      last = time;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function play(enabled) {
    playing = enabled;
    motion.textContent = playing ? 'Ⅱ' : '▶';
    motion.setAttribute('aria-label', playing ? 'Pause rotation' : 'Play rotation');
    cancelAnimationFrame(frame);
    if (playing && visible) frame = requestAnimationFrame(animate);
  }
  play(!reduced.matches);
  reduced.onchange = () => play(!reduced.matches);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play(playing);
  }).observe(canvas);
  motion.onclick = () => play(!playing);

  let drag;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => { drag = null; };
  canvas.onpointermove = e => {
    if (!drag) return;
    if (playing) play(false);
    yaw += (e.clientX-drag[0])*.012;
    pitch += (e.clientY-drag[1])*.012;
    drag = [e.clientX,e.clientY];
    draw();
  };
  canvas.onkeydown = e => {
    if (e.key === ' ') {
      e.preventDefault();
      play(!playing);
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      play(false);
      yaw += .18*((e.key==='ArrowRight') - (e.key==='ArrowLeft'));
      pitch += .18*((e.key==='ArrowDown') - (e.key==='ArrowUp'));
      draw();
    }
  };

  const terminal = document.querySelector('.command');
  const input = terminal.querySelector('input');
  const output = terminal.querySelector('output');
  terminal.hidden = false;
  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== input && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      input.focus();
    }
    if (e.key === 'Escape') {
      output.textContent = input.value = '';
      input.blur();
    }
  });
  terminal.onsubmit = e => {
    e.preventDefault();
    const command = input.value.trim().toLowerCase();
    output.textContent = input.value = '';
    switch (command) {
      case 'about':
      case 'experience': location.hash = command; break;
      case 'patents': location.assign(document.getElementById('patents-link').href); break;
      case 'next': select(1); break;
      case 'turn':
        play(false);
        yaw += PI/2;
        draw();
        break;
      case 'pause': play(false); break;
      case 'play': play(true); break;
      case 'whoami':
        select(1-index);
        play(false);
        output.textContent = 'Justin Oblak / Head of Global Infrastructure at Rippling'; break;
      case 'help': output.textContent = 'about, experience, patents, whoami, next, turn, pause, play, clear'; break;
      case 'clear':
      case '': break;
      default: output.textContent = 'Unknown command. Type help.';
    }
  };
})();
