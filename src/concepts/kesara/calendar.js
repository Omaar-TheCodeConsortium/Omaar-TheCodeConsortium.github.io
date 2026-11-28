import { serviceById, stylistById } from './data.js';
import { COMPANY } from './site.js';

// An .ics file for a booking, so it can go straight into the visitor's calendar.
// Times are written in UTC: Colombo is five and a half hours ahead.
const stamp = (date, minutes) => {
  const ms = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), 0, minutes) - 330 * 60000;
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
};

export function downloadCalendar(booking) {
  const what = booking.services.map((id) => serviceById(id).name).join(' and ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kesara concept//Bookings//EN',
    'BEGIN:VEVENT',
    `UID:${booking.ref}@kesara.example`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART:${stamp(booking.date, booking.start)}`,
    `DTEND:${stamp(booking.date, booking.start + booking.minutes)}`,
    `SUMMARY:${what} with ${stylistById(booking.stylist).first}, Kesara`,
    `LOCATION:${COMPANY.street}\\, ${COMPANY.city}`,
    `DESCRIPTION:Booking ${booking.ref}. To move or cancel it, open My booking on the Kesara site.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `kesara-${booking.ref}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
