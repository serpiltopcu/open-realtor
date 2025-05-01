import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-signature',
  templateUrl: './signature.component.html',
})
export class SignatureComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  signatureImage: string | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private drawing: boolean = false;

  private ctx!: CanvasRenderingContext2D;

  constructor(
    public dialogRef: DialogRef,
  ) {}

  ngAfterViewInit() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.lineWidth = 2;
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = '#000';

    canvas.addEventListener('mousedown', this.startDrawing);
    canvas.addEventListener('mouseup', this.stopDrawing);
    canvas.addEventListener('mouseout', this.stopDrawing);
    canvas.addEventListener('mousemove', this.draw);

    const canvas2 = document.getElementById('signature') as HTMLCanvasElement;
    this.context = canvas2.getContext('2d');
  }


  startDrawing = (event: MouseEvent) => {
    this.drawing = true;
    this.ctx.beginPath();
    this.ctx.moveTo(event.offsetX, event.offsetY);
  };

  stopDrawing = () => {
    this.drawing = false;
    this.ctx.closePath();
  };

  draw = (event: MouseEvent) => {
    if (!this.drawing) return;
    this.ctx.lineTo(event.offsetX, event.offsetY);
    this.ctx.stroke();
  };

  clear() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.signatureImage = null;
  }

  save() {
    const canvas = this.canvasRef.nativeElement;
    this.signatureImage = canvas.toDataURL('image/png');
    this.onClose();
  }

  onClose() {
    this.dialogRef.close(this.signatureImage); 
  }
}
