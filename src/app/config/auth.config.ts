import { BrowserCacheLocation, InteractionType, LogLevel, PublicClientApplication } from "@azure/msal-browser";
import { environment } from "../../enviroments/enviroment";
import { MsalGuardConfiguration, MsalInterceptorConfiguration } from "@azure/msal-angular";

const isIE = window.navigator.userAgent.indexOf("MSIE ") > -1 || window.navigator.userAgent.indexOf("Trident/") > -1;

export function MSALInstanceFactory() {
    return new PublicClientApplication({
        auth: { ...environment.mlsAuthConfig },
        cache: {
            cacheLocation: BrowserCacheLocation.LocalStorage,
            storeAuthStateInCookie: isIE // Set to true for IE 11
        },
        system: {
            loggerOptions: {
                loggerCallback: (level, message) => {
                    console.log(`MSAL [${level}]: ${message}`);
                },
                logLevel: LogLevel.Verbose
            }
        }
    })
}

// MSAL Interceptor is required to request access tokens in order to access the protected resource (Graph)
export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
    const protectedResourceMap = new Map<string, Array<string>>()
    protectedResourceMap.set("https://graph.microsoft.com/v1.0/", ["User.Read"]);

    return {
        interactionType: InteractionType.Redirect,
        protectedResourceMap
    }
}

// MSAL Guard is required to protect routes and require authentication before accessing protected routes
export function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return { 
    interactionType: InteractionType.Redirect,
    authRequest: {
      scopes: ['user.read']
    }
  }
}