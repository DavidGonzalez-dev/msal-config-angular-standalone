import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { UserProfile } from '../../models';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-profile.component',
  imports: [],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private http = inject(HttpClient)
  profile!: UserProfile
  tokenExpiration!: string
authService = inject(MsalService)

  // When the page loads, perform an HTTP GET request from the Graph /me endpoint
  ngOnInit() {
    console.log(this.authService.instance.getActiveAccount())
    this.http.get<UserProfile>('https://graph.microsoft.com/v1.0/me')
    .subscribe({
      next: (profile) => {
        this.profile = profile;
      },
      error: (error) => {
        console.error('Error fetching user profile:', error);
      }
    })

    this.tokenExpiration = localStorage.getItem('tokenExpiration') || '';
  }
}
