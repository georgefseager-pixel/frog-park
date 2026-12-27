class_name HeldCard
extends RefCounted
## A card in somebody's hands.

var card: Card
var copies: int = 1
var uses_left: int


static func of(c: Card) -> HeldCard:
	var h := HeldCard.new()
	h.card = c
	h.uses_left = h.uses()
	return h


## Extra copies give extra uses.
func uses() -> int:
	return card.uses + copies - 1 if card.is_ability() else 0


func copy() -> HeldCard:
	var h := HeldCard.new()
	h.card = card
	h.copies = copies
	h.uses_left = uses_left
	return h
