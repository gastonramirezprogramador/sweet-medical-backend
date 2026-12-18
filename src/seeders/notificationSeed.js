const { faker } = require('@faker-js/faker');
const NotificationModel = require('../models/notificationModel');

const seedNotifications = (senderUsers, recipientUsers) => {
    const notifications = [];

    if (!senderUsers?.length || !recipientUsers?.length) {
        return Promise.resolve([]);
    }

    recipientUsers.forEach((recipient) => {
        const count = faker.number.int({ min: 2, max: 4 });

        for (let i = 0; i < count; i++) {
            const potentialSenders = senderUsers.filter(u => u._id.toString() !== recipient._id.toString());
            
            if (potentialSenders.length === 0){
                continue;
            }

            const sender = faker.helpers.arrayElement(potentialSenders);
            const isRead = faker.datatype.boolean();

            notifications.push({
                recipientId: recipient._id,
                senderId: sender._id,
                message: faker.helpers.arrayElement([
                    'Has recibido un nuevo mensaje en tu bandeja de entrada.',
                    'Se ha actualizado el estado de tu solicitud.',
                    'Tienes una nueva notificación pendiente de revisión.',
                    'Se han realizado cambios en tu perfil de usuario.'
                ]),
                isRead: isRead,
                readAt: isRead ? faker.date.recent() : null,
                createdAt: faker.date.past()
            });
        }
    });

    return NotificationModel.insertMany(notifications);
};

module.exports = seedNotifications;