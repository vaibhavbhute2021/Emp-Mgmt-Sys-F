import { Component, inject, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../Services/auth-service';
import { passwordValidator } from '../../Validators/password_pattern.validator';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export default class Login implements OnInit {

  loginForm!: FormGroup;
  isLoading = false;
  hidePassword = true;

  authService = inject(AuthService);
  fb = inject(FormBuilder);
  router = inject(Router);
  private snackbar = inject(MatSnackBar);

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordValidator()]]
    });
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      alert('Please fill in all required fields correctly.');
      return;
    }

    this.isLoading = true;
    const loginData = this.loginForm.value;

    this.authService.loginService(loginData).subscribe({
      next: (res) => {
        this.isLoading = false;
        // ✅ Adjusted to match API response structure
        if (res?.status && res?.data?.user) {
          this.handleLoginSuccess(res);
        } else {
          alert('Invalid response from server. Please try again.');
          console.error("Invalid response structure:", res);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.handleLoginError(err);
      }
    });
  }

  private handleLoginSuccess(res: any): void {
    // ✅ Use res.data.user and res.data.accessToken
    this.authService.setUserData(res.data.user);

    if (res.data.accessToken) {
      this.authService.setStoredToken(res.data.accessToken);
      this.authService.authToken$.next(res.data.accessToken);
    }

    alert(res.message || 'Login successful!');
    this.authService.isLoggedIn$.next(true);
    this.loginForm.reset();

    this.router.navigate(['/dashboard']);
  }

  private handleLoginError(err: any): void {
    console.error('Login error:', err);

    let errorMessage = 'Login failed. Please try again.';

    if (err?.error?.message) {
      errorMessage = err.error.message;
    } else if (err?.status === 401) {
      errorMessage = 'Invalid email or password.';
    } else if (err?.status === 0) {
      errorMessage = 'Unable to connect to server. Please check your connection.';
    } else if (err?.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    }

    console.log(errorMessage);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
      }
      if (field.errors['email']) {
        return 'Please enter a valid email address';
      }
      if (field.errors['invalidPassword']) {
        return 'Password must be at least 8 characters with uppercase, lowercase, digit, and special character';
      }
    }
    return '';
  }

  hasFieldError(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }
}
