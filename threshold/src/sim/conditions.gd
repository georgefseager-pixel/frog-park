class_name Conditions
extends RefCounted
## Wet, oily, burning, poisoned, slowed, frozen, shocked. The same for heroes and monsters.


static func step(w: World, u: Unit) -> void:
	var t := Tuning.shared()
	var ms := t.step_ms
	var cell := w.ground.at(u.pos)
	if cell != u.cell:
		var was := u.cell
		u.cell = cell
		if was >= 0:
			Powers.happened(w, "unit_changed_cell", u, {"cell": was})
	# Bosses shake things off quickly.
	if u.kind.boss:
		var extra := ms * (Tuning.i("conditions", "boss_times") - 1)
		u.stun_ms = maxi(u.stun_ms - extra, 0)
		u.frozen_ms = maxi(u.frozen_ms - extra, 0)
		u.toad_ms = maxi(u.toad_ms - extra, 0)
	# Ghosts don't touch the floor or breathe the air.
	var solid := not u.has_flag("ghostly")
	var below := w.ground.surface[cell] if solid else Ground.BARE
	var above := w.ground.cloud[cell] if solid else Ground.CLEAR
	var dry := 1
	match below:
		Ground.WATER:
			wet(u)
		Ground.OIL:
			u.oily_ms = t.oily_ms
			if u.burning_ms > 0:
				w.ground.react(w, cell, "fire", w.ground.new_chain(), -1)
		Ground.FIRE:
			dry = t.dry_times
			_in_fire(w, u)
		Ground.POISON:
			poison(w, u, t.poison_ms)
	if above == Ground.GAS:
		if u.burning_ms > 0:
			w.ground.react(w, cell, "fire", w.ground.new_chain(), -1)
		poison(w, u, ms)
	var charge := w.ground.charge_id[cell]
	if solid and w.ground.charge_ms[cell] > 0 and u.shock_id != charge:
		u.shock_id = charge
		_stun_by_shock(w, u, t.charge_stun_ms, charge)
	if u.wet_ms > 0 and not u.has_flag("always_wet"):
		u.wet_ms -= ms * dry
	elif u.has_flag("always_wet"):
		wet(u)
	u.oily_ms = maxi(u.oily_ms - ms, 0)
	u.slow_ms = maxi(u.slow_ms - ms, 0)
	u.frozen_ms = maxi(u.frozen_ms - ms, 0)
	u.toad_ms = maxi(u.toad_ms - ms, 0)
	u.hidden_ms = maxi(u.hidden_ms - ms, 0)
	u.burn_rest_ms = maxi(u.burn_rest_ms - ms, 0)
	if u.burning_ms > 0:
		u.burning_ms -= ms
		_scorch(w, u)
	if u.poison_ms > 0:
		u.poison_ms -= ms
		u.poison_clock_ms += ms
		if u.poison_clock_ms >= t.poison_every_ms:
			u.poison_clock_ms = 0
			if u.has_flag("poison_heals"):
				w.heal(u, t.poison_damage + u.copies_of("poison_heals") - 1)
			else:
				w.hurt(u, t.poison_damage, {"kind": "poison", "by": "poison"})
	else:
		u.poison_clock_ms = 0


## How fast somebody moves, as a percentage.
static func speed_pct(w: World, u: Unit) -> int:
	var pct := u.kind.speed_pct + u.stat("speed_pct")
	if u.slow_ms > 0:
		pct = pct * Tuning.shared().slow_pct / 100
	if w.ground.surface[w.ground.at(u.pos)] == Ground.OIL and not u.has_flag("ghostly"):
		pct = pct * Tuning.shared().oil_pct / 100
	return pct


static func wet(u: Unit) -> void:
	u.wet_ms = Tuning.shared().wet_ms
	u.burning_ms = 0


static func poison(w: World, u: Unit, ms: int) -> void:
	if u.has_flag("poison_proof"):
		return
	if u.poison_ms <= 0:
		w.events.append(w.about(u, {"kind": World.CONDITION, "what": "poisoned"}))
	u.poison_ms = maxi(u.poison_ms, ms)


static func _in_fire(w: World, u: Unit) -> void:
	if u.copies_of("fireproof") > 1:
		u.warm_ms += Tuning.shared().step_ms
		if u.warm_ms >= Tuning.i("powers", "fire_heal_ms"):
			u.warm_ms = 0
			w.heal(u, u.copies_of("fireproof") - 1)
	if u.has_flag("fireproof") or u.wet_ms > 0:
		return
	catch_fire(w, u)
	_scorch(w, u)


## Only people with oil on them catch fire.
static func catch_fire(w: World, u: Unit) -> void:
	if u.oily_ms <= 0 or u.wet_ms > 0 or u.has_flag("fireproof"):
		return
	if u.burning_ms <= 0:
		w.events.append(w.about(u, {"kind": World.CONDITION, "what": "burning"}))
	u.burning_ms = Tuning.i("conditions", "burn_ms")
	u.oily_ms = 0


## Fire hurts straight away, then once a second.
static func _scorch(w: World, u: Unit) -> void:
	if u.burn_rest_ms > 0:
		return
	u.burn_rest_ms = Tuning.i("conditions", "burn_every_ms")
	w.hurt(u, Tuning.i("conditions", "burn_damage"), {"kind": "fire", "by": "the flames"})


## An element hits somebody directly.
static func hit_by(w: World, u: Unit, element: String, from: Vector2i, chain: int) -> void:
	match element:
		"fire":
			catch_fire(w, u)
			u.frozen_ms = 0
		"water":
			wet(u)
		"lightning":
			if u.shock_id == chain:
				return
			u.shock_id = chain
			_stun_by_shock(w, u, Tuning.i("conditions", "shock_ms") * (Tuning.i("conditions", "wet_shock_times") if u.wet_ms > 0 else 1), chain)
		"frost":
			chill(w, u)
		"wind":
			w.push(u, u.pos - from, Tuning.i("ground", "push_mm"), 0)


static func _stun_by_shock(w: World, u: Unit, ms: int, chain: int) -> void:
	if u.has_flag("lightning_proof"):
		Powers.happened(w, "shocked", u, {"chain": chain})
		return
	u.stun_ms = maxi(u.stun_ms, ms)
	w.events.append(w.about(u, {"kind": World.CONDITION, "what": "shocked"}))


## Wet people freeze solid. Dry ones slow down, and freeze the second time.
static func chill(w: World, u: Unit) -> void:
	u.burning_ms = 0
	if u.wet_ms > 0 or u.slow_ms > 0:
		u.frozen_ms = Tuning.i("conditions", "frozen_ms")
		u.slow_ms = 0
		if not u.has_flag("always_wet"):
			u.wet_ms = 0
		w.events.append(w.about(u, {"kind": World.CONDITION, "what": "frozen"}))
	else:
		u.slow_ms = Tuning.i("conditions", "slow_ms")
		w.events.append(w.about(u, {"kind": World.CONDITION, "what": "slowed"}))
