// Tools: calling out. The otter calls, and nearby animals who trust it wander over for a look.
// Not everyone does: each has its own trust, alarms make everyone less trusting, and anyone who has
// been suspicious of you tonight won't come at all. Police who hear it come to see what the noise is.
const Tools = (() => {
  let T, C, cooldown = 0;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const head = () => ({ x: Player.position.x, y: T.player.modelHeight + 0.12, z: Player.position.z });

  function create(scene, tuning) { T = tuning; C = T.call; }

  function call() {
    const x = Player.position.x, z = Player.position.z;
    Speech.say(Player, head, pick(C.lines), C.voicePitch, 'player', C.playerColour);
    let delay = 0.5;
    for (const c of Civilians.all) {
      const p = c.group.position;
      if (Math.hypot(p.x - x, p.z - z) > C.radius) continue;
      const answer = Civilians.hearCall(c, x, z, Night.heat);   // 'coming', 'no', 'wary' or null (can't answer right now)
      if (!answer) continue;
      const line = pick(answer === 'coming' ? C.comingReplies : answer === 'wary' ? C.waryReplies : C.notComingReplies);
      const at = () => ({ x: c.group.position.x, y: T.civilian.height + 0.75, z: c.group.position.z });
      setTimeout(() => Speech.say(c, at, line, c.species.voicePitch || 500, answer, c.species.colour), delay * 1000);
      delay += 0.35;
    }
    Police.hearCall(x, z, C.radius);
    cooldown = C.cooldownSeconds;
  }

  function update(dt) {
    cooldown = Math.max(0, cooldown - dt);
    const can = cooldown <= 0 && !Player.hidden && !Player.carrying && !Player.busy && !Police.chasing;
    if (can && Input.callPressed()) call();
    Hud.call(1 - cooldown / C.cooldownSeconds, can);
  }

  function reset() { cooldown = 0; }

  return { create, update, reset, get ready() { return cooldown <= 0; } };
})();
