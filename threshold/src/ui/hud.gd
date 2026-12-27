class_name Hud
extends CanvasLayer
## The panel and the few things over the map. Lays itself out for either way up.

signal go_pressed
signal undo_pressed
signal map_pressed
signal again_pressed
signal rooms_pressed
signal next_pressed
signal down_pressed
signal box_pressed
signal sheet_pressed
signal signal_pressed(sig: int)
signal chip_pressed(hero: int)
signal scrubbed(tick: float)

enum { PLAIN, WAYPOINT, DOOR, OVER }

const MOVES: Array[String] = ["Creep", "Walk", "Run"]
const SIGNAL_NAMES: Array[String] = ["Sun", "Moon", "Star"]
const SIGNAL_ICONS: Array[StringName] = [&"sun", &"moon", &"star"]
const ACTS: Array = [["listen", "Listen"], ["peek", "Peek"], ["open", "Open"], ["kick", "Kick"], ["blast", "Blast"]]
const SWEEPS: Array = [["stack", "Stack up"], ["split", "Split"], ["cross", "Cross"], ["hold", "Hold"], ["two", "Two doors"]]

var font: Font
var session: Session
var planner: Planner
## The part of the screen you can see the map through.
var free := Rect2()

var _help: Dictionary
var _panel := Panel.new()
var _title: PadButton
var _bubble := Bubble.new()
var _bubble_until := 0
var _slider := TimeSlider.new()
var _go: PadButton
var _undo: PadButton
var _map: PadButton
var _again: PadButton
var _result: PadButton
var _next: PadButton
var _down: PadButton
var _box: PadButton
var _sheet: PadButton
var _signals: Array[PadButton] = []
var _chips: Array[PadButton] = []
var _moves: Array[PadButton] = []
var _along: PadButton
var _attack: PadButton
var _no_wait: PadButton
var _seconds: PadButton
var _clear: PadButton
var _wait_signals: Array[PadButton] = []
var _remove: PadButton
var _acts: Array[PadButton] = []
var _sweeps: Array[PadButton] = []
var _powers: Array[PadButton] = []
var _powers_shown := 0
## The spot picked is the hero, not somewhere further along.
var _on_hero := false
var _named: Dictionary[String, Control] = {}
var _mode := PLAIN
var _screen := Vector2.ZERO
var _safe := Vector4.ZERO


