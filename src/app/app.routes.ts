import { Routes } from '@angular/router';
import { ProfileComponent } from './components/profile-component/profile.component';
import { MsalGuard } from '@azure/msal-angular';
import { HomeComponent } from './components/home-component/home.component';

export const routes: Routes = [
    {
        path: "profile",
        component: ProfileComponent,
        canActivate: [MsalGuard]
    },
    {
        path: "**",
        component: HomeComponent
    }
];
