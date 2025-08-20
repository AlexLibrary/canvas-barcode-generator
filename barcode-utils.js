// Common utility for drawing barcodes with JsBarcode
export function drawBarcodeToCanvas(canvas, text, options, errorEl) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!text) {
    ctx.fillStyle = options?.background || "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return;
  }

  try {
    JsBarcode(canvas, text, {
      ...options,
      valid: (ok) => {
        if (!ok && errorEl) errorEl.textContent = "Invalid barcode data";
      },
    });
  } catch (e) {
    console.error(e);
    if (errorEl) errorEl.textContent = e.message || "Barcode render failed";
    ctx.fillStyle = options?.background || "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}
