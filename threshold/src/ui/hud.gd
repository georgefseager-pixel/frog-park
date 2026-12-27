class_name Hud
extends CanvasLayer
## The panel and the few things over the map. Lays itself out for either way up.

signal go_pressed
signal undo_pressed
signal map_pressed
signal signal_pressed(sig: int)
signal chip_pressed(hero: int)
signal scrubbed(tick: float)

const MOVES: Array[String] = ["Creep", "Walk", "Run"]
const SIGNAL_NAMES: Array[String] = ["Sun", "Moon", "Star"]

var font: Font
var session: Session
var planner: Planner
## The part of the screen you can see the map through.
var free := Rect2()

var _help: Dictionary
var _panel := Panel.new()
var _title := Label.new()
var _bubble := Bubble.new()
var _words_until := 0
var _slider := TimeSlider.new()
var _go: PadButton
var _undo: PadButton
var _map: PadButton
var _signals: Array[PadButton] = []
var _chips: Array[PadButton] = []
var _moves: Array[PadButton] = []
var _along: PadButton
var _no_wait: PadButton
var _seconds: PadButton
var _wait_signals: Array[PadButton] = []
var _remove: PadButton
var _options := false
var _slider_hidden := false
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
	_title.text = "Floor 1\nbuild %s" % build
	_title.add_theme_font_override("font", font)
	_title.add_theme_font_size_override("font_size", 13)
	_title.add_theme_color_override("font_color", Palette.PAPER)
	_title.add_theme_color_override("font_outline_color", Palette.INK)
	_title.add_theme_constant_override("outline_size", 5)
	_title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_title)
	_bubble.font = font
	_bubble.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bubble.visible = false
	add_child(_bubble)
	_slider.font = font
	_slider.moved.connect(func(t: float) -> void: scrubbed.emit(t))
	_slider.explain.connect(func(topic: String) -> void: explain(topic))
	add_child(_slider)
	_go = _button(&"go", "Go", "go", func() -> void: go_pressed.emit())
	_undo = _button(&"undo", "", "undo", func() -> void: undo_pressed.emit())
	_map = _button(&"map", "", "map", func() -> void: map_pressed.emit())
	for sig in Waypoint.SIGNALS:
		var b := _button([&"sun", &"moon", &"star"][sig], SIGNAL_NAMES[sig], "signal", func() -> void: signal_pressed.emit(sig))
		b.accent = Palette.SIGNALS[sig]
		_signals.append(b)
	for n in session.world.heroes.size():
		var b := _button(&"", "", "chip", func() -> void: chip_pressed.emit(n))
		b.painter = _paint_chip.bind(n)
		_chips.append(b)
	for m in MOVES.size():
		_moves.append(_button(&"", MOVES[m], MOVES[m].to_lower(), func() -> void: _edit(session.orders.set_move.bind(m))))
	_along = _button(&"eye", "Look ahead", "along", func() -> void: _edit(session.orders.set_face.bind(Waypoint.ALONG)))
	_no_wait = _button(&"", "No wait", "no_wait", func() -> void: _edit(session.orders.set_no_wait))
	_seconds = _button(&"clock", "1 s", "wait_seconds", _next_seconds)
	for sig in Waypoint.SIGNALS:
		var b := _button([&"sun", &"moon", &"star"][sig], "Wait", "wait_signal", func() -> void: _edit(session.orders.set_wait_signal.bind(sig)))
		b.accent = Palette.SIGNALS[sig]
		_wait_signals.append(b)
	_remove = _button(&"remove", "", "remove", func() -> void:
		session.orders.remove_waypoint(planner.hero, planner.waypoint)
		planner.clear())


func _button(icon: StringName, words: String, help: String, act: Callable) -> PadButton:
	var b := PadButton.make(font, icon, words, help)
	b.pressed.connect(func() -> void:
		if not b.was_explained():
			act.call())
	b.explain.connect(explain)
	add_child(b)
	return b


func explain(topic: String) -> void:
	say(_help.get(topic, ""))


func say(text: String, seconds: float = 0.0) -> void:
	if text == "":
		return
	_bubble.text = text
	_bubble.visible = true
	_words_until = Time.get_ticks_msec() + int((seconds if seconds > 0.0 else Tuning.f("view", "hint_seconds")) * 1000.0)
	_place_bubble()


func hush() -> void:
	_bubble.visible = false


func _place_bubble() -> void:
	_bubble.say(_bubble.text, minf(free.size.x - 128.0, 320.0))
	_bubble.position = Vector2(free.get_center().x - _bubble.size.x / 2.0, free.end.y - _bubble.size.y - 10.0)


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


func _picked() -> Waypoint:
	if planner.hero < 0 or planner.waypoint < 0:
		return null
	var plan := planner.plan_shown(planner.hero)
	var n := plan.index_of(planner.waypoint)
	return plan.nodes[n].wp if n >= 0 else null


