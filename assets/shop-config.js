/*
 * War Riders store settings. This is the ONLY place checkout is configured.
 *
 * TEBEX_STORE_URL
 *   The address of the Tebex webstore, for example "https://warriders.tebex.io".
 *   Leave it empty ("") until the store is live. While it is empty, every
 *   checkout button reads "Store opening soon - join the Discord" and links to
 *   Discord, and no payment is ever attempted from this website.
 *
 *   Once it is set, each Snowflake bundle's button opens that bundle's Tebex
 *   package (its packageId in shop-data.js), or the store's front page if the
 *   bundle has no packageId yet. Tebex collects the payment and the Minecraft
 *   username, then runs the package's in-game command to give the Snowflakes.
 */
const TEBEX_STORE_URL = "https://minecraft-war-riders.tebex.store";

const DISCORD_URL = "https://discord.gg/PpvEjsumfe";
const SERVER_IP = "panda.cloudns.nz";

window.WR_SHOP_CONFIG = { TEBEX_STORE_URL, DISCORD_URL, SERVER_IP };
