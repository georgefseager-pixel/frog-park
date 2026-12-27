class_name ChoiceScreen
extends Cover
## Pick one of a few: an upgrade for somebody, or somebody new.

signal chosen(which: int)

var _title: String
var _under: String
var _heroes: Array[Hero] = []
var _picked := -1
var _tiles: Array[PadButton] = []
var _yes: PadButton
var _who: Hero


## Choose one of these cards for this hero.
func offer_cards(hero: Hero, cards: Array[Card], f: Font, size: Vector2, edges: Vector4) -> void:
	start(f, size, edges)
	_who = hero
	_title = "%s has learned something" % hero.called()
	_under = "Level %d %s. Choose one, for good." % [hero.level + 1, hero.kind.name]
	for card in cards:
		var face := CardFace.new()
		face.font = f
		face.mouse_filter = Control.MOUSE_FILTER_IGNORE
		face.show_card(card)
		var b := _tile()
		b.add_child(face)
	_finish()


## Choose one of these people.
func offer_heroes(heroes: Array, lost: String, f: Font, size: Vector2, edges: Vector4) -> void:
	start(f, size, edges)
	_heroes.assign(heroes)
	_title = "Three people want to come along"
	_under = "None of them is %s." % lost
	for n in heroes.size():
		_tile().painter = _paint_hero.bind(n)
	_finish()


func _tile() -> PadButton:
	var n := _tiles.size()
	var b := button("option%d" % n, "", func() -> void:
		_picked = n
		_refresh())
	_tiles.append(b)
	return b


func _finish() -> void:
	_yes = button("choose", "", func() -> void:
		if _picked >= 0:
			chosen.emit(_picked)
			queue_free(), true)
	var r := room()
	var top := r.position.y + 62.0
	_yes.size = Vector2(r.size.x, 52)
	_yes.position = Vector2(r.position.x, r.end.y - 52.0)
	var tall := _yes.position.y - top - 12.0
	var gap := 10.0
	var count := _tiles.size()
	for n in count:
		var b := _tiles[n]
		if is_wide():
			b.size = Vector2((r.size.x - gap * (count - 1)) / count, tall)
			b.position = Vector2(r.position.x + n * (b.size.x + gap), top)
		else:
			b.size = Vector2(r.size.x, minf((tall - gap * (count - 1)) / count, 190.0))
			b.position = Vector2(r.position.x, top + n * (b.size.y + gap))
		for face: Node in b.get_children():
			(face as Control).position = Vector2(5, 5)
			(face as Control).size = b.size - Vector2(10, 10)
	_refresh()


func _refresh() -> void:
	for n in _tiles.size():
		_tiles[n].picked = n == _picked
		_tiles[n].queue_redraw()
	_yes.disabled = _picked < 0
	_yes.label = "Choose one" if _picked < 0 else ("Learn it" if _heroes.is_empty() else "Welcome, %s" % _heroes[_picked].title)
	_yes.queue_redraw()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Palette.INK)
	var r := room()
	var x := r.position.x
	if _who != null:
		Face.draw(back, _who, Vector2(x + 24, r.position.y + 24), 22.0, Face.HAPPY)
		x += 58.0
	write(_title, Vector2(x, r.position.y + 22), 20, Palette.PAPER, r.end.x - x)
	write(_under, Vector2(x, r.position.y + 42), 13, Palette.STEEL, r.end.x - x)


## Who they are, what they've learned and what they've brought.
func _paint_hero(b: PadButton, _ink: Color, n: int) -> void:
	var hero := _heroes[n]
	var dark := b.picked
	var ink := Palette.INK if dark else Palette.PAPER
	var soft := Palette.EMPTY if dark else Palette.STEEL
	var narrow := b.size.x < 300.0
	var r := 26.0 if narrow else 30.0
	var c := Vector2(38.0, 42.0) if narrow else Vector2(46.0, 46.0)
	Face.draw(b, hero, c, r, Face.HAPPY if dark else Face.CALM)
	var x := 74.0 if narrow else 90.0
	var y := 26.0
	var wide := b.size.x - x - 10.0
	var nature := People.nature(hero.nature)
	b.draw_string(font, Vector2(x, y), hero.title, HORIZONTAL_ALIGNMENT_LEFT, wide, 19, ink)
	b.draw_string(font, Vector2(x, y + 18), ("Level %d %s" % [hero.level, hero.kind.name]) + ("" if narrow else ", %d health" % hero.health), HORIZONTAL_ALIGNMENT_LEFT, wide, 13, ink)
	b.draw_string(font, Vector2(x, y + 36), nature["name"] if narrow else "%s. %s." % [nature["name"], nature["word"]], HORIZONTAL_ALIGNMENT_LEFT, wide, 12, soft)
	y += 50.0
	if narrow:
		x = 10.0
		wide = b.size.x - 20.0
		y += 2.0
	var lines := 3 if narrow else 2
	for h in hero.cards:
		if hero.kind.cards.has(h.card.id) or y > b.size.y - 14.0:
			continue
		Icons.draw_named(b, h.card.icon, Vector2(x + 8, y + 8), 7.5, ink if dark else CardFace.ink_of(h.card))
		var words := "%s. %s" % [h.card.name, h.card.text]
		b.draw_multiline_string(font, Vector2(x + 22, y + 12), words, HORIZONTAL_ALIGNMENT_LEFT, wide - 22.0, 12, lines, ink)
		y += font.get_multiline_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, wide - 22.0, 12, lines).y + 4.0
