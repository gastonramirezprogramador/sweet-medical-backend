const DayOfWeek = Object.freeze({
    SUNDAY: 'DOMINGO',
    MONDAY: 'LUNES',
    TUESDAY: 'MARTES',
    WEDNESDAY: 'MIERCOLES',
    THURSDAY: 'JUEVES',
    FRIDAY: 'VIERNES',
    SATURDAY: 'SABADO',

    fromInt(index) {
        const map = [
            this.SUNDAY, this.MONDAY, this.TUESDAY, this.WEDNESDAY, 
            this.THURSDAY, this.FRIDAY, this.SATURDAY
        ];
        
        return map[index];
    },

    toInt(dayText) {
        const map = [
            this.SUNDAY, this.MONDAY, this.TUESDAY, this.WEDNESDAY, 
            this.THURSDAY, this.FRIDAY, this.SATURDAY
        ];

        const index = map.indexOf(dayText?.toUpperCase());
        return index !== -1 ? index : null;
    }
});

module.exports = { DayOfWeek };
