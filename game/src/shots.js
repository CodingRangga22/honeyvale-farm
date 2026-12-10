// ?shot= staging for screenshots. Each scene comes from one auto-farmer run of the same seed,
// rendered by the same scene code as live play, and then frozen so the capture is stable.
//   ?shot=start   title screen over the demo farm (day 16, Fall, the day before play)
//   ?shot=play    day 17, Fall, storm morning before the noon wind
//   ?shot=market  the Valley Market open on that same morning
//   ?shot=end     that day's end summary after the storm passed

function stagePlayScene() {
  const S = botPlayUntil(DEMO_SEED, 17);
  botMorning(S, { waterLimit: 10, plantLimit: 3, harvestLimit: 3, noSell: true, stock: 2 });
  S.clock = 11 * 60 + 20;
  S.tool = 1;
  // Juno stands in the field's right half facing the camera, can held out over the plot
  // in front of her, so her face and the whole field show.
  const c = tileCenter(5, 2);
  S.player.x = c.x; S.player.y = c.y;
  S.player.dir = 'down';
  S.player.face = 1;
  S.player.pour = true;
  S.particles = [];
  showToast(S, 'STORM: water dry crops before the noon wind!', EVENT_INFO.storm.color);
  S.toast.t = 2;
  S.screen = 'play';
  return S;
}

function stageScene(name) {
  if (name === 'start') return makeDemoFarm();
  if (name === 'play') return stagePlayScene();
  if (name === 'market') {
    const S = stagePlayScene();
    openMarket(S);
    S.shopIndex = 0;
    S.toast = null;
    return S;
  }
  if (name === 'end') {
    const S = stagePlayScene();
    shipAll(S);
    S.toast = null;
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
