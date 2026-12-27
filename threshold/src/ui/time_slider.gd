class_name TimeSlider
extends Control
## Moves the ghosts along the plan. Marks show doors opening and signals.

signal moved(tick: float)
signal explain(topic: String)

const EDGE := 20.0
const CLOCK := 52.0

var preview: Preview
var tick := 0.0
var font: Font
var _held := false


func _gui_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		_held = (event as InputEventScreenTouch).pressed
		if _held:
			_go_to((event as InputEventScreenTouch).position.x)
		accept_event()
	elif event is InputEventScreenDrag and _held:
		_go_to((event as InputEventScreenDrag).position.x)
		accept_event()


func _go_to(x: float) -> void:
	if preview == null or preview.ticks == 0:
		explain.emit("slider")
		return
	tick = clampf((x - EDGE) / _track(), 0.0, 1.0) * preview.ticks
	moved.emit(tick)
	queue_redraw()


func _track() -> float:
	return size.x - EDGE * 2.0 - CLOCK


func show_plan(p: Preview, at: float) -> void:
	if p != preview or at != tick:
		preview = p
		tick = at
		queue_redraw()


func _draw() -> void:
	var y := size.y / 2.0 + 4.0
	var wide := _track()
	var on := preview != null and preview.ticks > 0
	draw_line(Vector2(EDGE, y), Vector2(EDGE + wide, y), Palette.BUTTON, 8.0)
	draw_circle(Vector2(EDGE, y), 4.0, Palette.BUTTON)
	draw_circle(Vector2(EDGE + wide, y), 4.0, Palette.BUTTON)
	if not on:
		return
	var knob := EDGE + wide * tick / preview.ticks
	draw_line(Vector2(EDGE, y), Vector2(knob, y), Palette.PAPER, 8.0)
	for e in preview.events:
		var x: float = EDGE + wide * int(e["tick"]) / preview.ticks
		if e["kind"] == Preview.SIGNAL:
			draw_line(Vector2(x, y - 10), Vector2(x, y + 4), Palette.SIGNALS[e["id"]], 2.0)
			Icons.signal_icon(self, e["id"], Vector2(x, y - 17), 7.0, Palette.SIGNALS[e["id"]])
		elif e["kind"] == Preview.CAST:
			draw_circle(Vector2(x, y), 9.0, Palette.INK)
			Icons.draw_named(self, Card.find(e["card"]).icon, Vector2(x, y), 6.0, Palette.hero(e["hero"]))
		else:
			draw_rect(Rect2(x - 3.0, y - 8.0, 6.0, 16.0), Palette.INK)
			draw_rect(Rect2(x - 2.0, y - 7.0, 4.0, 14.0), Palette.hero(e["hero"]))
	draw_circle(Vector2(knob, y), 13.0, Palette.INK)
	draw_circle(Vector2(knob, y), 11.0, Palette.PAPER)
	var clock := (tick if tick > 0.0 else float(preview.ticks)) * Tuning.shared().step_ms / 1000.0
	Icons.text(self, font, Vector2(size.x - CLOCK / 2.0, y), "%.1f s" % clock, 14, Palette.PAPER if tick > 0.0 else Color(Palette.PAPER, 0.5))
