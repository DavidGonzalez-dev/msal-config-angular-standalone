import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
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
        tap(event => console.log(event)),
        takeUntil(this._destroying$)
      )
      .subscribe(() => {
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
          console.log('🎯 Redirect Result:', result);
          console.log('🆔 Account:', result.account);
          console.log('🔑 Access Token:', result.accessToken);
        } else {
          console.log('ℹ️ No redirect result (normal page load)');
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
      this.authService.loginRedirect({ ...this.msalGuardConfig.authRequest } as RedirectRequest);
    } else {
      this.authService.loginRedirect();
    }
  }

  // Log the user out
  logout() {
    this.authService.logoutRedirect()
  }

  // ngOnDestroy lifecycle hook
  ngOnDestroy(): void {
    this._destroying$.next();
    this._destroying$.complete();
  }
}
