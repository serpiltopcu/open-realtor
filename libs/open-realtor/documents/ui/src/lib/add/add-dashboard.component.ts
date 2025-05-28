import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-dashboard',
  templateUrl: './add-dashboard.component.html',
  styles: [`.add-dashboard-body {

    background: #f9f3ef;
    padding: 80px 40px 30px;

      }

      .add-dashboard-body .dash-btn-two {
    font-weight: 500;
    color: #fff;
    min-width: 125px;
    font-size: 16px;
    text-align: center;
    padding: 0 25px;
    line-height: 45px;
    border-radius: 10px;
    background:  #0082E6;
}
    .add-dashboard-body .card-box {
    padding: 45px 60px 50px;
}
`],
})
export class AddDashboardComponent {
  selectedFileNames: string[] = [];

  removeFile(index: number): void {
 
      this.selectedFileNames.splice(index, 1);
    
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) { 
        this.selectedFileNames = Array.from(input.files).map(file => file.name);
      
    } else {
      this.selectedFileNames = [];
    }
  }

}
