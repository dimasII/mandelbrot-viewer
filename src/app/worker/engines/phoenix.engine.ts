export function phoenix(
  x0: number,
  y0: number,
  maxIterations: number
): number {
  let x = 0;
  let y = 0;
  let px = 0;
  let py = 0;
  let iteration = 0;
  while (x * x + y * y <= 4 && iteration < maxIterations) {
    const xtemp = x * x - y * y + x0 + 0.56667 * px;
    y = 2 * x * y + y0 + 0.56667 * py;
    px = x;
    py = y;
    x = xtemp;
    iteration++;
  }
  return iteration;
}