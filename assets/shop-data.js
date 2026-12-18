/*
 * War Riders store catalogue.
 *
 * bundles   - Snowflake bundles sold for real money (USD). These are the only
 *             things the website checkout sells. packageId is the number of
 *             the matching Tebex package (its URL ends /package/<number>);
 *             leave it "" until that package exists.
 * icon      - a sprite name from world.js.
 * cosmetics - The in-game catalogue. Bought in-game with Snowflakes, never on
 *             the website. price: null + advent: true = Advent exclusive
 *             (cannot be bought).
 */
window.WR_SHOP_DATA = {
  bundles: [
    { id: "coin-pocket-change", name: "Pocket Change", snowflakes: 250, price: 0.99, packageId: "7885440" },
    { id: "coin-little-treat", name: "Little Treat", snowflakes: 700, price: 2.49, packageId: "7885444" },
    { id: "coin-the-splurge", name: "The Splurge", snowflakes: 1400, price: 4.49, packageId: "7885446" },
    { id: "coin-big-bag", name: "Big Bag", snowflakes: 2800, price: 7.99, packageId: "7885447", tag: "Popular" },
    { id: "coin-loaded", name: "Loaded", snowflakes: 6000, price: 14.99, packageId: "7885450" },
    { id: "coin-unhinged", name: "Absolutely Unhinged", snowflakes: 11000, price: 24.99, packageId: "7885451", tag: "Best value" },
  ],

  categories: [
    { id: "trails", label: "Trails", icon: "flame", note: "Particles that follow you around." },
    { id: "titles", label: "Titles", icon: "tag", note: "Shown next to your name." },
    { id: "pets", label: "Pets", icon: "paw", note: "Little companions that tag along." },
    { id: "kills", label: "Kill Effects", icon: "bolt", note: "Plays when you take out an enemy." },
  ],

  cosmetics: [
    // Trails
    { cat: "trails", name: "Snowfall", price: 150, icon: "snowflake", color: "#9fd8ff" },
    { cat: "trails", name: "Lovestruck", price: 200, icon: "heart", color: "#ff7eb6" },
    { cat: "trails", name: "Jingle Notes", price: 200, icon: "note", color: "#7ee0a1" },
    { cat: "trails", name: "Starlight Sparkles", price: 300, icon: "star", color: "#ffe27a" },
    { cat: "trails", name: "Blue Flames", price: 350, icon: "flame", color: "#5aa9ff" },
    { cat: "trails", name: "Aurora Borealis", price: 800, icon: "aurora", color: "#8affd6" },
    { cat: "trails", name: "Candy Cane Swirl", price: null, advent: true, icon: "cane", color: "#ff6b6b" },
    { cat: "trails", name: "Christmas Star", price: null, advent: true, icon: "star", color: "#ffd36b" },

    // Titles
    { cat: "titles", name: "Gingerbread Hero", price: 200, icon: "tag", color: "#d99a5b" },
    { cat: "titles", name: "Bed Bandit", price: 250, icon: "tag", color: "#ff8a7a" },
    { cat: "titles", name: "Reindeer Racer", price: 250, icon: "tag", color: "#c9a27a" },
    { cat: "titles", name: "Elf Whisperer", price: 300, icon: "tag", color: "#7ee0a1" },
    { cat: "titles", name: "Frost Lord", price: 400, icon: "tag", color: "#9fd8ff" },
    { cat: "titles", name: "Krampus", price: 600, icon: "tag", color: "#ff5e5e" },
    { cat: "titles", name: "Snow Angel", price: null, advent: true, icon: "tag", color: "#e8f4ff" },
    { cat: "titles", name: "Santa's Helper", price: null, advent: true, icon: "tag", color: "#ff6b6b" },

    // Pets
    { cat: "pets", name: "Winter Chick", price: 250, icon: "paw", color: "#ffe27a" },
    { cat: "pets", name: "Snow Bunny", price: 350, icon: "paw", color: "#e8f4ff" },
    { cat: "pets", name: "Snow Fox Kit", price: 500, icon: "paw", color: "#ffb36b" },
    { cat: "pets", name: "Polar Bear Cub", price: 600, icon: "paw", color: "#cfe9ff" },
    { cat: "pets", name: "Snowy Pup", price: null, advent: true, icon: "paw", color: "#e8f4ff" },

    // Kill effects
    { cat: "kills", name: "Snow Burst", price: 300, icon: "snowflake", color: "#9fd8ff" },
    { cat: "kills", name: "Gingerbread Crumble", price: 300, icon: "cookie", color: "#d99a5b" },
    { cat: "kills", name: "Festive Fireworks", price: 400, icon: "firework", color: "#ff7eb6" },
    { cat: "kills", name: "Frost Lightning", price: 500, icon: "bolt", color: "#7fb8ff" },
  ],
};
