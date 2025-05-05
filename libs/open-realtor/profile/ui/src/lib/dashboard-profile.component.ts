import { Component, OnInit } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormBuilder, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Dialog } from '@angular/cdk/dialog';
import { AlertService } from '@open-realtor/shared/services/alert';

@Component({
  selector: 'app-profile',
  templateUrl: './dashboard-profile.component.html',
})
export class DashboardProfileComponent implements OnInit {

  form: any;

  constructor(
    private fb: FormBuilder,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: ''
    });
    this.getProfile();
  }

  update() {
    console.log(this.form.value);
    
    this.alertService.open({
        message:'Profile loaded successfully',
        type: 'success',
      });
  }

  getProfile() {
    // Simulate an API call to get the profile data
    const profileData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'test@mail.com',
      phoneNumber: '2342343243242'
    }
    this.form.patchValue(profileData);

     
  }

}
