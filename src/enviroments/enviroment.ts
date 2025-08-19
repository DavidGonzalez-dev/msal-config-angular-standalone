import { BrowserAuthOptions } from "@azure/msal-browser";

export const environment = {
    mlsAuthConfig: <BrowserAuthOptions>{
        clientId: "your_client_ID", // Your client/application ID
        authority: "https://login.microsoftonline.com/your_tenant_ID", // Your tenant ID
        redirectUri: window.location.origin, // Must be the same redirectUri as what was provided in your app registration.
        postLogoutRedirectUri: window.location.origin, // Redirect URI after logout
    }
}