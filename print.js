import { drawBarcodeToCanvas } from "./barcode-utils.js";

function decodePayload() {
  try {
    const hash = location.hash.slice(1);
    if (!hash) return [];
    const json = atob(decodeURIComponent(hash));
    const data = JSON.parse(json);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const payloads = decodePayload();
  const list = document.querySelector("#list");
  const errorEl = document.querySelector("#error");

  if (!payloads.length) {
    errorEl.textContent = "No data to print";
    return;
  }

  payloads.forEach((p, i) => {
    const wrap = document.createElement("div");
    wrap.className = "item";
    const cv = document.createElement("canvas");
    cv.width = 1200;
    cv.height = 560;
    wrap.appendChild(cv);
    list.appendChild(wrap);
    drawBarcodeToCanvas(cv, p.text, p.options, errorEl);
  });

  setTimeout(() => window.print(), 100);
  document
    .querySelector("#printNow")
    .addEventListener("click", () => window.print());
  document
    .querySelector("#closeTab")
    .addEventListener("click", () => window.close());
  window.addEventListener("afterprint", () =>
    setTimeout(() => window.close(), 150)
  );
});
