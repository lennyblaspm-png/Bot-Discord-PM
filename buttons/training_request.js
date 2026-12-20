const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

module.exports = {
    customId: 'training_request',

    async execute(interaction) {
        const modal = new ModalBuilder()
            .setCustomId('training_request_modal')
            .setTitle('Demande de formation');

        const availability = new TextInputBuilder()
            .setCustomId('training_availability')
            .setLabel('Disponibilité cette semaine')
            .setPlaceholder('Ex. mercredi après-midi, vendredi soir...')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMaxLength(1000);

        const requestedTraining = new TextInputBuilder()
            .setCustomId('training_requested')
            .setLabel('Formation demandée')
            .setPlaceholder('Indiquez la formation souhaitée')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMaxLength(1000);

        modal.addComponents(
            new ActionRowBuilder().addComponents(availability),
            new ActionRowBuilder().addComponents(requestedTraining)
        );
        await interaction.showModal(modal);
    }
};
