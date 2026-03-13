
const {google} = require('googleapis');
const moment = require('moment');

const calendar = google.calendar({
    version: 'v3',
    auth: process.env.AUTH_KEY,
});

const getEvents = async (req, res) => {
    const result = await calendar.events.list({ calendarId: process.env.CALENDAR_KEY, timeMin: new Date(Date.parse(req.query.startDate)).toISOString(), timeMax: new Date(Date.parse(req.query.endDate)).toISOString(), singleEvents:true, showDeleted:false });
    const custodyResult = await calendar.events.list({ calendarId: process.env.CUSTODY_CALENDAR_KEY, timeMin: new Date(Date.parse(req.query.startDate)).toISOString(), timeMax: new Date(Date.parse(req.query.endDate)).toISOString(), singleEvents:true, showDeleted:false });

    let eventArray = eventMapper(result.data.items);
    let custodyArray = custodyMapper(custodyResult.data.items);

    Array.prototype.push.apply(eventArray, custodyArray);

    res.send({events: eventArray});
};

const eventMapper = (googleEvents) => {
    const emojiEventsByDate = {}; // Object to group emojis by date
    const nonEmojiEvents = []; // Array to store non-emoji events
    
    googleEvents.forEach(gEvent => {
        if (gEvent.status !== 'cancelled') {
            let title = gEvent.summary.replace(`${getStringBeforeCharacter(gEvent.summary, '-')}- `, '');
            const emojiMatch = title.match(/^[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]+/u);

            if (emojiMatch) {
                // Extract the emoji and group it by the event's start date
                const date = gEvent.start.dateTime
                    ? gEvent.start.dateTime.split('T')[0]
                    : gEvent.start.date;
                if (!emojiEventsByDate[date]) {
                    emojiEventsByDate[date] = [];
                }
                emojiEventsByDate[date].push(emojiMatch[0]);
            } else {
                // Add non-emoji events to the array
                nonEmojiEvents.push({
                    start: gEvent.start.dateTime ? gEvent.start.dateTime : gEvent.start.date,
                    end: gEvent.end.dateTime ? gEvent.end.dateTime : gEvent.end.date,
                    title: title,
                    classNames: [`fc-event-${getStringBeforeCharacter(gEvent.summary, '-').toLowerCase()}`]
                });
            }
        }
    });

    const emojiEvents = Object.keys(emojiEventsByDate).map(date => ({
        start: date,
        end: date,
        title: emojiEventsByDate[date].join(' '), // Combine all emojis into one title
        display: 'block', // Display as a standalone block
        classNames: ['fc-event-emoji']
    }));

    return [...emojiEvents, ...nonEmojiEvents];
}

const getStringBeforeCharacter = (str, char) => {
    const index = str.indexOf(char);
    if (index === -1) {
      return 'default';
    }
    return str.substring(0, index);
  }

const custodyMapper = (googleEvents) => {
    fcEvents = [];
    // console.log(googleEvents);
    googleEvents.forEach(gEvent => {
        if (gEvent.status !== 'cancelled'){
            const endDate = moment(gEvent.end.dateTime);
            const startDate = moment(gEvent.start.dateTime);

            fcEvent = {
                start: gEvent.start.dateTime ? gEvent.start.dateTime : gEvent.start.date,
                end: gEvent.end.dateTime ? gEvent.end.dateTime : gEvent.end.date,
                title: gEvent.summary,
                display: 'background',
                backgroundColor: gEvent.summary.includes('Josh') ? 'lightblue' : 'peachpuff',
                allDay: true,
                // rrule: gEvent.recurrence ? gEvent.recurrence[0] : null,
                // duration: { days: endDate.diff(startDate, 'days')}
            }
        }

        fcEvents.push(fcEvent);
    });

    return fcEvents;
}


module.exports = {
    getEvents
}