import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import 'dayjs/locale/vi.js';


export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('vi');
/**
 * Trả về thông tin thời gian bắt đầu và kết thúc sự kiện
 * @param {Object} event - Dữ liệu sự kiện
 * @param {string} event.start - Thời gian bắt đầu
 * @param {string} end - Thời gian kết thúc
 * @param {string} [tz='Asia/Ho_Chi_Minh'] - Múi giờ mặc định
 */
export function getEventTimeInfo(event, tz = 'Asia/Ho_Chi_Minh') {
  if (!event) return {};
  const start = event.start ? dayjs.utc(event.start).tz(tz) : null;
  const end = event.end ? dayjs.utc(event.end).tz(tz) : null;

  if (!start || !end) return {};

  // Nếu ngày giống nhau → HH:mm - HH:mm DD/MM/YYYY
  const isSameDay = start.isSame(end, 'day');
  let formattedRange = '';

  if (isSameDay) {
    formattedRange = `${start.format('HH:mm')} - ${end.format('HH:mm')} ${start.format('DD/MM/YYYY')}`;
  } else {
    formattedRange = `${start.format('HH:mm DD/MM/YYYY')} - ${end.format('HH:mm DD/MM/YYYY')}`;
  }

  return {
    start_formatted: start.format('DD/MM/YYYY HH:mm'),
    end_formatted: end.format('DD/MM/YYYY HH:mm'),
    is_same_day: isSameDay,
    formatted_range: formattedRange,
  };
}