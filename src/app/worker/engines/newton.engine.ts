export function newton(
  x0: number,
  y0: number,
  maxIterations: number
): number {
  let x = x0;
  let y = y0;
  let iteration = 0;
  while (iteration < maxIterations) {
    const r2 = x * x + y * y;
    if (r2 < 0.000001) {
      break;
    }
    const nx =(2 * x + (x * x - y * y) / r2) / 3;
    const ny =(2 * y - (2 * x * y) / r2) / 3;
    x = nx;
    y = ny;
    iteration++;
  }
  return iteration;
}