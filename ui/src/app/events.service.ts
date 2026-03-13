import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EventInput } from '@fullcalendar/core';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class EventsService {
  private http = inject(HttpClient);

  constructor() { }
  getEvents(startDate: Date, endDate: Date) {
    return this.http.get(`/api/events?startDate=${startDate}&endDate=${endDate}`);
  }
}
