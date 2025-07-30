import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-signature',
  templateUrl: './signature.component.html',
  styles: [`.btn-close{z-index:100}.canvas-container{position:relative;width:100%;aspect-ratio:4 / 1;aspect-ratio:300 / 114}.canvas-container canvas{position:absolute;top:0;left:0;width:100%;height:100%;padding:5px}.canvas-container .btn-clear{position:absolute;bottom:10px;right:10px;z-index:10}.btn{height:30px}.btn-one{align-items:center;justify-content:center;display:inline-flex}
`],
})
export class SignatureComponent implements OnInit, AfterViewInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() signatureImage = new EventEmitter<string | null>();

  isDrawing: boolean = false;
  sigPadElement: any;
  ctx!: CanvasRenderingContext2D;

  constructor(public dialogRef: DialogRef) { }

  ngOnInit() {
    this.sigPadElement = this.canvasRef.nativeElement;
  }

  ngAfterViewInit() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement!;

    const rect = container.getBoundingClientRect();

    canvas.width = rect.width;
    canvas.height = rect.height;

    this.ctx = canvas.getContext('2d')!;
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  @HostListener('document:mouseup', ['$event'])
  onMouseUp(e: any) {
    if (this.isDrawing) {
      this.isDrawing = false;
      this.emitSignature();
    }
  }

  onMouseDown(e: any) {
    this.isDrawing = true;
    const coords = this.relativeCoords(e);
    this.ctx.moveTo(coords.x, coords.y);
  }

  onMouseMove(e: any) {
    if (this.isDrawing) {
      const coords = this.relativeCoords(e);
      this.ctx.lineTo(coords.x, coords.y);
      this.ctx.stroke();
    }
  }

  relativeCoords(event: any) {
    const bounds = event.target.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return { x: x, y: y };
  }

  clear() {
    this.ctx.clearRect(0, 0, this.sigPadElement.width, this.sigPadElement.height);
    this.ctx.beginPath();
    this.signatureImage.emit(null);
  }

  private emitSignature() {
    const dataUrl = this.sigPadElement.toDataURL('image/png');
    this.signatureImage.emit(dataUrl);
  }

  save() {
    if (this.isCanvasBlank(this.sigPadElement)) {
      this.signatureImage.emit(null);
      this.dialogRef.close(null);
    } else {
      const dataUrl = this.sigPadElement.toDataURL('image/png');
      this.signatureImage.emit(dataUrl);
      this.dialogRef.close(dataUrl);
    }
  }

  isCanvasBlank(canvas: HTMLCanvasElement): boolean {
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;

    return canvas.toDataURL() === blank.toDataURL();
  }
}
