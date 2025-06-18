import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-signature',
  templateUrl: './signature.component.html',
  styles: [`.canvas-container {
  position: relative;
  width: 100%;
  max-width: 500px;
  height: auto;
  aspect-ratio: 300 / 114; /* 4.39:1 oranı */
}
.canvas-container canvas {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  padding:5px
}
.canvas-container .btn-clear {
  position: absolute;
  bottom: 10px;
  right: 10px;
  z-index: 10;
}
`],
})
export class SignatureComponent implements OnInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() signatureImage = new EventEmitter<string | null>();

  context!: CanvasRenderingContext2D;
  isDrawing: boolean = false;
sigPadElement:any;
  ctx!: CanvasRenderingContext2D;

 
 ngOnInit() {
    this.sigPadElement = this.canvasRef.nativeElement;
    this.context = this.sigPadElement.getContext('2d');
    this.context.strokeStyle = '#3742fa';
  }

  @HostListener('document:mouseup', ['$event'])
  onMouseUp(e:any) {
      if (this.isDrawing) {
      this.isDrawing = false;
      this.emitSignature();
    }
  }

  onMouseDown(e: any) {
    this.isDrawing = true;
    const coords = this.relativeCoords(e);
    this.context.moveTo(coords.x, coords.y);
  }

  onMouseMove(e:any) {
    if (this.isDrawing) {
      const coords = this.relativeCoords(e);
      this.context.lineTo(coords.x, coords.y);
      this.context.stroke();
    }
  }

   relativeCoords(event:any) {
    const bounds = event.target.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return { x: x, y: y };
  }

  clear() {
    this.context.clearRect(0, 0, this.sigPadElement.width, this.sigPadElement.height);
    this.context.beginPath();
        this.signatureImage.emit(null);
  }

  private emitSignature() {
    const dataUrl = this.sigPadElement.toDataURL('image/png');
    this.signatureImage.emit(dataUrl); // çizim bittiğinde otomatik emit et
  }
}
