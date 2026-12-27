class_name RaidHud
extends CanvasLayer
## Four people, one big button, and one line saying what to do next. Everything else turns
## up only when it's needed, next to what it's about.

signal main_pressed
signal undo_pressed
signal menu_pressed
signal chip_pressed(n: int)
signal way_pressed(way: int)
signal in_pressed(door: int)
signal peek_pressed(door: int)
signal card_pressed(card: Card)

## How tall the strip of words above the bar is.
const STRIP := 24.0
const FACTS := "res://data/raid.json"

var font: Font
## The part of the screen the map can use.
var free := Rect2(0, 0, 390, 500)

var _raid: Raid
var _director: Director
var _words: Dictionary
static var _facts: Dictionary
var _bar := Panel.new()
var _hint := Control.new()
## What people say, on a line of its own so it never hides what to do next.
var _gossip := Control.new()
var _main: PadButton
var _undo: PadButton
var _menu: PadButton
var _chips: Array[PadButton] = []
var _powers: Array[PadButton] = []
var _shown: Array[HeldCard] = []
var _ways: Dictionary[int, PadButton] = {}
var _in: PadButton
var _peek: PadButton
var _said := ""
var _said_left := 0.0
var _heard := ""
var _heard_left := 0.0
var _text := ""
var _door_words := ""
var _door_shown: Array[PadButton] = []


func setup(r: Raid, d: Director, f: Font) -> void:
	layer = 2
	_raid = r
	_director = d
	font = f
	_words = words()
	var back := StyleBoxFlat.new()
	back.bg_color = Palette.PANEL
	_bar.add_theme_stylebox_override("panel", back)
	_bar.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(_bar)
	_hint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hint.draw.connect(func() -> void: _paint_words(_hint, _text, Palette.PAPER))
	_bar.add_child(_hint)
	_gossip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_gossip.draw.connect(func() -> void: _paint_words(_gossip, _heard, Palette.PAUSE))
	_bar.add_child(_gossip)
	_main = _button(_bar, &"", "", func() -> void: main_pressed.emit())
	_main.name = "main"
	_main.hears = ""
	_undo = _button(self, &"undo", "", func() -> void: undo_pressed.emit())
	_menu = _button(self, &"menu", "", func() -> void: menu_pressed.emit())
	_menu.painter = func(b: PadButton, ink: Color) -> void:
		for k in 3:
			b.draw_line(b.size / 2.0 + Vector2(-9, (k - 1) * 7), b.size / 2.0 + Vector2(9, (k - 1) * 7), ink, 3.0)
	for n in _raid.session.world.heroes.size():
		var b := _button(_bar, &"", "", func() -> void: chip_pressed.emit(n))
		b.painter = _paint_chip.bind(n)
		b.painter_key = _chip_key.bind(n)
		_chips.append(b)
	for n in Tuning.i("powers", "bar"):
		var b := _button(_bar, &"", "", func() -> void: card_pressed.emit(_shown[n].card))
		b.hears = "card"
		_powers.append(b)
	for way: int in [Waypoint.KICK, Waypoint.OPEN, Waypoint.PICK, Waypoint.BLAST]:
		var facts: Array = _words["ways"][str(way)]
		_ways[way] = _button(_bar, StringName(facts[0]), facts[1], func() -> void: way_pressed.emit(way))
	_in = _button(_bar, &"", "This door", func() -> void: in_pressed.emit(_director.door))
	_in.fill = Palette.PAUSE
	_in.accent = Palette.INK
	_in.hears = ""
	_peek = _button(_bar, &"eye", "Peek", func() -> void: peek_pressed.emit(_director.door))


func _button(on: Node, icon: StringName, words: String, act: Callable) -> PadButton:
	var b := PadButton.make(font, icon, words, "")
	b.pressed.connect(act)
	on.add_child(b)
	return b


## Everything the building says to the player.
static func words() -> Dictionary:
	if _facts.is_empty():
		_facts = JSON.parse_string(FileAccess.get_file_as_string(FACTS))
	return _facts


## Something worth saying that isn't about what to press next.
func say(words: String, seconds: float = 4.0) -> void:
	_said = words
	_said_left = seconds


func hush() -> void:
	_said_left = 0.0


## Somebody on the team has something to say.
func gossip(words: String, seconds: float) -> void:
	_heard = words
	_heard_left = seconds
	_gossip.queue_redraw()


# --- Every frame --------------------------------------------------------------------------------------

