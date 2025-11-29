import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of, tap } from 'rxjs';
import { User } from '../Models/user';
import { apiUrls } from '../Configs/apiUrls';

export interface LoginResponse {
  status: boolean;
  message: string;
  user: User;
  token?: string;
}

export interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  token: string | null;
}



@Injectable({
  providedIn: 'root',
})
export class AuthService {

  http = inject(HttpClient);

   // BehaviorSubject to track authentication state
  public isLoggedIn$ = new BehaviorSubject<boolean>(false);
  public currentUser$ = new BehaviorSubject<User | null>(null);
  public authToken$ = new BehaviorSubject<string | null>(null);

  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'user_data';

  constructor() {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    // Check for existing token and user data on service initialization
    const token = this.getStoredToken();
    const user = this.getStoredUser();
    
    if (token && user) {
      this.authToken$.next(token);
      this.currentUser$.next(user);
      this.isLoggedIn$.next(true);
    }
  }

   // Token management methods
  private getStoredToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

   setStoredToken(token: string): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }

  private removeStoredToken(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }

  // User data management methods
  private getStoredUser(): User | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      const userData = localStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  private setStoredUser(user: User): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
  }

  private removeStoredUser(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.USER_KEY);
    }
  }

  // Public methods for token and user management
  getToken(): string | null {
    return this.authToken$.value;
  }

  setUserData(user: User, token?: string): void {
    this.currentUser$.next(user);
    this.setStoredUser(user);
    
    if (token) {
      this.authToken$.next(token);
      this.setStoredToken(token);
    }
    
    this.isLoggedIn$.next(true);
  }

  clearAuthData(): void {
    this.authToken$.next(null);
    this.currentUser$.next(null);
    this.isLoggedIn$.next(false);
    this.removeStoredToken();
    this.removeStoredUser();
  }

  registerEmpService(user : User) : Observable<{status: boolean, message: string, email: string}>{
    return this.http.post<{status: boolean, message: string, email: string}>(`${apiUrls.authServiceApi}create`, user);
  }

  verifyOtpService(otpObj : {email: string, otp: string}) : Observable<{status: boolean, message: string}>{
    return this.http.post<{status: boolean, message: string}>(`${apiUrls.authServiceApi}verify-otp`, otpObj);
  }
  
 loginService(loginObj: { email: string; password: string }): Observable<any> {
  return this.http.post<any>(`${apiUrls.authServiceApi}login`, loginObj).pipe(
    tap((response) => {
      if (response.status && response.data?.user) {
        // Store token if provided
        if (response.data.accessToken) {
          this.setStoredToken(response.data.accessToken);
          this.authToken$.next(response.data.accessToken);
        }

        // Store user data
        this.setStoredUser(response.data.user);
        this.currentUser$.next(response.data.user);
        this.isLoggedIn$.next(true);
      } else {
        console.error("Invalid response structure:", response);
      }
    })
  );
}


    refreshToken(): Observable<any> {
    return this.http.post(`${apiUrls.authServiceApi}refresh-token`, {}, { 
      withCredentials: true 
    }).pipe(
      tap((response: any) => {
        if (response.token) {
          this.setStoredToken(response.token);
          this.authToken$.next(response.token);
        }
      })
    );
  }


  // Method to check if user is logged in (backend call)
  isLoggedIn(): Observable<boolean> {
    return this.http.get<{ loggedIn: boolean }>(`${apiUrls.authServiceApi}is-logged-in`, {
      withCredentials: true
    }).pipe(
      map(res => {
        this.isLoggedIn$.next(res.loggedIn);
        return res.loggedIn;
      }),
      catchError(err => {
        this.isLoggedIn$.next(false);
        this.clearAuthData(); // Clear local data if backend says not logged in
        return of(false);
      })
    );
  }

  // Logout method
  logout(): Observable<any> {
    return this.http.post(`${apiUrls.authServiceApi}logout`, {}, {
      withCredentials: true
    }).pipe(
      tap(() => {
        this.clearAuthData(); // Clear all authentication data
      }),
      catchError(err => {
        // Even if logout fails on server, clear local data
        this.clearAuthData();
        return of(null);
      })
    );
  }

  // Get current authentication state
  getAuthState(): AuthState {
    return {
      isLoggedIn: this.isLoggedIn$.value,
      user: this.currentUser$.value,
      token: this.authToken$.value
    };
  }
}

