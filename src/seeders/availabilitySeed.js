const { faker } = require('@faker-js/faker');
const AvailabilityModel = require('../models/availabilityModel');
const { DayOfWeek } = require('../domain/DayOfWeek');

const seedAvailabilities = (doctors) => {
    const days = Object.values(DayOfWeek).filter(v => typeof v === 'string' && v !== DayOfWeek.SATURDAY && v !== DayOfWeek.SUNDAY);
    const availabilities = [];

    doctors.forEach((doctor) => {
        const selectedDays = faker.helpers.arrayElements(days, { min: 2, max: 3 });

        selectedDays.forEach((day) => {
            const startHour = faker.number.int({ min: 8, max: 14 });
            const endHour = startHour + faker.number.int({ min: 4, max: 6 });

            availabilities.push({
                doctorId: doctor._id,
                dayOfWeek: day,
                hourFrom: `${startHour.toString().padStart(2, '0')}:00`,
                hourTo: `${endHour.toString().padStart(2, '0')}:00`
            });
        });
    });

    return AvailabilityModel.insertMany(availabilities);
};

module.exports = seedAvailabilities;