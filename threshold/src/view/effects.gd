class_name Effects
extends Node2D
## Short-lived pictures of things that just happened. They carry on while time is stopped.

const CM := MapCamera.CM

var cam: MapCamera
var font: Font
var _live: Array[Dictionary] = []


func add(events: Array[Dictionary], world: World) -> void:
	for e in events:
		match e["kind"]:
			World.SHOT:
				if e["hero"] >= 0 or _party_sees(world, e["from"]) or _party_sees(world, e["to"]):
					_start("shot" if e["ranged"] else "slash", e)
			World.HIT:
				if e.has("hero") or world.monsters[e["monster"]].was_seen:
					_start("hit", e)
			World.MONSTER_DIED:
				var m := world.monsters[e["monster"]]
				if m.was_seen:
					_start("gone", {"pos": e["pos"], "color": Palette.MONSTERS[m.kind.id], "size": m.kind.size_mm * CM})
			World.NOISE:
				if not e.has("call") or _party_sees(world, e["pos"]):
					_start("noise", e)
			World.DRUMMED:
				_start("noise", {"pos": e["pos"], "radius": 30000})
			World.HEARD:
				_start("heard", e)
			World.EXPLOSION:
				_start("blast", {"pos": e["pos"], "big": true})
			World.HEALED:
				_start("word", {"pos": e["pos"], "text": "+%d" % e["amount"], "color": Palette.HEAL})
			World.CONDITION:
				if e.has("hero") or world.monsters[e["monster"]].was_seen:
					var mark: Array = {"burning": ["on fire", "fire"], "poisoned": ["poisoned", "poison"], "shocked": ["shocked", "bolt"], "frozen": ["frozen", "frost"], "slowed": ["slowed", "frost"], "toad": ["ribbit", "toad"]}[e["what"]]
					_start("word", {"pos": e["pos"], "text": mark[0], "color": Palette.POWERS[mark[1]]})
			World.ZAP:
				_start("cast", {"card": "lightning_bolt", "from": e["from"], "at": e["at"]})
			World.GUST:
				_start("gust", e)
			World.ECHO:
				_start("word", {"pos": e["pos"], "text": "Echo!", "color": Palette.PAUSE})
			World.CAUGHT:
				_start("word", {"pos": e["pos"], "text": "Got it!", "color": Palette.PAPER})
			World.CALLED:
				_start("word", {"pos": e["pos"], "text": "Goblins! Behind them!" if world.monsters[e["monster"]].kind.boss else "Rattle rattle", "color": Palette.DANGER})
			World.FELL, World.ROSE, World.SMASHED, World.SPLIT:
				if world.monsters[e["monster"]].was_seen:
					_start("word", {"pos": e["pos"], "text": {World.FELL: "clatter", World.ROSE: "up again!", World.SMASHED: "crunch", World.SPLIT: "splat"}[e["kind"]], "color": Palette.PAPER if e["kind"] != World.ROSE else Palette.DANGER})
			World.FLANKED:
				_start("word", {"pos": e["pos"], "text": "flanked!", "color": Palette.PAUSE})
			World.FUSE:
				_start("word", {"pos": e["pos"], "text": "fsssss", "color": Palette.PAUSE})
			World.SINGED:
				_start("word", {"pos": e["pos"], "text": "HOT!", "color": Palette.DANGER})
			World.SPRUNG:
				_start("blast", {"pos": e["pos"], "big": false})
				_start("word", {"pos": e["pos"], "text": "CHOMP!", "color": Palette.DANGER})
			World.BOX:
				_start("blast", {"pos": e["pos"], "big": false})
			World.CAST:
				_start("cast", e)
			World.DOOR_OPENED:
				if e["how"] in [Waypoint.BLAST, Waypoint.KICK, Waypoint.SMASH]:
					_start("blast", {"pos": world.map.doors[e["door"]].centre, "big": e["how"] != Waypoint.KICK})


func _party_sees(world: World, p: Vector2i) -> bool:
	for hero in world.heroes:
		if hero.is_alive() and Sight.can_see(world.map, world.blocks_sight, hero.pos, hero.facing, p):
			return true
	return false


func _start(what: String, e: Dictionary) -> void:
	var life: Dictionary = Tuning.shared()._data["view"]["effect_ms"]
	var item := e.duplicate()
	item["what"] = what
	item["age"] = 0.0
	item["life"] = float(life[what]) / 1000.0
	_live.append(item)


func _process(delta: float) -> void:
	if _live.is_empty():
		return
	for n in range(_live.size() - 1, -1, -1):
		_live[n]["age"] += delta
		if _live[n]["age"] > _live[n]["life"]:
			_live.remove_at(n)
	queue_redraw()


