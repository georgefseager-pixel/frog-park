class_name Face
extends RefCounted
## A face made of plain shapes. The same number always gives the same face. What's on their
## head comes from their class, and how they look at you comes from their personality.

enum { CALM, HAPPY, SAD, GONE }


static func draw(on: CanvasItem, hero: Hero, c: Vector2, r: float, mood: int = CALM, alpha: float = 1.0) -> void:
	draw_look(on, hero.look, hero.kind.id, hero.nature, Palette.tint(hero.tint), c, r, mood, alpha)


static func draw_look(on: CanvasItem, look: int, kind: String, nature: String, tint: Color, c: Vector2, r: float, mood: int = CALM, alpha: float = 1.0) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = look
	var skin: Color = Palette.SKIN[rng.randi_range(0, Palette.SKIN.size() - 1)]
	var hair: Color = Palette.HAIR[rng.randi_range(0, Palette.HAIR.size() - 1)]
	var style := rng.randi_range(0, 5)
	var beard := rng.randi_range(0, 9)
	var ears := rng.randi_range(0, 3)
	var wide := rng.randf_range(0.5, 0.62)
	var nose := rng.randf_range(0.07, 0.14)
	var ground := tint if mood != GONE else tint.lerp(Palette.EMPTY, 0.7)
	if mood == GONE:
		skin = skin.lerp(Palette.STEEL, 0.6)
		hair = hair.lerp(Palette.STEEL, 0.5)
	skin.a = alpha
	hair.a = alpha
	var ink := Color(Palette.INK, alpha)
	on.draw_circle(c, r * 1.1, ink)
	on.draw_circle(c, r, Color(ground, alpha))
	var f := c + Vector2(0, r * 0.16)
	# Hair that hangs behind.
	if style == 1 or style == 5:
		on.draw_circle(f + Vector2(0, r * 0.05), r * (wide + 0.13), hair)
		on.draw_rect(Rect2(f + Vector2(-wide - 0.12, 0.0) * r, Vector2(wide * 2.0 + 0.24, 0.56) * r), hair)
	# Ears, some of them pointed.
	for s: float in [-1.0, 1.0]:
		if ears == 0:
			on.draw_colored_polygon(PackedVector2Array([f + Vector2(s * wide * 0.8, -0.1) * r, f + Vector2(s * (wide + 0.34), -0.26) * r, f + Vector2(s * wide * 0.8, 0.16) * r]), skin.darkened(0.08))
		else:
			on.draw_circle(f + Vector2(s * wide, 0.02) * r, r * 0.13, skin.darkened(0.08))
	on.draw_colored_polygon(_egg(f, r * wide, r * 0.6), skin)
	if beard < 3:
		var full := PackedVector2Array()
		for k in 13:
			full.append(f + Vector2(cos(PI * k / 12.0) * wide * 1.02, 0.08 + sin(PI * k / 12.0) * (0.62 if beard == 0 else 0.55)) * r)
		on.draw_colored_polygon(full, hair)
	# Eyes, brows and mouth say who they are.
	var tilt := 0.0
	var lift := 0.0
	var smile := 0.1
	match nature:
		"showoff":
			lift = 0.04
			smile = 0.2
		"worrier":
			tilt = -0.09
			lift = 0.05
			smile = -0.12
		"grump":
			tilt = 0.08
			smile = -0.16
		"sunshine":
			lift = 0.06
			smile = 0.3
		"hothead":
			tilt = 0.13
			smile = 0.14
	if mood == GONE:
		tilt = -0.03
		smile = -0.05
	elif mood == SAD:
		tilt = -0.1
		smile = -0.18
	elif mood == HAPPY:
		smile = maxf(smile + 0.12, 0.16)
	for s: float in [-1.0, 1.0]:
		var eye := f + Vector2(s * 0.24, -0.04) * r
		if mood == GONE:
			on.draw_line(eye + Vector2(-0.09, 0) * r, eye + Vector2(0.09, 0) * r, ink, r * 0.06)
		else:
			on.draw_circle(eye, r * 0.115, Color(Palette.PAPER, alpha))
			on.draw_circle(eye + Vector2(0, 0.01) * r, r * 0.07, ink)
			var raise := 0.08 if nature == "showoff" and s > 0 else 0.0
			# A positive tilt brings the inner ends down.
			var inner := eye + Vector2(-s * 0.13, -0.17 - lift - raise + tilt) * r
			var outer := eye + Vector2(s * 0.13, -0.17 - lift - raise - tilt) * r
			on.draw_line(inner, outer, hair.darkened(0.25), r * 0.075)
	if nature == "knowall":
		for s: float in [-1.0, 1.0]:
			on.draw_arc(f + Vector2(s * 0.24, -0.04) * r, r * 0.17, 0, TAU, 16, ink, r * 0.045)
		on.draw_line(f + Vector2(-0.08, -0.04) * r, f + Vector2(0.08, -0.04) * r, ink, r * 0.045)
	on.draw_circle(f + Vector2(0, 0.13) * r, r * nose, skin.darkened(0.14))
	var mouth := PackedVector2Array()
	for k in 7:
		var x := -0.17 + 0.34 * k / 6.0
		mouth.append(f + Vector2(x, 0.32 + smile * (0.5 - pow(x / 0.17, 2.0) * 0.5)) * r)
	if smile > 0.2 and mood != GONE:
		on.draw_colored_polygon(mouth, ink)
	on.draw_polyline(mouth, ink, r * 0.06)
	_hair(on, style, f, r, wide, hair)
	_hat(on, kind, f, r, wide, Color(ground.darkened(0.35), alpha), alpha)


