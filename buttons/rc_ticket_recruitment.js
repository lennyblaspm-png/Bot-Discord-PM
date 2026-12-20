const { forms } = require('../utils/requestTicketForms');
const createRequestTicket = require('../utils/requestTicket');

module.exports = {
    customId: 'rc_ticket_recruitment',

    async execute(interaction, client) {
        const answer = {
            label: 'Candidature — à envoyer en un seul message',
            value: [
                '**Répondez à ce message en gardant ce modèle, puis joignez les fichiers de votre CNI et de votre permis au même message :**',
                '',
                '**NOM Prénom RP :**',
                '**Situation actuelle :**',
                '**Pourquoi souhaitez-vous nous rejoindre ? :**',
                '**Lettre de motivation :**',
                '**CV (lien) :**',
                '**CNI (pièce jointe) :**',
                '**Permis de conduire (pièce jointe) :**'
            ].join('\n')
        };

        await createRequestTicket(interaction, client, forms.recruitment.ticket, [answer]);
    }
};
