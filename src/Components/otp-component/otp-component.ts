import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {MatDialogRef , MatDialogModule} from '@angular/material/dialog';
import { AuthService } from '../../Services/auth-service';
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';


@Component({
  selector: 'app-otp-component',
  imports: [CommonModule, RouterModule, ReactiveFormsModule, MatDialogModule],
  templateUrl: './otp-component.html',
  styleUrl: './otp-component.css',
})
export class OtpComponent implements OnInit{

  fb = inject(FormBuilder);
  otpForm !: FormGroup;
  authService = inject(AuthService);
  router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<OtpComponent>);

  horizontalPosition: MatSnackBarHorizontalPosition = 'right';
  verticalPosition: MatSnackBarVerticalPosition = 'top';

  ngOnInit(): void {
    this.otpForm = this.fb.group({
      otp : ['', Validators.compose([Validators.required, Validators.pattern('^[0-9]*$')])]
    })
  }

  verifyOTP() : void {

    if (this.otpForm.invalid) {
    return;
    }
    const otpObj = {
        email : localStorage.getItem("email") || '',
        otp: this.otpForm.value.otp
    };

    if (!otpObj.email) {
    alert("Email not found. Please restart the verification process.");
    return;
  }

    this.authService.verifyOtpService(otpObj).subscribe({
      next : (result : any) => {
        if(result?.message){
          this.snackBar.open(result.message, 'OK', {
              horizontalPosition: this.horizontalPosition,
              verticalPosition: this.verticalPosition,      
          })
          this.otpForm.reset();
          this.dialogRef.close({ message: 'OTP verified successfully!' });
          //this.dialogRef.close(true); // Close dialog and pass 'OTP VERIFIED' as result
        }
      },
      error : (err) =>{
         console.error("OTP Verification Error:", err);
         this.snackBar.open(err.error.message, 'OK', {
              horizontalPosition: this.horizontalPosition,
              verticalPosition: this.verticalPosition,      
          })
      }
    })
    

  }


}
