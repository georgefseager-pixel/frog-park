class_name MapTouch
extends Control
## Turns raw touches on the map into taps, drags, pinches and holds.

signal tapped(p: Vector2)
signal touched(p: Vector2)
signal let_go
signal held(p: Vector2)
signal hold_over
signal drag_began(from: Vector2, now: Vector2)
signal dragged(now: Vector2, by: Vector2)
signal drag_ended
signal drag_dropped
signal pinched(centre: Vector2, factor: float, by: Vector2)

## Without this, a finger that rests a moment before it moves is still a drag.
var can_hold := true

var _down: Dictionary[int, Vector2] = {}
var _start := Vector2.ZERO
var _start_ms := 0
var _dragging := false
var _holding := false
var _spent := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP


func _process(_delta: float) -> void:
	if can_hold and _down.size() == 1 and not _dragging and not _spent and not _holding:
		if Time.get_ticks_msec() - _start_ms > Tuning.i("touch", "hold_ms"):
			_holding = true
			held.emit(_start)


func _gui_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		var touch := event as InputEventScreenTouch
		if touch.pressed:
			_press(touch.index, touch.position)
		else:
			_release(touch.index, touch.canceled)
		accept_event()
	elif event is InputEventScreenDrag:
		var move := event as InputEventScreenDrag
		_move(move.index, move.position)
		accept_event()
	elif event is InputEventMouseButton and (event as InputEventMouseButton).pressed:
		var button := event as InputEventMouseButton
		if button.button_index == MOUSE_BUTTON_WHEEL_UP:
			pinched.emit(button.position, 1.1, Vector2.ZERO)
		elif button.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			pinched.emit(button.position, 1.0 / 1.1, Vector2.ZERO)


func _press(index: int, p: Vector2) -> void:
	_down[index] = p
	if _down.size() == 1:
		_start = p
		_start_ms = Time.get_ticks_msec()
		_dragging = false
		_holding = false
		_spent = false
		touched.emit(p)
		return
	let_go.emit()
	# A second finger always means the map, not the plan.
	if _dragging:
		drag_dropped.emit()
	if _holding:
		hold_over.emit()
	_dragging = false
	_holding = false
	_spent = true


func _release(index: int, cancelled: bool) -> void:
	if not _down.has(index):
		return
	_down.erase(index)
	if not _down.is_empty():
		return
	let_go.emit()
	if _holding:
		hold_over.emit()
	elif _dragging:
		if cancelled:
			drag_dropped.emit()
		else:
			drag_ended.emit()
	elif not _spent and not cancelled:
		tapped.emit(_start)
	_dragging = false
	_holding = false


func _move(index: int, p: Vector2) -> void:
	if not _down.has(index):
		return
	var was := _down[index]
	if _down.size() >= 2:
		var other := Vector2.ZERO
		for k: int in _down:
			if k != index:
				other = _down[k]
				break
		_down[index] = p
		var before := maxf(was.distance_to(other), 1.0)
		pinched.emit((p + other) / 2.0, p.distance_to(other) / before, (p - was) / 2.0)
		return
	_down[index] = p
	if _spent or _holding:
		return
	if not _dragging:
		if p.distance_to(_start) < Tuning.f("touch", "slop_pt"):
			return
		_dragging = true
		drag_began.emit(_start, p)
		return
	dragged.emit(p, p - was)
