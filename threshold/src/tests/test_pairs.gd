extends TestCase
## Every pair of cards, used together in a busy room. Nothing may break or go on for ever.

const ROWS: Array = [
	"########################",
	"#......................#",
	"#..1.2...wwww....m.....#",
	"#.........wwwwllll.....#",
	"#..3.4...llll..ppp.....#",
	"#.........llll.ppp.....#",
	"###########++###########",
	"#.....llll....gggg.....#",
	"#.....wwww....gggg.....#",
	"#.....pppp.............#",
	"########################",
]


const PARTS := 12


func _pair(a: Card, b: Card) -> void:
	var rows := ROWS.duplicate()
	rows[2] = (rows[2] as String).replace("m", ".")
	var s := Session.new(FloorMap.new({"rows": rows, "start_facing_deg": 0, "heroes": ["knight", "rogue", "wizard", "cleric"], "monsters": [
		["goblin", 16, 2, 180], ["archer", 20, 3, 180], ["orc", 18, 4, 180], ["goblin", 12, 8, 270], ["drummer", 17, 9, 270]]}))
	var what := "%s and %s" % [a.name, b.name]
	var w := s.world
	for h in w.heroes:
		h.give(a)
		h.give(b)
		h.last_spell = "fireball" if h.kind.id == "wizard" else (a.id if a.is_ability() else b.id if b.is_ability() else "")
	w.ground.place(w, 3 * s.map.w + 12, Ground.FIRE, 0, -1, 20000)
	# One kicks the door on a signal, the rest run about using everything they have.
	s.orders.set_door_act(1, 0, Waypoint.KICK)
	var at := s.orders.plan_of(1).nodes[-1].wp.id
	s.orders.set_wait_signal(1, at, Waypoint.SUN)
	s.orders.set_move(1, 0, Waypoint.RUN)
	var n := 0
	for ticks in 160:
		if ticks % 16 == 0:
			for h in w.heroes:
				if h.index == 1 and ticks < 80 or not h.is_alive() or h.act_ms > 0:
					continue
				var bar := h.bar()
				if bar.is_empty():
					continue
				var card := bar[n % bar.size()].card
				n += 1
				h.plan = Plan.standing(h.pos)
				s.orders.set_cast(h.index, 0, card.id, w.monsters[n % w.monsters.size()].pos, n % 4 if card.aim == "friend" else -1)
		if ticks == 66:
			w.give_signal(Waypoint.SUN)
		w.step()
		for u in w.units():
			if not s.map.inside(s.map.cell_of(u.pos)) or w.blocks_way[w.ground.at(u.pos)] == 1:
				check(false, "%s: %s is in a wall" % [what, u.kind.name])
				return
	check(w.most_links <= Tuning.i("powers", "most_links"), "%s: %d links" % [what, w.most_links])
	check(w.ground._pending.size() < 2000, "%s: %d things still to come" % [what, w.ground._pending.size()])


func _part(of: int) -> void:
	var all: Array[Card] = []
	for rarity: String in ["common", "rare", "epic"]:
		all.append_array(Card.loot(rarity))
	var n := 0
	for a in all.size():
		for b in range(a, all.size()):
			if n % PARTS == of:
				_pair(all[a], all[b])
			n += 1
	same(n, all.size() * (all.size() + 1) / 2, "pairs")


func test_every_pair_a() -> void:
	_part(0)


func test_every_pair_b() -> void:
	_part(1)


func test_every_pair_c() -> void:
	_part(2)


func test_every_pair_d() -> void:
	_part(3)


func test_every_pair_e() -> void:
	_part(4)


func test_every_pair_f() -> void:
	_part(5)


func test_every_pair_g() -> void:
	_part(6)


func test_every_pair_h() -> void:
	_part(7)


func test_every_pair_i() -> void:
	_part(8)


func test_every_pair_j() -> void:
	_part(9)


func test_every_pair_k() -> void:
	_part(10)


func test_every_pair_l() -> void:
	_part(11)
