class_name CampScreen
extends Cover
## Between floors. Everybody sits round a fire, and there may be things to decide.

signal finished
signal sheet_wanted(hero: int)
signal changed

var run: Run
var _rows: Array[PadButton] = []
var _on: PadButton
var _age := 0.0
var _said: Array = []
var _meeting := false


func setup(r: Run, f: Font, size: Vector2, edges: Vector4) -> void:
	start(f, size, edges)
	run = r
	_meeting = run.camp.is_empty()
	for hero in _party():
		var b := button("camper%d" % hero.index, "", _tap.bind(hero.index))
		b.painter = _paint_row.bind(hero.index)
		_rows.append(b)
	_on = button("onward", "", func() -> void:
		finished.emit()
		queue_free(), true)
	var speaker := _party()[(run.depth + run.seed_number) % _party().size()]
	if speaker.is_alive() and speaker.nature != "":
		var friends := _party().filter(func(h: Hero) -> bool: return h != speaker and h.is_alive())
		_said = [speaker, run.chatter.line(speaker, "hello" if _meeting else "camp", friends[0] if not friends.is_empty() else null)]
	_lay_out()


func _party() -> Array[Hero]:
	return run.session.world.heroes


func _lay_out() -> void:
	var r := room()
	var left := r.position.x
	var wide := r.size.x
	if is_wide():
		left += r.size.x * 0.5
		wide = r.size.x * 0.5
	_on.size = Vector2(wide, 54)
	_on.position = Vector2(left, r.end.y - 54.0)
	var tall := minf(62.0, (r.size.y - 64.0) / _rows.size() - 6.0) if is_wide() else 62.0
	for n in _rows.size():
		_rows[n].size = Vector2(wide, tall)
		_rows[n].position = Vector2(left, _on.position.y - 10.0 - (_rows.size() - n) * (tall + 6.0))
	refresh()


func refresh() -> void:
	_on.disabled = not run.camp_is_done()
	_on.label = "Go in" if _meeting else ("Go down to floor %d" % (run.depth + 1) if run.camp_is_done() else "There are choices to make")
	_on.queue_redraw()
	for b in _rows:
		b.queue_redraw()
	back.queue_redraw()


func _tap(n: int) -> void:
	var hero := _party()[n]
	if run.camp.get("recruits", {}).has(str(n)):
		var ask := ChoiceScreen.new()
		add_child(ask)
		ask.offer_heroes(run.camp["recruits"][str(n)], hero.called(), font, screen, safe)
		ask.layer = 10
		ask.chosen.connect(func(which: int) -> void:
			run.take_recruit(n, which)
			Palette.set_party(_party())
			_said = [_party()[n], run.chatter.line(_party()[n], "hello")]
			changed.emit()
			refresh())
	elif run.camp.get("levels", []).has(n):
		var cards := run.upgrades_for(hero)
		var ask := ChoiceScreen.new()
		add_child(ask)
		ask.offer_cards(hero, cards, font, screen, safe)
		ask.layer = 10
		ask.chosen.connect(func(which: int) -> void:
			run.level_up(hero, cards[which])
			changed.emit()
			refresh())
	else:
		sheet_wanted.emit(n)


## The screen on top, for the browser test.
func places() -> Dictionary:
	for child: Node in get_children():
		if child is ChoiceScreen and not child.is_queued_for_deletion():
			return (child as ChoiceScreen).places()
	return super()


