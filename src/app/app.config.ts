import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter,withComponentInputBinding  } from '@angular/router';
import { routes } from './app.routes';
import { errorInterceptor } from './error-interceptor';
import { loggingInterceptor } from './logging-interceptor';
import { provideState, provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { preferencesFeature } from './preferences/preferences.feature';
import * as preferencesEffects from './preferences/preferences.effects';
import { provideEffects } from '@ngrx/effects';
import { authInterceptor } from './interceptors/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor,authInterceptor])),
    provideStore(),
    provideState(preferencesFeature),
    provideEffects(preferencesEffects),
    provideStoreDevtools({maxAge :25,logOnly:!isDevMode()})
  ]
};