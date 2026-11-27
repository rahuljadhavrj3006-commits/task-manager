import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter,withComponentInputBinding  } from '@angular/router';
import { routes } from './app.routes';
import { errorInterceptor } from './error-interceptor';
import { loggingInterceptor } from './logging-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor]))
  ]
};