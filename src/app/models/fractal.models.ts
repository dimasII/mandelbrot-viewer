export type FractalType =
  | 'mandelbrot'
  | 'julia'
  | 'burning-ship'
  | 'tricorn'
  | 'phoenix'
  | 'newton';

export interface FractalState {
  fractalType: FractalType;
  centerX: number;
  centerY: number;
  zoom: number;
  maxIterations: number;
  juliaReal: number;
  juliaImaginary: number;
  renderTime: number;
}

export interface FractalResponse {
  imageData: Uint8ClampedArray;
  width: number;
  height: number;
}