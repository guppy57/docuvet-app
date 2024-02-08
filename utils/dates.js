export function makeTimeTitle(date) {
    const today = new Date();
    const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    const isTomorrow = date.getDate() === today.getDate() + 1 && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    
    const title = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${date.getMonth() + 1}/${date.getDate()}`;
    return {
        isToday,
        isTomorrow,
        title
    }
}
