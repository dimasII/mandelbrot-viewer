import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FractalCanvasComponent } from './canvas/fractal-canvas';
import { ControlsPanelComponent } from './controls/controls-panel';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FractalCanvasComponent,
    ControlsPanelComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
}