func _process(delta: float) -> void:
	_age += delta
	back.queue_redraw()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Palette.NIGHT)
	var r := room()
	var area := Rect2(r.position, Vector2(r.size.x * 0.48, r.size.y)) if is_wide() else Rect2(r.position, Vector2(r.size.x, _rows[0].position.y - r.position.y - 6.0))
	write("Your team" if _meeting else "Camp", area.position + Vector2(4, 24), 26)
	write("They've never met. That's about to change." if _meeting else "Floor %d is behind you. Everybody's rested." % run.depth, area.position + Vector2(4, 44), 13, Palette.STEEL, area.size.x)
	var c := Vector2(area.get_center().x, area.position.y + 44.0 + (area.size.y - 44.0) * (0.62 if not is_wide() else 0.56))
	var flick := 0.5 + 0.5 * sin(_age * 7.0) * sin(_age * 4.3)
	for k in 5:
		back.draw_circle(c, 150.0 - k * 26.0 + flick * 5.0, Color(Palette.POWERS["fire"], 0.045))
	for s: float in [-1.0, 1.0]:
		back.draw_line(c + Vector2(-26 * s, 20), c + Vector2(24 * s, 10), Palette.WOOD_DARK, 9.0)
	for k in 3:
		var tall := [44.0, 31.0, 18.0][k] as float + flick * 6.0
		var broad := [17.0, 12.0, 7.0][k] as float
		var sway := sin(_age * 3.0 + k) * 3.0
		back.draw_colored_polygon(PackedVector2Array([c + Vector2(-broad, 10), c + Vector2(-broad * 0.7, -tall * 0.35), c + Vector2(sway, -tall), c + Vector2(broad * 0.8, -tall * 0.3), c + Vector2(broad, 10)]), [Palette.POWERS["fire"], Palette.PAUSE, Palette.PAPER][k])
	for hero in _party():
		var side := -1.0 if hero.index % 2 == 0 else 1.0
		var low := hero.index >= 2
		var at := c + Vector2(side * (area.size.x * (0.2 if low else 0.36)), (34.0 if low else -16.0))
		var here := hero.is_alive()
		var bob := sin(_age * 2.0 + hero.index * 1.7) * 1.5
		if here:
			back.draw_circle(at + Vector2(0, 28), 21.0, Palette.tint(hero.tint).darkened(0.45))
			Face.draw(back, hero, at + Vector2(0, bob), 25.0, Face.HAPPY if not _said.is_empty() and _said[0] == hero else Face.CALM)
		else:
			back.draw_circle(at + Vector2(0, 2), 17.0, Palette.STEEL.darkened(0.45))
			back.draw_rect(Rect2(at + Vector2(-17, 2), Vector2(34, 32)), Palette.STEEL.darkened(0.45))
			back.draw_colored_polygon(Icons.hero_mark(hero.index, at + Vector2(0, 8), 8.0), Palette.STEEL.darkened(0.65))
		if not _said.is_empty() and _said[0] == hero:
			_said.resize(2)
			_said.append(at + Vector2(0, bob - 26.0))
	if _said.size() == 3 and _said[2] != null:
		Speech.draw_bubble(back, font, _said[1], _said[2], area.grow(6), (_said[0] as Hero).tint, 1.0)


func _paint_row(b: PadButton, _ink: Color, n: int) -> void:
	var hero := _party()[n]
	var recruits: bool = run.camp.get("recruits", {}).has(str(n))
	var learns: bool = run.camp.get("levels", []).has(n)
	var c := Vector2(33, b.size.y / 2.0)
	var words := "Look"
	var tone := Palette.STEEL
	if recruits:
		Face.draw(b, hero, c, 21.0, Face.GONE, 0.6)
		b.draw_string(font, Vector2(64, b.size.y / 2.0 - 5.0), hero.called(), HORIZONTAL_ALIGNMENT_LEFT, 170, 16, Palette.STEEL)
		b.draw_string(font, Vector2(64, b.size.y / 2.0 + 14.0), "Isn't here any more.", HORIZONTAL_ALIGNMENT_LEFT, 170, 12, Palette.STEEL)
		words = "Find someone"
		tone = Palette.PAUSE
	else:
		Face.draw(b, hero, c, 21.0)
		b.draw_string(font, Vector2(64, b.size.y / 2.0 - 5.0), hero.called(), HORIZONTAL_ALIGNMENT_LEFT, 170, 16, Palette.PAPER)
		b.draw_string(font, Vector2(64, b.size.y / 2.0 + 14.0), "%s. Level %d %s" % [People.nature(hero.nature)["name"], hero.level, hero.kind.name], HORIZONTAL_ALIGNMENT_LEFT, b.size.x - 175.0, 12, Palette.tint(hero.tint).lightened(0.35))
		if learns:
			words = "Level up!"
			tone = Palette.GO
	var pill := Rect2(b.size.x - 112.0, b.size.y / 2.0 - 16.0, 102.0, 32.0)
	var glow := recruits or learns
	var style := StyleBoxFlat.new()
	style.bg_color = tone if glow else Palette.PANEL
	style.set_corner_radius_all(10)
	b.draw_style_box(style, pill)
	b.draw_string(font, pill.position + Vector2(0, 21), words, HORIZONTAL_ALIGNMENT_CENTER, pill.size.x, 13, Palette.INK if glow else Palette.PAPER)
