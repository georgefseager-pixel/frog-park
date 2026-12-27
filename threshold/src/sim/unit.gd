class_name Unit
extends RefCounted
## What heroes and monsters have in common.

var index: int
var kind: UnitKind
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
	return stun_ms > 0 or frozen_ms > 0 or shove_mm > 0


func max_health() -> int:
	return kind.health


func has_flag(flag: String) -> bool:
	if kind.flags.has(flag):
		return true
	for h in cards:
		if h.card.flags.has(flag):
			return true
	return false


func held(card_id: String) -> HeldCard:
	for h in cards:
		if h.card.id == card_id:
			return h
	return null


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
	c.hidden_ms = hidden_ms
	c.shock_id = shock_id
	c.blast_id = blast_id
	c.shove = shove
	c.shove_mm = shove_mm
	c.cell = cell


## Is that spot within this many tenths of a degree of straight ahead?
func faces(p: Vector2i, within: int) -> bool:
	return p == pos or absi(Angles.diff(facing, Angles.of(p - pos))) <= within
