/*
 * War Riders store settings. This is the ONLY place checkout is configured.
 *
 * CHECKOUT_URL
 *   Leave it empty ("") until a real payment page exists that delivers
 *   Snowflakes in-game (for example a Tebex webstore whose packages run the
 *   in-game "give Snowflakes" command). While it is empty, every checkout
 *   button reads "Store opening soon - join the Discord" and links to Discord.
 *   No payment is ever attempted from this website while it is empty.
 *
 *   Example once Tebex is set up:
 *     const CHECKOUT_URL = "https://warriders.tebex.io/category/snowflakes";
 */
const CHECKOUT_URL = "";

const DISCORD_URL = "https://discord.gg/PpvEjsumfe";
const SERVER_IP = "panda.cloudns.nz";

window.WR_SHOP_CONFIG = { CHECKOUT_URL, DISCORD_URL, SERVER_IP };
