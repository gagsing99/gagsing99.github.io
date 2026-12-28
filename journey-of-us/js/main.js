/** Entry point: builds the Phaser game from all registered scenes. */
window.addEventListener('load', function () {
  const C = JOU.CONFIG;
  window.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: C.W,
    height: C.H,
    backgroundColor: '#14102b',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { debug: false } },
    input: { activePointers: 3 },
    render: { antialias: true, powerPreference: 'high-performance' },
    scene: JOU.sceneClasses
  });
  // Block the iOS rubber-band / pinch gestures while playing
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
});
