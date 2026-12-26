// Records docs/ as the frames of the loop, white dust on black: mkdir cap; sed "s|HERE|$PWD|" tools/record.js | ego-browser nodejs; then uv run --with numpy,pillow tools/pack.py
const fs = await import("node:fs"), ROOT = "HERE/", PIECE = 136, SHOTS = 12, ORDER = [0, 1, 3];  // frames per piece, moments blurred into one frame, pieces of docs/mist.js in the loop
const task = await createTaskSpace("mist film"), page = task.page("p1");
try {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1200, height: 436, deviceScaleFactor: 1.5, mobile: false });
  await page.goto(`file://${ROOT}docs/index.html?t=0`);
  await page.evaluate(({ PIECE, SHOTS, ORDER }) => {
    unit = 1695;
    const uniform = gl.uniform3fv.bind(gl);
    gl.uniform3fv = (at) => uniform(at, at === show.ink ? [1, 1, 1] : [0, 0, 0]);
    window.shot = (j) => {
      const k = Math.floor(j / PIECE), step = LOOP / PIECE;
      from = ORDER.at(k - 1); to = ORDER[k]; born = [1000 + (k - 1) * LOOP, 1000 + k * LOOP];
      draw(SHOTS, (s) => { const i = j % PIECE + s / SHOTS; clock = 1000 + k * LOOP + i * step; form = Math.min(1, i * step / 4.5); });
      return canvas.toDataURL("image/png").slice(22);
    };
  }, { PIECE, SHOTS, ORDER });
  for (let j = 0; j < ORDER.length * PIECE; j += 4) {
    const frames = await page.evaluate((j) => [0, 1, 2, 3].map((q) => shot(j + q)), j);
    frames.forEach((data, q) => fs.writeFileSync(`${ROOT}cap/${String(j + q).padStart(3, "0")}.png`, Buffer.from(data, "base64")));
  }
} finally { await task.finish({ keep: [] }); }
