import { Injectable } from '@angular/core';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private currentLevel = LogLevel.DEBUG;

  setLogLevel(level: LogLevel) {
    this.currentLevel = level;
  }

  debug(context: string, message: string, data?: unknown) {
    if (this.currentLevel <= LogLevel.DEBUG) {
      console.debug(`[DEBUG] [${context}] ${message}`, data || '');
    }
  }

  info(context: string, message: string, data?: unknown) {
    if (this.currentLevel <= LogLevel.INFO) {
      console.info(`[INFO] [${context}] ${message}`, data || '');
    }
  }

  warn(context: string, message: string, data?: unknown) {
    if (this.currentLevel <= LogLevel.WARN) {
      console.warn(`[WARN] [${context}] ${message}`, data || '');
    }
  }

  error(context: string, message: string, error?: unknown) {
    if (this.currentLevel <= LogLevel.ERROR) {
      console.error(`[ERROR] [${context}] ${message}`, error || '');
    }
  }
}
