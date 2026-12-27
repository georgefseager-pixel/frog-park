class_name LootScreen
extends Cover
## Opens a box, shows what came out, and asks who gets it.

signal finished(words: String)
signal handed(hero: int, card: Card)

const SHAKE := 0.55
const POP := 0.3

var _world: World
var _box: int
var _face := CardFace.new()
var _people: Array[PadButton] = []
var _give: PadButton
var _picked := -1
var _age := 0.0
var _said := ""


func setup(world: World, box: int, f: Font, size: Vector2, edges: Vector4) -> void:
	_world = world
	_box = box
	start(f, size, edges)
	_face.font = font
	_face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	back.add_child(_face)
	for hero in world.heroes:
		var b := PadButton.make(font, &"", "", "")
		b.painter = _paint_person.bind(hero.index)
		b.pressed.connect(_pick.bind(hero.index))
		b.disabled = not hero.is_alive()
		b.name = "person%d" % hero.index
		back.add_child(b)
		_people.append(b)
	_give = PadButton.make(font, &"", "", "")
	_give.fill = Palette.GO
	_give.accent = Palette.INK
	_give.pressed.connect(_hand_over)
	_give.name = "give"
	back.add_child(_give)
	_lay_out()
	_next_card()


func _next_card() -> void:
	_age = 0.0
	_picked = -1
	_face.show_card(_card())
	_face.grown = 0.0
	_refresh()


func _card() -> Card:
	var b := _world.boxes[_box]
	return Card.find(b["cards"][b["opened"]])


func _lay_out() -> void:
	var wide := screen.x > screen.y
	var top := safe.x + 16.0
	var low := screen.y - safe.z - 12.0
	if wide:
		var half := (screen.x - safe.y - safe.w) / 2.0
		_face.size = Vector2(minf(half - 40.0, 300.0), low - top - 30.0)
		_face.position = Vector2(safe.w + (half - _face.size.x) / 2.0, top + 20.0)
		for n in 4:
			_people[n].size = Vector2(half - 24.0, 52.0)
			_people[n].position = Vector2(safe.w + half, top + 14.0 + n * 58.0)
		_give.size = Vector2(half - 24.0, 50.0)
		_give.position = Vector2(safe.w + half, low - 50.0)
	else:
		_give.size = Vector2(screen.x - 24.0, 56.0)
		_give.position = Vector2(12.0, low - 56.0)
		for n in 4:
			_people[n].size = Vector2(screen.x - 24.0, 58.0)
			_people[n].position = Vector2(12.0, _give.position.y - 14.0 - (4 - n) * 64.0)
		var space := _people[0].position.y - top - 34.0
		_face.size = Vector2(minf(screen.x - 90.0, 300.0), minf(space, 280.0))
		_face.position = Vector2((screen.x - _face.size.x) / 2.0, top + 26.0 + (space - _face.size.y) / 2.0)


func _process(delta: float) -> void:
	if _age > SHAKE + POP + 0.5:
		return
	_age += delta
	var t := clampf((_age - SHAKE) / POP, 0.0, 1.0)
	_face.grown = 0.0 if t <= 0.0 else 1.0 + sin(t * PI) * 0.12 - (1.0 - t) * (1.0 - t)
	_face.queue_redraw()
	back.queue_redraw()
	_refresh()


func _is_open() -> bool:
	return _age >= SHAKE + POP


func _refresh() -> void:
	for b in _people:
		b.visible = _is_open()
		b.picked = _people.find(b) == _picked
		b.queue_redraw()
	_give.visible = _is_open()
	_give.disabled = _picked < 0
	_give.label = "Who gets it?" if _picked < 0 else "Give it to %s" % _world.heroes[_picked].called()
	_give.queue_redraw()


func _pick(n: int) -> void:
	_picked = n
	var had := _world.heroes[n].held(_card().id)
	_face.show_card(_card(), 1 if had == null else had.copies + 1)
	_refresh()


