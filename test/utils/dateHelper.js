const { DayOfWeek } = require('../../src/domain/DayOfWeek');

const createValidStartsAt = (availability) => {
    const { dayOfWeek, hourFrom } = availability;
    
    const [hours, minutes] = hourFrom.split(':').map(Number);
    
    const targetDayIndex = DayOfWeek.toInt(dayOfWeek);
    
    const date = new Date();
    const currentDayIndex = date.getDay();

    let daysToAdd = (targetDayIndex - currentDayIndex + 7) % 7;

    date.setHours(hours, minutes, 0, 0);
    if (daysToAdd === 0 && date < new Date()) {
        daysToAdd = 7;
    }

    date.setDate(date.getDate() + daysToAdd);

    return date.toISOString();
};

module.exports = { createValidStartsAt }