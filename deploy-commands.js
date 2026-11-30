require('dotenv').config();
const { REST, Routes, ApplicationCommandOptionType } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('❌ DISCORD_TOKEN and CLIENT_ID must be set in the .env file');
  process.exit(1);
}

const commands = [
  {
    name: 'pingkibrill',
    description: 'Renvoyer le message de confirmation dans ce post du forum',
  },
  {
    name: 'kickkibrill',
    description: 'Retirer du post les membres n\'ayant pas réagi',
  },
  {
    name: 'eventkibrill',
    description: 'Créer rapidement un événement Discord',
    options: [
      {
        name: 'start',
        description: 'Début : "2027-01-24 20:00", "14 décembre", "Dimanche 21h", "20:00" (défaut 19h)',
        type: ApplicationCommandOptionType.String,
        required: true,
      },
      {
        name: 'duration',
        description: 'Durée en heures de l\'événement',
        type: ApplicationCommandOptionType.Number,
        required: true,
      },
      {
        name: 'name',
        description: 'Nom de l\'événement (défaut : nom du fil courant)',
        type: ApplicationCommandOptionType.String,
        required: false,
      },
      {
        name: 'location',
        description: 'Lieu (défaut : Quelque part)',
        type: ApplicationCommandOptionType.String,
        required: false,
      },
      {
        name: 'description',
        description: 'Description (optionnel)',
        type: ApplicationCommandOptionType.String,
        required: false,
      },
    ],
  },
];

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('✅ Slash commands registered globally (may take up to 1h to appear)');
  } catch (error) {
    console.error('Error while registering the commands:', error);
    process.exit(1);
  }
})();
