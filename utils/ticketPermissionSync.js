const TicketModel = require('../models/Ticket');
const ServiceModel = require('../models/Service');
const Logger = require('./logger');

const TICKET_ADMIN_ROLE_IDS = ['1489721106184016022', '1489721119312445512'];

async function syncOpenTicketPermissions(guild) {
    const tickets = TicketModel.getAllByGuild(guild.id);
    let updated = 0;
    let failed = 0;

    for (const ticket of tickets) {
        try {
            const channel = await guild.channels.fetch(ticket.channel_id).catch(() => null);
            if (!channel || !channel.isTextBased() || !('permissionOverwrites' in channel)) continue;

            const roleIds = new Set(TICKET_ADMIN_ROLE_IDS);
            const service = ServiceModel.getByName(guild.id, ticket.service);
            for (const roleId of String(service?.role_id || '').split(';').map(id => id.trim()).filter(Boolean)) {
                roleIds.add(roleId);
            }

            // Conserve et réapplique les rôles déjà autorisés sur les anciens tickets
            // (notamment ceux créés par les formulaires de recrutement/direction).
            for (const overwrite of channel.permissionOverwrites.cache.values()) {
                if (overwrite.type === 0 && overwrite.id !== guild.id && overwrite.allow.has('ViewChannel')) {
                    roleIds.add(overwrite.id);
                }
            }

            const allowedRoles = [];
            for (const roleId of roleIds) {
                const role = await guild.roles.fetch(roleId).catch(() => null);
                if (!role) continue;
                allowedRoles.push(role);
                await channel.permissionOverwrites.edit(role, {
                    ViewChannel: true,
                    SendMessages: true,
                    ReadMessageHistory: true
                }, { reason: 'Synchronisation des permissions des tickets' });
            }

            // Un refus explicite sur un membre prime sur l'autorisation de ses rôles.
            for (const overwrite of channel.permissionOverwrites.cache.values()) {
                if (overwrite.type !== 1 || !overwrite.deny.has('ViewChannel')) continue;
                const member = await guild.members.fetch(overwrite.id).catch(() => null);
                if (member?.roles.cache.some(role => allowedRoles.some(allowedRole => allowedRole.id === role.id))) {
                    await channel.permissionOverwrites.edit(member, { ViewChannel: null }, {
                        reason: 'Retrait du refus individuel qui bloquait un rôle autorisé au ticket'
                    });
                }
            }
            updated++;
        } catch (error) {
            failed++;
            Logger.error(`[Tickets] Échec synchronisation des permissions du ticket ${ticket.channel_id}`, error);
        }
    }

    Logger.info(`[Tickets] Synchronisation des permissions terminée pour ${updated}/${tickets.length} ticket(s)${failed ? ` (${failed} erreur(s))` : ''}`);
}

module.exports = { syncOpenTicketPermissions };
