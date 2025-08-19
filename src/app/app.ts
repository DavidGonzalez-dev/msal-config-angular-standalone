import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MSAL_GUARD_CONFIG, MsalBroadcastService, MsalGuardConfiguration, MsalService } from '@azure/msal-angular';
import { EventMessage, EventType, InteractionStatus, RedirectRequest } from '@azure/msal-browser';
import { filter, Subject, takeUntil, tap } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
})
export class AppComponent implements OnInit, OnDestroy {

  protected readonly title = signal('azure-auth-spa-angular-config');
  msalGuardConfig = inject(MSAL_GUARD_CONFIG as any) as MsalGuardConfiguration
  authService = inject(MsalService)
  msalBroadcastService = inject(MsalBroadcastService)
  router = inject(Router)

  tokenExpiration: string = ''
  loginDisplay: boolean = false;

  private readonly _destroying$ = new Subject<void>()


  // If the user is logged in, present the user with a "logged in" experience
  setLoginDisplay() {
    this.loginDisplay = this.authService.instance.getAllAccounts().length > 0;
  }

  // On initialization of the page, display the page elements based on the user state
  ngOnInit(): void {

    // Monitorizing auth state for secure UI update
    this.msalBroadcastService.inProgress$
      .pipe(
        filter((status: InteractionStatus) => status === InteractionStatus.None),
        takeUntil(this._destroying$)
      )
      .subscribe(() => {
        const isLoggedIn = this.authService.instance.getAllAccounts().length > 0;
        if (isLoggedIn && this.router.url === '/') {
          this.router.navigate(['/profile']);
        }
        this.setLoginDisplay()
      })

    // Used for storing and displaying token expiration
    this.msalBroadcastService.msalSubject$
      .pipe(
        filter((msg: EventMessage) => msg.eventType === EventType.ACQUIRE_TOKEN_SUCCESS)
      )
      .subscribe(msg => {
        this.tokenExpiration = (msg.payload as any).expiresOn;
        localStorage.setItem('tokenExpiration', this.tokenExpiration);
      });

    // Is the replacement for MsalRedirectComponent in the modern bootsrap of the application
    this.authService.handleRedirectObservable().subscribe({
      next: (result) => {
        if (result) {
          this.router.navigate(['/profile'])
        }
      },
      error: (error) => {
        console.error('❌ Redirect Error:', error);
      }
    });
  }

  // Log the user in and redirect them if MSAL provides a redirect URI otherwise go to the default URI
  login() {
    if (this.msalGuardConfig.authRequest) {
      this.authService.loginRedirect({ redirectUri: window.location.origin } as RedirectRequest)
    } else {
      this.authService.loginRedirect({ redirectUri: window.location.origin } as RedirectRequest);
    }
  }

  // Log the user out
  logout() {
    this.authService.logoutRedirect({ redirectUri: window.location.origin } as RedirectRequest)
  }

  // ngOnDestroy lifecycle hook
  ngOnDestroy(): void {
    this._destroying$.next();
    this._destroying$.complete();
  }
}
