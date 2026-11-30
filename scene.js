(() => {
  'use strict';

  // These letterforms and the city are drawn on a low-resolution grid.
  const glyphs = {
    P: ['1111110','1111111','1100011','1100011','1111110','1111000','1100000','1100000','1100000'],
    a: ['000000','000000','011110','001111','000011','011111','110011','110011','011111'],
    g: ['000000','000000','011111','110011','110011','110011','011111','000011','000011','011110'],
    e: ['000000','000000','011110','110011','110011','111111','110000','110001','011110'],
    r: ['00000','00000','11011','11111','11100','11000','11000','11000','11000'],
    t: ['001100','001100','111111','111111','001100','001100','001100','001101','000111'],
    '2': ['0111110','1111111','1100011','0000011','0001110','0011100','0110000','1111111','1111111'],
    ':': ['00','00','11','11','00','00','11','11','00'],
    '1': ['001100','011100','111100','001100','001100','001100','001100','111111','111111'],
    '3': ['1111110','1111111','0000011','0000011','0011110','0000011','0000011','1111111','1111110'],
    A: ['0011100','0111110','1100011','1100011','1100011','1111111','1111111','1100011','1100011'],
    M: ['11000011','11100111','11111111','11011011','11011011','11000011','11000011','11000011','11000011'],
  };

  function drawTitle() {
    const canvas = document.getElementById('title-art');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 54;
    canvas.height = 23;
    function line(words, y, color, shadow) {
      let x = 0;
      for (const letter of words) {
        if (letter === ' ') { x += 3; continue; }
        const glyph = glyphs[letter];
        for (const [offset, fill] of [[1, shadow], [0, color]]) {
          ctx.fillStyle = fill;
          glyph.forEach((row, gy) => {
            [...row].forEach((bit, gx) => {
              if (bit === '1') ctx.fillRect(x + gx, y + gy + offset, 1, 1);
            });
          });
        }
        x += glyph[0].length + 1;
      }
    }
    line('Pager at', 0, '#f2edf9', '#80748f');
    line('2:13 AM', 13, '#c6a0ff', '#674e90');
    document.getElementById('game-title').classList.add('with-art');
  }

  // A seeded skyline stays still on resize and varies across the horizon.
  function randomGenerator(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function drawNight() {
    const canvas = document.getElementById('sky');
    const width = Math.max(1, Math.ceil(canvas.clientWidth / 2));
    const height = Math.max(1, Math.ceil(canvas.clientHeight / 2));
    const ctx = canvas.getContext('2d');
    if (!ctx || (width === canvas.width && height === canvas.height)) return;
    canvas.width = width;
    canvas.height = height;
    const random = randomGenerator(213);
    const range = (min, max) => min + Math.floor(random() * (max - min + 1));
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
    }
    const mobile = canvas.clientWidth <= 640;
    const stars = ['#62577d', '#8d7ba4', '#b4a1c5', '#696282', '#67627b'];
    for (let i = 0; i < width * .25; i++) {
      const x = range(1, width - 2);
      const y = range(1, Math.floor(height * .82));
      rect(x, y, 1, 1, stars[range(0, stars.length - 1)]);
      if (i % 23 === 0) {
        rect(x - 2, y, 5, 1, '#807692');
        rect(x, y - 2, 1, 5, '#a99bbd');
        rect(x, y, 1, 1, '#ece3fa');
      }
    }

    // Draw a waning moon one pixel at a time so its edge stays stair-stepped.
    const radius = mobile ? 8 : 12;
    const moonX = Math.floor(width * (mobile ? .85 : .883));
    const moonY = Math.floor(height * .16);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius ** 2 && (dx - radius * .57) ** 2 + (dy + radius * .32) ** 2 > (radius * .91) ** 2) {
          rect(moonX + dx, moonY + dy, 1, 1, dy > radius * .55 ? '#b2a0d1' : '#dacbec');
        }
      }
    }

    // Thin stacked cloud banks catch the light from the city.
    for (let i = 0; i < Math.max(4, width / 60); i++) {
      const x = range(-30, width);
      const y = range(Math.round(height * .38), Math.round(height * .74));
      const len = range(17, 58);
      rect(x, y, len, 1, '#50405f');
      rect(x + 4, y - 1, Math.max(6, len - 14), 1, '#4b3c5a');
      rect(x + 11, y - 2, Math.max(3, len - 26), 1, '#463854');
    }

    function buildings(layer) {
      const {base, minWidth, maxWidth, minHeight, maxHeight, color, edge, lights} = layer;
      for (let x = -18; x < width; ) {
        const w = range(minWidth, maxWidth);
        const h = range(minHeight, maxHeight);
        const roof = height - base - h;
        const type = range(0, 6);
        rect(x, roof, w, height - roof, color);
        rect(x, roof, w, 1, edge);
        if (type === 0 || type === 3) {
          rect(x + 3, roof - 3, Math.max(3, w - 6), 3, color);
          rect(x + 4, roof - 4, Math.max(2, w - 8), 1, edge);
        }
        if (type === 1) {
          const mast = range(4, 10);
          rect(x + Math.floor(w / 2), roof - mast, 1, mast, color);
          if (layer.beacons) rect(x + Math.floor(w / 2), roof - mast, 1, 1, '#e7a09b');
        }
        if (type === 2 && w > 11) {
          rect(x + 4, roof - 6, 6, 4, color);
          rect(x + 5, roof - 7, 4, 1, color);
          rect(x + 5, roof - 2, 1, 2, color);
          rect(x + 8, roof - 2, 1, 2, color);
        }
        for (let row = roof + 4; row < height - 2; row += layer.pitchY) {
          for (let col = x + 3; col < x + w - 2; col += layer.pitchX) {
            if (random() < layer.density) {
              rect(col, row, layer.windowWidth, layer.windowHeight, lights[range(0, lights.length - 1)]);
            }
          }
        }
        x += w + range(1, 3);
      }
    }
    const scale = mobile ? .66 : 1;
    buildings({base: 12, minWidth: 6, maxWidth: 15, minHeight: 10, maxHeight: Math.round(39 * scale), color: '#433752', edge: '#564563', lights: ['#66506c','#695370'], pitchY: 4, pitchX: 4, density: .23, windowWidth: 1, windowHeight: 1});
    buildings({base: 1, minWidth: 8, maxWidth: 24, minHeight: 12, maxHeight: Math.round(41 * scale), color: '#2d293e', edge: '#463b51', lights: ['#6b596c','#86707a','#65566d','#8b7882'], pitchY: 4, pitchX: 4, density: .29, windowWidth: 1, windowHeight: 1});
    buildings({base: -2, minWidth: 12, maxWidth: 28, minHeight: 6, maxHeight: Math.round(25 * scale), color: '#191924', edge: '#2f293a', lights: ['#514354','#715969','#a9878d','#736474','#504658'], pitchY: 4, pitchX: 5, density: .31, windowWidth: 2, windowHeight: 1, beacons: true});
    rect(0, height - 2, width, 2, '#171621');
  }

  function bindSound() {
    const button = document.getElementById('sound-toggle');
    let enabled = false;
    let context;
    try { enabled = localStorage.getItem('pager-0213.sound') === 'on'; } catch { /* Private browsing. */ }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { button.hidden = true; return; }
    const refresh = () => {
      button.setAttribute('aria-pressed', String(enabled));
      button.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
      button.querySelector('use').setAttribute('href', enabled ? '#i-sound-on' : '#i-sound-off');
    };
    async function chirp() {
      try {
        context ||= new Audio();
        if (context.state !== 'running') await context.resume();
        const start = context.currentTime;
        [0, .12].forEach((delay) => {
          const oscillator = context.createOscillator();
          const volume = context.createGain();
          oscillator.type = 'square';
          oscillator.frequency.value = delay ? 865 : 705;
          volume.gain.setValueAtTime(.0001, start + delay);
          volume.gain.exponentialRampToValueAtTime(.027, start + delay + .008);
          volume.gain.exponentialRampToValueAtTime(.0001, start + delay + .075);
          oscillator.connect(volume).connect(context.destination);
          oscillator.start(start + delay);
          oscillator.stop(start + delay + .08);
        });
      } catch { /* Game interactions remain available if audio is blocked. */ }
    }
    button.addEventListener('click', () => {
      enabled = !enabled;
      try { localStorage.setItem('pager-0213.sound', enabled ? 'on' : 'off'); } catch { /* In-memory setting. */ }
      refresh();
      if (enabled) void chirp();
    });
    document.addEventListener('click', (event) => {
      if (enabled && event.target.closest('[data-action="acknowledge"]')) void chirp();
    });
    refresh();
  }

  drawTitle();
  drawNight();
  if ('ResizeObserver' in window) new ResizeObserver(drawNight).observe(document.querySelector('.hero'));
  else window.addEventListener('resize', drawNight);
  bindSound();
})();
