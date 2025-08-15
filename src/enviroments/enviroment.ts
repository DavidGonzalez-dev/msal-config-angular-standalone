import { BrowserAuthOptions } from "@azure/msal-browser";

export const environment = {
    mlsAuthConfig: <BrowserAuthOptions>{
        clientId: "39a080a2-dc1f-4554-9ad8-ba83e796d346", // Your client/application ID
        authority: "https://login.microsoftonline.com/6492cb7c-43f1-487d-8c42-880c691e139f", // Your tenant ID
        redirectUri: window.location.origin, // Must be the same redirectUri as what was provided in your app registration.
        postLogoutRedirectUri: window.location.origin, // Redirect URI after logout
    }
}