import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DialogModule } from '@angular/cdk/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AiComponent } from './ai/ai.component';
import { FormsModule } from '@angular/forms';
import { AiService } from './ai.service';


@NgModule({
  imports: [
    CommonModule,
    FormsModule
  ],
  providers: [AiService],
  exports: [AiComponent],
  declarations: [AiComponent],
})
export class AiModule { }
