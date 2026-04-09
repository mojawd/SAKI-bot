
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    PermissionsBitField,
    ChannelType
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const TOKEN = process.env.TOKEN;

const WELCOME_CHANNEL_ID = process.env.WELCOME_CHANNEL_ID;
const TICKET_CATEGORY_ID = process.env.TICKET_CATEGORY_ID;
const TICKET_PANEL_CHANNEL_ID = process.env.TICKET_PANEL_CHANNEL_ID;

client.once("ready", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    const channel = client.channels.cache.get(TICKET_PANEL_CHANNEL_ID);
    if (channel) {
        const embed = new EmbedBuilder()
            .setTitle("🎫 نظام التذاكر")
            .setDescription("اضغط الزر لفتح تذكرة")
            .setColor("Blue");

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("create_ticket")
                .setLabel("فتح تذكرة")
                .setStyle(ButtonStyle.Success)
        );

        channel.send({ embeds: [embed], components: [row] });
    }
});

client.on("guildMemberAdd", async (member) => {
    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setTitle("🎉 مرحباً بك!")
        .setDescription(`أهلاً ${member}`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor("Green")
        .setFooter({ text: `Members: ${member.guild.memberCount}` });

    channel.send({ embeds: [embed] });
});

client.on("interactionCreate", async (interaction) => {

    if (!interaction.isButton()) return;

    if (interaction.customId === "create_ticket") {

        const existing = interaction.guild.channels.cache.find(
            c => c.name === `ticket-${interaction.user.id}`
        );

        if (existing) {
            return interaction.reply({ content: "عندك تذكرة مفتوحة", ephemeral: true });
        }

        const channel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.id}`,
            type: ChannelType.GuildText,
            parent: TICKET_CATEGORY_ID,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                }
            ]
        });

        const embed = new EmbedBuilder()
            .setTitle("🎫 تذكرتك")
            .setDescription("اكتب مشكلتك هنا")
            .setColor("Yellow");

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("إغلاق")
                .setStyle(ButtonStyle.Danger)
        );

        channel.send({ embeds: [embed], components: [row] });

        return interaction.reply({ content: `تم فتح التذكرة ${channel}`, ephemeral: true });
    }

    if (interaction.customId === "close_ticket") {
        await interaction.reply({ content: "🔒 سيتم الحذف..." });

        setTimeout(async () => {
            await interaction.channel.delete().catch(() => {});
        }, 2000);
    }
});

client.login(TOKEN);
