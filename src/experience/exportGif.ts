export async function exportGif(shots: string[], theme: string): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const load = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = src;
    });
  const logo = await load("/brand/lunar-logo.png");
  const c = document.createElement("canvas");
  c.width = 480;
  c.height = 640;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const gif = GIFEncoder();
  for (const shot of shots) {
    const img = await load(shot);
    ctx.fillStyle = theme;
    ctx.fillRect(0, 0, 480, 640);
    ctx.drawImage(logo, 180, 14, 120, 68);
    const ratio = Math.max(432 / img.width, 480 / img.height),
      sw = 432 / ratio,
      sh = 480 / ratio;
    ctx.drawImage(
      img,
      (img.width - sw) / 2,
      (img.height - sh) / 2,
      sw,
      sh,
      24,
      96,
      432,
      480,
    );
    ctx.textAlign = "center";
    ctx.fillStyle = "#1769ff";
    ctx.font = "bold 18px Arial";
    ctx.fillText("LUNAR EYEWEAR", 240, 612);
    const data = ctx.getImageData(0, 0, 480, 640).data,
      palette = quantize(data, 128);
    gif.writeFrame(applyPalette(data, palette), 480, 640, {
      palette,
      delay: 650,
      repeat: 0,
    });
    await new Promise((r) => setTimeout(r, 0));
  }
  gif.finish();
  return new Blob([new Uint8Array(gif.bytes()).buffer], { type: "image/gif" });
}
