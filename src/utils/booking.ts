import type { TimeSlotGroups } from '../types/clinic';
import { parseISODate } from './format';

export function slotsForDate(date: Date, timeSlots: TimeSlotGroups): TimeSlotGroups {
  const day = date.getDay();
  if (day === 0) return { morning: [], afternoon: [] };
  if (day === 6) return { morning: timeSlots.morning, afternoon: [] };
  return timeSlots;
}

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = h * 31 + input.charCodeAt(i) | 0;
  }
  return Math.abs(h);
}

/** Deterministic mock availability: roughly 30% of slots appear booked. */
export function isSlotBooked(dateIso: string, time: string, resourceKey: string): boolean {
  return hash(`${dateIso}|${time}|${resourceKey}`) % 10 < 3;
}

export function isSlotPast(dateIso: string, time: string, now: Date = new Date()): boolean {
  const [h, m] = time.split(':').map(Number);
  const d = parseISODate(dateIso);
  d.setHours(h, m, 0, 0);
  return d.getTime() <= now.getTime();
}

export function generateReference(prefix = 'LMN'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

interface CalendarEvent {
  title: string;
  details: string;
  location: string;
  dateIso: string;
  time: string;
  durationMin: number;
}

function stamp(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}T${p(date.getHours())}${p(date.getMinutes())}00`;
}

function eventRange(event: CalendarEvent): [Date, Date] {
  const [h, m] = event.time.split(':').map(Number);
  const start = parseISODate(event.dateIso);
  start.setHours(h, m, 0, 0);
  const end = new Date(start.getTime() + event.durationMin * 60000);
  return [start, end];
}

export function googleCalendarUrl(event: CalendarEvent): string {
  const [start, end] = eventRange(event);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    details: event.details,
    location: event.location,
    dates: `${stamp(start)}/${stamp(end)}`,
    ctz: 'Europe/Paris'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsDataUrl(event: CalendarEvent): string {
  const [start, end] = eventRange(event);
  const ics = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Lumen Health//Booking//EN',
  'BEGIN:VEVENT',
  `DTSTART;TZID=Europe/Paris:${stamp(start)}`,
  `DTEND;TZID=Europe/Paris:${stamp(end)}`,
  `SUMMARY:${event.title}`,
  `DESCRIPTION:${event.details}`,
  `LOCATION:${event.location}`,
  'END:VEVENT',
  'END:VCALENDAR'].
  join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}