export function julia(
  x0: number,
  y0: number,
  maxIterations: number,
  juliaReal: number,
  juliaImaginary: number
): number {
  let x = x0;
  let y = y0;
  let iteration = 0;
  while ( x * x + y * y <= 4 && iteration < maxIterations) {
    const xtemp = x * x - y * y + juliaReal;
    y = 2 * x * y + juliaImaginary;
    x = xtemp;
    iteration++;
  }
  return iteration;
}