func update(delta: float, screen: Vector2, safe: Vector4) -> void:
	_said_left -= delta
	_heard_left -= delta
	_update_door()
	_update_powers()
	_lay_out(screen, safe)
	_update_main()
	_undo.visible = _raid.session.orders.can_undo() and not _raid.session.is_running()
	for n in _chips.size():
		_chips[n].picked = _director.hero == n
		_chips[n].disabled = not _raid.session.world.heroes[n].is_alive()
	var words := _said if _said_left > 0.0 else (_door_words if _door_words != "" else _next_hint())
	if words != _text:
		_text = words
		_hint.queue_redraw()
	# When the strip is wanted for what to do next, the chatter gives way.
	_gossip.visible = _heard_left > 0.0 and _hint.position.y >= 0.0
	for b: PadButton in _chips + _powers + _ways.values() + [_main, _undo, _menu, _in, _peek]:
		b.freshen()


func _lay_out(screen: Vector2, safe: Vector4) -> void:
	var wide := screen.x > screen.y
	var pad := 8.0
	var tall := Tuning.f("raid_touch", "bar_pt")
	var gap := 6.0
	if wide:
		var w := Tuning.f("raid_touch", "side_pt")
		_bar.position = Vector2(screen.x - w - safe.y, 0)
		_bar.size = Vector2(w + safe.y, screen.y)
		free = Rect2(safe.w, safe.x, screen.x - w - safe.y - safe.w, screen.y - safe.x)
		var chip := (w - pad * 2.0 - gap * 3.0) / 4.0
		for n in _chips.size():
			_place(_chips[n], pad + n * (chip + gap), screen.y - safe.z - pad - 60.0 - gap - 58.0, chip, 58.0)
		_place(_main, pad, screen.y - safe.z - pad - 60.0, w - pad * 2.0, 60.0)
		_place(_hint, pad, screen.y - safe.z - pad - 60.0 - gap - 58.0 - gap - 96.0, w - pad * 2.0, 44.0)
		_place(_gossip, pad, _hint.position.y - 46.0, w - pad * 2.0, 40.0)
	else:
		_bar.position = Vector2(0, screen.y - tall - safe.z)
		_bar.size = Vector2(screen.x, tall + safe.z)
		free = Rect2(0, safe.x, screen.x, screen.y - tall - safe.z - safe.x)
		var chip := minf(58.0, (screen.x * 0.64 - pad - gap * 4.0) / 4.0)
		for n in _chips.size():
			_place(_chips[n], pad + n * (chip + gap), tall - pad - 62.0, chip, 62.0)
		var from := pad + 4.0 * (chip + gap)
		_place(_main, from, tall - pad - 62.0, screen.x - from - pad, 62.0)
		# Too many buttons to leave room for words: they go in a strip just above.
		if _row().size() > 3:
			_place(_hint, 0.0, -STRIP, screen.x, STRIP)
		else:
			_place(_hint, pad + 2.0, pad, screen.x - pad * 2.0 - 4.0 - _row_wide(), 44.0)
		_place(_gossip, 0.0, -STRIP, screen.x, STRIP)
	var top := safe.x + 6.0
	_place(_menu, safe.w + 6.0, top, 42.0, 42.0)
	_place(_undo, free.end.x - 48.0, top, 42.0, 42.0)
	var row := _row()
	var wide_row := (Tuning.f("raid_touch", "side_pt") - pad * 2.0 if wide else _row_wide() - gap) + gap
	for n in row.size():
		var each := wide_row / row.size()
		if wide:
			_place(row[n], pad + n * each, screen.y - safe.z - pad - 60.0 - gap - 58.0 - gap - 46.0, each - gap, 46.0)
		else:
			_place(row[n], screen.x - pad - wide_row + gap + n * each, pad, each - gap, 46.0)


func _place(c: Control, x: float, y: float, w: float, h: float) -> void:
	if c.position != Vector2(x, y) or c.size != Vector2(w, h):
		c.position = Vector2(x, y)
		c.size = Vector2(w, h)
		c.queue_redraw()


## The buttons beside the hint: ways to open a door, or what somebody can do.
func _row() -> Array[PadButton]:
	var mine := _powers.slice(0, _shown.size())
	# Both, so picking a door never hides what somebody can do. Unless they can do too much.
	return _door_shown + mine if _door_shown.size() + mine.size() <= Tuning.i("raid_touch", "row_most") or _door_shown.is_empty() else _door_shown


