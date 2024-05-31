export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function getMonth(monthInt) {
    const months = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ];
    return months[monthInt];
}


export function getDay(dayInt) {
    return DAYS[dayInt];
}

export function makeDateDisplay(date) {
    const today = new Date();
    const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    const isTomorrow = date.getDate() === today.getDate() + 1 && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    
    const dateDisplay = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${date.getMonth() + 1}/${date.getDate()}`;
    return {
        isToday,
        isTomorrow,
        dateDisplay
    };
}

export function makeTimeDisplay(date) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    
    const minutesString = minutes < 10 ? `0${minutes}` : minutes;
    const ampm = hours >= 12 ? 'pm' : 'am';
    const hours12 = hours % 12 === 0 ? 12 : hours % 12;

    return `${hours12}:${minutesString} ${ampm}`;
}

export function getDateOneWeekAgo(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setDate(date.getDate() - 7);
    date.setHours(0, 0, 0, 0);
    return date;
}

export function getDateOneWeekLater(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(23, 59, 59, 999);
    return date;
}

export function getDateOneMinuteLater(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setMinutes(date.getMinutes() + 1);
    return date;
}

export function getDateOneMinuteBefore(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setMinutes(date.getMinutes() - 1);
    return date;
}

export function getStartOfDay(prevDate) {
    const date = new Date(prevDate);
    date.setHours(0, 0, 0, 0);
    return date;
}

export function getEOD(prevDate) {
    const date = new Date(prevDate);
    date.setHours(23, 59, 59, 999);
    return date;
}
