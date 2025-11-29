import { Routes } from '@angular/router';

export const routes: Routes = [
    {path:'login', loadComponent : () => import('../Components/login/login')},
    {path:'register', loadComponent: () => import('../Components/register/register')},
    {path:'', loadComponent :() => import('../Components/shared/home/home')},
    {path:'**', redirectTo:'home', pathMatch:"full"}
];
