const createRequestTicket = require('../utils/requestTicket');
const { forms, pendingRecruitmentAnswers } = require('../utils/requestTicketForms');

module.exports = {
    customId: 'rc_recruitment_documents_modal',

    async execute(interaction, client) {
        const pending = pendingRecruitmentAnswers.get(interaction.user.id);
        pendingRecruitmentAnswers.delete(interaction.user.id);

        if (!pending || Date.now() - pending.createdAt > 10 * 60 * 1000) {
            return interaction.reply({
                content: '❌ Votre formulaire a expiré. Merci de recommencer votre candidature.',
                ephemeral: true
            });
        }

        const answers = [
            ...pending.answers,
            {
                label: 'CNI (Carte nationale d’identité)',
                value: interaction.fields.getTextInputValue('recruitment_cni_link')
            },
            {
                label: 'Permis de conduire',
                value: interaction.fields.getTextInputValue('recruitment_license_link')
            }
        ];

        await createRequestTicket(interaction, client, forms.recruitment.ticket, answers);
    }
};
