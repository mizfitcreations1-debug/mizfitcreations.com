/* =====================================================================
   OPTIONAL GAME UPGRADES: config (games only; never on the site hero/nav/footer)
   - Core games and VIP Forever are always free.
   - While PAYMENTS_LIVE is false, every upgrade teaser and prompt is HIDDEN.
     Add ?preview=upgrades to any games URL to preview the flow locally.
   - There is NO payment processing here. CHECKOUT_URL will be an external
     checkout link later; price is a placeholder (null = "Unlock").
   - These are purchases of bonus game content only. Never describe them as gifts,
     don't claim tax deductions or charity.
   ===================================================================== */
window.UPGRADES_CONFIG = {
  PAYMENTS_LIVE: false,
  CHECKOUT_URL: null,
  HEADLINE: 'Help us build our dream.',
  UPGRADES: [
    { id: 'vip-flair',     games: ['*'], icon: '✨', title: 'Animated VIP badge', desc: 'Your free VIP title gets a shimmering gold animated badge on every page and card.', price: null },
    { id: 'card-frames',   games: ['*'], icon: '🖼️', title: 'Gilded share-card frames', desc: 'Exclusive ornate gold frames on every share card you make.', price: null },
    { id: 'bonus-coffin',  games: ['02-build-a-coffin'], icon: '⚰️', title: 'Bonus round: The Queen\'s Commission', desc: 'A fifth, extra-picky coffin commission from Miss LC, Queen of the Damned, with its own ending.', price: null },
    { id: 'bonus-scene',   games: ['08-spirit-board-oracle'], icon: '🔮', title: 'Bonus crew scene: After Hours', desc: 'Contact the whole crew at once for an extra after-hours scene and spelled-out secret.', price: null },
    { id: 'secret-outsider', games: ['09-morgue-escape'], icon: '🎭', title: 'Secret scene: A Letter from the Queen', desc: 'A bonus ending starring Miss LC, Queen of the Damned, with a royal summons for the crew.', price: null }
  ]
};
