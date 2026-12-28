# The Journey of Us ❤️

A personalised anniversary adventure game (Phaser 3, HTML5). Five worlds, real mini-games, generated music and sound, and a final reveal. Works offline: Phaser is bundled in `assets/vendor/`, and all art and audio are generated in code.

## Play
- On GitHub Pages: `https://gagsing99.github.io/journey-of-us/`
- Locally: `python3 -m http.server 8000` in this folder, then open `http://localhost:8000`.

Best on a phone in portrait. Tap "Start Adventure" first; audio starts on the first tap, and the speaker icon mutes it. Progress saves automatically (Continue / New Game on the menu).

## Personalise (`js/config.js`)
- `CONFIG.finalMessage`: the final message, one line per entry.
- `CONFIG.gallery`: add `{ src: 'assets/photos/us1.jpg', caption: '...' }` entries to enable the "Our Memories" gallery. Put the photos in `assets/photos/`.
- `CONFIG.moments`: captions for the four Moment tokens.
- The banter lines are in `LINES`.

## Worlds
1. Wine Garden: collect grapes, reach the table, wine-tasting quiz.
2. Ramen Street: maze, ingredients, timer, drag-and-drop bowl assembly.
3. Travel: 7 destination mini-games; 5 stamps unlock the token.
4. Festival: pizza, desserts, cocktail, music memory, TV mystery.
5. Final Quest: maze with chasing and patrolling clouds, vault puzzle. The vault stays locked until all hearts, stars and Moment tokens are collected.

## Limitations
- Art is procedurally drawn (vector style), not hand-painted.
- Not tested on physical iOS/Android devices, only in a desktop headless browser.