func setup(s: Session, p: Planner, f: Font, build: String) -> void:
	layer = 2
	session = s
	planner = p
	font = f
	_help = JSON.parse_string(FileAccess.get_file_as_string("res://data/help.json"))
	var back := StyleBoxFlat.new()
	back.bg_color = Palette.PANEL
	back.border_color = Palette.WALL_SIDE
	back.set_border_width_all(2)
	back.set_corner_radius_all(16)
	_panel.add_theme_stylebox_override("panel", back)
	_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(_panel)
	_slider.font = font
	_slider.moved.connect(func(t: float) -> void: scrubbed.emit(t))
	_slider.explain.connect(func(topic: String) -> void: explain(topic))
	add_child(_slider)
	_named["slider"] = _slider
	_title = _button("room", &"", session.map.title, "room", func() -> void: rooms_pressed.emit())
	_title.note = "build " + build
	_go = _button("go", &"go", "Go", "go", func() -> void: go_pressed.emit())
	_go.hears = ""
	_undo = _button("undo", &"undo", "", "undo", func() -> void: undo_pressed.emit())
	_map = _button("map", &"map", "", "map", func() -> void: map_pressed.emit())
	_again = _button("again", &"again", "", "again", func() -> void: again_pressed.emit())
	_result = _button("result", &"", "", "again", func() -> void: again_pressed.emit())
	_next = _button("next", &"go", "Next room", "room", func() -> void: next_pressed.emit())
	_down = _button("down", &"stairs", "Go down", "stairs", func() -> void: down_pressed.emit())
	_box = _button("box", &"box", "Open the box", "box", func() -> void: box_pressed.emit())
	_box.fill = Palette.PAUSE
	_box.hears = ""
	_down.hears = "stairs"
	_box.accent = Palette.INK
	_sheet = _button("sheet", &"cards", "", "sheet", func() -> void: sheet_pressed.emit())
	_down.fill = Palette.GO
	_down.accent = Palette.INK
	for sig in Waypoint.SIGNALS:
		var b := _button("signal%d" % sig, SIGNAL_ICONS[sig], SIGNAL_NAMES[sig], "signal", func() -> void: signal_pressed.emit(sig))
		b.accent = Palette.SIGNALS[sig]
		b.hears = "signal"
		_signals.append(b)
	for n in session.world.heroes.size():
		var b := _button("chip%d" % n, &"", "", "chip", func() -> void: chip_pressed.emit(n))
		b.painter = _paint_chip.bind(n)
		b.painter_key = _chip_key.bind(n)
		_chips.append(b)
	for m in MOVES.size():
		_moves.append(_button("move%d" % m, &"", MOVES[m], MOVES[m].to_lower(), func() -> void: _edit(session.orders.set_move.bind(m))))
	_along = _button("along", &"eye", "Look ahead", "along", func() -> void: _edit(session.orders.set_face.bind(Waypoint.ALONG)))
	_attack = _button("attack", &"sword", "Attack", "attack", _next_hold)
	_no_wait = _button("no_wait", &"", "No wait", "no_wait", func() -> void: _edit(session.orders.set_no_wait))
	_seconds = _button("seconds", &"clock", "1 s", "wait_seconds", _next_seconds)
	_clear = _button("wait_clear", &"clear", "Clear", "wait_clear", func() -> void: _edit(session.orders.set_wait_clear))
	for sig in Waypoint.SIGNALS:
		var b := _button("wait%d" % sig, SIGNAL_ICONS[sig], "Wait", "wait_signal", func() -> void: _edit(session.orders.set_wait_signal.bind(sig)))
		b.accent = Palette.SIGNALS[sig]
		_wait_signals.append(b)
	_remove = _button("remove", &"remove", "", "remove", func() -> void:
		session.orders.remove_waypoint(planner.hero, planner.waypoint)
		planner.clear())
	for n in ACTS.size():
		_acts.append(_button("act%d" % (n + 1), Icons.act_icon(n + 1), ACTS[n][1], ACTS[n][0], func() -> void: planner.door_act(_act_of(n))))
	for n in SWEEPS.size():
		_sweeps.append(_button("sweep%d" % n, StringName(SWEEPS[n][0]), SWEEPS[n][1], SWEEPS[n][0], _sweep.bind(n)))
	for n in 4:
		_powers.append(_button("power%d" % n, &"", "", "", _use_power.bind(n)))
	_bubble.font = font
	_bubble.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bubble.visible = false
	add_child(_bubble)


func _button(key: String, icon: StringName, words: String, help: String, act: Callable) -> PadButton:
	var b := PadButton.make(font, icon, words, help)
	b.pressed.connect(func() -> void:
		if not b.was_explained():
			act.call())
	b.explain.connect(func(topic: String) -> void:
		if topic.begins_with("card:"):
			var card := Card.find(topic.substr(5))
			say("%s. %s" % [card.name, card.text])
		else:
			explain(topic))
	add_child(b)
	_named[key] = b
	return b


func explain(topic: String) -> void:
	say(_help.get(topic, ""))


func say(text: String, seconds: float = 0.0) -> void:
	if text == "":
		return
	_bubble.text = text
	_bubble.visible = true
	_bubble_until = Time.get_ticks_msec() + int((seconds if seconds > 0.0 else Tuning.f("view", "hint_seconds")) * 1000.0)
	_place_bubble()


func is_saying() -> bool:
	return _bubble.visible


## Where a button is, or nothing if it isn't showing.
func rect_of(key: String) -> Rect2:
	var c := _named.get(key) as Control
	return Rect2(c.position, c.size) if c != null and c.is_visible_in_tree() else Rect2()


func hush() -> void:
	_bubble.visible = false


func _place_bubble() -> void:
	_bubble.say(_bubble.text, minf(free.size.x - 128.0, 320.0))
	var lift := 62.0 if _powers_shown > 0 and _screen.x < _screen.y or _down.visible or _box.visible else 0.0
	_bubble.position = Vector2(free.get_center().x - _bubble.size.x / 2.0, free.end.y - _bubble.size.y - 10.0 - lift)