static func _egg(c: Vector2, x: float, y: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	for k in 20:
		var a := TAU * k / 20.0
		out.append(c + Vector2(cos(a) * x * (1.0 - 0.1 * sin(a)), sin(a) * y))
	return out


static func _hair(on: CanvasItem, style: int, f: Vector2, r: float, wide: float, hair: Color) -> void:
	if style == 0:
		return
	var top := PackedVector2Array()
	for k in 11:
		top.append(f + Vector2(cos(PI + PI * k / 10.0) * (wide + 0.05), -0.12 + sin(PI + PI * k / 10.0) * 0.54) * r)
	top.append(f + Vector2(wide * 0.6, -0.36) * r)
	top.append(f + Vector2(-wide * 0.4, -0.3) * r)
	on.draw_colored_polygon(top, hair)
	match style:
		3:
			for k in 5:
				var x := -0.4 + 0.2 * k
				on.draw_colored_polygon(PackedVector2Array([f + Vector2(x - 0.12, -0.5) * r, f + Vector2(x * 1.3, -0.86) * r, f + Vector2(x + 0.12, -0.5) * r]), hair)
		4:
			for k in 6:
				on.draw_circle(f + Vector2(-0.5 + 0.2 * k, -0.42 - 0.12 * sin(PI * k / 5.0)) * r, r * 0.16, hair)
		5:
			on.draw_circle(f + Vector2(0, -0.76) * r, r * 0.18, hair)


static func _hat(on: CanvasItem, kind: String, f: Vector2, r: float, wide: float, cloth: Color, alpha: float) -> void:
	var steel := Color(Palette.STEEL, alpha)
	var gold := Color(Palette.PAUSE, alpha)
	match kind:
		"knight":
			var dome := PackedVector2Array()
			for k in 11:
				dome.append(f + Vector2(cos(PI + PI * k / 10.0) * (wide + 0.09), -0.24 + sin(PI + PI * k / 10.0) * 0.52) * r)
			on.draw_colored_polygon(dome, steel)
			on.draw_line(f + Vector2(-wide - 0.1, -0.25) * r, f + Vector2(wide + 0.1, -0.25) * r, steel.darkened(0.35), r * 0.1)
			on.draw_line(f + Vector2(0, -0.25) * r, f + Vector2(0, 0.06) * r, steel.darkened(0.2), r * 0.09)
			on.draw_colored_polygon(PackedVector2Array([f + Vector2(-0.07, -0.72) * r, f + Vector2(0.34, -1.05) * r, f + Vector2(0.12, -0.7) * r]), gold)
		"rogue":
			on.draw_arc(f + Vector2(0, -0.02) * r, r * (wide + 0.08), PI * 0.9, PI * 2.1, 20, cloth, r * 0.2)
			on.draw_colored_polygon(PackedVector2Array([f + Vector2(-0.42, -0.5) * r, f + Vector2(0.05, -0.98) * r, f + Vector2(0.42, -0.5) * r]), cloth)
		"wizard":
			on.draw_colored_polygon(PackedVector2Array([f + Vector2(-0.52, -0.38) * r, f + Vector2(-0.1, -0.95) * r, f + Vector2(0.2, -1.2) * r, f + Vector2(0.52, -0.38) * r]), cloth)
			on.draw_line(f + Vector2(-0.78, -0.36) * r, f + Vector2(0.78, -0.36) * r, cloth.darkened(0.2), r * 0.13)
			on.draw_circle(f + Vector2(0.05, -0.68) * r, r * 0.09, gold)
		"barbarian":
			on.draw_line(f + Vector2(-wide - 0.06, -0.36) * r, f + Vector2(wide + 0.06, -0.36) * r, Color(Palette.WOOD_DARK, alpha), r * 0.24)
			for s: float in [-1.0, 1.0]:
				on.draw_colored_polygon(PackedVector2Array([f + Vector2(s * (wide - 0.06), -0.24) * r, f + Vector2(s * (wide + 0.06), -0.5) * r, f + Vector2(s * (wide + 0.42), -0.98) * r, f + Vector2(s * (wide + 0.24), -0.36) * r]), Color(Palette.PAPER, alpha))
			on.draw_circle(f + Vector2(0, -0.36) * r, r * 0.1, gold)
		"ranger":
			var hood := PackedVector2Array()
			for k in 11:
				hood.append(f + Vector2(cos(PI + PI * k / 10.0) * (wide + 0.12), -0.18 + sin(PI + PI * k / 10.0) * 0.56) * r)
			hood.append(f + Vector2(0, -0.42) * r)
			on.draw_colored_polygon(hood, cloth)
			on.draw_line(f + Vector2(0.38, -0.5) * r, f + Vector2(0.78, -1.05) * r, Color(Palette.PAPER, alpha), r * 0.13)
			on.draw_line(f + Vector2(0.38, -0.5) * r, f + Vector2(0.62, -0.84) * r, Color(Palette.DANGER, alpha), r * 0.13)
		"druid":
			var leaf := Color(Color("4fc25a"), alpha)
			for k in 7:
				var a := PI + PI * k / 6.0
				var root := f + Vector2(cos(a) * wide, -0.22 + sin(a) * 0.3) * r
				var way := Vector2(cos(a) * 0.55, sin(a)).normalized()
				on.draw_colored_polygon(PackedVector2Array([root + way.orthogonal() * r * 0.13, root + way * r * 0.42, root - way.orthogonal() * r * 0.13]), leaf if k % 2 == 0 else leaf.darkened(0.2))
			on.draw_line(f + Vector2(-wide, -0.26) * r, f + Vector2(wide, -0.26) * r, Color(Palette.WOOD_DARK, alpha), r * 0.09)
		"bard":
			on.draw_colored_polygon(PackedVector2Array([f + Vector2(-0.7, -0.34) * r, f + Vector2(-0.55, -0.78) * r, f + Vector2(0.1, -0.92) * r, f + Vector2(0.6, -0.7) * r, f + Vector2(0.66, -0.36) * r]), cloth)
			on.draw_line(f + Vector2(-0.76, -0.34) * r, f + Vector2(0.7, -0.34) * r, cloth.darkened(0.2), r * 0.12)
			on.draw_polyline(PackedVector2Array([f + Vector2(0.35, -0.5) * r, f + Vector2(0.72, -0.9) * r, f + Vector2(0.98, -0.84) * r]), gold, r * 0.13)
		"cleric":
			on.draw_line(f + Vector2(-wide - 0.02, -0.34) * r, f + Vector2(wide + 0.02, -0.34) * r, Color(Palette.PAPER, alpha), r * 0.15)
			on.draw_line(f + Vector2(0, -0.6) * r, f + Vector2(0, -0.26) * r, gold, r * 0.1)
			on.draw_line(f + Vector2(-0.13, -0.47) * r, f + Vector2(0.13, -0.47) * r, gold, r * 0.1)
