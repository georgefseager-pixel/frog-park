class_name HeroSheet
extends CanvasLayer
## Everything one hero has. Tap a card to read it. Abilities in the bag can be swapped onto
## the bar when there's no fight on.

signal closed

var _world: World
var _hero: Hero
var _font: Font
var _back := Control.new()
var _face := CardFace.new()
var _tiles: Array[PadButton] = []
var _swap: PadButton
var _picked := 0
## The one from the bag that is waiting for a place on the bar.
var _moving: HeldCard
var _screen: Vector2
var _safe: Vector4
var _heads: Array = []


func setup(world: World, hero: int, font: Font, screen: Vector2, safe: Vector4) -> void:
	layer = 9
	_world = world
	_hero = world.heroes[hero]
	_font = font
	_screen = screen
	_safe = safe
	_back.size = screen
	_back.mouse_filter = Control.MOUSE_FILTER_STOP
	_back.draw.connect(_draw_back)
	add_child(_back)
	_face.font = font
	_face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_back.add_child(_face)
	_swap = PadButton.make(font, &"", "Put it on the bar", "")
	_swap.pressed.connect(func() -> void:
		_moving = _hero.cards[_picked]
		_build())
	_back.add_child(_swap)
	var done := PadButton.make(font, &"", "Done", "")
	done.fill = Palette.GO
	done.accent = Palette.INK
	done.size = Vector2(90, 44)
	done.position = Vector2(screen.x - safe.y - 98.0, safe.x + 8.0)
	done.pressed.connect(func() -> void:
		closed.emit()
		queue_free())
	done.name = "done"
	_back.add_child(done)
	_build()


## Where the buttons are, for the browser test.
func places() -> Dictionary:
	var out := {}
	for b: Control in _back.get_children():
		if b is PadButton and b.is_visible_in_tree() and not (b as PadButton).disabled:
			out[String(b.name)] = [b.position.x, b.position.y, b.size.x, b.size.y]
	return out


func _build() -> void:
	for t in _tiles:
		t.queue_free()
	_tiles.clear()
	_heads.clear()
	var wide := _screen.x > _screen.y
	var left := _safe.w + 10.0
	var top := _safe.x + 64.0
	var room := _screen.x - _safe.w - _safe.y - 20.0
	if wide:
		_face.size = Vector2(room * 0.4, _screen.y - top - 64.0 - _safe.z)
		_face.position = Vector2(left, top)
		_swap.position = Vector2(left, _face.position.y + _face.size.y + 8.0)
		_swap.size = Vector2(_face.size.x, 44.0)
		left += room * 0.4 + 14.0
		room -= room * 0.4 + 14.0
	else:
		_face.size = Vector2(room, 170.0)
		_face.position = Vector2(left, top)
		_swap.position = Vector2(left, top + 178.0)
		_swap.size = Vector2(room, 44.0)
		top += 178.0 + 52.0
	var groups := [["On the bar", _of(func(h: HeldCard) -> bool: return h.card.is_ability() and not h.is_spare)], ["In the bag", _of(func(h: HeldCard) -> bool: return h.is_spare)],
		["Always on", _of(func(h: HeldCard) -> bool: return h.card.type == "passive")], ["Gear", _of(func(h: HeldCard) -> bool: return h.card.type == "gear")]]
	var columns := 4
	var w := (room - 6.0 * (columns - 1)) / columns
	var used := 0
	for g: Array in groups:
		used += ceili((g[1] as Array).size() / float(columns))
	var tall := clampf((_screen.y - _safe.z - top - 8.0 - 20.0 * groups.size()) / maxi(used, 1) - 5.0, 30.0, 52.0)
	for g: Array in groups:
		var list: Array = g[1]
		if list.is_empty():
			continue
		_heads.append([g[0], Vector2(left, top + 12.0)])
		top += 18.0
		for k in list.size():
			var n: int = list[k]
			var h := _hero.cards[n]
			var b := PadButton.make(_font, h.card.icon, h.card.short, "")
			b.accent = CardFace.ink_of(h.card)
			b.note = "x%d" % h.copies if h.copies > 1 else ""
			b.picked = n == _picked
			b.pulse = _moving != null and g[0] == "On the bar"
			b.size = Vector2(w, tall)
			b.position = Vector2(left + (k % columns) * (w + 6.0), top + (k / columns) * (tall + 5.0))
			b.pressed.connect(_tap.bind(n))
			_back.add_child(b)
			_tiles.append(b)
		top += ceili(list.size() / float(columns)) * (tall + 5.0) + 2.0
	_picked = clampi(_picked, 0, _hero.cards.size() - 1)
	var now := _hero.cards[_picked]
	_face.show_card(now.card, now.copies)
	_swap.visible = now.is_spare
	_swap.disabled = _world.is_fighting()
	_swap.label = "Not in a fight" if _world.is_fighting() else ("Tap one to swap it with" if _moving != null else "Put it on the bar")
	_swap.queue_redraw()
	_back.queue_redraw()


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


func _draw_back() -> void:
	_back.draw_rect(Rect2(Vector2.ZERO, _screen), Color(Palette.INK, 0.95))
	var c := Vector2(_safe.w + 34.0, _safe.x + 32.0)
	_back.draw_circle(c, 21.0, Palette.hero(_hero.index))
	_back.draw_colored_polygon(Icons.hero_shape(_hero.index, c, 12.0), Palette.PAPER)
	_back.draw_string(_font, c + Vector2(30, 0), _hero.kind.name, HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Palette.PAPER)
	var words := "%d of %d health" % [_hero.health, _hero.max_health()]
	if _hero.max_armour() > 0:
		words += ", %d armour" % _hero.max_armour()
	_back.draw_string(_font, c + Vector2(30, 18), "%s, %d damage" % [words, _hero.damage() * _hero.times_damage()], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Palette.STEEL)
	for h: Array in _heads:
		_back.draw_string(_font, h[1], h[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(Palette.PAPER, 0.6))