## Changes the waypoint that is picked.
func _edit(change: Callable) -> void:
	if planner.hero >= 0 and planner.waypoint >= 0:
		change.call(planner.hero, planner.waypoint)


func _next_seconds() -> void:
	var w := _picked()
	if w == null:
		return
	var choices := Tuning.list("waits", "choices_ms")
	var ms := int(choices[0])
	if w.wait == Waypoint.SECONDS:
		for c: float in choices:
			if int(c) > w.wait_ms:
				ms = int(c)
				break
	session.orders.set_wait_ms(planner.hero, planner.waypoint, ms)


## Attack on sight, then hold for Sun, Moon, Star, and round again.
func _next_hold() -> void:
	var w := _picked()
	if w == null:
		return
	var plan := planner.plan_shown(planner.hero)
	var now := plan.hold_at(plan.index_of(planner.waypoint))
	var next := Waypoint.SUN if now < 0 else (now + 1 if now + 1 < Waypoint.SIGNALS else Waypoint.FREE)
	session.orders.set_hold(planner.hero, planner.waypoint, next)


func _sweep(kind: int) -> void:
	if planner.sweep(kind):
		say("Change any path you like, then press Go.")
	elif session.map.doors[planner.door].wall:
		say("Only a Barbarian with a Smash left can get through here.")
	else:
		say("There isn't a second door into that room.")


## The abilities of whoever is picked.
func _hand() -> Array[HeldCard]:
	var out: Array[HeldCard] = []
	if planner.hero >= 0 and planner.waypoint >= 0:
		return session.world.heroes[planner.hero].bar()
	return out


func _use_power(n: int) -> void:
	var hand := _hand()
	if n < hand.size():
		say(planner.use(hand[n].card))


func _picked() -> Waypoint:
	if planner.hero < 0 or planner.waypoint < 0:
		return null
	var plan := planner.plan_shown(planner.hero)
	var n := plan.index_of(planner.waypoint)
	return plan.nodes[n].wp if n >= 0 else null


func _mode_now() -> int:
	if session.is_over():
		return OVER
	if session.is_running():
		return PLAIN
	if planner.wants_loupe():
		return _mode
	if planner.door >= 0:
		return DOOR
	return WAYPOINT if _picked() != null else PLAIN


func update(screen: Vector2, safe: Vector4) -> void:
	var mode := _mode_now()
	var powers := _hand().size() if mode == WAYPOINT else 0
	if screen != _screen or safe != _safe or mode != _mode or powers != _powers_shown or (planner.waypoint == 0) != _on_hero:
		_on_hero = planner.waypoint == 0
		_powers_shown = powers
		_screen = screen
		_safe = safe
		_mode = mode
		_layout()
	if _bubble.visible and Time.get_ticks_msec() > _bubble_until:
		_bubble.visible = false
	_refresh()


