import { Injectable } from '@angular/core';
import { BehaviorSubject,Subject } from 'rxjs';
import { FractalState } from '../models/fractal.models';

@Injectable({
  providedIn: 'root'
})
export class FractalService {
  private initialState: FractalState = {
    fractalType: 'mandelbrot',
    centerX: -0.5,
    centerY: 0,
    zoom: 1,
    maxIterations: 200,
    juliaReal: -0.7,
    juliaImaginary: 0.27015,
    renderTime: 0
    };

private fractalStateSubject = new BehaviorSubject<FractalState>(this.initialState);
  fractalState$ = this.fractalStateSubject.asObservable(); //aqui esta el observable que emite cambios de estado
  getState(): FractalState {
    return this.fractalStateSubject.value;
  }
  updateState(
    partialState: Partial<FractalState>
    ): void {
    this.fractalStateSubject.next({
      ...this.getState(),
      ...partialState
    });
  }

  private exportSubject = new Subject<void>();
  export$ = this.exportSubject.asObservable();
  requestExport(): void {
    this.exportSubject.next();
  }
}

 