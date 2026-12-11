// ?shot= staging for screenshots. Each scene comes from the auto-farmer playing seed 7 through
// the same tool, market and calendar code as live play, rendered by the same scene code, then
// frozen so the capture is stable. Coins rise with the days: day 14, day 17, day 21.
//   ?shot=start   title over the farm: golden hour on day 21, the last day of Fall
//   ?shot=play    day 17, a storm: Juno, in the field, cuts a crop the bees pollinated (x2)
//   ?shot=bees    day 14 at dusk, end of Summer, close camera (key C): Juno opens a bee jar
//   ?shot=end     the night of day 21: first snow and the Fall Season Complete recap
//   ?shot=market  the Valley Market open on the storm morning

function stagePlayScene() {
  const S = botPlayHold(DEMO_SEED, 17, 1);
  S.clock = 11 * 60 + 20;
  // A ripe crop in the middle rows, a bee-pollinated one first, with a plot behind it to stand on.
  const ripe = [];
  for (let r = 1; r < S.unlockedRows; r++) for (let c = 1; c < FIELD_COLS - 1; c++) {
    const p = plotAt(S, c, r);
    if (p.plant && !p.plant.dead && growthStage(p.plant) === 4) ripe.push([c, r, p.bee, p.plant.id]);
  }
  const want = function (x) { return (x[2] ? 2 : 0) + (x[3] === 'radish' || x[3] === 'chili' ? 1 : 0); };
  ripe.sort(function (a, b) { return want(b) - want(a) || Math.abs(a[0] - 3) - Math.abs(b[0] - 3); });
  S.particles = [];
  if (ripe.length) {
    const t = ripe[0];
    botUse(S, 'sickle', t[0], t[1]);
    // She stands in the field on the plot behind it, facing the camera, mid-swing.
    const c = tileCenter(t[0], t[1] - 1);
    S.player.x = c.x; S.player.y = c.y + 10;
    S.player.dir = 'down'; S.player.face = 1;
  }
  S.player.swing = 0.45;
  S.particles = S.particles.filter(function (p) { return p.text; });
  showToast(S, 'STORM: noon wind uproots DRY crops - water or cut them now!', EVENT_INFO.storm.color);
  S.toast.t = 2;
  S.camZoom = 1;
  // Frozen on a lightning flash.
  S.shotTime = 5.05;
  S.screen = 'play';
  return S;
}

function stageBeesScene() {
  const S = botPlayHold(DEMO_SEED, 14, 0);
  S.clock = 19 * 60;
  // A flowering crop the bees have not reached yet, near the middle of the field.
  let best = null, bestD = 1e9;
  for (let r = 1; r < S.unlockedRows; r++) for (let c = 1; c < FIELD_COLS - 1; c++) {
    const p = plotAt(S, c, r);
    if (!p.plant || p.plant.dead || p.bee || growthStage(p.plant) < 2 || growthStage(p.plant) > 3) continue;
    const d = Math.abs(c - 2) + Math.abs(r - 2);
    if (d < bestD) { best = [c, r]; bestD = d; }
  }
  if (best && S.beeJars > 0) {
    botUse(S, 'bees', best[0], best[1]);
    const c = tileCenter(best[0], best[1] - 1);
    S.player.x = c.x - 6; S.player.y = c.y + 12;
  }
  S.tool = TOOLS.findIndex(function (t) { return t.id === 'bees'; });
  S.player.swing = 0;
  S.player.dir = 'down';
  S.player.face = 1;
  S.particles = [];
  S.toast = null;
  S.camZoom = 2;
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
    // The cover's evening goes on: she cuts and ships the ripe crops, then sleeps.
    const S = makeDemoFarm();
    S.screen = 'play';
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
