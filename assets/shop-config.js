/*
 * War Riders store settings. This is the ONLY place checkout is configured.
 *
 * TEBEX_STORE_URL
 *   The address of the Tebex webstore, for example "https://warriders.tebex.io".
 *   Leave it empty ("") until the store is live. While it is empty, every
 *   checkout button reads "Store opening soon - join the Discord" and links to
 *   Discord, and no payment is ever attempted from this website.
 *
 *   Used as the fallback link if the one-click checkout below can't start.
 *
 * TEBEX_PUBLIC_TOKEN
 *   The store's PUBLIC token (creator.tebex.io > Integrations > API keys, the
 *   short one like "abcd-1234..."). It is public by design: Tebex prints it in
 *   the store's own pages. NEVER put the private/secret key here.
 *   With it, "Checkout on Tebex" builds a Tebex basket from this site's cart
 *   (each bundle's packageId in shop-data.js, with its quantity) for the
 *   Minecraft username typed in the cart, then sends the buyer straight to
 *   Tebex's payment page. Tebex runs each package's in-game command after.
 */
const TEBEX_STORE_URL = "https://minecraft-war-riders.tebex.store";
const TEBEX_PUBLIC_TOKEN = "rw8c-a8ef4a6a07b59d644507cc05c92abd4a1558947a";

const DISCORD_URL = "https://discord.gg/PpvEjsumfe";
const SERVER_IP = "panda.cloudns.nz";

window.WR_SHOP_CONFIG = { TEBEX_STORE_URL, TEBEX_PUBLIC_TOKEN, DISCORD_URL, SERVER_IP };
