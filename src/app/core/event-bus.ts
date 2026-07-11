import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export interface AppEvent<T = unknown> {
  type: string;
  payload?: T;
}

@Injectable({
  providedIn: 'root'
})
export class EventBusService {
  private subject = new Subject<AppEvent>();

  get events$(): Observable<AppEvent> {
    return this.subject.asObservable();
  }

  emit(event: AppEvent) {
    this.subject.next(event);
  }

  on<T = unknown>(eventType: string): Observable<T> {
    return this.subject.asObservable().pipe(
      filter(e => e.type === eventType),
      map(e => e.payload as T)
    );
  }
}
