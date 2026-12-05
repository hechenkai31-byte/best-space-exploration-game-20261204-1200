// Starlight Frontier — original top-down space exploration game.
// No network requests. All state lives in this file. Keyboard + mouse.
(function () {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;

  var PLANETS = [
    { name: 'Aurelia',    x: 120, y: 300, r: 34, color: '#4da6ff', res: null,        note: 'Home world. Refuel here for free.', fuel: true },
    { name: 'Tharsis',    x: 320, y: 150, r: 26, color: '#e07a5f', res: 'ti',        note: 'Rust-red desert. Titanium veins in the canyons.' },
    { name: 'Verdant',    x: 540, y: 110, r: 28, color: '#6fbf6f', res: 'h2o',       note: 'Green world. Frozen lakes hide Water Ice.' },
    { name: 'Cryo',       x: 800, y: 180, r: 24, color: '#bfe9ff', res: 'h2o',       note: 'Ice moon. Water Ice, and something buried.' },
    { name: 'Ember',      x: 700, y: 430, r: 30, color: '#ff9f43', res: 'he',        note: 'Volcanic world. Helium-3 vents in the craters.' },
    { name: 'Nexus Station', x: 380, y: 470, r: 22, color: '#ffd166', res: 'data',  note: 'Old relay station. A Data Core is stored here. Refuel here.', fuel: true },
    { name: 'Kestrel Rock',  x: 880, y: 470, r: 18, color: '#c084fc', res: 'data',  note: 'Asteroid outpost. A Data Core in the wreck.' },
    { name: 'Helios Gate',   x: 180, y: 110, r: 20, color: '#ff6b9d', res: 'he',    note: 'Gas giant ring. Helium-3 collectors drift here.' },
    { name: 'Derelict Ark',  x: 620, y: 290, r: 20, color: '#94a3b8', res: 'data',  note: 'Ancient ark. A Data Core in the vault.' }
  ];
  var GOAL = { he: 100, ti: 60, h2o: 40, data: 3 };
  var RES_LABEL = { he: 'Helium-3', ti: 'Titanium', h2o: 'Water Ice', data: 'Data Core' };

  var state = freshState();
  function freshState() {
    return {
      x: 120, y: 300, vx: 0, vy: 0, angle: 0,
      fuel: 100, score: 0, won: false, lost: false, paused: false,
      res: { he: 0, ti: 0, h2o: 0, data: 0 },
      visited: {}, mined: {}, waypoint: null, time: 0
    };
  }

  var keys = {};
  var logEl = document.getElementById('log');
  var statusEl = document.getElementById('status');
  var objectiveEl = document.getElementById('objective');

  function addLog(text) {
    var li = document.createElement('li');
    li.textContent = text;
    logEl.appendChild(li);
    while (logEl.children.length > 8) logEl.removeChild(logEl.firstChild);
  }
  function setStatus(t) { statusEl.textContent = 'Status: ' + t; }

  document.addEventListener('keydown', function (e) {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'e' || e.key === 'E') mineOrScan();
    if (e.key === 'r' || e.key === 'R') { state = freshState(); addLog('Restarted. Launched from Aurelia again.'); setStatus('ready — launch from Aurelia.'); }
    if (e.key === 'p' || e.key === 'P') { state.paused = !state.paused; setStatus(state.paused ? 'paused.' : 'flying.'); }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  document.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('click', function (e) {
    var rect = canvas.getBoundingClientRect();
    var sx = canvas.width / rect.width, sy = canvas.height / rect.height;
    state.waypoint = { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
    setStatus('waypoint set — flying there. Press E near a planet to mine.');
  });

  function nearestPlanet() {
    var best = null, bestD = 1e9;
    for (var i = 0; i < PLANETS.length; i++) {
      var p = PLANETS[i];
      var d = Math.hypot(state.x - p.x, state.y - p.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return { planet: best, dist: bestD };
  }

  function mineOrScan() {
    if (state.won || state.lost || state.paused) return;
    var near = nearestPlanet();
    if (near.dist > near.planet.r + 55) { setStatus('Too far from any planet to mine. Fly closer, then press E.'); return; }
    var p = near.planet;
    if (!state.visited[p.name]) {
      state.visited[p.name] = true; state.score += 10;
      addLog('Discovered ' + p.name + '. ' + p.note);
    }
    if (p.fuel) { state.fuel = 100; addLog('Refuelled at ' + p.name + '. Fuel 100.'); }
    if (!p.res) { setStatus('At ' + p.name + ' (home). Refuelled.'); checkWin(); return; }
    var key = p.name + ':' + p.res;
    var amount = p.res === 'data' ? 1 : (p.res === 'he' ? 20 : 15);
    if (p.res === 'data' && state.mined[key]) { setStatus(p.name + ': Data Core already taken.'); return; }
    if (p.res === 'data') {
      state.mined[key] = true; state.res.data += 1; state.score += 25;
      addLog('Recovered a Data Core at ' + p.name + ' (' + state.res.data + '/3).');
    } else {
      state.res[p.res] += amount; state.score += 5;
      addLog('Mined ' + amount + ' ' + RES_LABEL[p.res] + ' at ' + p.name + ' (' + state.res[p.res] + ').');
    }
    setStatus('Mined at ' + p.name + '.');
    checkWin();
  }

  function checkWin() {
    if (state.res.he >= GOAL.he && state.res.ti >= GOAL.ti && state.res.h2o >= GOAL.h2o && state.res.data >= GOAL.data) {
      var near = nearestPlanet();
      if (near.planet.name === 'Aurelia' && near.dist < near.planet.r + 55) {
        state.won = true; state.score += 100;
        addLog('All resources collected. Returned to Aurelia. MISSION COMPLETE.');
        setStatus('MISSION COMPLETE — you win! Score ' + state.score + '. Press R to play again.');
      } else {
        objectiveEl.textContent = 'Objective: cargo full! Return to Aurelia to win.';
        setStatus('Cargo full — return to Aurelia to win.');
      }
    }
  }

  function update(dt) {
    if (state.paused || state.won || state.lost) return;
    state.time += dt;
    var thrust = 0.12;
    var ax = 0, ay = 0;
    if (keys['w'] || keys['arrowup']) ay -= thrust;
    if (keys['s'] || keys['arrowdown']) ay += thrust;
    if (keys['a'] || keys['arrowleft']) ax -= thrust;
    if (keys['d'] || keys['arrowright']) ax += thrust;
    if (state.waypoint) {
      var dx = state.waypoint.x - state.x, dy = state.waypoint.y - state.y;
      var d = Math.hypot(dx, dy);
      if (d < 8) { state.waypoint = null; }
      else { ax += (dx / d) * thrust * 0.8; ay += (dy / d) * thrust * 0.8; }
    }
    if (ax || ay) {
      state.fuel = Math.max(0, state.fuel - dt * 2.2);
      if (state.fuel <= 0) { state.lost = true; addLog('Out of fuel, drifting. Mission failed. Press R to retry.'); setStatus('Out of fuel — mission failed. Press R to retry.'); }
    }
    state.vx = (state.vx + ax) * 0.985; state.vy = (state.vy + ay) * 0.985;
    state.x += state.vx * dt * 10; state.y += state.vy * dt * 10;
    if (Math.hypot(state.vx, state.vy) > 0.5) state.angle = Math.atan2(state.vy, state.vx);
    state.x = Math.max(14, Math.min(W - 14, state.x));
    state.y = Math.max(14, Math.min(H - 14, state.y));
    var near = nearestPlanet();
    if (near.dist < near.planet.r + 55 && !state.visited[near.planet.name]) {
      state.visited[near.planet.name] = true; state.score += 10;
      addLog('Discovered ' + near.planet.name + '. ' + near.planet.note);
    }
    if (near.planet.fuel && near.dist < near.planet.r + 40) state.fuel = Math.min(100, state.fuel + dt * 8);
  }

  function draw() {
    ctx.fillStyle = '#070d1f'; ctx.fillRect(0, 0, W, H);
    // stars
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < 90; i++) {
      var sx = (i * 137) % W, sy = (i * 89) % H;
      ctx.globalAlpha = 0.25 + ((i * 7) % 10) / 16;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // planets
    for (var j = 0; j < PLANETS.length; j++) {
      var p = PLANETS[j];
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.name, p.x, p.y - p.r - 8);
      ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = '#cfe0ff';
      ctx.fillText(p.res ? RES_LABEL[p.res] : 'Home / Fuel', p.x, p.y + p.r + 14);
    }
    // waypoint
    if (state.waypoint) {
      ctx.strokeStyle = '#ffd166'; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    // ship
    ctx.save(); ctx.translate(state.x, state.y); ctx.rotate(state.angle);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SHIP', state.x + 18, state.y - 10);
    if (state.won) banner('MISSION COMPLETE — Score ' + state.score);
    if (state.lost) banner('OUT OF FUEL — Press R to retry');
    if (state.paused) banner('PAUSED — Press P to resume');
  }
  function banner(t) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(W / 2 - 260, H / 2 - 28, 520, 56);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(t, W / 2, H / 2 + 7);
  }

  function hud() {
    document.getElementById('fuel').textContent = Math.round(state.fuel);
    document.getElementById('r-he').textContent = state.res.he + ' / ' + GOAL.he;
    document.getElementById('r-ti').textContent = state.res.ti + ' / ' + GOAL.ti;
    document.getElementById('r-h2o').textContent = state.res.h2o + ' / ' + GOAL.h2o;
    document.getElementById('r-data').textContent = state.res.data + ' / ' + GOAL.data;
    document.getElementById('score').textContent = state.score;
  }

  var last = 0;
  function loop(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    update(dt); draw(); hud();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // Expose a tiny API for testing (no network).
  window.StarlightFrontier = { state: state, planets: PLANETS, goal: GOAL, mine: mineOrScan };
})();
