// ?shot= staging for screenshots. Each scene comes from the auto-farmer playing seed 7 through
// the same tool, market and calendar code as live play, rendered by the same scene code, then
// frozen so the capture is stable. Day 14's coins plus its ship bin are the coins Fall starts with.
//   ?shot=start   title over the farm: golden hour on day 21, the last day of Fall
//   ?shot=play    day 17, a storm: Juno, in the field, cuts a crop the bees pollinated (x2)
//   ?shot=bees    day 14 at dusk, end of Summer, close camera (key C): Juno opens a bee jar
//   ?shot=end     the night of day 21: first snow and the Fall Season Complete recap
//   ?shot=market  the Valley Market open on the storm morning

function stagePlayScene() {
  const S = botPlayHold(DEMO_SEED, 17, 3);
  S.clock = 11 * 60 + 20;
  // Two ripe crops one behind the other, the back one bee-pollinated, chilies first: Juno has
  // just cut the back one (its +N x2 rises above the front bush) and swings at the front one.
  const ripe = function (c, r) {
    const p = r >= 0 && r < S.unlockedRows ? plotAt(S, c, r) : null;
    return p && p.plant && !p.plant.dead && growthStage(p.plant) === 4 ? p : null;
  };
  let best = null, bestScore = -1;
  for (let r = 1; r < S.unlockedRows; r++) for (let c = 0; c < FIELD_COLS; c++) {
    const front = ripe(c, r), back = ripe(c, r - 1);
    if (!front || !back) continue;
    const score = (back.bee ? 4 : 0) + (back.plant.id === 'chili' ? 2 : 0) + (front.plant.id === 'chili' ? 1 : 0);
    if (score > bestScore) { best = [c, r]; bestScore = score; }
  }
  S.particles = [];
  if (best) {
    botUse(S, 'sickle', best[0], best[1] - 1);
    // She stands just right of the front bush, facing it, mid-swing.
    const t = tileCenter(best[0], best[1]);
    S.player.x = t.x + 44; S.player.y = t.y + 6;
    S.player.dir = 'left'; S.player.face = -1;
  }
  S.tool = TOOLS.findIndex(function (t) { return t.id === 'sickle'; });
  S.player.swing = 0.45;
  S.particles = S.particles.filter(function (p) { return p.text; });
  showToast(S, 'STORM: noon wind uproots DRY crops - water or cut them now!', EVENT_INFO.storm.color);
  S.toast.t = 2;
  S.hideTags = true;
  S.camZoom = 2;
  S.camLead = 20;
  S.camLeadZ = -70;
  // Frozen on a lightning flash.
  S.shotTime = 5.05;
  S.screen = 'play';
  return S;
}

function stageBeesScene() {
  // Day 14, the last day of Summer, played as usual: the morning's harvest waits in the ship
  // bin (it pays overnight, and the purse opens Fall with that sum).
  const S = botPlayUntil(DEMO_SEED, 14);
  botMorning(S);
  S.clock = 18 * 60 + 45;
  // A flowering crop the bees have not reached yet, with a plot to its left to stand by.
  let best = null, bestD = 1e9;
  for (let r = 0; r < S.unlockedRows - 1; r++) for (let c = 1; c < FIELD_COLS - 1; c++) {
    const p = plotAt(S, c, r);
    if (!p.plant || p.plant.dead || p.bee || growthStage(p.plant) !== 2) continue;
    const d = Math.abs(c - 3) + Math.abs(r - 1);
    if (d < bestD) { best = [c, r]; bestD = d; }
  }
  if (best && S.beeJars > 0) {
    botUse(S, 'bees', best[0], best[1]);
    // Juno stands down-left of it, facing the camera, the jar held out toward the flowers.
    const c = tileCenter(best[0], best[1]);
    S.player.x = c.x - 84; S.player.y = c.y + 14;
  }
  S.tool = TOOLS.findIndex(function (t) { return t.id === 'bees'; });
  S.player.swing = 0;
  S.player.dir = 'down';
  S.player.face = 1;
  S.particles = [];
  S.toast = null;
  S.camZoom = 2;
  // Juno on the left third of the frame, the flowers ahead of the swarm on the right.
  S.camLead = 110;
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
