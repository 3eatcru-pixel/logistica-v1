import { Injectable, signal } from '@angular/core';

export interface AppConfig {
  apiUrl: string;
  environment: 'dev' | 'prod';
  features: {
    wmsEnabled: boolean;
    fleetTrackingEnabled: boolean;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private configSignal = signal<AppConfig>({
    apiUrl: '/api',
    environment: 'dev',
    features: {
      wmsEnabled: true,
      fleetTrackingEnabled: true
    }
  });

  get config() {
    return this.configSignal.asReadonly();
  }

  updateConfig(partialConfig: Partial<AppConfig>) {
    this.configSignal.update(current => ({
      ...current,
      ...partialConfig
    }));
  }
}
