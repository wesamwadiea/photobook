// Page-flip viewer with arrows + swipe. Used by preview.html and admin-view.html
import { drawPage } from "./layout.js";
export function initViewer(book, box) {
  let i = 0;
  box.innerHTML = `<div class="flip"><div class="page" id="pg"></div></div>
   <div class="bar" style="justify-content:center;margin-top:12px"><button class="alt" id="pr">◀</button><b id="pn"></b><button class="alt" id="nx">▶</button></div>`;
  const show = () => { const old = box.querySelector("#pg"), c = old.cloneNode(false); old.replaceWith(c); drawPage(c, book.pages[i]); box.querySelector("#pn").textContent = `Page ${i+1} / ${book.pages.length}`; };
  const go = d => { i = Math.max(0, Math.min(book.pages.length - 1, i + d)); show(); };
  box.querySelector("#pr").onclick = () => go(-1); box.querySelector("#nx").onclick = () => go(1);
  let x0 = null; const f = box.querySelector(".flip");
  f.onpointerdown = e => x0 = e.clientX; f.onpointerup = e => { if (x0 != null && Math.abs(e.clientX - x0) > 40) go(e.clientX < x0 ? 1 : -1); x0 = null; };
  show();
}
