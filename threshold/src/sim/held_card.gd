class_name HeldCard
extends RefCounted
## A card in somebody's hands.

var card: Card
var copies: int = 1
var uses_left: int
## Abilities that don't fit on the bar wait here until there's no fight on.
var is_spare: bool = false
## Uses added by their level.
var extra: int = 0


static func of(c: Card) -> HeldCard:
	var h := HeldCard.new()
	h.card = c
	h.uses_left = h.uses()
	return h


## Extra copies give extra uses.
func uses() -> int:
	return card.uses + int(card.data.get("more_uses", 1)) * (copies - 1) + extra if card.uses > 0 else 0


func copy() -> HeldCard:
	var h := HeldCard.new()
	h.card = card
	h.copies = copies
	h.extra = extra
	h.uses_left = uses_left
	h.is_spare = is_spare
	return h