func _draw() -> void:
	var pt := 1.0 / cam.scale()
	for e in _live:
		var t: float = e["age"] / e["life"]
		var fade := 1.0 - t
		match e["what"]:
			"shot":
				var a := Vector2(e["from"]) * CM
				var b := Vector2(e["to"]) * CM
				var color := Palette.PAPER if e["hero"] >= 0 else Palette.DANGER
				draw_line(a.lerp(b, maxf(0.0, t * 1.6 - 0.6)), a.lerp(b, minf(1.0, t * 1.6)), color, 4.0 * pt)
			"slash":
				var c := Vector2(e["from"]) * CM
				var gap := Vector2(e["to"]) * CM - c
				var angle := gap.angle()
				var reach := maxf(gap.length(), 60.0)
				draw_arc(c, reach, angle - 0.9 + t * 1.2, angle - 0.2 + t * 1.2, 12, Color(Palette.PAPER if e["hero"] >= 0 else Palette.DANGER, fade), 9.0 * pt)
			"hit":
				var c := Vector2(e["pos"]) * CM + Vector2(0, -22.0 - 26.0 * t) * pt
				var blocked: bool = e["amount"] <= 0
				draw_circle(Vector2(e["pos"]) * CM, (12.0 + 18.0 * t) * pt, Color(Palette.PAPER if blocked else Palette.BLOOD, 0.5 * fade * fade))
				draw_set_transform(c, 0.0, Vector2.ONE * pt)
				var words := "blocked" if blocked else "-%d" % e["amount"]
				for off: Vector2 in [Vector2(1.5, 1.5), Vector2(-1.5, 1.5), Vector2(1.5, -1.5), Vector2(-1.5, -1.5)]:
					Icons.text(self, font, off, words, 14 if blocked else 20, Color(Palette.INK, minf(1.0, fade * 2.0)))
				Icons.text(self, font, Vector2.ZERO, words, 14 if blocked else 20, Color(Palette.DANGER if e.has("hero") else Palette.PAPER, minf(1.0, fade * 2.0)))
				draw_set_transform(Vector2.ZERO)
			"word":
				draw_set_transform(Vector2(e["pos"]) * CM + Vector2(0, -34.0 - 24.0 * t) * pt, 0.0, Vector2.ONE * pt)
				for off: Vector2 in [Vector2(1.5, 1.5), Vector2(-1.5, 1.5), Vector2(1.5, -1.5), Vector2(-1.5, -1.5)]:
					Icons.text(self, font, off, e["text"], 15, Color(Palette.INK, minf(1.0, fade * 2.0)))
				Icons.text(self, font, Vector2.ZERO, e["text"], 15, Color(e["color"], minf(1.0, fade * 2.0)))
				draw_set_transform(Vector2.ZERO)
			"gust":
				var a := Vector2(e["from"]) * CM
				var b := Vector2(e["at"]) * CM
				var way := (b - a).normalized()
				for k in 5:
					var off := way.orthogonal() * (k - 2) * 45.0
					var from: Vector2 = b + off + way * float(e["radius"]) * CM * t * 0.6
					draw_line(from, from + way * 90.0 * fade, Color(Palette.PAPER, fade * 0.8), 5.0 * pt)
			"cast":
				_draw_cast(e, t, pt)
			"noise":
				var reach: float = e["radius"] * CM
				draw_arc(Vector2(e["pos"]) * CM, reach * sqrt(t), 0.0, TAU, 48, Color(Palette.DANGER if e.has("call") else Palette.NOISE, 0.5 * fade), 2.5 * pt)
			"gone":
				# They come apart in chunks of their own colour.
				var c := Vector2(e["pos"]) * CM
				var big := maxf(e["size"], 12.0 * pt)
				draw_circle(c, big * (0.9 + 0.9 * sqrt(t)), Color(Palette.PAPER, 0.35 * fade))
				for k in 8:
					var way := Vector2.from_angle(k * TAU / 8.0 + 0.35 * (k % 3))
					var at := c + way * big * (0.35 + (1.5 + 0.5 * (k % 2)) * sqrt(t)) - Vector2(0, sin(PI * t) * big * 0.7)
					var chunk := big * (0.42 - 0.07 * (k % 3)) * sqrt(fade)
					draw_circle(at, chunk + 2.0 * pt, Palette.INK)
					draw_circle(at, chunk, e["color"])
			"heard":
				for k in 3:
					draw_arc(Vector2(e["pos"]) * CM, (20.0 + 60.0 * t + 25.0 * k), 0.0, TAU, 32, Color(Palette.NOISE, 0.6 * fade), 3.0 * pt)
			"blast":
				var c := Vector2(e["pos"]) * CM
				var reach := (170.0 if e["big"] else 70.0) * sqrt(t)
				draw_colored_polygon(Icons.star(c, reach, 9, 0.6), Color(Palette.PAUSE if e["big"] else Palette.PAPER, 0.7 * fade))
				draw_arc(c, reach * 1.1, 0.0, TAU, 40, Color(Palette.PAPER, fade), 4.0 * pt)


func _draw_cast(e: Dictionary, t: float, pt: float) -> void:
	var card := Card.find(e["card"])
	var color: Color = Palette.POWERS.get(String(card.icon), Palette.PAPER)
	var a := Vector2(e["from"]) * CM
	var b := Vector2(e["at"]) * CM
	var fade := 1.0 - t
	if card.aim == "line" or card.id == "chain_lightning":
		# A bolt that jumps about while it fades.
		var points := PackedVector2Array([a])
		var side := (b - a).normalized().orthogonal()
		var parts := maxi(int(a.distance_to(b) / 40.0), 2)
		for k in range(1, parts):
			points.append(a.lerp(b, float(k) / parts) + side * sin(k * 12.7 + floorf(t * 8.0) * 3.1) * 18.0)
		points.append(b)
		draw_polyline(points, Color(color, fade), 9.0 * pt)
		draw_polyline(points, Color(Palette.PAPER, fade), 4.0 * pt)
	elif card.aim == "spot" or card.aim == "place":
		var fly := minf(t * 3.0, 1.0)
		if fly < 1.0:
			draw_circle(a.lerp(b, fly), 10.0 * pt, Palette.INK)
			draw_circle(a.lerp(b, fly), 8.0 * pt, color)
		else:
			draw_circle(b, card.radius_mm * CM * (0.7 + 0.3 * t), Color(color, 0.55 * fade))
	elif card.aim in ["friend", "enemy", "anyone"]:
		draw_line(a, b, Color(color, fade), 5.0 * pt)
		draw_arc(b, (14.0 + 20.0 * t) * pt, 0.0, TAU, 30, Color(color, fade), 4.0 * pt)
	else:
		draw_arc(a, (14.0 + 26.0 * t) * pt, 0.0, TAU, 30, Color(color, fade), 5.0 * pt)
