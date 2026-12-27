class_name CardFace
extends Control
## One card, drawn big: picture, name, what kind it is and what it does.

var font: Font
var card: Card
## How many they would have.
var copies: int = 1
## 0 to 1 while it jumps out of the box.
var grown: float = 1.0


func show_card(c: Card, how_many: int = 1) -> void:
	card = c
	copies = how_many
	queue_redraw()


static func color_of(c: Card) -> Color:
	return Palette.RARITY.get(c.rarity, Palette.STEEL)


static func ink_of(c: Card) -> Color:
	return Palette.POWERS.get(String(c.icon), Palette.PAPER)


static func kind_of(c: Card) -> String:
	var words := {"ability": "Ability", "passive": "Always on", "gear": "Gear", "upgrade": "Learned"}[c.type] as String
	if c.is_ability():
		words += ", %s a %s" % [["", "once", "twice"][c.uses] if c.uses < 3 else "%d times" % c.uses, c.per]
	return words if c.rarity == "" else "%s. %s" % [c.rarity.capitalize(), words]


func _draw() -> void:
	if card == null or grown <= 0.0:
		return
	var tone := color_of(card)
	draw_set_transform(size / 2.0 * (1.0 - grown), 0.0, Vector2.ONE * grown)
	var box := StyleBoxFlat.new()
	box.bg_color = Palette.PANEL.lerp(tone, 0.16)
	box.border_color = tone
	box.set_border_width_all(4)
	box.set_corner_radius_all(18)
	box.shadow_color = Color(tone, 0.35)
	box.shadow_size = 14
	draw_style_box(box, Rect2(Vector2.ZERO, size))
	var flat := size.x > size.y * 1.3
	var r := minf(size.x * 0.16, size.y * 0.19)
	var c := Vector2(r + 28.0, size.y / 2.0) if flat else Vector2(size.x / 2.0, r + 30.0)
	draw_circle(c, r * 1.35, Palette.INK)
	draw_circle(c, r * 1.35 - 4.0, tone.darkened(0.55))
	Icons.draw_named(self, card.icon, c, r * 0.8, ink_of(card))
	var x := c.x + r * 1.35 + 14.0 if flat else 16.0
	var wide := size.x - x - 16.0
	var y := size.y * 0.24 if flat else c.y + r * 1.35 + 30.0
	var lined := HORIZONTAL_ALIGNMENT_LEFT if flat else HORIZONTAL_ALIGNMENT_CENTER
	var big := 24
	while big > 14 and font.get_string_size(_title(), HORIZONTAL_ALIGNMENT_LEFT, -1, big).x > wide:
		big -= 1
	draw_string(font, Vector2(x, y), _title(), lined, wide, big, Palette.PAPER)
	draw_string(font, Vector2(x, y + 19.0), kind_of(card), lined, wide, 12, tone.lightened(0.25))
	var small := 15
	while small > 12 and font.get_multiline_string_size(card.text, lined, wide, small).y > size.y - y - 50.0:
		small -= 1
	draw_multiline_string(font, Vector2(x, y + 43.0), card.text, lined, wide, small, -1, Palette.PAPER)
	if copies > 1 and card.more != "":
		var tall := font.get_multiline_string_size(card.text, lined, wide, small).y
		draw_multiline_string(font, Vector2(x, y + 50.0 + tall), "Stronger: " + card.more, lined, wide, 13, 2, Palette.GO)
	draw_set_transform(Vector2.ZERO)


func _title() -> String:
	return card.name + (" x%d" % copies if copies > 1 else "")
