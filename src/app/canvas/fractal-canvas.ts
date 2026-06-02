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
  private worker = new Worker(new URL('../worker/fractal.worker',import.meta.url));//crea un hilo paralelo
  private ctx!: CanvasRenderingContext2D;
  currentState: FractalState = {
    centerX: -0.5,
    centerY: 0,
    zoom: 1,
    maxIterations: 200,
    fractalType: 'mandelbrot',
    juliaReal: -0.7,
    juliaImaginary: 0.27015,
    renderTime: 0
  };
  isRendering = false;
  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const scale = 0.5;
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    this.ctx = canvas.getContext('2d')!;
    
    this.listenToState();
    this.setupZoom();
    this.renderFractal();
    this.setupInteractions();
    this.fractalService.export$.subscribe(() =>{
      this.exportCanvas();
    });
  }
  
  listenToState(): void { //en aqui escucha a fractal.service.ts 
    this.fractalService.fractalState$.pipe(throttleTime(30)).subscribe(state => {
      const shouldRender =
        state.zoom !== this.currentState.zoom ||
        state.centerX !== this.currentState.centerX ||
        state.centerY !== this.currentState.centerY ||
        state.maxIterations !== this.currentState.maxIterations ||
        state.fractalType !== this.currentState.fractalType;
      this.currentState = state;
      if (shouldRender) {
        this.renderFractal();
      }
    });
  }

  setupZoom(): void {
    const canvas = this.canvasRef.nativeElement;
    fromEvent<WheelEvent>(
      canvas,
      'wheel'
    ).pipe(
      throttleTime(50)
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
    const mouseDown$ = fromEvent<MouseEvent>(canvas,'mousedown');
    const mouseMove$ = fromEvent<MouseEvent>(window,'mousemove');
    const mouseUp$ = fromEvent<MouseEvent>(window,'mouseup');
    /*======================
    DRAG
    ======================*/
    mouseDown$.pipe(switchMap(startEvent => {
      this.isDragging = true;
      this.lastMouseX = startEvent.clientX;
      this.lastMouseY = startEvent.clientY;
      return mouseMove$.pipe(throttleTime(16),map(moveEvent => {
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
      this.currentState.centerX -= deltaX * movementScale;
      this.currentState.centerY -= deltaY * movementScale;
    });

  /*======================
  STOP DRAG
  ======================*/
  mouseUp$.subscribe(() => {
    this.isDragging = false;
    this,this.fractalService.updateState({
      centerX: this.currentState.centerX,
      centerY: this.currentState.centerY
    });
  });
}

  renderFractal(): void {
    if(this.isRendering){
      return;
    }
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

      this.isRendering = false;

      this.ctx.putImageData(
        imageData,
        0,
        0
      );

      const endTime = performance.now();

      this.fractalService.updateState({
        renderTime: endTime - startTime
      });
  
    };
    this.worker.onerror = (error) => {
        console.error(
          'Error Worker',
          error
        );
        this.isRendering = false;
      };
  }

  getZoomPercentage(): number {
    const percentage = Math.log10(this.currentState.zoom + 1) * 25;
    return Math.min(percentage,100);
  }

  getMiniMapPositionX(): number {
    return 50 + this.currentState.centerX * 10;
  }
  getMiniMapPositionY(): number {
    return 50 + this.currentState.centerY * 10;
  }
  exportCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const link = document.createElement('a');
    link.download = `fractal-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}