import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiComponent } from './ai/ai.component';
import { FormsModule } from '@angular/forms';
import { AiService } from './ai.service';
import { ChatAiButtonComponent } from './ai/chat-button/chat-button.component';
import { RouterModule } from '@angular/router';
@NgModule({
  imports: [CommonModule, FormsModule,     RouterModule],
  providers: [AiService],
  exports: [AiComponent, ChatAiButtonComponent],
  declarations: [AiComponent, ChatAiButtonComponent],
})
export class AiModule {}