func _row_wide() -> float:
	var n := _row().size()
	if n == 0:
		return 0.0
	if not _door_shown.is_empty():
		return n * Tuning.f("raid_touch", "way_pt") + 6.0 if n <= 3 else _bar.size.x - 10.0
	return minf(n * 100.0, 236.0) + 6.0


## Nobody has anywhere to go.
func is_idle() -> bool:
	return not _raid.session.world.heroes.any(func(h: Hero) -> bool: return h.is_alive() and h.plan.has_path())


func nobody_goes() -> String:
	return _words["hints"]["nobody"]


## Doors that can be sent now, when nobody else has walking to do first.
func breaching() -> Array[int]:
	var s := _raid.session
	if s.is_running() or s.is_over() or not s.world.is_settled():
		return []
	return Breach.ready_doors(s.world)


func _update_main() -> void:
	var s := _raid.session
	var doors := breaching()
	_main.pulse = false
	_main.disabled = false
	_main.fill = Palette.GO
	_main.accent = Palette.INK
	_main.icon_name = &"go"
	if s.state == Session.LOST:
		_main.icon_name = &"again"
		_main.label = "Try again"
	elif s.state == Session.CLEARED:
		var box := s.world.boxes[0]
		_main.fill = Palette.PAUSE
		_main.icon_name = &"box" if box["opened"] < box["cards"].size() else &"go"
		_main.label = "Open the chest" if box["opened"] < box["cards"].size() else "Next raid"
	elif s.is_running():
		_main.fill = Palette.BUTTON
		_main.accent = Palette.PAPER
		_main.icon_name = &"pause"
		_main.label = "Stop"
	elif not doors.is_empty():
		_main.fill = Palette.DANGER
		_main.accent = Palette.PAPER
		_main.icon_name = &"kick"
		_main.label = "BREACH!" if doors.size() == 1 else "BREACH %d DOORS" % doors.size()
	elif is_idle():
		# Before anybody has a way in it still says Go, and pressing it says what's missing.
		_main.label = "Wait here" if s.has_begun else "Go"
		_main.fill = Palette.BUTTON
		_main.accent = Palette.PAPER
		_main.icon_name = &"clock" if s.has_begun else &"go"
	else:
		_main.label = "Go"


func _update_powers() -> void:
	_shown = []
	if _director.hero >= 0 and not _raid.session.is_over():
		_shown = _raid.session.world.heroes[_director.hero].bar()
	for n in _powers.size():
		var b := _powers[n]
		b.visible = n < _shown.size() and _row().has(b)
		if not b.visible:
			continue
		var held := _shown[n]
		var ready := _raid.session.world.heroes[_director.hero].ready
		b.icon_name = held.card.icon
		b.label = held.card.short
		b.accent = Palette.POWERS.get(String(held.card.icon), Palette.PAPER)
		b.picked = _director.casting == held.card.id or ready != null and ready.card == held.card.id
		b.note = str(held.uses_left) if held.uses_left != 1 else ""
		b.disabled = held.uses_left <= 0


# --- How a door gets opened ---------------------------------------------------------------------------

## Whoever is picked shows what they can do. A picked door shows how it can be opened. Never
## on the map, where it would cover the very room you're trying to look into.
func _update_door() -> void:
	var s := _raid.session
	_door_shown = []
	_door_words = ""
	var on := _director.door >= 0 and not s.is_running() and not s.is_over()
	var can: Array[int] = []
	if on:
		var d := s.map.doors[_director.door]
		can = Breach.choices(s.world, d, Breach.going_through(s.world, d))
		var ready := not Breach.waiting_at(s.world, d.id).is_empty()
		if ready:
			_door_shown.append(_peek)
		for way in _ways:
			if way in can:
				_ways[way].picked = s.world.door_way[d.id] == way
				_ways[way].note = str(s.world.kegs) if way == Waypoint.BLAST else ""
				_door_shown.append(_ways[way])
		if ready and breaching().size() > 1:
			_door_shown.append(_in)
		_door_words = _words["cracked"] if d.cracked else (_words["locked"] if can.is_empty() else _words["ways"][str(s.world.door_way[d.id])][2])
	for b: PadButton in _ways.values() + [_peek, _in]:
		b.visible = b in _door_shown


# --- One line saying what's next ------------------------------------------------------------------------

