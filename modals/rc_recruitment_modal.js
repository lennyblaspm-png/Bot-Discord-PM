const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { forms, readRequestAnswers, pendingRecruitmentAnswers } = require('../utils/requestTicketForms');

module.exports = {
    customId: forms.recruitment.modalId,

    async execute(interaction) {
        pendingRecruitmentAnswers.set(interaction.user.id, {
            answers: readRequestAnswers(interaction, forms.recruitment),
            createdAt: Date.now()
        });
        for (const [userId, pending] of pendingRecruitmentAnswers) {
            if (Date.now() - pending.createdAt > 10 * 60 * 1000) pendingRecruitmentAnswers.delete(userId);
        }

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('rc_recruitment_documents')
                .setLabel('Continuer le formulaire')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('➡️')
        );
        await interaction.reply({
            content: '✅ Première partie enregistrée. Cliquez pour renseigner les liens de votre CNI et de votre permis.',
            components: [row],
            ephemeral: true
        });
    }
};
