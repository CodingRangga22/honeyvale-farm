// ?shot= staging for screenshots. Each scene comes from one auto-farmer run of the same seed,
// rendered by the same scene code as live play, and then frozen so the capture is stable.
//   ?shot=start   title over the demo farm: golden hour on day 20, Fall
//   ?shot=play    day 17, Fall, a storm: Juno cuts a bee-pollinated crop (x2) before the wind
//   ?shot=end     night of day 21: the Fall Season Complete recap
//   ?shot=bees    day 20 at dusk, close camera (key C): Juno with a bee jar among her bees
//   ?shot=market  the Valley Market open on the storm morning

function stagePlayScene() {
  const S = botPlayUntil(DEMO_SEED, 17);
  botMorning(S, { plantLimit: 3, harvestLimit: 0, noSell: true, stock: 2 });
  S.clock = 11 * 60 + 20;
  // Cut one ripe crop the bees pollinated, for real, so its x2 harvest pops up.
  const ripe = [];
  for (let r = 0; r < S.unlockedRows; r++) for (let c = 0; c < FIELD_COLS; c++) {
    const p = plotAt(S, c, r);
    if (p.plant && !p.plant.dead && growthStage(p.plant) === 4) ripe.push([c, r, p.bee]);
  }
  // Prefer a pollinated crop near the front middle, so the x2 shows close to the camera.
  ripe.sort(function (a, b) { return (b[2] ? 1 : 0) - (a[2] ? 1 : 0) || (b[1] - a[1]) || Math.abs(a[0] - 3) - Math.abs(b[0] - 3); });
  S.particles = [];
  if (ripe.length) {
    botUse(S, 'sickle', ripe[0][0], ripe[0][1]);
    // She turns to face the camera from the plot behind the one she cut.
    const c = tileCenter(ripe[0][0], ripe[0][1]);
    S.player.x = c.x; S.player.y = c.y - TILE + 6;
    S.player.dir = 'down'; S.player.face = 1;
  }
  S.player.swing = 0;
  S.particles = S.particles.filter(function (p) { return p.text; });
  showToast(S, 'STORM: noon wind uproots DRY crops - water or cut them now!', EVENT_INFO.storm.color);
  S.toast.t = 2;
  // Frozen on a lightning flash.
  S.shotTime = 5.05;
  S.screen = 'play';
  return S;
}

function stageBeesScene() {
  const S = botPlayUntil(DEMO_SEED, 20);
  botMorning(S, { harvestLimit: 0, noSell: true, stock: 2 });
  S.clock = 19 * 60 + 5;
  // Juno sends a jar of bees onto a growing crop, then the close camera frames her.
  let spot = null;
  for (let r = 0; r < S.unlockedRows && !spot; r++) for (let c = 2; c < FIELD_COLS - 1 && !spot; c++) {
    const p = plotAt(S, c, r);
    if (p.plant && !p.plant.dead && !p.bee && growthStage(p.plant) >= 2) spot = [c, r];
  }
  if (S.beeJars < 1) S.beeJars = 1;
  if (spot) botUse(S, 'bees', spot[0], spot[1]);
  S.tool = 4;
  S.player.swing = 0;
  S.player.dir = 'down';
  S.player.face = 1;
  S.player.y += 4;
  S.particles = [];
  S.toast = null;
  S.camZoom = true;
  S.shotTime = 2.2;
  S.screen = 'play';
  return S;
}

function stageScene(name) {
  if (name === 'start') return makeDemoFarm();
  if (name === 'play') return stagePlayScene();
  if (name === 'bees') return stageBeesScene();
  if (name === 'market') {
    const S = stagePlayScene();
    openMarket(S);
    S.shopIndex = 0;
    S.toast = null;
    return S;
  }
  if (name === 'end') {
    const S = botPlayUntil(DEMO_SEED, 21);
    botMorning(S);
    botFinishDay(S);
    S.particles = [];
    return S;
  }
  return null;
}

function shotNameFromUrl() {
  const m = /[?&]shot=([a-z]+)/.exec(window.location.search);
  return m ? m[1] : null;
}
