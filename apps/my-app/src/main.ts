import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { loadRuntimeConfig, RUNTIME_CONFIG } from './app/core/config/runtime-config';

import { bootstrapApplication } from '@angular/platform-browser';

loadRuntimeConfig()
  .then((runtimeConfig) =>
    bootstrapApplication(AppComponent, {
      ...appConfig,
      providers: [...appConfig.providers, { provide: RUNTIME_CONFIG, useValue: runtimeConfig }],
    })
  )
  .catch((err: unknown) => {
    console.error(err);

    // Without configuration (or if the bootstrap failed) nothing can be rendered: show a minimal message
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.className = 'p-4 text-danger';
    message.textContent = 'The application could not be started. Please try again later.';
    document.body.replaceChildren(message);
  });
