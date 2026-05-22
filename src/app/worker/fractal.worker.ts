 /// <reference lib="webworker" />
addEventListener('message', ({ data }) => { //aqui recibimos lo que envia fractal-canvas.ts osea el hilo
  const {

  width,
  height,

  centerX,
  centerY,

  zoom,

  maxIterations,

  fractalType,

  juliaReal,
  juliaImaginary

  } = data;
  const imageData = new Uint8ClampedArray(width * height * 4);
  for (let px = 0; px < width; px++) {
    for (let py = 0; py < height; py++) {
      const x0 = (px - width / 2) / (0.5 * zoom * width) + centerX;
      const y0 = (py - height / 2) / (0.5 * zoom * height) + centerY;
      let x = fractalType === 'julia' ? x0 : 0;
      let y = fractalType === 'julia' ? y0 : 0;
      const cx = fractalType === 'julia' ? juliaReal : x0;
      const cy = fractalType === 'julia' ? juliaImaginary : y0;

      let iteration = 0;
      while (
        x * x + y * y <= 4 && iteration < maxIterations
      ) {
        const xtemp = x * x - y * y + cx;
        y = 2 * x * y + cy;
        x = xtemp;
        iteration++;
      }
      const index = (py * width + px) * 4;
      const color = iteration === maxIterations ? 0 : iteration % 255;
      imageData[index] = color;
      imageData[index + 1] = color * 0.5;
      imageData[index + 2] = 255 - color;
      imageData[index + 3] = 255;
    }
  }
  postMessage({
    imageData,
    width,
    height
  });
});