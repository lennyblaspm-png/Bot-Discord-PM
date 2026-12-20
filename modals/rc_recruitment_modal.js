const createRequestTicket = require('../utils/requestTicket');
const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { forms, readRequestAnswers, pendingRecruitmentAnswers } = require('../utils/requestTicketForms');

module.exports = {
    customId: forms.recruitment.modalId,

    async execute(interaction) {
        const documentsModal = new ModalBuilder()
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

        pendingRecruitmentAnswers.set(interaction.user.id, {
            answers: readRequestAnswers(interaction, forms.recruitment),
            createdAt: Date.now()
        });
        for (const [userId, pending] of pendingRecruitmentAnswers) {
            if (Date.now() - pending.createdAt > 10 * 60 * 1000) pendingRecruitmentAnswers.delete(userId);
        }

        documentsModal.addComponents(
            new ActionRowBuilder().addComponents(cni),
            new ActionRowBuilder().addComponents(drivingLicense)
        );
        await interaction.showModal(documentsModal);
    }
};
