class_name Unit
extends RefCounted
## What heroes and monsters have in common.

var index: int
var kind: UnitKind
## On a raid bows reach the end of a corridor. This far, or 0 for the usual.
var long_mm: int = 0
var pos: Vector2i
var facing: int
var health: int
var armour: int = 0
var cards: Array[HeldCard] = []

var stun_ms: int = 0
## Until the next attack can start.
var rest_ms: int = 0
var wet_ms: int = 0
var oily_ms: int = 0
var burning_ms: int = 0
## Until fire can hurt them again.
var burn_rest_ms: int = 0
var poison_ms: int = 0
var poison_clock_ms: int = 0
var slow_ms: int = 0
var frozen_ms: int = 0
## A toad while this runs.
var toad_ms: int = 0
## Fire heals the very fireproof on this clock.
var warm_ms: int = 0
## Unseen while this runs, if they creep.
var hidden_ms: int = 0
## The last shock and the last explosion that got them, so one can't count twice.
var shock_id: int = 0
var blast_id: int = 0
## Being knocked along: which way (length 1000) and how far is left.
var shove := Vector2i.ZERO
var shove_mm: int = 0
var cell: int = -1
## Did they walk anywhere this step?
var has_moved: bool = false


func is_alive() -> bool:
	return health > 0


## Stunned, frozen or flying through the air.
func is_helpless() -> bool:
	return stun_ms > 0 or frozen_ms > 0 or shove_mm > 0 or toad_ms > 0


func max_health() -> int:
	return Tuning.i("powers", "glass_health") if has_flag("glass_cannon") else kind.health + stat("health")


func max_armour() -> int:
	return kind.armour + stat("armour") + (copies_of("always_wet") - 1 if has_flag("always_wet") else 0) * Tuning.i("powers", "soggy_armour")


## What their upgrades add to one of their numbers.
func stat(what: String) -> int:
	var out := 0
	for h in cards:
		out += int(h.card.stats.get(what, 0)) * h.copies
		out += int(h.card.data.get("stats_more", {}).get(what, 0)) * (h.copies - 1)
	return out


## What their upgrades add to one ability. "*" means all of them.
func boost(card_id: String, what: String) -> int:
	var out := 0
	for h in cards:
		for key: String in h.card.boosts:
			if key == card_id or key == "*":
				out += int(h.card.boosts[key].get(what, 0)) * h.copies
	return out


## Upgrades can add uses to other cards.
func _count_uses() -> void:
	for h in cards:
		var now := boost(h.card.id, "uses") if h.card.is_ability() else 0
		h.uses_left += now - h.extra
		h.extra = now


## How many copies of the card with this flag they have.
func copies_of(flag: String) -> int:
	for h in cards:
		if h.card.flags.has(flag):
			return h.copies
	return 0


## What they fight with: their own weapon, or one they've been given.
func _weapon() -> HeldCard:
	for h in cards:
		if not h.card.weapon.is_empty():
			return h
	return null


func reach_mm() -> int:
	var h := _weapon()
	var reach := kind.reach_mm if h == null else int(h.card.weapon["reach_mm"])
	return maxi(reach, long_mm) if is_ranged() else reach


func swing_ms() -> int:
	var h := _weapon()
	return (kind.swing_ms if h == null else int(h.card.weapon["swing_ms"])) * (100 + stat("swing_pct")) / 100


func is_ranged() -> bool:
	var h := _weapon()
	return kind.ranged if h == null else h.card.weapon["ranged"]


## What sort of wound it makes: blade, blunt or shot.
func weapon_kind() -> String:
	if is_ranged():
		return "shot"
	var h := _weapon()
	return "blunt" if (kind.blunt if h == null else h.card.weapon.get("blunt", false)) else "blade"


func damage() -> int:
	var h := _weapon()
	return stat("damage") + (kind.damage if h == null else int(h.card.weapon["damage"]) + h.copies - 1)


func back_damage() -> int:
	return kind.back_damage + stat("damage") + stat("back_damage")


## Glass cannons do double, and more with every copy.
func times_damage() -> int:
	return 1 + copies_of("glass_cannon")


func has_flag(flag: String) -> bool:
	if kind.flags.has(flag):
		return true
	for h in cards:
		if h.card.flags.has(flag):
			return true
	return false


func picks_locks() -> bool:
	return kind.picks_locks or has_flag("picks_locks")


## How far their footsteps carry.
func step_noise_mm(move: int) -> int:
	return Tuning.shared().step_noise_mm[move] * kind.loud / (1 + copies_of("soft_steps"))


func held(card_id: String) -> HeldCard:
	for h in cards:
		if h.card.id == card_id:
			return h
	return null


## Gives them a card. A second copy makes the first one stronger, and new gear replaces
## what was in the same place. Returns the card that was thrown away, or null.
func give(card: Card) -> Card:
	var had := held(card.id)
	if had != null:
		had.copies += 1
		had.uses_left = mini(had.uses_left + int(card.data.get("more_uses", 1)), had.uses())
		health = mini(health, max_health())
		armour = max_armour()
		return null
	var gone: Card = null
	if card.slot != "":
		for h in cards:
			if h.card.slot == card.slot:
				gone = h.card
				cards.erase(h)
				break
	var h := HeldCard.of(card)
	h.is_spare = card.is_ability() and bar().size() >= Tuning.i("powers", "bar")
	cards.append(h)
	_count_uses()
	health = mini(health, max_health())
	return gone


## The abilities they can use.
func bar() -> Array[HeldCard]:
	var out: Array[HeldCard] = []
	for h in cards:
		if h.card.is_ability() and not h.is_spare:
			out.append(h)
	return out


func deal(ids: Array) -> void:
	for id: String in ids:
		cards.append(HeldCard.of(Card.find(id)))


func refill(per: String) -> void:
	for h in cards:
		if h.card.per == per:
			h.uses_left = h.uses()


func copy_unit(c: Unit) -> void:
	c.index = index
	c.kind = kind
	c.long_mm = long_mm
	c.pos = pos
	c.facing = facing
	c.health = health
	c.armour = armour
	for h in cards:
		c.cards.append(h.copy())
	c.stun_ms = stun_ms
	c.rest_ms = rest_ms
	c.wet_ms = wet_ms
	c.oily_ms = oily_ms
	c.burning_ms = burning_ms
	c.burn_rest_ms = burn_rest_ms
	c.poison_ms = poison_ms
	c.poison_clock_ms = poison_clock_ms
	c.slow_ms = slow_ms
	c.frozen_ms = frozen_ms
	c.toad_ms = toad_ms
	c.warm_ms = warm_ms
	c.hidden_ms = hidden_ms
	c.shock_id = shock_id
	c.blast_id = blast_id
	c.shove = shove
	c.shove_mm = shove_mm
	c.cell = cell


## Is that spot within this many tenths of a degree of straight ahead?
func faces(p: Vector2i, within: int) -> bool:
	return p == pos or absi(Angles.diff(facing, Angles.of(p - pos))) <= within
