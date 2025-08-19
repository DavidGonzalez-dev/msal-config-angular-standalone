## Azure MSAL Config for Modern Angular (Standalone)

This project provides a ready-to-use configuration for integrating Microsoft Authentication Library (MSAL) with modern Angular (v17+) applications using standalone APIs and best practices.

## Features
- **MSAL Integration**: Easily add Microsoft authentication to your Angular app.
- **Environment-based Config**: Securely manage sensitive values using Angular environments.
- **Interceptor & Guard**: Protect routes and automatically attach tokens to API requests.
- **Production-ready**: Works with static hosting providers like Vercel, Netlify, Azure Static Web Apps, etc.

---

## Project Structure
```
src/
	app/
		config/
			auth.config.ts      # MSAL configuration factories
			app.config.ts       # (Your app-specific config)
		models/
		components/
	environments/
		environment.ts        # Development environment variables
		environment.prod.ts   # Production environment variables
```

---

## How to Use in Your Angular Project

### 1. **Copy the Config Files**
- Copy `src/app/config/auth.config.ts` and any related config files into your project.
- Adjust import paths as needed.

### 2. **Set Up Environment Variables**
- Edit `src/environments/environment.ts` and `environment.prod.ts`:

```typescript
export const environment = {
	production: false,
	mlsAuthConfig: {
		clientId: 'YOUR_CLIENT_ID',
		authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID',
		redirectUri: 'http://localhost:4200',
		// ...other MSAL config
	}
};
```

- For production, update `environment.prod.ts` with your live values.

### 3. **Register MSAL in Your App**
- In your `main.ts` or app bootstrap, import and provide the MSAL config:

```typescript
import { provideMsal, MSAL_INSTANCE, MSAL_GUARD_CONFIG, MSAL_INTERCEPTOR_CONFIG } from '@azure/msal-angular';
import { MSALInstanceFactory, MSALGuardConfigFactory, MSALInterceptorConfigFactory } from './app/config/auth.config';

bootstrapApplication(AppComponent, {
	providers: [
		provideMsal(),
		{ provide: MSAL_INSTANCE, useFactory: MSALInstanceFactory },
		{ provide: MSAL_GUARD_CONFIG, useFactory: MSALGuardConfigFactory },
		{ provide: MSAL_INTERCEPTOR_CONFIG, useFactory: MSALInterceptorConfigFactory },
		// ...other providers
	]
});
```

### 4. **Protect Routes and Use Interceptor**
- Use the MSAL guard in your route definitions to protect routes.
- The interceptor will automatically attach tokens to protected resource requests.

### 5. **Deploying to Vercel or Other Hosts**
- Angular environment variables are set at build time. Use scripts or CI/CD to inject secrets if needed.
- For runtime config, consider loading a JSON config from `assets/` at app startup.

---

## Example: Protecting a Route
```typescript
import { MsalGuard } from '@azure/msal-angular';

export const routes = [
	{ path: 'profile', component: ProfileComponent, canActivate: [MsalGuard] },
	// ...other routes
];
```

---

## Resources
- [MSAL Angular Docs](https://github.com/AzureAD/microsoft-authentication-library-for-js/tree/dev/lib/msal-angular)
- [Angular Standalone APIs](https://angular.dev/guide/standalone-components)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)

---

## License
MIT
