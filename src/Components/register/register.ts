import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, EmailValidator } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { passwordValidator } from '../../Validators/password_pattern.validator';
import { confirmPasswordValidator } from '../../Validators/confirm_password.validator';
import { AuthService } from '../../Services/auth-service';
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';

import {MatButtonModule} from '@angular/material/button';
import {MatSelectModule} from '@angular/material/select';
import {MatFormFieldModule} from '@angular/material/form-field';
import { MatDialog } from '@angular/material/dialog';
import { OtpComponent } from '../otp-component/otp-component';
import { error } from 'console';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export default class Register implements OnInit {
 

fb = inject(FormBuilder);
router = inject(Router);
authService = inject(AuthService);
private snackBar = inject(MatSnackBar);
 private dialog = inject(MatDialog);
registerForm !: FormGroup;
isLoading = false;
hidePassword = true;
hideConfirmPassword = true;

horizontalPosition: MatSnackBarHorizontalPosition = 'right';
verticalPosition: MatSnackBarVerticalPosition = 'top';

ngOnInit(): void {
  
  this.initializeForm();

}  

private initializeForm() : void{
    this.registerForm = this.fb.group({

      fname : ['', [Validators.required]],
      lname : ['', [Validators.required]],
      email : ['', [Validators.required, Validators.email]],
      phone : ['', [Validators.required]],
      password : ['', [Validators.required, passwordValidator()]],
      confirmpassword : ['', [Validators.required]] 
    }, {
      validator : confirmPasswordValidator('password', 'confirmpassword')
    });
}

// registerUser() {
//    if (!this.registerForm.invalid) {
//     this.isLoading = true; // start spinner
//     localStorage.setItem("email", this.registerForm.value.email);

//     this.authService.registerEmpService(this.registerForm.value).subscribe({
//       next: (result:any) =>{
//         if(result?.message){
//           this.snackBar.open(result.message, 'OK', {
//               horizontalPosition: this.horizontalPosition,
//               verticalPosition: this.verticalPosition,
//           })

//           const dialogRef = this.dialog.open(OtpComponent);
//            dialogRef.afterClosed().subscribe({
//                        next:(result : any) => {
//                         this.isLoading = false; // stop spinner after OTP dialog closes
//                         if(result?.message){
//                           this.snackBar.open(result.message, 'OK', {
//                             horizontalPosition: this.horizontalPosition,
//                             verticalPosition: this.verticalPosition,
//                           })
//                         }
//                         localStorage.removeItem('email');
//                         this.router.navigate(['/login']);
//                       }
//                       ,error : (error) =>{
//                         this.isLoading = false; // stop spinner on error
//                         this.snackBar.open(error.error.message, 'OK', {
//                         horizontalPosition: this.horizontalPosition,
//                         verticalPosition: this.verticalPosition,      
//                       })
//                     } 
//                   });
//                 }
//               },
//       error: (err) =>{
//         this.snackBar.open(err.error.message, 'OK', {
//               horizontalPosition: this.horizontalPosition,
//               verticalPosition: this.verticalPosition,      
//           })
//       }
//     })
//     }

//     }

registerUser() {
   if (!this.registerForm.invalid) {
    this.isLoading = true; // start spinner
    localStorage.setItem("email", this.registerForm.value.email);

    this.authService.registerEmpService(this.registerForm.value).subscribe({
      next: (result:any) =>{
        if(result?.message){
          this.snackBar.open(result.message, 'OK', {
              horizontalPosition: this.horizontalPosition,
              verticalPosition: this.verticalPosition,
          })

          const dialogRef = this.dialog.open(OtpComponent);
           dialogRef.afterClosed().subscribe({
                       next:(result : any) => {
                        this.isLoading = false; // stop spinner after OTP dialog closes
                        if(result?.message){
                          this.snackBar.open(result.message, 'OK', {
                            horizontalPosition: this.horizontalPosition,
                            verticalPosition: this.verticalPosition,
                          })
                        }
                        localStorage.removeItem('email');
                        this.router.navigate(['/login']);
                      },
                      error : (error) =>{
                        this.isLoading = false; // stop spinner on error
                        this.snackBar.open(error.error.message, 'OK', {
                          horizontalPosition: this.horizontalPosition,
                          verticalPosition: this.verticalPosition,      
                        })
                      } 
                  });
        } else {
          this.isLoading = false; // stop spinner if no message returned
        }
      },
      error: (err) =>{
        this.isLoading = false; // stop spinner on register error
        this.snackBar.open(err.error.message, 'OK', {
              horizontalPosition: this.horizontalPosition,
              verticalPosition: this.verticalPosition,      
        })
      }
    })
   }
}



}


