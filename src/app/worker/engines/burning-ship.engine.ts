export function burningShip(
  x0: number,
  y0: number,
  maxIterations: number
): number {
  let x = 0;
  let y = 0;
  let iteration = 0;
  while (x * x + y * y <= 4 && iteration < maxIterations) {
    const xtemp = x * x - y * y + x0;
    y = Math.abs( 2 * x * y) + y0;
    x = Math.abs( xtemp);
    iteration++;
  }
  return iteration;
}