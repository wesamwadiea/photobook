// Shared page-layout engine: used by the editor, the previews and the JPG export.
export const newPage = n => ({ n, a: .5, b: .5, cells: Array.from({ length: 6 }, () => ({ img: "", txt: "" })) });
export function rects(n, a, b) {
  const c = (1 - a) / 2;
  if (n == 1) return [[0,0,1,1]];
  if (n == 2) return [[0,0,a,1],[a,0,1-a,1]];
  if (n == 3) return [[0,0,1,b],[0,b,a,1-b],[a,b,1-a,1-b]];
  if (n == 4) return [[0,0,a,b],[a,0,1-a,b],[0,b,a,1-b],[a,b,1-a,1-b]];
  return [[0,0,a,b],[a,0,c,b],[a+c,0,c,b],[0,b,a,1-b],[a,b,c,1-b],[a+c,b,c,1-b]];
}
export function drawPage(el, p, onPick) {          // onPick(i) given => editing mode (shows + buttons)
  el.innerHTML = "";
  rects(p.n, p.a, p.b).forEach((r, i) => {
    const c = p.cells[i], d = document.createElement("div"), inner = document.createElement("div");
    d.className = "cell";
    d.style.cssText = `left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;
    d.appendChild(inner);
    if (c.img) { const im = document.createElement("img"); im.src = c.img; inner.appendChild(im); }
    if (c.txt) { const t = document.createElement("div"); t.className = "cap"; t.textContent = c.txt; inner.appendChild(t); }
    if (onPick) { const b = document.createElement("button"); b.className = "plus" + (c.img ? " small" : ""); b.textContent = c.img ? "✎" : "+"; b.onclick = () => onPick(i); inner.appendChild(b); }
    el.appendChild(d);
  });
}
const loadImg = src => new Promise(r => { if (!src) return r(null); const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
export async function renderJpg(p, W = 3000, H = 2000) {   // high-resolution JPG of one page
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  const m = 14, rs = rects(p.n, p.a, p.b);
  for (let i = 0; i < rs.length; i++) {
    const [x, y, w, h] = rs[i].map((v, k) => v * (k % 2 ? H : W)), cell = p.cells[i];
    const X = x + m, Y = y + m, CW = w - 2 * m, CH = h - 2 * m;
    g.fillStyle = "#f3eafc"; g.fillRect(X, Y, CW, CH);
    const im = await loadImg(cell.img);
    if (im) { const k = Math.max(CW / im.width, CH / im.height), sw = CW / k, sh = CH / k; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, X, Y, CW, CH); }
    if (cell.txt) { g.fillStyle = "#000a"; g.fillRect(X, Y + CH - 80, CW, 80); g.fillStyle = "#fff"; g.font = "44px sans-serif"; g.textAlign = "center"; g.fillText(cell.txt, X + CW / 2, Y + CH - 26, CW - 40); }
  }
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("Canvas blocked: set up CORS, see README")), "image/jpeg", .95));
}