func _hand_over() -> void:
	if _picked < 0:
		return
	var card := _card()
	_said = "%s has %s." % [_world.heroes[_picked].called(), card.name]
	handed.emit(_picked, card)
	_world.give_from_box(_box, _picked)
	if _world.boxes[_box]["opened"] < _world.boxes[_box]["cards"].size():
		_next_card()
		return
	finished.emit(_said)
	queue_free()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Color(Palette.INK, 0.9))
	var c := _face.position + _face.size / 2.0
	var tone := CardFace.color_of(_card())
	if _age < SHAKE:
		var shake := sin(_age * 60.0) * 7.0 * _age / SHAKE
		draw_box(back, c + Vector2(shake, 0), 58.0, 0.0)
		return
	var t := (_age - SHAKE) / (POP + 0.5)
	if t < 1.0:
		for k in 14:
			var way := Vector2.from_angle(TAU * k / 14.0 + 0.2)
			back.draw_line(c + way * 90.0 * (0.5 + t), c + way * (120.0 + 220.0 * t), Color(tone, 1.0 - t), 9.0 * (1.0 - t) + 1.0)
	var left: int = _world.boxes[_box]["cards"].size() - int(_world.boxes[_box]["opened"])
	if left > 1:
		back.draw_string(font, Vector2(_face.position.x, _face.position.y - 8.0), "%d to come after this" % (left - 1) , HORIZONTAL_ALIGNMENT_CENTER, _face.size.x, 13, Palette.PAPER)


## A wooden chest with a gold band. `lid` lifts it.
static func draw_box(on: CanvasItem, c: Vector2, r: float, lid: float) -> void:
	on.draw_rect(Rect2(c + Vector2(-1.08, -0.78) * r, Vector2(2.16, 1.66) * r), Palette.INK)
	on.draw_rect(Rect2(c + Vector2(-1.0, -0.1) * r, Vector2(2.0, 0.9) * r), Palette.WOOD_DARK)
	on.draw_rect(Rect2(c + Vector2(-1.0, -0.7 - lid) * r, Vector2(2.0, 0.55) * r), Palette.WOOD)
	on.draw_rect(Rect2(c + Vector2(-0.22, -0.7) * r, Vector2(0.44, 1.5) * r), Palette.PAUSE)
	on.draw_circle(c + Vector2(0, 0.05) * r, r * 0.2, Palette.INK)


## Who they are, what they have, and what this card would do for them.
func _paint_person(b: PadButton, _ink: Color, n: int) -> void:
	var hero := _world.heroes[n]
	var dark := b.picked
	var ink := Palette.INK if dark else Palette.PAPER
	var fade := 1.0 if hero.is_alive() else 0.35
	var c := Vector2(30, b.size.y / 2.0)
	Face.draw(b, hero, c, 19.0, Face.GONE if not hero.is_alive() else (Face.HAPPY if dark else Face.CALM), fade)
	b.draw_string(font, Vector2(58, b.size.y / 2.0 - 5.0), hero.called(), HORIZONTAL_ALIGNMENT_LEFT, 100, 15, Color(ink, fade))
	var note := _what_happens(hero)
	b.draw_string(font, Vector2(58, b.size.y / 2.0 + 13.0), note[0], HORIZONTAL_ALIGNMENT_LEFT, b.size.x - 64.0, 11, Color(note[1] if not dark else Palette.INK, fade))
	var x := b.size.x - 18.0
	for h in hero.cards:
		if x < 160.0:
			break
		Icons.draw_named(b, h.card.icon, Vector2(x, b.size.y / 2.0 - 9.0), 7.0, Color(CardFace.ink_of(h.card) if not dark else Palette.INK, fade))
		x -= 21.0


func _what_happens(hero: Hero) -> Array:
	var card := _card()
	if not hero.is_alive():
		return ["Dead", Palette.DANGER]
	var had := hero.held(card.id)
	if had != null:
		return ["Has it already. %s" % card.more, Palette.GO]
	if card.slot != "":
		for h in hero.cards:
			if h.card.slot == card.slot:
				return ["Throws away %s" % h.card.name, Palette.PAUSE]
	if card.is_ability() and hero.bar().size() >= Tuning.i("powers", "bar"):
		return ["Bar is full. It goes in the bag", Palette.PAUSE]
	if card.id == "glass_cannon":
		return ["%d health becomes %d" % [hero.max_health(), Tuning.i("powers", "glass_health")], Palette.DANGER]
	return ["%s, %d of %d health" % [hero.kind.name, hero.health, hero.max_health()], Palette.STEEL]
