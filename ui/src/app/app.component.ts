import { Component, inject, OnInit, ViewChild } from '@angular/core';

import { RouterOutlet } from '@angular/router';
import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import rrulePlugin from '@fullcalendar/rrule'
import { Calendar, CalendarOptions, DatesSetArg, EventApi, EventInput, formatDate } from '@fullcalendar/core'; // useful for typechecking
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid'
import { EventsService } from './events.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FullCalendarModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  eventsService: EventsService = inject(EventsService);

  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;

  calendarOptions: CalendarOptions | undefined = {
    aspectRatio: 2.5,
    timeZone: 'America/New_York',
    initialView: localStorage.getItem('viewType')? localStorage.getItem('viewType')! : 'dayGridMonth',
    plugins: [ rrulePlugin, dayGridPlugin, timeGridPlugin],
    fixedWeekCount: true,
    eventTextColor: 'white',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek',

    },
    views: {
      timeGridWeek: {
        slotMinTime: "07:00:00",
        slotMaxTime: "24:00:00",
        eventMinHeight: 60,
      }
    },


    datesSet: (info) => {
           this.handleMonthClick(info)
    }
  };

  calendarApi: any;

  constructor() {}

  ngAfterViewInit(): void {
    this.calendarApi = this.calendarComponent.getApi();
    this.retrieveEvents(this.calendarApi.view.activeStart, this.calendarApi.view.activeEnd);
  }

  retrieveEvents(startDate: Date, endDate: Date): void {
    this.eventsService.getEvents(startDate, endDate).subscribe(data => {
      this.calendarOptions = {
        events: data
      };
    });
  }

  handleMonthClick(calendar: DatesSetArg){
    this.retrieveEvents(calendar.view.activeStart, calendar.view.activeEnd);
    localStorage.setItem('viewType', calendar.view.type);
  }
}
