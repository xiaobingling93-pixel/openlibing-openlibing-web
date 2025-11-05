import dayjs from 'dayjs';

export function formatTime(time, type = 'YYYY-MM-DD HH:mm:ss') {
  return time ? dayjs(time).format(type) : '--';
}
export function formatStatus(status, statusObject) {
  return (status || status === 0) && status.toString()
    ? statusObject[status]
    : '--';
}
