import {
  ActionRowBuilder,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuInteraction
} from "discord.js";
import play from "play-dl";
import { bot } from "../index.ts";
import { i18n } from "../utils/i18n.ts";

export default {
  data: new SlashCommandBuilder()
    .setName("search")
    .setDescription(i18n.__("search.description"))
    .addStringOption((option) =>
      option.setName("query").setDescription(i18n.__("search.optionQuery")).setRequired(true)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const query = interaction.options.getString("query", true);
    const member = interaction.guild!.members.cache.get(interaction.user.id);

    if (!member?.voice.channel)
      return interaction.reply({ content: i18n.__("search.errorNotChannel"), ephemeral: true }).catch(console.error);

    const search = query;

    await interaction.reply("â³ Loading...").catch(console.error);

    let results: any[] = [];

    try {
      // Usar play-dl para buscar
      results = await play.search(search, { limit: 10 });
    } catch (error) {
      console.error(error);
      interaction.editReply({ content: i18n.__("common.errorCommand") }).catch(console.error);
      return;
    }

    if (!results || !results[0]) {
      interaction.editReply({ content: i18n.__("search.noResults") });
      return;
    }

    const options = results.map((video, index) => {
      const duration = video.durationInSec ? 
        `${Math.floor(video.durationInSec / 60)}:${Math.floor(video.durationInSec % 60).toString().padStart(2, '0')}` : 
        "N/A";
      
      return {
        label: video.title ? (video.title.length > 100 ? video.title.substring(0, 97) + "..." : video.title) : "Sin tÃ­tulo",
        value: index.toString(),
        description: `DuraciÃ³n: ${duration}`
      };
    });

    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("search-select")
        .setPlaceholder("Selecciona una canciÃ³n")
        .setMinValues(1)
        .setMaxValues(1) // Cambiado a 1 para evitar mÃºltiples ejecuciones
        .addOptions(options)
    );

    const followUp = await interaction.followUp({
      content: "ðŸŽµ Elige una canciÃ³n para reproducir:",
      components: [row]
    });

    followUp
      .awaitMessageComponent({
        time: 30000
      })
      .then((selectInteraction) => {
        if (!(selectInteraction instanceof StringSelectMenuInteraction)) return;

        const selectedIndex = parseInt(selectInteraction.values[0], 10);
        const selectedVideo = results[selectedIndex];

        selectInteraction.update({ content: `â³ Cargando: **${selectedVideo.title}**`, components: [] });

        // Ejecutar el comando play con la URL seleccionada
        bot.slashCommandsMap
          .get("play")!
          .execute(interaction, selectedVideo.url)
          .catch((error: any) => {
            console.error("Error ejecutando play:", error);
            selectInteraction.editReply({ content: "âŒ Error al reproducir la canciÃ³n seleccionada." });
          });
      })
      .catch((error) => {
        console.error("Error en selecciÃ³n:", error);
        interaction.editReply({ content: "â° Tiempo de selecciÃ³n agotado." }).catch(console.error);
      });
  }
};

