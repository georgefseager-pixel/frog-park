class_name RaidMenu
extends Cover
## Carry on, start again, or change who's on guard. And the sound.

signal again
signal fresh

var _sure := false
var _build: String


func setup(f: Font, size: Vector2, edges: Vector4, build: String) -> void:
	_build = build
	start(f, size, edges)
	var wide := minf(screen.x - 48.0, 300.0)
	var x := (screen.x - wide) / 2.0
	var y := maxf((screen.y - 330.0) / 2.0, safe.x + 50.0)
	var rows: Array = [["on", "Carry on", _close, true], ["again", "Start this raid again", func() -> void:
		again.emit(), false], ["fresh", "New team, new guards", _ask, false]]
	for row: Array in rows:
		var b := button(row[0], row[1], row[2], row[3])
		b.position = Vector2(x, y)
		b.size = Vector2(wide, 52.0)
		y += 60.0
	_switch("sound", "Sound", Rect2(x, y + 8.0, wide / 2.0 - 4.0, 48.0), func() -> bool: return Sounds.sound_on, Sounds.set_sound)
	_switch("music", "Music", Rect2(x + wide / 2.0 + 4.0, y + 8.0, wide / 2.0 - 4.0, 48.0), func() -> bool: return Sounds.music_on, Sounds.set_music)


func _close() -> void:
	queue_free()


## This throws away what the team has found, so it takes two taps.
func _ask() -> void:
	if _sure:
		fresh.emit()
		return
	_sure = true
	var b := back.get_node("fresh") as PadButton
	b.label = "Sure? Tap again"
	b.fill = Palette.DANGER
	b.queue_redraw()


func _switch(key: String, what: String, box: Rect2, is_on: Callable, turn: Callable) -> void:
	var b := button(key, "", func() -> void: pass)
	b.position = box.position
	b.size = box.size
	var show_it := func() -> void:
		b.label = "%s %s" % [what, "on" if is_on.call() else "off"]
		b.accent = Palette.PAPER if is_on.call() else Color(Palette.PAPER, 0.45)
		b.queue_redraw()
	b.pressed.connect(func() -> void:
		turn.call(not is_on.call())
		show_it.call())
	show_it.call()


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Color(Palette.INK, 0.92))
	write("Threshold", Vector2(0, maxf((screen.y - 330.0) / 2.0, safe.x + 50.0) - 22.0), 24, Palette.PAPER, screen.x, HORIZONTAL_ALIGNMENT_CENTER)
	write("build " + _build, Vector2(0, screen.y - safe.z - 12.0), 11, Color(Palette.PAPER, 0.5), screen.x, HORIZONTAL_ALIGNMENT_CENTER)
