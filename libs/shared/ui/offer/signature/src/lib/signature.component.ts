import { DialogRef } from '@angular/cdk/dialog';
import {
  AfterViewInit, Component, ElementRef, EventEmitter,
  HostListener, Output, ViewChild
} from '@angular/core';

@Component({
  selector: 'app-signature',
  templateUrl: './signature.component.html',
  styles: [`
  .canvas-container{position:relative;width:100%;border-radius:14px;overflow:hidden}
  .btn-close{z-index:100}
  .btn{height:30px}
  .btn-one{align-items:center;justify-content:center;display:inline-flex}
  
      .canvas-container {
        position: relative;
        width: 100%;
        aspect-ratio: 4 / 1;
        aspect-ratio: 300 / 114;
        background-color: white;
      }
      .canvas-container canvas {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        padding: 5px;
        touch-action:none;     
    user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
      }
      .canvas-container .btn-clear {
        position: absolute;
        bottom: 10px;
        right: 10px;
        z-index: 10;
      }
  `],
})
export class SignatureComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() signatureImage = new EventEmitter<string | null>();

  private ctx!: CanvasRenderingContext2D;
  private drawing = false;

  constructor(public dialogRef: DialogRef) {}

  ngAfterViewInit(): void { this.resizeCanvas(); }


  @HostListener('window:resize')
  onWindowResize() { this.resizeCanvas(); }

  private resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    // HiDPI: gerçek piksel boyutları
    canvas.width  = Math.max(1, Math.floor(rect.width  * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));

    this.ctx = canvas.getContext('2d')!;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); 
    this.ctx.lineWidth = 2.5;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeStyle = '#111827';
  }

  private getPos(e: PointerEvent) {
    const r = this.canvasRef.nativeElement.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  onPointerDown(e: PointerEvent) {
    e.preventDefault();
    const canvas = this.canvasRef.nativeElement;
    canvas.setPointerCapture?.(e.pointerId);
    const { x, y } = this.getPos(e);
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.drawing = true;
  }

  onPointerMove(e: PointerEvent) {
    if (!this.drawing) return;
    const { x, y } = this.getPos(e);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
  }

  onPointerUp(e: PointerEvent) {
    if (!this.drawing) return;
    this.drawing = false;
    this.ctx.closePath();
    this.canvasRef.nativeElement.releasePointerCapture?.(e.pointerId);
    this.emitSignature(); 
  }

  clear() {
    const c = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, c.width, c.height);
    this.ctx.beginPath();
    this.signatureImage.emit(null);
  }

  private emitSignature() {
    const dataUrl = this.canvasRef.nativeElement.toDataURL('image/png');
    this.signatureImage.emit(dataUrl);
  }

  save() {
    const c = this.canvasRef.nativeElement;
    if (this.isCanvasBlank(c)) {
      this.signatureImage.emit(null);
      this.dialogRef.close(null);
    } else {
      const dataUrl = c.toDataURL('image/png');
      this.signatureImage.emit(dataUrl);
      this.dialogRef.close(dataUrl);
    }
  }

  private isCanvasBlank(canvas: HTMLCanvasElement): boolean {
    // Boyut eşitleyip karşılaştır
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;
    return canvas.toDataURL() === blank.toDataURL();
  }
}
