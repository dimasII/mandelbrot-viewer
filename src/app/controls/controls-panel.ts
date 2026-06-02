import { Component, inject ,  OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FractalType } from '../models/fractal.models';
import { FractalService } from '../services/fractal.service';

@Component({
  selector: 'app-controls-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './controls-panel.html',
  styleUrl: './controls-panel.scss'
})
export class ControlsPanelComponent implements OnInit {
  private fractalService = inject(FractalService);
  currentState = this.fractalService.getState();
  selectedFractal:FractalType = 'mandelbrot';

  fractals: {
    name: string;
    type: FractalType;
  }[] = [
    {
      name: 'Mandelbrot',
      type: 'mandelbrot'
    },
    {
      name: 'Julia',
      type: 'julia'
    },
    {
      name: 'Burning Ship',
      type: 'burning-ship'
    },
    {
      name: 'Newton Fractal',
      type: 'mandelbrot'
    },
    {
      name: 'Phoenix',
      type: 'mandelbrot'
    },
    {
      name: 'Lyapunov',
      type: 'mandelbrot'
    },
    {
      name: 'Tricorn',
      type: 'mandelbrot'
    },
    {
      name: 'Multibrot',
      type: 'mandelbrot'
    },
    {
      name: 'Celtic Mandelbrot',
      type: 'mandelbrot'
    },
    {
      name: 'Perpendicular Mandelbrot',
      type: 'mandelbrot'
    },
    {
      name: 'Buffalo Fractal',
      type: 'mandelbrot'
    },
    {
      name: 'Nova Fractal',
      type: 'mandelbrot'
    }
  ];

  ngOnInit(): void {
    this.fractalService.fractalState$.subscribe(state => {
      this.currentState = state;
    });
  }
  selectFractal(fractalType: FractalType): void {
    this.selectedFractal =fractalType;
    this.fractalService.updateState({
        fractalType,
        zoom: 1,
        centerX: -0.5,
        centerY: 0
      });
  }

  updateIterations(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.fractalService.updateState({
      maxIterations: Math.min(value,500)
    });
  }
  exportFractal(): void {
    this.fractalService.requestExport();
  }
}
