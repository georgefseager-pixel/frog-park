extends TestCase

const ROOM: Array = [
	"####################",
	"#1.................#",
	"#..................#",
	"#.........#........#",
	"#.........#........#",
	"#.........+........#",
	"#.........+........#",
	"#.........#........#",
	"####################",
]


func test_cone_and_circle() -> void:
	var map := small_map(ROOM)
	var world := World.fresh(map, Navigator.new(map))
	var eye := Vector2i(4250, 1250)
	check(Sight.can_see(map, world.blocks_sight, eye, 0, Vector2i(8250, 1250)), "straight ahead")
	check(not Sight.can_see(map, world.blocks_sight, eye, 0, Vector2i(1750, 1250)), "behind and far")
	check(Sight.can_see(map, world.blocks_sight, eye, 0, Vector2i(3250, 1250)), "behind and close")
	check(Sight.can_see(map, world.blocks_sight, eye, 1800, Vector2i(1750, 1250)), "behind, after turning")


func test_range() -> void:
	var map := small_map(["#".repeat(40), "#" + ".".repeat(38) + "#", "#".repeat(40)])
	var eye := Vector2i(750, 750)
	check(Sight.can_see(map, map.solid, eye, 0, eye + Vector2i(9000, 0)), "9 m")
	check(not Sight.can_see(map, map.solid, eye, 0, eye + Vector2i(9100, 0)), "more than 9 m")


func test_walls_and_doors_block() -> void:
	var map := small_map(ROOM)
	var world := World.fresh(map, Navigator.new(map))
	check(not Sight.can_see(map, world.blocks_sight, Vector2i(3250, 2250), 0, Vector2i(6750, 2250)), "wall")
	check(not Sight.can_see(map, world.blocks_sight, Vector2i(3250, 3000), 0, Vector2i(6750, 3000)), "shut door")
	var open := world.blocks_sight.duplicate()
	for n in open.size():
		if map.door_at[n] >= 0:
			open[n] = 0
	check(Sight.can_see(map, open, Vector2i(3250, 3000), 0, Vector2i(6750, 3000)), "open door")


## The shape on screen and the rule have to agree, or the fog would lie.
func test_outline_agrees_with_the_rule() -> void:
	var map := training_map()
	var world := World.fresh(map, Navigator.new(map))
	var random := RandomPlans.new(3)
	var agree := 0
	var total := 0
	for n in 60:
		var eye := map.nearest_standing(random.point(map), map.starts[0])
		var facing := random.rng.randi_range(0, 3599)
		var shape := Sight.outline(map, world.blocks_sight, eye, facing / 10.0)
		for k in 60:
			var p := eye + Vector2i(random.rng.randi_range(-9000, 9000), random.rng.randi_range(-9000, 9000))
			if not map.can_stand(p, 0):
				continue
			total += 1
			var drawn := Geometry2D.is_point_in_polygon(p, shape)
			agree += 1 if drawn == Sight.can_see(map, world.blocks_sight, eye, facing, p) else 0
	check(total > 500, "enough points")
	check(agree * 1000 >= total * 990, "%d of %d agree" % [agree, total])


func test_walking_clears_the_fog() -> void:
	var session := Session.new(training_map())
	var before := session.world.seen.count(1)
	var door := session.map.doors[session.map.doors.size() - 1]
	draw(session, 0, [door.back, door.front + Vector2i(0, -800)])
	run_out(session)
	check(session.world.seen.count(1) > before + 40, "more floor has been seen")