func _layout() -> void:
	var row := Tuning.f("panel", "row_pt")
	var chip := Tuning.f("panel", "chip_pt")
	var gap := Tuning.f("panel", "gap_pt")
	var pad := Tuning.f("panel", "pad_pt")
	var small := pad * 2.0 + row * 2.0 + chip + gap * 2.0
	var wide := _screen.x > _screen.y
	# Upright, the options take the slider's place so the panel never grows over the map.
	var swap := _mode != PLAIN and not wide
	var tall := small + (row + gap if wide and _mode != PLAIN else 0.0)
	var box: Rect2
	if wide:
		var w := Tuning.f("panel", "landscape_width_pt")
		box = Rect2(_screen.x - _safe.y - w, _screen.y - _safe.z - tall, w, tall)
		_panel.position = Vector2(box.position.x, -20)
		_panel.size = Vector2(w + _safe.y + 20, _screen.y + 40)
		free = Rect2(_safe.w, _safe.x, box.position.x - _safe.w, _screen.y - _safe.x - _safe.z)
	else:
		box = Rect2(_safe.w, _screen.y - _safe.z - tall, _screen.x - _safe.w - _safe.y, tall)
		_panel.position = box.position
		_panel.size = box.size + Vector2(0, _safe.z + 20)
		free = Rect2(box.position.x, _safe.x, box.size.x, box.position.y - _safe.x)
	var x := box.position.x + pad
	var y := box.position.y + pad
	var w := box.size.x - pad * 2.0
	for key in _named:
		_named[key].visible = false
	if not swap and _mode != OVER:
		_slider.visible = true
		_slider.position = Vector2(x, y)
		_slider.size = Vector2(w, row)
		y += row + gap
	match _mode:
		WAYPOINT:
			_row([_moves[0], _moves[1], _moves[2], _along, _attack], Rect2(x, y, w, row), gap)
			y += row + gap
			_row([_no_wait, _seconds, _clear, _wait_signals[0], _wait_signals[1], _wait_signals[2], _remove if planner.waypoint != 0 else _sheet], Rect2(x, y, w, row), gap)
		DOOR:
			_row(_acts, Rect2(x, y, w, row), gap)
			y += row + gap
			_row(_sweeps, Rect2(x, y, w, row), gap)
		OVER:
			_row([_result], Rect2(x, y, w, row), gap)
			y += row + gap
			_row([_again, _next] if session.map.depth == 0 else [_again], Rect2(x, y, w, row), gap)
			if wide:
				y += row + gap
		_:
			_row(_signals, Rect2(x, y, w, row), gap)
	y += row + gap
	for n in _chips.size():
		_chips[n].visible = true
		_chips[n].position = Vector2(x + n * (chip + gap), y)
		_chips[n].size = Vector2(chip, chip)
	var used := _chips.size() * (chip + gap)
	_go.visible = true
	_go.position = Vector2(x + used, y)
	_go.size = Vector2(w - used, chip)
	_title.visible = true
	_title.position = free.position + Vector2(8, 8)
	_title.size = Vector2(148, 44)
	_map.visible = true
	_map.size = Vector2(44, 44)
	_map.position = Vector2(free.end.x - 52, free.position.y + 8)
	_down.size = Vector2(150, 54)
	_down.position = Vector2(free.get_center().x - 75, free.end.y - 64)
	_box.size = _down.size
	_box.position = _down.position
	# There is no going back on a real floor.
	if _mode != OVER and session.map.depth == 0:
		_again.visible = true
		_again.size = Vector2(44, 44)
		_again.position = Vector2(free.end.x - 102, free.position.y + 8)
	# Upright they float over the map, sideways there is room above the slider.
	for n in _powers_shown:
		var b := _powers[n]
		b.visible = true
		b.size = Vector2(66, 50) if not wide else Vector2((w - gap * 3.0) / 4.0, row)
		b.position = Vector2(free.end.x - 8 - (_powers_shown - n) * 72.0, free.end.y - 58) if not wide else Vector2(x + n * (b.size.x + gap), box.position.y - row + pad - gap)
	_undo.size = Vector2(50, 44)
	_undo.position = Vector2(free.position.x + 8, free.end.y - 52)
	_place_bubble()


func _row(buttons: Array, box: Rect2, gap: float) -> void:
	var w := (box.size.x - gap * (buttons.size() - 1)) / buttons.size()
	for n in buttons.size():
		var b: PadButton = buttons[n]
		b.visible = true
		b.position = box.position + Vector2(n * (w + gap), 0)
		b.size = Vector2(w, box.size.y)


