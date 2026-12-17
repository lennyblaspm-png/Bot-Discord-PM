const { responses } = require('../utils/dispatchTracker');

module.exports = {
    customId: 'dispatch_list',

    async execute(interaction) {
        const data = responses.get(interaction.message.id);
        if (!data) {
            return interaction.reply({ content: 'Aucune réponse enregistrée pour ce dispatch.', ephemeral: true });
        }

        const render = (ids) => ids.length
            ? ids.map(id => `<@${id}>`).join('\n')
            : '—';
        const body = [
            `🟢 **Présents (${data.present.length})**\n${render(data.present)}`,
            `🟠 **En retard (${data.retard.length})**\n${render(data.retard)}`,
            `🔴 **Absents (${data.absent.length})**\n${render(data.absent)}`
        ].join('\n\n');

        return interaction.reply({
            content: body,
            ephemeral: true,
            allowedMentions: { parse: [] }
        });
    }
};
