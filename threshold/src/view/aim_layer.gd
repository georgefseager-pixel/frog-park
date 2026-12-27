class_name AimLayer
extends Node2D
## Where planned spells will land, and who will be standing in the way.

const CM := MapCamera.CM

var _view: WorldView
var _key: Array = []


func setup(view: WorldView) -> void:
	_view = view


func update() -> void:
	var key: Array = [_view.planner.look_version(), _view.cam.pt_per_m, _view.session.is_running()]
	if key != _key:
		_key = key
		queue_redraw()


func _draw() -> void:
	if _view.session.is_running():
		return
	var pt := 1.0 / _view.cam.scale()
	var cell := FloorMap.CELL * CM
	var map := _view.session.map
	for shown in _view.planner.casts_shown():
		var card: Card = shown["card"]
		var strong: bool = shown["picked"]
		var fade := 1.0 if strong else 0.45
		var blocked: bool = shown.get("blocked", false)
		var color: Color = Palette.DANGER if blocked else Palette.POWERS.get(String(card.icon), Palette.PAPER)
		var from := Vector2(shown["from"]) * CM
		var at := Vector2(shown["at"]) * CM
		var reach := Powers.range_of(_view.session.world.heroes[shown["hero"]], card)
		if strong and card.range_mm > 0 and not map.raid:
			draw_arc(from, reach * CM, 0.0, TAU, 64, Color(Palette.PAPER, 0.28), 2.0 * pt)
		for n: int in shown["cells"]:
			draw_rect(Rect2((n % map.w) * cell, (n / map.w) * cell, cell, cell).grow(-2.0), Color(color, 0.38 * fade))
		var results: Dictionary = shown["results"]
		for n: int in results:
			var what: Color = Palette.RESULTS[results[n]]
			draw_rect(Rect2((n % map.w) * cell, (n / map.w) * cell, cell, cell).grow(-9.0), Color(what, 0.9 * fade))
		if from != at:
			draw_dashed_line(from, at, Color(Palette.INK, 0.6 * fade), 6.0 * pt, 9.0 * pt)
			draw_dashed_line(from, at, Color(color, fade), 3.0 * pt, 9.0 * pt)
		if map.raid:
			_draw_place(shown, from, color, pt)
		if card.aim == "front":
			var way := (at - from).angle() if at != from else 0.0
			draw_arc(from, reach * CM, way - Angles.radians(card.arc_half), way + Angles.radians(card.arc_half), 20, Color(color, fade), 6.0 * pt)
		if strong and card.aim in Planner.AIMED and not map.raid and not _view.planner.wants_loupe():
			var end := Vector2(shown["handle"]) * CM
			draw_circle(end, 17.0 * pt, Palette.INK)
			draw_circle(end, 15.0 * pt, color)
			Icons.draw_named(self, card.icon, end, 9.0 * pt, Palette.INK)
		for p: Vector2 in shown["friends"]:
			var c := p * CM
			draw_arc(c, (_view.hero_radius_pt() + 6.0) * pt, 0.0, TAU, 28, Palette.DANGER, 4.0 * pt)
			draw_circle(c + Vector2(0, -_view.hero_radius_pt() - 14.0) * pt, 9.0 * pt, Palette.DANGER)
			draw_set_transform(c + Vector2(0, -_view.hero_radius_pt() - 14.0) * pt, 0.0, Vector2.ONE * pt)
			Icons.text(self, _view.font, Vector2.ZERO, "!", 15, Palette.PAPER)
			draw_set_transform(Vector2.ZERO)


## A building shows two things for everybody who's saving something: the target, and the
## place on their way they'll do it from.
func _draw_place(shown: Dictionary, from: Vector2, color: Color, pt: float) -> void:
	var card: Card = shown["card"]
	var big: bool = shown["picked"]
	if shown["mark"] and not shown["blocked"]:
		var r := (8.0 if big else 6.0) * pt
		draw_circle(from, r + 2.0 * pt, Palette.INK)
		draw_circle(from, r, color)
		Icons.draw_named(self, card.icon, from, r * 0.62, Palette.INK)
	var end := Vector2(shown["handle"]) * CM
	var size := (15.0 if big else 10.0) * pt
	draw_circle(end, size + 2.0 * pt, Palette.INK)
	draw_circle(end, size, color)
	Icons.draw_named(self, card.icon, end, size * 0.6, Palette.PAPER if shown["blocked"] else Palette.INK)
	if shown["blocked"]:
		var c := end + Vector2(size, -size)
		draw_circle(c, 8.0 * pt, Palette.INK)
		draw_line(c - Vector2(4, 4) * pt, c + Vector2(4, 4) * pt, Palette.PAPER, 2.5 * pt)
		draw_line(c + Vector2(-4, 4) * pt, c + Vector2(4, -4) * pt, Palette.PAPER, 2.5 * pt)
