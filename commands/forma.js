const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require('discord.js');
const Logger = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('forma')
        .setDescription('Publier le formulaire de demande de formation')
        .addChannelOption(option => option
            .setName('salon')
            .setDescription('Salon où publier le formulaire')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const channel = interaction.options.getChannel('salon');
        const permissions = channel.permissionsFor(interaction.guild.members.me);
        if (!permissions?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
            return interaction.reply({ content: '❌ Je n’ai pas les permissions nécessaires dans ce salon.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle('🎓 Demande de formation')
            .setDescription('Vous souhaitez suivre une formation ? Cliquez sur le bouton ci-dessous et indiquez vos disponibilités cette semaine ainsi que la formation demandée.')
            .setColor('#1E3A5F')
            .setFooter({ text: 'Police Municipale RH' });
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('training_request')
                .setLabel('Remplir le formulaire')
                .setStyle(ButtonStyle.Success)
                .setEmoji('📝')
        );

        try {
            const message = await channel.send({ embeds: [embed], components: [row] });
            Logger.info(`Formulaire de formation publié dans #${channel.name} par ${interaction.user.tag}`);
            return interaction.reply({ content: `✅ Formulaire publié dans ${channel} (${message.url}).`, ephemeral: true });
        } catch (error) {
            Logger.error('Erreur lors de la publication du formulaire de formation', error);
            return interaction.reply({ content: '❌ Impossible de publier le formulaire dans ce salon.', ephemeral: true });
        }
    }
};
