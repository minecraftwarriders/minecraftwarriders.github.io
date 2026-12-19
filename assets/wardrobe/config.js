/*
 * Wardrobe settings. This is the only file to edit for everyday changes.
 * Item ids are the "id" values in data.json. Icons are drawn from each item's
 * own 3D model, so a new item in data.json gets its icon automatically.
 */
window.WARDROBE_CONFIG = {
  // The tabs, in order. "sprite" is a name from assets/world.js.
  // "view" is the side of the player to show when trying one on.
  slots: [
    { id: "hat", label: "Hats", one: "hat", sprite: "hat", view: "front" },
    { id: "armor", label: "Armor", one: "armor", sprite: "armor", view: "front" },
    { id: "wings", label: "Wings", one: "wings or cape", sprite: "wings", view: "back" },
    { id: "prop", label: "Props", one: "prop", sprite: "balloon", view: "front" },
    { id: "pet", label: "Pets", one: "pet", sprite: "paw", view: "front" },
    { id: "gadget", label: "Gadgets", one: "gadget", sprite: "gear", view: "front" },
  ],

  // How far tall props lean away from the player's face, in degrees. 0 is straight up.
  // Short props that don't reach the face always stay upright.
  propTilt: 35,
  // Tall props that stay straight up anyway, because they float.
  uprightProps: ["prop_balloon", "prop_heartballoon"],

  // Filter buttons, also the order items are listed in.
  // "rank" means items that come with a rank.
  filters: [
    { id: "Common", label: "Common", color: "#c6c6c6" },
    { id: "Rare", label: "Rare", color: "#55aaff" },
    { id: "Epic", label: "Epic", color: "#c77dff" },
    { id: "Legendary", label: "Legendary", color: "#ffaa00" },
    { id: "rank", label: "Ranks", color: "#ff5555" },
  ],

  // Ready-made outfits, on the Outfits tab. Leave a slot out to keep it empty.
  // "icon" is the item shown as its picture. The first outfit is worn on load.
  outfits: [
    { name: "Warlord", icon: "rk_warlord_hat", hat: "rk_warlord_hat", armor: "rk_warlord_armor", wings: "rk_warlord_cape", prop: "prop_warbanner", pet: "pet_minidragon" },
    { name: "Dragon", icon: "hat_dragon", hat: "hat_dragon", armor: "armor_dragon", wings: "wings_dragon", prop: "prop_arcanestaff", pet: "pet_ghost" },
    { name: "Phoenix", icon: "armor_phoenix", armor: "armor_phoenix", wings: "wings_phoenix", prop: "prop_lantern", pet: "pet_phoenixchick" },
    { name: "Candy", icon: "prop_lollipop", armor: "armor_candy", wings: "wings_butterfly", prop: "prop_lollipop", pet: "pet_penguin" },
    { name: "Robot", icon: "armor_mecha", armor: "armor_mecha", wings: "wings_mecha", prop: "prop_boombox", pet: "pet_robot" },
    { name: "Samurai", icon: "armor_samurai", armor: "armor_samurai", wings: "cape_royal", prop: "prop_lantern", pet: "pet_minidragon" },
    { name: "Astronaut", icon: "armor_astronaut", hat: "hat_glass", armor: "armor_astronaut", prop: "prop_heartballoon", pet: "pet_ufo" },
  ],
};
