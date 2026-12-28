/**
 * Button: ticket_close
 * Ferme un ticket
 */

const TicketModel = require('../models/Ticket');
const LogModel = require('../models/Log');
const EmbedUtils = require('../utils/embedBuilder');
const TranscriptUtils = require('../utils/transcript');
const Logger = require('../utils/logger');

module.exports = {
    customId: 'ticket_close',

    async execute(interaction, client) {
        const guildId = interaction.guild.id;
        const channel = interaction.channel;
        const userId = interaction.user.id;

        // Vérifier que c'est un salon de ticket
        const ticket = TicketModel.getByChannel(channel.id);
        if (!ticket) {
            return interaction.reply({
                content: '❌ Ce salon n\'est pas un ticket.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const createdAt = new Date(ticket.created_at);
            const closedAt = new Date();
            const categoryChannel = ticket.category_id
                ? await interaction.guild.channels.fetch(ticket.category_id).catch(() => null)
                : channel.parent;
            const categoryName = categoryChannel?.name || 'Catégorie inconnue';

            // Générer la transcription
            const transcript = await TranscriptUtils.generate(channel, ticket, {
                creatorTag: (await client.users.fetch(ticket.creator_id).catch(() => null))?.tag || ticket.creator_id,
                closerTag: interaction.user.tag,
                categoryName,
                closedAt
            });

            // Calculer les statistiques
            const totalTime = Math.round((closedAt - createdAt) / 60000); // minutes

            // Fermer le ticket
            TicketModel.update(channel.id, {
                status: 'closed',
                closed_at: closedAt.toISOString()
            });

            // Logger l'action
            LogModel.create({
                guild_id: guildId,
                ticket_id: ticket.id,
                action: 'ticket_close',
                user_id: userId,
                details: `Fermé par ${interaction.user.tag}`
            });

            Logger.info(`Ticket #${ticket.ticket_number} fermé par ${interaction.user.tag}`);

            // Envoyer le transcript au créateur
            try {
                const creator = await client.users.fetch(ticket.creator_id);
                if (creator) {
                    const dmEmbed = EmbedUtils.create(guildId, {
                        title: `📋 Ticket #${ticket.ticket_number} fermé`,
                        description: 'Votre ticket a été fermé. Voici la transcription.',
                        fields: [
                            { name: 'Service', value: ticket.service, inline: true },
                            { name: 'Durée', value: `${totalTime} minutes`, inline: true },
                            { name: 'Messages', value: `${ticket.message_count}`, inline: true }
                        ],
                        color: '#FF0000'
                    });

                    if (transcript) {
                        await creator.send({ 
                            embeds: [dmEmbed],
                            files: [{ attachment: transcript, name: `ticket-${ticket.ticket_number}.html` }]
                        });
                    } else {
                        await creator.send({ embeds: [dmEmbed] });
                    }
                }
            } catch (error) {
                if ([50278, 50007].includes(Number(error.code))) {
                    Logger.info(`Transcript du ticket #${ticket.ticket_number} non envoyé en MP : destinataire inaccessible.`);
                } else {
                    Logger.error('Erreur lors de l\'envoi du transcript en MP', error);
                }
            }

            // Envoyer les informations de fermeture et le transcript HTML dans le salon dédié.
            const config = require('../config/config');
            try {
                const logChannel = await interaction.guild.channels.fetch(config.ticketClosedLogChannelId).catch(() => null);
                if (!logChannel?.isTextBased()) {
                    throw new Error(`Salon de logs des tickets fermé introuvable (${config.ticketClosedLogChannelId})`);
                }

                const logEmbed = EmbedUtils.create(guildId, {
                    title: `🔒 Ticket #${ticket.ticket_number} fermé`,
                    description: `Salon : <#${channel.id}>`,
                    fields: [
                        { name: 'Ouvert par', value: `<@${ticket.creator_id}>`, inline: true },
                        { name: 'Catégorie', value: categoryName, inline: true },
                        { name: 'Service', value: ticket.service, inline: true },
                        { name: 'Fermé par', value: `<@${userId}>`, inline: true },
                        { name: 'Durée', value: `${totalTime} minute(s)`, inline: true },
                        { name: 'Messages', value: `${ticket.message_count}`, inline: true },
                        { name: 'Fermé le', value: closedAt.toLocaleString('fr-FR'), inline: false }
                    ],
                    color: '#FF0000'
                });

                await logChannel.send({
                    embeds: [logEmbed],
                    files: transcript ? [{ attachment: transcript, name: `ticket-${ticket.ticket_number}.html` }] : []
                });
            } catch (error) {
                Logger.error('Erreur lors de l’envoi du log de fermeture du ticket', error);
            }

            await interaction.editReply({
                content: `✅ Ticket #${ticket.ticket_number} fermé. Le salon sera supprimé dans 10 secondes.`
            });

            // Supprimer le salon après 10 secondes
            setTimeout(async () => {
                try {
                    await channel.delete();
                } catch (error) {
                    Logger.error('Erreur lors de la suppression du salon', error);
                }
            }, 10000);

        } catch (error) {
            Logger.error('Erreur lors de la fermeture du ticket', error);
            await interaction.editReply({
                content: '❌ Une erreur est survenue lors de la fermeture.',
                ephemeral: true
            });
        }
    }
};