func update(screen: Vector2, safe: Vector4) -> void:
	var options := _picked() != null and not session.is_running()
	if planner.wants_loupe():
		options = _options
	if screen != _screen or safe != _safe or options != _options:
		_screen = screen
		_safe = safe
		_options = options
		_layout()
	if _bubble.visible and Time.get_ticks_msec() > _words_until:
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
	var tall := small + (row + gap if wide and _options else 0.0)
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
	_slider.position = Vector2(x, y)
	_slider.size = Vector2(w, row)
	_slider_hidden = _options and not wide
	if not _slider_hidden:
		y += row + gap
	for b: PadButton in _signals:
		b.visible = not _options
	var first: Array[PadButton] = [_moves[0], _moves[1], _moves[2], _along]
	var second: Array[PadButton] = [_no_wait, _seconds, _wait_signals[0], _wait_signals[1], _wait_signals[2], _remove]
	for b: PadButton in first + second:
		b.visible = _options
	if _options:
		_row(first, Rect2(x, y, w, row), gap)
		y += row + gap
		_row(second, Rect2(x, y, w, row), gap)
	else:
		_row(_signals, Rect2(x, y, w, row), gap)
	y += row + gap
	for n in _chips.size():
		_chips[n].position = Vector2(x + n * (chip + gap), y)
		_chips[n].size = Vector2(chip, chip)
	var used := _chips.size() * (chip + gap)
	_go.position = Vector2(x + used, y)
	_go.size = Vector2(w - used, chip)
	_title.position = free.position + Vector2(10, 6)
	_map.size = Vector2(44, 44)
	_map.position = Vector2(free.end.x - 52, free.position.y + 8)
	_undo.size = Vector2(50, 44)
	_undo.position = Vector2(free.position.x + 8, free.end.y - 52)
	_place_bubble()


func _row(buttons: Array[PadButton], box: Rect2, gap: float) -> void:
	var w := (box.size.x - gap * (buttons.size() - 1)) / buttons.size()
	for n in buttons.size():
		buttons[n].position = box.position + Vector2(n * (w + gap), 0)
		buttons[n].size = Vector2(w, box.size.y)


func _refresh() -> void:
	var running := session.is_running()
	var world := session.world
	_go.icon_name = &"pause" if running else &"go"
	_go.label = "Pause" if running else "Go"
	_go.fill = Palette.PAUSE if running else Palette.GO
	_go.accent = Palette.INK
	_go.disabled = not running and world.is_settled()
	_undo.visible = not running and session.orders.can_undo()
	_undo.fill = Palette.PANEL
	_map.fill = Palette.PANEL
	_slider.visible = not running and not _slider_hidden
	for sig in Waypoint.SIGNALS:
		var now := world.waiting_for(sig)
		var all := 0
		for hero in world.heroes:
			all += 1 if hero.plan.waits_for(sig) else 0
		_signals[sig].disabled = now == 0
		_signals[sig].pulse = now > 0 and now == all
		_signals[sig].note = "%d/%d" % [now, all] if all > 0 else ""
	for n in _chips.size():
		_chips[n].picked = planner.hero == n
	var w := _picked()
	if w != null and _options:
		_remove.disabled = planner.waypoint == 0
		var plan := planner.plan_shown(planner.hero)
		var at := plan.index_of(planner.waypoint)
		var move := plan.move_at(at)
		for m in _moves.size():
			_moves[m].picked = move == m and w.move != Waypoint.SAME
			_moves[m].carried = move == m and w.move == Waypoint.SAME
		var face := plan.face_at(at)
		_along.picked = face == Waypoint.ALONG and w.face != Waypoint.SAME
		_along.carried = face == Waypoint.ALONG and w.face == Waypoint.SAME
		_no_wait.picked = w.wait == Waypoint.NO_WAIT
		_seconds.picked = w.wait == Waypoint.SECONDS
		_seconds.label = "%s s" % PathLayer.seconds(w.wait_ms if w.wait == Waypoint.SECONDS else int(Tuning.list("waits", "choices_ms")[0]))
		for sig in Waypoint.SIGNALS:
			_wait_signals[sig].picked = w.wait == Waypoint.SIGNAL and w.sig == sig
	for b: PadButton in [_go, _undo, _map, _along, _no_wait, _seconds, _remove] + _signals + _chips + _moves + _wait_signals:
		if b.visible:
			b.queue_redraw()
	_slider.show_plan(planner.preview, planner.scrub)


func _paint_chip(b: PadButton, _ink: Color, n: int) -> void:
	var c := b.size / 2.0
	var hero := session.world.heroes[n]
	b.draw_circle(c, 20.0, Palette.INK)
	b.draw_circle(c, 18.0, Palette.hero(n))
	b.draw_colored_polygon(Icons.hero_shape(n, c, 10.5), Palette.PAPER)
	if hero.is_waiting_for_signal():
		var sig := hero.plan.start().sig
		b.draw_circle(Vector2(b.size.x - 11, 11), 10.0, Palette.INK)
		Icons.signal_icon(b, sig, Vector2(b.size.x - 11, 11), 7.5, Palette.SIGNALS[sig])
	elif hero.plan.has_path():
		b.draw_circle(Vector2(b.size.x - 10, 10), 6.0, Palette.INK)
		b.draw_circle(Vector2(b.size.x - 10, 10), 4.0, Palette.GO)


## Where every button is, for the browser test.
func places() -> Dictionary:
	var out := {}
	var named := {"go": _go, "undo": _undo, "map": _map, "along": _along, "no_wait": _no_wait, "seconds": _seconds, "remove": _remove, "slider": _slider}
	for sig in Waypoint.SIGNALS:
		named["signal%d" % sig] = _signals[sig]
		named["wait%d" % sig] = _wait_signals[sig]
		named["move%d" % sig] = _moves[sig]
	for n in _chips.size():
		named["chip%d" % n] = _chips[n]
	for key: String in named:
		var c: Control = named[key]
		if c.visible:
			var r := c.get_global_rect()
			out[key] = [r.position.x, r.position.y, r.size.x, r.size.y]
	return out
