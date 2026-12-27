class_name Farewell
extends Cover
## Somebody has died. The game stops for them.

signal finished

var _them: Dictionary
var _friend: Hero
var _words: String
var _age := 0.0
var _on: PadButton


func setup(them: Dictionary, friend: Hero, words: String, f: Font, size: Vector2, edges: Vector4) -> void:
	start(f, size, edges)
	_them = them
	_friend = friend
	_words = words
	_on = button("carry_on", "Carry on", func() -> void:
		finished.emit()
		queue_free())
	var r := room()
	_on.size = Vector2(minf(r.size.x, 300.0), 52)
	_on.position = Vector2(r.get_center().x - _on.size.x / 2.0, r.end.y - 52.0)
	_on.visible = false


func _process(delta: float) -> void:
	_age += delta
	_on.visible = _age > 1.4
	if _age < 6.0:
		back.queue_redraw()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Color(Palette.INK, minf(0.93, _age * 2.0)))
	var r := room()
	var wide := is_wide()
	var tint := Palette.tint(_them["tint"])
	var c := Vector2(r.get_center().x, r.position.y + r.size.y * (0.27 if wide else 0.24))
	var big := minf(66.0, r.size.y * 0.17)
	var show_it := clampf(_age * 1.5, 0.0, 1.0)
	Face.draw_look(back, _them["look"], _them["kind"], _them.get("nature", ""), tint, c, big, Face.GONE, show_it)
	var y := c.y + big + (30.0 if wide else 46.0)
	var middle := HORIZONTAL_ALIGNMENT_CENTER
	var ink := Color(Palette.PAPER, show_it)
	write(_them["title"], Vector2(r.position.x, y), 30 if not wide else 26, ink, r.size.x, middle)
	write("Level %d %s" % [_them["level"], UnitKind.hero(_them["kind"]).name], Vector2(r.position.x, y + 22), 14, Color(tint.lightened(0.3), show_it), r.size.x, middle)
	write("Killed by %s on floor %d." % [_them["by"], _them["depth"]], Vector2(r.position.x, y + 44), 14, ink, r.size.x, middle)
	var cards: Array = _them["cards"]
	y += 74.0 if not wide else 64.0
	if not cards.is_empty():
		var fall := maxf(0.0, _age - 1.2)
		write("Everything they carried goes with them.", Vector2(r.position.x, y), 13, Color(Palette.STEEL, show_it), r.size.x, middle)
		var gap := minf(30.0, r.size.x / cards.size())
		for n in cards.size():
			var at := Vector2(r.get_center().x + (n - (cards.size() - 1) / 2.0) * gap, y + 24.0 + fall * fall * 10.0)
			var card := Card.find(cards[n])
			Icons.draw_named(back, card.icon, at, 10.0, Color(CardFace.ink_of(card), clampf(show_it - fall * 0.35, 0.12, 1.0)))
	if _friend != null and _age > 1.0:
		var at := Vector2(r.position.x + 36.0, _on.position.y - 46.0)
		Face.draw(back, _friend, at, 26.0, Face.SAD, clampf((_age - 1.0) * 2.0, 0.0, 1.0))
		Speech.draw_bubble(back, font, _words, at + Vector2(130, 10), r, _friend.tint, clampf((_age - 1.0) * 2.0, 0.0, 1.0))
