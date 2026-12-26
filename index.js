import { Client, GatewayIntentBits } from 'discord.js';
import 'dotenv/config';

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
const timeOptions = { timeZone: 'America/New_York', timeStyle: 'medium', hour12: true }

let wokeMode = false;
let pingedUsers = [];

function randomIntGen(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled); 
}

client.once('clientReady', async () => {
    try {
        const channel = await client.channels.fetch(process.env.CHANNEL_ID);
        await channel.send("I'm straight up clocking on it");
        
        runPingCycle(); 
    }
    catch (error) {
        console.error('Could not find or send message to the channel:', error);
    }
});

async function runPingCycle() {
    const guild = client.guilds.cache.get(process.env.GUILD_ID);

    try {
        let currentWaitMinutes = 1; 

        if (!wokeMode) {
            currentWaitMinutes = randomIntGen(1, 900);
        } else {
	    wokeMode = true;
	}

        const members = await guild.members.fetch();
        const nonBotMembers = members.filter(member => !member.user.bot);
        const nonBotMemberIds = nonBotMembers.map(member => member.id);

        let date = new Date();
        let time = date.toLocaleTimeString('en-US', timeOptions); 

        let availableUsers = nonBotMemberIds.filter(id => !pingedUsers.includes(id));

        if (availableUsers.length === 0) {
            pingedUsers = []; 
            availableUsers = [...nonBotMemberIds];
        }

        const randomIndex = Math.floor(Math.random() * availableUsers.length);
        const chosenUserId = availableUsers[randomIndex];
        pingedUsers.push(chosenUserId);

        const channel = await client.channels.fetch(process.env.CHANNEL_ID);
        
        await channel.send(`<@${chosenUserId}>, did you know it's ${time}?`);
        
        const identity = nonBotMembers.find(member => member.id === chosenUserId)?.user.tag || 'Unknown User';
        console.log(`Pinged ${identity}. Next ping in ${currentWaitMinutes} minutes.`);

        setTimeout(runPingCycle, currentWaitMinutes * 60 * 1000);

    } catch (error) {
        console.error("Error in ping cycle:", error);
        setTimeout(runPingCycle, 60 * 1000); 
    }
}

client.login(process.env.DISCORD_TOKEN);
