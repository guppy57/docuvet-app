export function makeDateDisplay(date) {
    const today = new Date();
    const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    const isTomorrow = date.getDate() === today.getDate() + 1 && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    
    const dateDisplay = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${date.getMonth() + 1}/${date.getDate()}`;
    return {
        isToday,
        isTomorrow,
        dateDisplay
    }
}

export function makeTimeDisplay(date) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const hours12 = hours > 12 ? hours - 12 : hours;
    return `${hours12}:${minutes} ${ampm}`;
}
