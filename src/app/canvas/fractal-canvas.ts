import { AfterViewInit, Component, ElementRef, ViewChild, inject } from '@angular/core';
import { fromEvent, switchMap, takeUntil, map, throttleTime} from 'rxjs';
import { FractalResponse, FractalState } from '../models/fractal.models';
import { FractalService } from '../services/fractal.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-fractal-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './fractal-canvas.html',
  styleUrl: './fractal-canvas.scss'
})
export class FractalCanvasComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;
  isDragging = false;
  lastMouseX = 0;
  lastMouseY = 0;
  private fractalService = inject(FractalService);
  private worker = new Worker(new URL( //crea un hilo paralelo
        '../worker/fractal.worker',
        import.meta.url
      )
    );
  private ctx!: CanvasRenderingContext2D;
  currentState!: FractalState;
  isRendering = false;
  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    this.ctx = canvas.getContext('2d')!;
    
    this.listenToState();
    this.setupZoom();
    this.renderFractal();
    this.setupInteractions();

  }
  listenToState(): void { //en aqui escucha a fractal.service.ts 
    this.fractalService.fractalState$.subscribe(state => {
      const shouldRender = state.zoom!== this.currentState?.zoom || 
      state.centerX !== this.currentState?.centerX || 
      state.centerY !== this.currentState?.centerY || 
      state.maxIterations !== this.currentState?.maxIterations || 
      state.fractalType !== this.currentState?.fractalType;
      this.currentState = state;
      if (shouldRender) { this.renderFractal();}
      });
  }
  setupZoom(): void {
    const canvas = this.canvasRef.nativeElement;
    fromEvent<WheelEvent>(
      canvas,
      'wheel'
    ).pipe(
      throttleTime(16)
    ).subscribe(event => {
      event.preventDefault();
      const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
      this.fractalService.updateState({
          zoom: this.currentState.zoom * zoomFactor
        });
    });
  }

  setupInteractions(): void {
  const canvas = this.canvasRef.nativeElement;
  /*======================
  STREAMS
  ====================== */
  const mouseDown$ = fromEvent<MouseEvent>(
      canvas,
      'mousedown'
    );
  const mouseMove$ = fromEvent<MouseEvent>(
      window,
      'mousemove'
    );
  const mouseUp$ =fromEvent<MouseEvent>(
      window,
      'mouseup'
    );

  /*======================
  DRAG
  ======================*/
  mouseDown$.pipe(switchMap(startEvent => {
        this.isDragging = true;
        this.lastMouseX = startEvent.clientX;
        this.lastMouseY = startEvent.clientY;
        return mouseMove$.pipe(
            throttleTime(16),
            map(moveEvent => {
              const deltaX = moveEvent.clientX - this.lastMouseX;
              const deltaY = moveEvent.clientY - this.lastMouseY;
              this.lastMouseX = moveEvent.clientX;
              this.lastMouseY = moveEvent.clientY;
              return {
                deltaX,
                deltaY
              };
            }),
            takeUntil(mouseUp$)
          );
      })
    ).subscribe(({ deltaX, deltaY }) => {
      const zoomFactor = 4 / this.currentState.zoom;
      const movementScale = zoomFactor / canvas.width;
      this.fractalService.updateState({
        centerX:this.currentState.centerX - deltaX * movementScale,
        centerY:this.currentState.centerY - deltaY * movementScale
        });
    });

  /*======================
  STOP DRAG
  ======================*/
  mouseUp$.subscribe(() => {
    this.isDragging = false;
    });
}

  renderFractal(): void {
    const startTime = performance.now();
    this.isRendering = true;
    const canvas = this.canvasRef.nativeElement;
    this.worker.postMessage({
      width: canvas.width,
      height: canvas.height,
      centerX: this.currentState.centerX,
      centerY: this.currentState.centerY,
      zoom: this.currentState.zoom,
      maxIterations: this.currentState.maxIterations,

      fractalType: this.currentState.fractalType,
      juliaReal:this.currentState.juliaReal,
      juliaImaginary: this.currentState.juliaImaginary
    });



    this.worker.onmessage = ({
      data
    }) => {
      const response = data as FractalResponse;
      const pixels = new Uint8ClampedArray(
          response.imageData
        );
      const imageData = new ImageData(
          pixels,
          response.width,
          response.height
        );
      this.ctx.putImageData(
        imageData,
        0,
        0
      );
      this.isRendering = false;
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      this.fractalService.updateState({
        renderTime
      });
    };
  }
}