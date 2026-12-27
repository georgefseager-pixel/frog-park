class_name Cover
extends CanvasLayer
## A screen that covers the game until it's dealt with.

var font: Font
var back := Control.new()
var screen: Vector2
## Notch and edges: top, right, bottom, left.
var safe: Vector4


func start(f: Font, size: Vector2, edges: Vector4) -> void:
	layer = 9
	font = f
	screen = size
	safe = edges
	back.size = size
	back.mouse_filter = Control.MOUSE_FILTER_STOP
	back.draw.connect(_paint)
	add_child(back)


func _paint() -> void:
	pass


func is_wide() -> bool:
	return screen.x > screen.y


## The part of the screen with no notch in it.
func room() -> Rect2:
	return Rect2(safe.w + 12.0, safe.x + 12.0, screen.x - safe.w - safe.y - 24.0, screen.y - safe.x - safe.z - 24.0)


func button(key: String, words: String, act: Callable, main: bool = false) -> PadButton:
	var b := PadButton.make(font, &"", words, "")
	b.name = key
	if main:
		b.fill = Palette.GO
		b.accent = Palette.INK
	b.pressed.connect(act)
	back.add_child(b)
	return b


func write(words: String, at: Vector2, size: int, color: Color = Palette.PAPER, wide: float = -1.0, lined: int = HORIZONTAL_ALIGNMENT_LEFT) -> void:
	back.draw_string(font, at, words, lined, wide, size, color)


## Where the buttons are, for the browser test.
func places() -> Dictionary:
	var out := {}
	for b: Control in back.get_children():
		if b is PadButton and b.is_visible_in_tree() and not (b as PadButton).disabled and not b.is_queued_for_deletion():
			out[String(b.name)] = [b.position.x, b.position.y, b.size.x, b.size.y]
	return out
