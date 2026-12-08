import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { z } from "zod";

dayjs.extend(utc);
dayjs.extend(timezone);

const timezoneName = "America/Sao_Paulo";
const dateOnly = z.iso.date();

export const calendarDate = z.union([dateOnly, z.iso.datetime({ offset: true })])
  .transform((date) => parseCalendarDate(date));

export function parseCalendarDate(date: string) {
  const key = date.length === 10 ? date : dayjs(date).tz(timezoneName).format("YYYY-MM-DD");
  return dayjs.tz(key, timezoneName);
}

export function today() {
  return parseCalendarDate(new Date().toISOString());
}