func _refresh() -> void:
	var running := session.is_running()
	var world := session.world
	_go.icon_name = &"pause" if running else (&"clock" if session.would_hold() else &"go")
	_go.label = "Pause" if running else ("Hold here" if session.would_hold() else "Go")
	_go.fill = Palette.PAUSE if running else Palette.GO
	_go.accent = Palette.INK
	_go.disabled = session.is_over() or (not running and world.is_settled() and not session.would_hold())
	_undo.visible = not running and not session.is_over() and session.orders.can_undo()
	for b: PadButton in [_undo, _map, _again, _title]:
		b.fill = Palette.PANEL
	if _mode == OVER:
		_again.fill = Palette.BUTTON
	_box.visible = _mode == PLAIN and not running and world.waiting_box() >= 0
	_down.visible = _mode == PLAIN and not running and world.can_go_down() and not _box.visible
	for sig in Waypoint.SIGNALS:
		var now := world.waiting_for(sig)
		var all := world.needing(sig)
		_signals[sig].disabled = now == 0
		_signals[sig].pulse = now > 0 and now == all
		# Charges on doors go off with the signal too, but the number is how many people are ready.
		var charges := world.door_charge.count(sig)
		_signals[sig].note = "%d/%d" % [now - charges, all - charges] if all > charges else ""
	for n in _chips.size():
		_chips[n].picked = planner.hero == n
		_chips[n].disabled = not world.heroes[n].is_alive()
	if _mode == WAYPOINT:
		_refresh_waypoint()
	elif _mode == DOOR:
		_refresh_door()
	elif _mode == OVER:
		var won := session.state == Session.CLEARED or session.state == Session.WON
		var lost := world.heroes.size() - world.heroes_left()
		_result.label = "Everyone is dead" if not won else "Clear in %.1f s. %s" % [world.tick * Tuning.shared().step_ms / 1000.0, "Nobody hurt!" if session.hits_taken == 0 else ("%d dead." % lost if lost > 0 else "%d hit%s taken." % [session.hits_taken, "" if session.hits_taken == 1 else "s"])]
		_result.fill = Palette.PANEL
		_again.label = "Again"
		if session.map.depth > 0:
			_result.label = "You did it! The dungeon is yours." if won else "Everyone is dead. You reached floor %d." % session.map.depth
			_again.label = "New run"
	if _mode != OVER:
		_again.label = ""
	for key in _named:
		if _named[key].visible and _named[key] is PadButton:
			(_named[key] as PadButton).freshen()
	_slider.show_plan(planner.preview, planner.scrub)


func _refresh_waypoint() -> void:
	var w := _picked()
	if w == null:
		return
	var plan := planner.plan_shown(planner.hero)
	var at := plan.index_of(planner.waypoint)
	var move := plan.move_at(at)
	for m in _moves.size():
		_moves[m].picked = move == m and w.move != Waypoint.SAME
		_moves[m].carried = move == m and w.move == Waypoint.SAME
	var face := plan.face_at(at)
	_along.picked = face == Waypoint.ALONG and w.face != Waypoint.SAME
	_along.carried = face == Waypoint.ALONG and w.face == Waypoint.SAME
	var hold := plan.hold_at(at)
	_attack.icon_name = &"sword" if hold < 0 else SIGNAL_ICONS[hold]
	_attack.label = "Attack" if hold < 0 else "Hold fire"
	_attack.accent = Palette.PAPER if hold < 0 else Palette.SIGNALS[hold]
	_attack.carried = w.hold == Waypoint.SAME
	_no_wait.picked = w.wait == Waypoint.NO_WAIT
	_clear.picked = w.wait == Waypoint.CLEAR
	_seconds.picked = w.wait == Waypoint.SECONDS
	_seconds.label = "%s s" % PathLayer.seconds(w.wait_ms if w.wait == Waypoint.SECONDS else int(Tuning.list("waits", "choices_ms")[0]))
	for sig in Waypoint.SIGNALS:
		_wait_signals[sig].picked = w.wait == Waypoint.SIGNAL and w.sig == sig
	_remove.disabled = planner.waypoint == 0
	var hand := _hand()
	for n in mini(hand.size(), _powers.size()):
		var card := hand[n].card
		var on := w.act == Waypoint.CAST and w.card == card.id
		var left := session.orders.uses_to_plan(planner.hero, card.id)
		_powers[n].icon_name = card.icon
		_powers[n].label = card.short
		_powers[n].topic = "card:" + card.id
		_powers[n].accent = Palette.POWERS.get(String(card.icon), Palette.PAPER)
		_powers[n].picked = on
		_powers[n].disabled = left <= 0 and not on
		_powers[n].note = str(left)
		_powers[n].fill = Palette.PANEL if _screen.x < _screen.y else Palette.BUTTON


