import { drawBarcodeToCanvas } from "./barcode-utils.js";

const textEl = document.querySelector("#text");
const formatEl = document.querySelector("#format");
const displayEl = document.querySelector("#displayValue");
const widthEl = document.querySelector("#width");
const heightEl = document.querySelector("#height");
const marginEl = document.querySelector("#margin");
const backgroundEl = document.querySelector("#background");
const lineColorEl = document.querySelector("#lineColor");
const scaleEl = document.querySelector("#scale");

const canvas = document.querySelector("#canvas");
const errorEl = document.querySelector("#error");

const clearBtn = document.querySelector("#clear");
const downloadBtn = document.querySelector("#download");
const copyBtn = document.querySelector("#copy");
const printBtn = document.querySelector("#print");

const storage = browser?.storage ?? chrome.storage;

function getOpts() {
  const w = parseInt(widthEl.value, 10) || 2;
  const h = parseInt(heightEl.value, 10) || 120;
  const m = parseInt(marginEl.value, 10) || 10;
  const k = parseInt(scaleEl.value, 10) || 1;
  return {
    format: formatEl.value,
    displayValue: displayEl.value === "true",
    lineColor: lineColorEl.value,
    width: w * k,
    height: h * k,
    margin: m * k,
    background: backgroundEl.value,
  };
}

function draw() {
  drawBarcodeToCanvas(canvas, textEl.value.trim(), getOpts(), errorEl);
  persistState();
}

function persistState() {
  storage.local
    .set({
      barcodePopupState: {
        text: textEl.value,
        format: formatEl.value,
        displayValue: displayEl.value,
        width: widthEl.value,
        height: heightEl.value,
        margin: marginEl.value,
        background: backgroundEl.value,
        lineColor: lineColorEl.value,
        scale: scaleEl.value,
      },
    })
    .catch(console.error);
}

async function restoreState() {
  try {
    const res = await storage.local.get("barcodePopupState");
    const s = res?.barcodePopupState;
    if (!s) return;
    textEl.value = s.text ?? "";
    formatEl.value = s.format ?? "CODE128";
    displayEl.value = s.displayValue ?? "true";
    widthEl.value = s.width ?? "2";
    heightEl.value = s.height ?? "120";
    marginEl.value = s.margin ?? "10";
    backgroundEl.value = s.background ?? "#ffffff";
    lineColorEl.value = s.lineColor ?? "#000000";
    scaleEl.value = s.scale ?? "2";
  } catch (e) {
    console.error(e);
  }
}

function downloadPng() {
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.download = `barcode_${Date.now()}.png`;
  a.href = url;
  a.click();
}

async function copyPng() {
  try {
    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    if (!blob) return;
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  } catch (e) {
    console.error(e);
    errorEl.textContent = "Clipboard write failed (try Download)";
  }
}

function printBarcode() {
  const payload = [{ text: textEl.value.trim(), options: getOpts() }];
  const encoded = encodeURIComponent(btoa(JSON.stringify(payload)));
  const url = browser.runtime.getURL("print.html") + "#" + encoded;
  (browser?.tabs?.create ?? chrome.tabs.create)({ url });
}

function bind() {
  // авто‑рендер
  textEl.addEventListener("input", draw);
  [
    formatEl,
    displayEl,
    widthEl,
    heightEl,
    marginEl,
    backgroundEl,
    lineColorEl,
    scaleEl,
  ].forEach((el) => el.addEventListener("change", draw));

  // действия
  clearBtn.addEventListener("click", (e) => {
    e.preventDefault();
    textEl.value = "";
    draw();
  });
  downloadBtn.addEventListener("click", (e) => {
    e.preventDefault();
    downloadPng();
  });
  copyBtn.addEventListener("click", (e) => {
    e.preventDefault();
    copyPng();
  });
  printBtn.addEventListener("click", (e) => {
    e.preventDefault();
    printBarcode();
  });
}

(async function init() {
  await restoreState();
  bind();
  draw();
})();
