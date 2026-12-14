(() => {
  const $ = id => document.getElementById(id);
  const viewer = document.querySelector('.viewer');
  const canvas = viewer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  viewer.hidden = false;

  // Use exactly the layers exported by #eval in proofs/Oblak.lean.
  const layers = JSON.parse($('layers').textContent);
  const solid = layers.flatMap(([xs,zs], y) =>
    xs.flatMap(x => zs.map(z => ({x,y,z}))));
  // Trace the three copies used in three_can_break, then fail two of them.
  const example = solid.filter(v => v.y === 4 && v.z === 0);
  // Sample two distinct addresses in every other row.
  // Keep the seed fixed so pausing and replaying show the same test.
  let seed = 950;
  function pick(n) {
    seed = seed * 16807 % 2147483647;
    return Math.floor(seed / 2147483647 * n);
  }
  const cut = new Set(layers.flatMap((_,y) => {
    if (y === example[0].y) return example.slice(0,2);
    const row = solid.filter(v => v.y === y);
    const first = row.splice(pick(row.length),1)[0];
    return [first,row[pick(row.length)]];
  }));
  const remaining = solid.filter(v => !cut.has(v));
  // The three_can_break witness in Oblak.lean, using zero-based coordinates.
  const clustered = solid.filter(v => !example.includes(v));
  const count = solid.length;
  // Each experiment starts with a healthy fleet. Reserve x=13 for O-only copies.
  const tests = [
    ['Break it'],
    ['Add a fourth copy', 'One pixel disappears.',
     'Start with all 950 servers online. Take down the three that hold the first pixel in row five of O.'],
    ['Take the fourth offline', 'The same three failures leave both letters intact.',
     'Add a fourth copy of each vulnerable pixel before the test. With 50 extra servers, both letters survive any three failures per row.'],
    ['Reset', 'The fourth failure erases the pixel.',
     'All four servers that held this pixel are offline. If they share a rack, one power failure can do this.']
  ];
  let trial = 0;
  function showCopies() {
    const servers = example.map(v => v.x);
    if (trial >= 2) servers.push(13);
    const failed = trial === 3 ? 4 : 3;
    $('copies').replaceChildren(...servers.map((x,i) => {
      const node = document.createElement('span');
      node.className = i < failed ? 'down' : 'live';
      node.textContent = 'x=' + x;
      return node;
    }));
    return servers.length > failed;
  }

  const replay = JSON.parse($('replay').textContent);
  const steps = [
    ['Can a server fail without erasing a pixel?', 'Imagine 950 servers storing my initials. Each holds one lit pixel of J and one of O.', 7200],
    ['What are the odds of a failure?', 'Give each server an independent 0.1% chance of failing this hour. The chance that at least one fails is 61.3%.', 8000],
    ['Watch the three blue servers.', 'Each one stores a different pixel of J. All three also store the same pixel of O.', 8900],
    ['The same three servers line up behind one pixel of O.', 'Two of them fail. The third still has a copy, so the pixel stays lit.', 8900],
    ['Now take two servers offline in every row.', 'The red crosses mark 34 failures across 17 rows. Every lit pixel in both letters started with at least three copies.', 6500],
    ['Both letters survived these 34 failures.', 'Lean proves that you can read every pixel if at most two servers fail in each row.', 5600]
  ];

  const listing = $('listing');
  const keywords = /\b(theorem|def|by|have|intro|constructor|obtain|exact|decide|fun|Nat|Layer|Address|Prop)\b/g;
  let shown;
  function typeSource(t) {
    const part = replay[step];
    const limit = Math.min(1, t*1.25);
    const position = limit * part.code.length;
    const completed = Math.floor(position);
    const partial = part.code[completed]?.slice(0, Math.floor((position-completed)*part.code[completed].length));
    const key = [step, completed, partial].join(':');
    if (key === shown) return;
    shown = key;

    // The last two excerpts are consecutive halves of the same proof.
    const continuation = step === replay.length-1;
    const lines = continuation ? [...replay[step-1].code] : [];
    const offset = part.line - lines.length;
    lines.push(...part.code.slice(0,completed));
    if (partial !== undefined) lines.push(partial);
    listing.replaceChildren(...lines.map((line,i) => {
      const row = document.createElement('div');
      row.dataset.line = offset+i;
      if (partial !== undefined && i === lines.length-1) row.className = 'typing';
      for (const token of line.split(keywords)) {
        if (token.match(keywords)) {
          const span = document.createElement(/^[A-Z]/.test(token) ? 'i' : 'b');
          span.textContent = token;
          row.append(span);
        } else row.append(token);
      }
      return row;
    }));
    listing.scrollTop = listing.scrollHeight;

    let goals = continuation ? Object.values(replay[step-1].states).at(-1) : null;
    for (const [i, state] of Object.entries(part.states)) {
      if (Number(i) < completed) goals = state;
    }
    $('goal-label').textContent = goals === null ? 'Elaborating…' :
      goals.length ? goals.length+' goal'+(goals.length === 1 ? '' : 's') : '✓ No goals remaining';
    $('goals').textContent = goals ? goals.map(g => '⊢ '+g).join('\n') : '';
  }

  // Sample each exposed cube face on a dense lattice. Clip hidden surfaces
  // using one depth value per ASCII cell, including during the quarter turn.
  const lime = '#afff63';
  function surface(voxels) {
    const key = (x,y,z) => x + 32*y + 1024*z;
    const occupied = new Set(voxels.map(v => key(v.x,v.y,v.z)));
    const samples = [];
    for (const v of voxels) {
      const p = [v.x,v.y,v.z];
      for (let axis=0; axis<3; axis++) {
        for (const sign of [-1,1]) {
          const neighbor = [...p];
          neighbor[axis] += sign;
          if (occupied.has(key(...neighbor))) continue;
          for (let i=0; i<8; i++) {
            for (let j=0; j<8; j++) {
              const q = [...p];
              q[axis] += sign*.5;
              q[(axis+1)%3] += (i-3.5)/8;
              q[(axis+2)%3] += (j-3.5)/8;
              samples.push(q[0]-6, q[1]-8, q[2]-6, axis, sign);
            }
          }
        }
      }
    }
    return new Float32Array(samples);
  }
  let hasCopy = true;
  const intact = surface(solid), damaged = surface(remaining), incomplete = surface(clustered);
  const cols = 144, rows = 56;
  const depths = new Float32Array(cols*rows);
  const ink = new Int8Array(cols*rows);
  const ramp = ':-=+*ox%#@';
  const colors = Array.from(ramp, (_,i) => 'rgb('+[52+14*i,130+14*i,38+9*i].join(',')+')');

  function project(points, yaw, tilt, center, scale) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const a = Math.cos(tilt), b = Math.sin(tilt);
    const facing = [-s*a,-b,c*a];
    const light = [-.5*c-.65*s,-.55,.65*c-.5*s];
    depths.fill(-Infinity);
    for (let i=0; i<points.length; i+=5) {
      const axis = points[i+3], sign = points[i+4];
      if (sign*facing[axis] <= 0) continue;
      const x = points[i], y = points[i+1], z = points[i+2];
      const d = z*c-x*s;
      const distance = d*a-y*b;
      const col = Math.floor((center+(x*c+z*s)*scale)*cols/960);
      const row = Math.floor((310+(y*a+d*b)*scale)*rows/620);
      if (col<0 || col>=cols || row<0 || row>=rows) continue;
      const k = row*cols+col;
      if (depths[k] >= distance) continue;
      depths[k] = distance;
      const value = 4 + light[axis]*sign*4 + distance*.33 - y*.1;
      ink[k] = Math.max(0,Math.min(9,Math.floor(value)));
    }
    ctx.font = 'bold 11px monospace';
    for (let k=0; k<depths.length; k++) {
      if (depths[k] === -Infinity) continue;
      const shade = ink[k];
      ctx.fillStyle = colors[shade];
      ctx.fillText(ramp[shade], (k%cols+.5)*960/cols, (Math.floor(k/cols)+.5)*620/rows);
    }
  }

  // A translucent point cloud lets interior failures remain visible. Perspective,
  // parallax and brightness encode depth, while a second pass keeps Xs legible.
  function xray(t) {
    const yaw = quarter - 2.25*t;
    const tilt = .34*Math.sin(t*Math.PI*.8);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const a = Math.cos(tilt), b = Math.sin(tilt);
    const projected = solid.map(v => {
      const x = v.x-6, y = v.y-8, z = v.z-6;
      const d = z*c-x*s;
      const depth = d*a-y*b;
      const scale = 24*42/(42-depth);
      return {x:480+130*(1-ease(t))+(x*c+z*s)*scale, y:310+(y*a+d*b)*scale,
              depth, down:cut.has(v)};
    }).sort((p,q) => p.depth-q.depth);
    for (const p of projected) {
      if (p.down) continue;
      ctx.globalAlpha = .35+.025*p.depth;
      ctx.fillStyle = lime;
      ctx.font = '18px monospace';
      ctx.fillText('+',p.x,p.y);
    }
    ctx.globalAlpha = 1;
    for (const p of projected) {
      if (!p.down) continue;
      ctx.fillStyle = p.depth < 0 ? '#e15543' : '#ff8969';
      ctx.font = 'bold '+(28+p.depth)+'px monospace';
      ctx.fillText('×',p.x,p.y);
    }
  }

  function probability(t) {
    const n = Math.round(count ** Math.min(1,t*1.5));
    const percent = (100*(1-.999**n)).toFixed(1);
    ctx.fillStyle = lime;
    ctx.font = 'bold 18px monospace';
    for (let i = 0; i < n; i++)
      ctx.fillText('+', 110+i%38*20, 55+Math.floor(i/38)*19);
    ctx.font = '30px monospace';
    ctx.fillText('n = '+n+'   P(≥1 failure) = '+percent+'%',480,575);
  }

  const quarter = Math.PI/2;
  const ease = t => (1-Math.cos(Math.PI*Math.min(1,t*1.7)))/2;
  // Project the same three addresses as the solid, even when other servers
  // obscure them. In the side view their screen coordinates coincide.
  function traceCopies(yaw, tilt, center, scale, progress) {
    const blue = '#77dfff';
    const hits = example.map(v => {
      const x = v.x-6, z = v.z-6;
      const depth = z*Math.cos(yaw)-x*Math.sin(yaw);
      return [center+(x*Math.cos(yaw)+z*Math.sin(yaw))*scale,
        310+((v.y-8)*Math.cos(tilt)+depth*Math.sin(tilt))*scale];
    });
    ctx.save();
    for (const [x,y] of hits) {
      ctx.fillStyle = '#090b0b';
      ctx.fillRect(x-scale/2,y-scale/2,scale,scale);
      ctx.fillStyle = blue;
      ctx.fillRect(x-scale*.42,y-scale*.42,scale*.84,scale*.84);
    }
    if (progress >= .6) {
      const [x,y] = hits[0];
      ctx.strokeStyle = blue;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(320,y);
      ctx.lineTo(252,246);
      ctx.stroke();
      ctx.font = '32px monospace';
      let live = 0;
      example.forEach((server,i) => {
        const failed = cut.has(server) && progress >= .72+i*.1;
        if (!failed) live++;
        const cx = 84+i*84;
        ctx.strokeStyle = ctx.fillStyle = failed ? '#ff8066' : blue;
        ctx.strokeRect(cx-33,246,66,66);
        ctx.fillText(failed ? '×' : '+',cx,279);
      });
      ctx.fillStyle = blue;
      ctx.fillText(live === 1 ? '1 copy' : live+' copies',168,357);
    }
    ctx.restore();
  }

  function draw(t) {
    typeSource(t);
    $('timeline').value = step+t;
    ctx.clearRect(0,0,960,620);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const f = ease(t);
    switch (step) {
      case 0: project(intact, .65+.18*t, .32, 480, 27); break;
      case 1: probability(t); break;
      case 2:
      case 3: {
        const front = step === 2;
        const yaw = front ? .83*(1-f) : quarter*f;
        const tilt = front ? .32*(1-f) : .26*Math.sin(Math.PI*f);
        const center = front ? 480 : 480+130*f;
        const scale = front ? 27+6*f : 33-6*Math.sin(Math.PI*f);
        project(intact, yaw, tilt, center, scale);
        traceCopies(yaw, tilt, center, scale, front ? 0 : t);
        break;
      }
      case 4: xray(t); break;
      case 5:
        project(trial ? intact : damaged, -.68*(1-f), .2*(1-f), 480-233*f, 27+2*f);
        if (t >= .4) project(trial ? (hasCopy ? intact : incomplete) : damaged, quarter, 0, 713, 29);
        if (trial) {
          // Outline the selected pixel at column zero, row five in the side view.
          ctx.strokeStyle = hasCopy ? '#ffffff' : '#ff7658';
          ctx.lineWidth = 4;
          ctx.strokeRect(713-6*29-15,310-4*29-15,30,30);
        }
        break;
    }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0, elapsed = 0, playing = !reduced.matches, frame, last, visible = false;
  const finished = () => step === steps.length-1 && elapsed >= steps[step][2];
  function update() {
    cancelAnimationFrame(frame);
    const [claim, description, duration] = steps[step];
    viewer.classList.toggle('resolved', finished());
    viewer.querySelector('.tagline').hidden = !finished() || trial > 0;
    $('test').hidden = trial === 0;
    if (trial) hasCopy = showCopies();
    $('previous').disabled = step === 0;
    const [action, result, detail] = tests[trial];
    $('skip').textContent = finished() ? action : 'Skip';
    $('claim').textContent = result || claim;
    $('explanation').textContent = detail || description;
    $('motion').textContent = finished() ? 'Replay' : playing ? 'Pause' : 'Play';
    draw(elapsed/duration);
    last = performance.now();
    if (visible && playing) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (now-last >= 45) {
      elapsed = Math.min(steps[step][2],elapsed+Math.min(now-last,100));
      last = now;
      if (finished()) {
        playing = false;
        return update();
      }
      if (elapsed >= steps[step][2]) return go(step+1,true);
      draw(elapsed/steps[step][2]);
    }
    frame = requestAnimationFrame(tick);
  }
  function go(index, autoplay) {
    trial = 0;
    step = (index+steps.length)%steps.length;
    playing = autoplay;
    elapsed = playing ? 0 : steps[step][2];
    update();
  }
  $('skip').onclick = () => {
    if (!finished()) return go(steps.length-1,false);
    trial = (trial + 1) % tests.length;
    update();
  };
  $('previous').onclick = () => go(step-1,false);
  $('next').onclick = () => go(step+1,false);
  $('motion').onclick = () => {
    if (elapsed >= steps[step][2]) return go(step+1,true);
    playing = !playing;
    update();
  };
  reduced.onchange = () => go(step,false);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(viewer);
  if (location.hash === '#proof') $('proof').open = true;
  go(reduced.matches ? steps.length-1 : 0,!reduced.matches);
})();
