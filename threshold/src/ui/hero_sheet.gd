class_name HeroSheet
extends Cover
## Everything one hero has. Tap a card to read it. Abilities in the bag can be swapped onto
## the bar when there's no fight on.

signal closed
## The name or colour is different now.
signal changed_looks

var _world: World
var _hero: Hero
var _face := CardFace.new()
var _tiles: Array[PadButton] = []
var _swap: PadButton
var _picked := 0
## The one from the bag that is waiting for a place on the bar.
var _moving: HeldCard
var _heads: Array = []


func setup(world: World, hero: int, f: Font, size: Vector2, edges: Vector4) -> void:
	_world = world
	_hero = world.heroes[hero]
	start(f, size, edges)
	_face.font = font
	_face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	back.add_child(_face)
	_swap = PadButton.make(font, &"", "Put it on the bar", "")
	_swap.pressed.connect(func() -> void:
		_moving = _hero.cards[_picked]
		_build())
	back.add_child(_swap)
	var done := PadButton.make(font, &"", "Done", "")
	done.fill = Palette.GO
	done.accent = Palette.INK
	done.size = Vector2(90, 44)
	done.position = Vector2(screen.x - safe.y - 98.0, safe.x + 8.0)
	done.pressed.connect(func() -> void:
		closed.emit()
		queue_free())
	done.name = "done"
	back.add_child(done)
	if _hero.title != "":
		var name_it := PadButton.make(f, &"", "Rename", "")
		name_it.name = "rename"
		name_it.pressed.connect(_rename)
		var paint := PadButton.make(f, &"", "Colour", "")
		paint.name = "colour"
		paint.pressed.connect(_recolour)
		for b: PadButton in [name_it, paint]:
			b.size = Vector2(76, 40)
			back.add_child(b)
		if is_wide():
			paint.position = done.position - Vector2(84, -2)
			name_it.position = paint.position - Vector2(82, 0)
		else:
			name_it.position = Vector2(safe.w + 10.0, screen.y - safe.z - 48.0)
			paint.position = name_it.position + Vector2(84, 0)
	_build()


## The phone asks for the name itself, so its own keyboard comes up.
func _rename() -> void:
	var words := ""
	if OS.has_feature("web"):
		words = str(JavaScriptBridge.eval("(prompt('What should we call them?', %s) || '')" % JSON.stringify(_hero.title), true))
	words = words.strip_edges().left(Tuning.i("team", "longest_name"))
	if words != "":
		_hero.title = words
		changed_looks.emit()
		back.queue_redraw()


## The next colour nobody else is using.
func _recolour() -> void:
	var taken: Array = _world.heroes.map(func(h: Hero) -> int: return h.tint)
	for n in Palette.HEROES.size():
		var next := (_hero.tint + n + 1) % Palette.HEROES.size()
		if not taken.has(next):
			_hero.tint = next
			break
	Palette.set_party(_world.heroes)
	changed_looks.emit()
	_build()


func _build() -> void:
	for t in _tiles:
		t.queue_free()
	_tiles.clear()
	_heads.clear()
	var wide := screen.x > screen.y
	var left := safe.w + 10.0
	var top := safe.x + 74.0
	var space := screen.x - safe.w - safe.y - 20.0
	if wide:
		_face.size = Vector2(space * 0.4, screen.y - top - 64.0 - safe.z)
		_face.position = Vector2(left, top)
		_swap.position = Vector2(left, _face.position.y + _face.size.y + 8.0)
		_swap.size = Vector2(_face.size.x, 44.0)
		left += space * 0.4 + 14.0
		space -= space * 0.4 + 14.0
	else:
		_face.size = Vector2(space, 170.0)
		_face.position = Vector2(left, top)
		_swap.position = Vector2(left, top + 178.0)
		_swap.size = Vector2(space, 44.0)
		top += 178.0 + 52.0
	var groups := [["On the bar", _of(func(h: HeldCard) -> bool: return h.card.is_ability() and not h.is_spare)], ["In the bag", _of(func(h: HeldCard) -> bool: return h.is_spare)],
		["Always on", _of(func(h: HeldCard) -> bool: return h.card.type in ["passive", "upgrade"])], ["Gear", _of(func(h: HeldCard) -> bool: return h.card.type == "gear")]]
	var columns := 4
	var w := (space - 6.0 * (columns - 1)) / columns
	var used := 0
	for g: Array in groups:
		used += ceili((g[1] as Array).size() / float(columns))
	var tall := clampf((screen.y - safe.z - top - (8.0 if wide or _hero.title == "" else 58.0) - 20.0 * groups.size()) / maxi(used, 1) - 5.0, 30.0, 52.0)
	for g: Array in groups:
		var list: Array = g[1]
		if list.is_empty():
			continue
		_heads.append([g[0], Vector2(left, top + 12.0)])
		top += 18.0
		for k in list.size():
			var n: int = list[k]
			var h := _hero.cards[n]
			var b := PadButton.make(font, h.card.icon, h.card.short, "")
			b.accent = CardFace.ink_of(h.card)
			b.note = "x%d" % h.copies if h.copies > 1 else ""
			b.picked = n == _picked
			b.pulse = _moving != null and g[0] == "On the bar"
			b.size = Vector2(w, tall)
			b.position = Vector2(left + (k % columns) * (w + 6.0), top + (k / columns) * (tall + 5.0))
			b.pressed.connect(_tap.bind(n))
			back.add_child(b)
			_tiles.append(b)
		top += ceili(list.size() / float(columns)) * (tall + 5.0) + 2.0
	back.queue_redraw()
	# Some classes start with nothing in their hands.
	_face.visible = not _hero.cards.is_empty()
	_swap.visible = false
	if _hero.cards.is_empty():
		return
	_picked = clampi(_picked, 0, _hero.cards.size() - 1)
	var now := _hero.cards[_picked]
	_face.show_card(now.card, now.copies)
	_swap.visible = now.is_spare
	_swap.disabled = _world.is_fighting()
	_swap.label = "Not in a fight" if _world.is_fighting() else ("Tap one to swap it with" if _moving != null else "Put it on the bar")
	_swap.queue_redraw()


func _of(rule: Callable) -> Array:
	var out: Array = []
	for n in _hero.cards.size():
		if rule.call(_hero.cards[n]):
			out.append(n)
	return out


func _tap(n: int) -> void:
	var h := _hero.cards[n]
	if _moving != null and h.card.is_ability() and not h.is_spare:
		h.is_spare = true
		_moving.is_spare = false
		_picked = _hero.cards.find(_moving)
	else:
		_picked = n
	_moving = null
	_build()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Color(Palette.INK, 0.95))
	var c := Vector2(safe.w + 36.0, safe.x + 34.0)
	Face.draw(back, _hero, c, 24.0)
	var nature: String = People.nature(_hero.nature)["name"]
	write(_hero.called(), c + Vector2(34, -4), 19)
	write("Level %d %s%s" % [_hero.level, _hero.kind.name, ", " + nature if nature != "" else ""], c + Vector2(34, 12), 12, Palette.hero(_hero.index).lightened(0.3))
	var words := "%d of %d health" % [_hero.health, _hero.max_health()]
	if _hero.max_armour() > 0:
		words += ", %d armour" % _hero.max_armour()
	back.draw_string(font, c + Vector2(34, 27), "%s, %d damage" % [words, _hero.damage() * _hero.times_damage()], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Palette.STEEL)
	for h: Array in _heads:
		back.draw_string(font, h[1], h[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(Palette.PAPER, 0.6))