func _next_hint() -> String:
	var s := _raid.session
	var hints: Dictionary = _words["hints"]
	if s.state == Session.LOST:
		return hints["lost"]
	if s.state == Session.CLEARED:
		return hints["won"] if s.world.boxes[0]["opened"] < s.world.boxes[0]["cards"].size() else hints["again"]
	if s.is_running():
		return hints["running"]
	if _director.power_words() != "":
		return _director.power_words()
	var who := s.world.heroes[_director.hero].called() if _director.hero >= 0 else ""
	if not breaching().is_empty():
		return hints["ready"]
	var walking := s.world.heroes.filter(func(h: Hero) -> bool: return h.is_alive() and h.plan.has_path()).size()
	if not s.has_begun:
		if who != "" and not s.world.heroes[_director.hero].plan.has_path():
			return hints["change"] % who
		if walking == 0:
			return hints["first"]
		if who != "" and not _director.has_looked and s.world.heroes[_director.hero].plan.has_path():
			return hints["eye"] % who
		if walking < s.world.heroes_left():
			return hints["others"]
		return hints["look"] if not _director.has_looked and _director.blind().size() >= Tuning.i("raid", "blind_worth_saying") else hints["go"]
	if walking > 0:
		return hints["eye"] % who if who != "" and s.world.heroes[_director.hero].plan.has_path() else hints["stopped"]
	return hints["next"] if who == "" else hints["picked"] % [who, "them"]


func _paint_words(on: Control, words: String, color: Color) -> void:
	var size := 14
	if on.position.y < 0.0:
		on.draw_rect(Rect2(Vector2.ZERO, on.size), Color(Palette.PANEL, 0.88))
		while size > 9 and font.get_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x > on.size.x - 20.0:
			size -= 1
		on.draw_string(font, Vector2(10, 17), words, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)
		return
	while size > 11 and font.get_multiline_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, on.size.x, size).y > 40.0:
		size -= 1
	var tall := font.get_multiline_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, on.size.x, size).y
	on.draw_multiline_string(font, Vector2(0, (on.size.y - tall) / 2.0 + font.get_ascent(size)), words, HORIZONTAL_ALIGNMENT_LEFT, on.size.x, size, -1, color)


# --- The four people --------------------------------------------------------------------------------------

func _chip_key(n: int) -> Array:
	var h := _raid.session.world.heroes[n]
	return [h.health, h.armour, h.is_alive(), h.plan.has_path(), h.is_waiting_for_signal(), h.ready.card if h.ready != null else "", h.tint]


func _paint_chip(b: PadButton, _ink: Color, n: int) -> void:
	var h := _raid.session.world.heroes[n]
	var c := Vector2(b.size.x / 2.0, 27.0)
	var fade := 1.0 if h.is_alive() else 0.35
	Face.draw(b, h, c, 18.0, Face.GONE if not h.is_alive() else (Face.SAD if h.health <= 1 else Face.CALM), fade)
	var most := h.max_health()
	var wide := minf(6.0, (b.size.x - 8.0) / most)
	for k in most:
		b.draw_rect(Rect2(b.size.x / 2.0 + (k - most / 2.0) * wide, b.size.y - 11.0, wide - 1.3, 6.0), Palette.HEALTH if k < h.health else Palette.EMPTY)
	if not h.is_alive():
		b.draw_line(c - Vector2(12, 12), c + Vector2(12, 12), Palette.DANGER, 4.0)
		b.draw_line(c + Vector2(-12, 12), c + Vector2(12, -12), Palette.DANGER, 4.0)
		return
	var at := Vector2(b.size.x - 11.0, 11.0)
	if h.is_waiting_for_signal():
		b.draw_circle(at, 8.0, Palette.INK)
		Icons.draw_named(b, &"clear", at, 5.0, Palette.GO)
		at.x = 11.0
	if h.ready != null:
		b.draw_circle(at, 9.0, Palette.INK)
		Icons.draw_named(b, Card.find(h.ready.card).icon, at, 6.0, Palette.POWERS.get(String(Card.find(h.ready.card).icon), Palette.PAPER))


## Where every button is, for the browser test.
func places() -> Dictionary:
	var out := {}
	var named := {"main": _main, "undo": _undo, "menu": _menu, "in": _in, "peek": _peek}
	for n in _chips.size():
		named["chip%d" % n] = _chips[n]
	for n in _powers.size():
		named["power%d" % n] = _powers[n]
	for way in _ways:
		named[["", "", "listen", "quiet", "kick", "blast", "pick"][way]] = _ways[way]
	for key: String in named:
		var b: PadButton = named[key]
		if b.is_visible_in_tree() and not b.disabled:
			var r := b.get_global_rect()
			out[key] = [r.position.x, r.position.y, r.size.x, r.size.y]
	return out
