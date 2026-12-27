class_name RaidEnd
extends Cover
## How it went. Then the chest, or another go.

signal onward
signal again

var _won: bool
var _title: String
var _facts: Array[String] = []
var _session: RaidSession


func setup(r: Raid, f: Font, size: Vector2, edges: Vector4) -> void:
	_session = r.session
	_won = r.session.state == Session.CLEARED
	var w := r.session.world
	_title = "The building is yours" if _won else "Nobody made it out"
	var seconds := w.tick * Tuning.shared().step_ms / 1000
	var dead := w.heroes.size() - w.heroes_left()
	if _won:
		_facts.append("Everybody walked out." if dead == 0 else "%d of your team died." % dead)
		_facts.append("Nobody was even hit." if r.session.hits_taken == 0 else "Hit %d time%s." % [r.session.hits_taken, "" if r.session.hits_taken == 1 else "s"])
	else:
		_facts.append("%d of %d rooms were safe." % [r.session.rooms_clear(), r.session.rooms()])
		_facts.append("%d guard%s left." % [w.monsters_left(), "" if w.monsters_left() == 1 else "s"])
	_facts.append("%d:%02d on the clock." % [seconds / 60, seconds % 60])
	start(f, size, edges)
	var wide := minf(screen.x - 48.0, 300.0)
	var low := screen.y - safe.z - 20.0
	var main := button("onward", "Open the chest" if _won else "Try again", func() -> void:
		queue_free()
		if _won:
			onward.emit()
		else:
			again.emit(), true)
	main.size = Vector2(wide, 58.0)
	main.position = Vector2((screen.x - wide) / 2.0, low - 58.0)
	if _won:
		var other := button("again", "Do it again, cleaner", func() -> void: again.emit())
		other.size = Vector2(wide, 46.0)
		other.position = main.position - Vector2(0, 54.0)


func _paint() -> void:
	back.draw_rect(Rect2(Vector2.ZERO, screen), Color(Palette.INK, 0.86))
	var y := maxf(screen.y * 0.2, safe.x + 40.0)
	write(_title, Vector2(0, y), 26, Palette.PAUSE if _won else Palette.DANGER, screen.x, HORIZONTAL_ALIGNMENT_CENTER)
	var gap := minf(78.0, screen.x / 5.0)
	for h in _session.world.heroes:
		var c := Vector2(screen.x / 2.0 + (h.index - 1.5) * gap, y + 62.0)
		Face.draw(back, h, c, 26.0, Face.GONE if not h.is_alive() else Face.HAPPY, 1.0 if h.is_alive() else 0.4)
		write(h.called(), Vector2(c.x - gap / 2.0, c.y + 46.0), 12, Palette.PAPER if h.is_alive() else Palette.DANGER, gap, HORIZONTAL_ALIGNMENT_CENTER)
	for k in _facts.size():
		write(_facts[k], Vector2(0, y + 150.0 + k * 26.0), 16, Palette.PAPER, screen.x, HORIZONTAL_ALIGNMENT_CENTER)
