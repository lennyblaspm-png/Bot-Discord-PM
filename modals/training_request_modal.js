const { ChannelType, PermissionFlagsBits } = require('discord.js');

const TRAINING_CHANNEL_ID = '1489721668883714271';

module.exports = {
    customId: 'training_request_modal',

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const channel = await interaction.guild.channels.fetch(TRAINING_CHANNEL_ID).catch(() => null);
        if (!channel || channel.type !== ChannelType.GuildText) {
            return interaction.editReply({ content: '❌ Le salon des demandes de formation est introuvable ou invalide.' });
        }

        const permissions = channel.permissionsFor(interaction.guild.members.me);
        if (!permissions?.has([
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.CreatePublicThreads,
            PermissionFlagsBits.SendMessagesInThreads
        ])) {
            return interaction.editReply({ content: '❌ Je n’ai pas les permissions nécessaires dans le salon des formations.' });
        }

        const availability = interaction.fields.getTextInputValue('training_availability');
        const requestedTraining = interaction.fields.getTextInputValue('training_requested');
        const starter = await channel.send({
            content: `☑️ **Demande de formation** de ${interaction.user}\n**Disponibilité cette semaine :** ${availability}\n**Formation demandée :** ${requestedTraining}`,
            allowedMentions: { users: [interaction.user.id] }
        });
        const thread = await starter.startThread({
            name: `Formation - ${interaction.user.username}`.slice(0, 100),
            autoArchiveDuration: 1440,
            reason: `Demande de formation de ${interaction.user.tag}`
        });

        return interaction.editReply({ content: `✅ Votre demande est créée : ${thread}` });
    }
};
