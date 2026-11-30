(() => {
  const display = document.getElementById("pager-art");
  if (!display) return;

  // Work in whole pixels, including the rotation, before enlarging the sprite.
  function surface(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  const device = surface(224, 128);
  const ctx = device.getContext("2d");
  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }
  function shell(x, y, width, height, corner, color) {
    for (let row = 0; row < height; row++) {
      const inset = Math.max(0, corner - row, corner - (height - row - 1));
      rect(x + inset, y + row, width - inset * 2, 1, color);
    }
  }
  function dots(x, y, width, height, spacing, color) {
    for (let row = 0; row < height; row += spacing) {
      for (let col = (row / spacing % 2) * 2; col < width; col += spacing) {
        rect(x + col, y + row, 1, 1, color);
      }
    }
  }
  function stamp(x, y, pixels, color, scale = 1) {
    pixels.forEach((row, dy) => {
      [...row].forEach((bit, dx) => {
        if (bit !== ".") rect(x + dx * scale, y + dy * scale, scale, scale, color);
      });
    });
  }

  // Belt clip and its metal spring are visible behind the top of the case.
  shell(40, 6, 97, 13, 4, "#111121");
  shell(41, 5, 91, 9, 3, "#454358");
  rect(48, 5, 76, 1, "#838092");
  rect(57, 7, 63, 2, "#282836");
  rect(60, 10, 52, 2, "#141522");

  // Red ridged button on the upper right.
  shell(166, 7, 27, 10, 2, "#24182c");
  shell(167, 5, 24, 9, 2, "#882d40");
  rect(169, 5, 19, 2, "#fa8172");
  rect(168, 7, 21, 4, "#da504e");
  for (let x = 171; x < 190; x += 4) {
    rect(x, 7, 1, 4, "#8b3140");
    rect(x + 1, 7, 1, 3, "#f06c60");
  }

  // Stacked shells form the deep lower and right walls of the housing.
  shell(8, 18, 205, 102, 10, "#090b18");
  shell(7, 16, 205, 102, 10, "#3c384e");
  shell(7, 15, 204, 101, 9, "#202131");
  rect(19, 115, 179, 1, "#555064");
  rect(23, 117, 169, 1, "#131321");
  rect(208, 26, 1, 75, "#5a526b");
  for (let x = 24; x < 191; x += 4) rect(x, 113, 2, 1, "#151622");
  shell(4, 12, 204, 101, 9, "#0e101a");
  shell(5, 12, 201, 97, 8, "#787488");
  shell(6, 14, 200, 96, 7, "#4d4b5c");
  shell(7, 16, 198, 92, 6, "#33333f");
  rect(17, 12, 172, 1, "#b4aabd");
  rect(14, 14, 141, 1, "#82808e");
  rect(6, 24, 1, 67, "#82808d");
  rect(15, 107, 180, 2, "#252634");
  rect(205, 24, 1, 75, "#1b1c2b");
  dots(13, 18, 178, 8, 5, "#3f3e4a");
  dots(13, 92, 181, 11, 5, "#3f3d4a");

  // A small printed badge, activity lamp and recessed screw heads.
  rect(15, 18, 28, 4, "#272833");
  rect(17, 19, 2, 2, "#94939d");
  rect(20, 19, 2, 2, "#94939d");
  rect(24, 19, 15, 1, "#777581");
  shell(179, 18, 7, 4, 1, "#161b22");
  rect(180, 19, 4, 2, "#c74149");
  rect(180, 19, 2, 1, "#ff9981");
  function screw(x, y) {
    shell(x, y, 5, 5, 1, "#191a26");
    shell(x, y, 4, 4, 1, "#555460");
    rect(x + 1, y + 2, 2, 1, "#21212e");
    rect(x + 1, y, 2, 1, "#777481");
  }
  screw(194, 18);
  screw(13, 97);

  // Recessed display bezel with a dark inner lip and a lighter lower edge.
  shell(13, 25, 185, 59, 5, "#656372");
  shell(13, 24, 184, 58, 5, "#191a24");
  shell(15, 25, 181, 56, 4, "#0c1019");
  shell(18, 28, 175, 50, 3, "#424747");
  shell(19, 29, 173, 48, 2, "#777f59");
  shell(20, 30, 171, 46, 1, "#adbb81");
  rect(21, 31, 169, 2, "#949e70");
  rect(21, 33, 2, 40, "#9ba977");
  rect(23, 33, 166, 1, "#a2b17c");
  rect(24, 73, 163, 2, "#bcc88f");
  dots(24, 35, 161, 36, 4, "#a6b67e");

  const ink = "#343e2e";
  const symbols = {
    bars: ["......#", "....#.#", "..#.#.#", "#.#.#.#"],
    mail: ["#########", "##.....##", "#.#...#.#", "#..#.#..#", "#...#...#", "#########"],
    battery: [".#########.", ".#.......##", ".#.###.#.##", ".#.......##", ".#########."],
    bell: ["...#...", "..###..", ".#...#.", ".#...#.", "#######", "...#..."],
    am: [".#..#...#", "#.#.##.##", "###.#.#.#", "#.#.#...#", "#.#.#...#"],
  };
  stamp(28, 37, symbols.bars, ink);
  stamp(40, 36, symbols.mail, ink);
  stamp(53, 36, symbols.bell, ink);
  stamp(171, 36, symbols.battery, ink);
  stamp(166, 63, symbols.am, ink);
  // Squared-off seven-segment characters, with faint inactive segments.
  const segmentMap = { "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg" };
  function segmentDigit(x, y, value) {
    const active = segmentMap[value];
    const segments = [
      ["a", 3, 0, 11, 3], ["b", 14, 3, 3, 8], ["c", 14, 14, 3, 8],
      ["d", 3, 22, 11, 3], ["e", 0, 14, 3, 8], ["f", 0, 3, 3, 8],
      ["g", 3, 11, 11, 3],
    ];
    for (const [name, dx, dy, w, h] of segments) {
      shell(x + dx, y + dy, w, h, 1, active.includes(name) ? ink : "#9fae78");
    }
  }
  segmentDigit(57, 45, "0");
  segmentDigit(77, 45, "2");
  rect(98, 51, 3, 3, ink);
  rect(98, 61, 3, 3, ink);
  segmentDigit(105, 45, "1");
  segmentDigit(125, 45, "3");

  // Speaker slots and chunky keycaps, each with a highlight and cast shadow.
  for (let line = 0; line < 3; line++) {
    shell(24 + line, 89 + line * 4, 37, 3, 1, "#62616b");
    shell(24 + line, 88 + line * 4, 37, 3, 1, "#171923");
    rect(26 + line, 88 + line * 4, 32, 1, "#20212d");
  }
  function key(x, y, width, color) {
    shell(x, y + 1, width, 14, 3, "#1a1b27");
    shell(x + 1, y, width - 2, 12, 3, "#8a8795");
    shell(x + 2, y + 2, width - 3, 11, 2, "#484653");
    shell(x + 2, y + 2, width - 5, 8, 2, color);
    rect(x + 4, y + 1, width - 9, 1, "#a3a0ab");
  }
  key(94, 88, 23, "#646271");
  key(121, 88, 23, "#646271");
  key(153, 87, 31, "#777382");
  stamp(102, 92, ["..#..", ".###.", "#####"], "#c1bdc8");
  stamp(130, 92, ["#####", ".###.", "..#.."], "#c1bdc8");
  stamp(165, 91, [".....#", ".....#", "#....#", ".#...#", "..###."], "#ded8df");

  const sprite = surface(270, 165);
  const scene = sprite.getContext("2d");
  scene.imageSmoothingEnabled = false;
  scene.translate(136, 81);
  scene.rotate(-8 * Math.PI / 180);
  scene.drawImage(device, -111, -63);

  const output = display.getContext("2d");
  output.imageSmoothingEnabled = false;
  output.clearRect(0, 0, display.width, display.height);
  output.drawImage(sprite, 0, 0, display.width, display.height);
})();