## A locked door can only be opened quietly by picking it.
## Against a thin wall the kick turns into a Smash.
func _act_of(n: int) -> int:
	if n + 1 == Waypoint.KICK and planner.door >= 0 and session.map.doors[planner.door].wall:
		return Waypoint.SMASH
	return Waypoint.PICK if n + 1 == Waypoint.OPEN and planner.door >= 0 and session.world.door_locked[planner.door] == 1 else n + 1


func _refresh_door() -> void:
	var w := planner.door_waypoint()
	var open := session.world.door_open[planner.door] == 1
	var d := session.map.doors[planner.door]
	var hero := session.world.heroes[planner.hero]
	var locked := session.world.door_locked[planner.door] == 1
	for n in _acts.size():
		var act := _act_of(n)
		var on := w != null and w.act == act
		_acts[n].picked = on
		_acts[n].disabled = open or not session.world.can_do(hero, d, act)
		_acts[n].label = ACTS[n][1]
		if n + 1 == Waypoint.OPEN:
			_acts[n].label = "Pick lock" if locked else "Open"
			_acts[n].icon_name = Icons.act_icon(act)
			_acts[n].topic = "pick" if locked else "open"
		if n + 1 == Waypoint.KICK:
			_acts[n].label = "Smash" if d.wall else "Kick"
			_acts[n].icon_name = Icons.act_icon(act)
			_acts[n].topic = "smash" if d.wall else "kick"
		if n + 1 == Waypoint.PEEK and on:
			_acts[n].label = "%s s" % PathLayer.seconds(w.act_ms)
		if n + 1 == Waypoint.BLAST:
			_acts[n].label = "On " + SIGNAL_NAMES[w.act_sig] if on else "Blast"
	for b in _sweeps:
		b.disabled = false


func _chip_key(n: int) -> Array:
	var hero := session.world.heroes[n]
	return [hero.health, hero.max_health(), hero.is_alive(), hero.waiting_sig(), hero.plan.has_path(), hero.tint, hero.title, session.world.monsters.is_empty()]


func _paint_chip(b: PadButton, _ink: Color, n: int) -> void:
	var hero := session.world.heroes[n]
	var fight := not session.world.monsters.is_empty()
	var c := b.size / 2.0 - Vector2(0, 5 if fight else 0)
	var fade := 1.0 if hero.is_alive() else 0.35
	if hero.title == "":
		b.draw_circle(c, 18.0, Color(Palette.INK, fade))
		b.draw_circle(c, 16.0, Color(Palette.hero(n), fade))
		b.draw_colored_polygon(Icons.hero_mark(n, c, 9.5), Color(Palette.PAPER, fade))
	else:
		var mood := Face.GONE if not hero.is_alive() else (Face.SAD if hero.health <= 1 else Face.CALM)
		Face.draw(b, hero, c + Vector2(0, 1), 17.0, mood, fade)
	if fight:
		var most := hero.max_health()
		var wide := minf(6.0, (b.size.x - 10.0) / most)
		for k in most:
			b.draw_rect(Rect2(b.size.x / 2.0 + (k - most / 2.0) * wide, b.size.y - 10.0, wide - 1.5, 5.0), Palette.HEALTH if k < hero.health else Palette.EMPTY)
	if not hero.is_alive():
		b.draw_line(c - Vector2(12, 12), c + Vector2(12, 12), Palette.DANGER, 4.0)
		b.draw_line(c + Vector2(-12, 12), c + Vector2(12, -12), Palette.DANGER, 4.0)
		return
	var sig := hero.waiting_sig()
	if sig >= 0:
		b.draw_circle(Vector2(b.size.x - 11, 11), 10.0, Palette.INK)
		Icons.signal_icon(b, sig, Vector2(b.size.x - 11, 11), 7.5, Palette.SIGNALS[sig])
	elif hero.plan.has_path():
		b.draw_circle(Vector2(b.size.x - 10, 10), 6.0, Palette.INK)
		b.draw_circle(Vector2(b.size.x - 10, 10), 4.0, Palette.GO)


## Where every button is, for the browser test.
func places() -> Dictionary:
	var out := {}
	for key in _named:
		if _named[key].visible:
			var r := _named[key].get_global_rect()
			out[key] = [r.position.x, r.position.y, r.size.x, r.size.y]
	return out
