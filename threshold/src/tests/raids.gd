extends SceneTree
## Plays many raids and says how they went: raids.gd -- <first seed> <how many> [wins so far] careful|pairs|crowd


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var first := args[0].to_int()
	var count := args[1].to_int()
	for pairs: bool in [args[args.size() - 1] != "crowd"]:
		var won := 0
		var lost := 0
		var dead := 0
		var stuck := 0
		var seconds := 0.0
		var breaches := 0
		var hits := 0
		for k in range(first, first + count):
			var r := Raid.fresh(k)
			if args.size() > 3:
				r.wins = args[2].to_int()
				r.again()
			var bot := RaidBot.new(r.session, pairs, "careful" in args)
			bot.play()
			var left := r.session.world.heroes_left()
			dead += 4 - left
			won += 1 if r.session.state == Session.CLEARED else 0
			lost += 1 if r.session.state == Session.LOST else 0
			if not r.session.is_over():
				stuck += 1
				print("  stuck: seed %d, %d guards left, %d of %d rooms, state %d" % [k, r.session.world.monsters_left(), r.session.rooms_clear(), r.session.rooms(), r.session.state])
				for m in r.session.world.monsters:
					if m.is_alive():
						print("    %s at %s state %d view %s slide %s opening %d" % [m.kind.id, m.pos / 500, m.state, m.in_view, m.slide_to, m.opening])
				for h in r.session.world.heroes:
					print("    %s hp %d at %s wait %d sig %d act %d path %s target %d" % [h.kind.id, h.health, h.pos / 500, h.plan.start().wait, h.plan.start().sig, h.plan.start().act, h.plan.nodes.map(func(n: PathNode) -> Vector2i: return n.pos / 500), h.target])
			seconds += r.session.world.tick * 0.05
			breaches += bot.breaches
			hits += r.session.hits_taken
		print("%s: %d of %d won, %d wiped out, %d stuck, %.1f dead, %.1f hits, %.0f s, %.1f breaches" % [args[args.size() - 1], won, count, lost, stuck, dead / float(count), hits / float(count), seconds / count, breaches / float(count)])
	quit()
