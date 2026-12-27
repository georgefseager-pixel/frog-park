extends TestCase
## Closing the game at any moment brings you back to the same place.


static func _print_of(s: Session) -> int:
	return hash(Saver.fields(s.world))


## Plays on from both and compares every step.
func _twins(a: Session, b: Session, steps: int, what: String) -> void:
	for n in steps:
		if not a.is_running():
			a.go()
			b.go()
		a.step()
		b.step()
		if _print_of(a) != _print_of(b):
			check(false, "%s: different after %d steps" % [what, n])
			return
	check(true, what)


## A magic room has doors, fire, spells and every kind of plan in it.
func test_saving_at_every_step_of_a_fight() -> void:
	var session := Play.room(9)
	var bot := Bot.new(session)
	bot.watch = func() -> void:
		var text := Saver.to_text(Saver.session_to_data(session))
		var back := Saver.session_from_data(Saver.from_text(text))
		same(_print_of(back), _print_of(session), "tick %d" % session.world.tick)
		same(back.is_over(), session.is_over(), "over at %d" % session.world.tick)
	bot.play(300)
	check(checks > 200, "tried plenty of moments")


func test_the_rest_plays_out_the_same() -> void:
	for room: int in [9, 13, 15]:
		var session := Play.room(room)
		var bot := Bot.new(session)
		bot.play(60)
		for n in 3:
			var back := Saver.session_from_data(Saver.from_text(Saver.to_text(Saver.session_to_data(session))))
			if session.is_running():
				session.pause()
			_twins(session, back, 40, "room %d, part %d" % [room, n])


func test_a_run_comes_back() -> void:
	var run := Run.fresh(12)
	run.go_down()
	run.session.world.heroes[2].health = 0
	run.session.world.heroes[0].pos += Vector2i(10, 0)
	run.session.orders.set_plans(Sweeps.plans(run.session.world, 1, Sweeps.STACK, Waypoint.OPEN))
	run.session.go()
	for n in 25:
		run.session.step()
	var back := Run.from_text(run.to_text())
	same(back.depth, 2, "floor")
	same(back.seed_number, 12, "seed")
	same(back.session.map.source, run.session.map.source, "map")
	same(back.session.world.heroes[2].is_alive(), false, "the dead stay dead")
	same(back.session.is_running(), false, "comes back paused")
	same(_print_of(back.session), _print_of(run.session), "everything else")
	run.go_down()
	back.go_down()
	same(back.session.map.source, run.session.map.source, "the next floor is the same one")


func test_undo_survives() -> void:
	var s := Play.room(1)
	s.orders.set_move(0, 0, Waypoint.CREEP)
	s.orders.set_move(0, 0, Waypoint.RUN)
	var back := Saver.session_from_data(Saver.from_text(Saver.to_text(Saver.session_to_data(s))))
	back.orders.undo()
	same(back.orders.plan_of(0).start().move, Waypoint.CREEP, "one step back")


func test_rubbish_is_ignored() -> void:
	for text: String in ["", "hello", "12:34:notbase64!", "9999:1:AAAA", "0:0:", Run.fresh(4).to_text().left(500)]:
		check(Run.from_text(text) == null, "'%s'" % text)
