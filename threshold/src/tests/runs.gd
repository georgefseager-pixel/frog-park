extends SceneTree
## Plays whole runs with the bot, to see how hard each floor is.
## godot --headless --path . --script tests/runs.gd -- first_seed how_many [each]
## With "each" it plays every floor by itself, with the party you'd have by then.


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	for n in range(int(args[0]), int(args[0]) + int(args[1])):
		if args.size() > 2:
			for depth in range(1, FloorBuilder.how_many() + 1):
				print("RUN ", JSON.stringify(Bot.play_floor(n * 101, depth)))
		else:
			print("RUN ", JSON.stringify(Bot.play_run(n * 101)))
	quit()
