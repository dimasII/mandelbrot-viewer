/// <reference lib="webworker" />

import { mandelbrot } from './engines/mandelbrot.engine';
import { julia } from './engines/julia.engine';
import { burningShip } from './engines/burning-ship.engine';
import { tricorn } from './engines/tricorn.engine';
import { phoenix } from './engines/phoenix.engine';
import { newton } from './engines/newton.engine';

addEventListener('message', ({ data }) => {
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

  const imageData = new Uint8ClampedArray(
      width * height * 4
    );

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const x0 = (px - width / 2) / (0.5 * zoom * width) + centerX;
      const y0 = (py - height / 2) / (0.5 * zoom * height) + centerY;
      let iteration = 0;

      switch (fractalType) {
        case 'julia':
          iteration = julia(
            x0,
            y0,
            maxIterations,
            juliaReal,
            juliaImaginary
          );
          break;

        case 'burning-ship':
          iteration = burningShip(
            x0,
            y0,
            maxIterations
          );
          break;

        case 'tricorn':
          iteration =
          tricorn(
            x0,
            y0,
            maxIterations
          );
        break;

        case 'phoenix':
          iteration =
            phoenix(
              x0,
              y0,
              maxIterations
            );
          break;

        case 'newton':
          iteration =
            newton(
              x0,
              y0,
              maxIterations
            );
        break;
        default:
          iteration = mandelbrot(
            x0,
            y0,
            maxIterations
          );
      }

      const index = (py * width + px) * 4;
      if (iteration === maxIterations) {
        imageData[index] = 0;
        imageData[index + 1] = 0;
        imageData[index + 2] = 0;
        imageData[index + 3] = 255;
      } else {
        const t = iteration / maxIterations;
        const r = Math.floor(9 * (1 - t) * t * t * t * 255);
        const g = Math.floor(15 * (1 - t) * (1 - t) *t * t * 255);
        const b = Math.floor(8.5 * (1 - t) * (1 - t) * (1 - t) * t * 255);
        imageData[index] = r;
        imageData[index + 1] = g;
        imageData[index + 2] = b;
        imageData[index + 3] = 255;
      }
    }
  }

  postMessage({
    imageData,
    width,
    height
  });
});