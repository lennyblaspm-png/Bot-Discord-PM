const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { pendingRecruitmentAnswers } = require('../utils/requestTicketForms');

module.exports = {
    customId: 'rc_recruitment_documents',

    async execute(interaction) {
        const pending = pendingRecruitmentAnswers.get(interaction.user.id);
        if (!pending || Date.now() - pending.createdAt > 10 * 60 * 1000) {
            pendingRecruitmentAnswers.delete(interaction.user.id);
            return interaction.reply({
                content: '❌ Votre première partie de candidature a expiré. Merci de recommencer.',
                ephemeral: true
            });
        }

        const modal = new ModalBuilder()
            .setCustomId('rc_recruitment_documents_modal')
            .setTitle('Documents de candidature');
        const cni = new TextInputBuilder()
            .setCustomId('recruitment_cni_link')
            .setLabel('CNI (lien)')
            .setPlaceholder('Lien accessible vers votre CNI')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(1000);
        const drivingLicense = new TextInputBuilder()
            .setCustomId('recruitment_license_link')
            .setLabel('Permis de conduire (lien)')
            .setPlaceholder('Lien accessible vers votre permis')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(1000);

        modal.addComponents(
            new ActionRowBuilder().addComponents(cni),
            new ActionRowBuilder().addComponents(drivingLicense)
        );
        await interaction.showModal(modal);
    }
};
