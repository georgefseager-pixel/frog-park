extends TestCase
## Sounds, movement and the introduction. Only what can be checked without ears.


func test_every_sound_exists() -> void:
	var rules: Dictionary = Tuning.shared()._data["sounds"]
	var names: Array = []
	for list: String in ["conditions", "spells", "events"]:
		names.append_array((rules[list] as Dictionary).values())
	names.append_array((rules["volume_db"] as Dictionary).keys())
	names.append_array(rules["varied"])
	names.append_array(["tap", "go", "pause", "signal", "stairs", "box", "card", "win", "lose", "level", "inhale", "magic", "tune_explore", "tune_fight", "tune_camp"])
	for n: String in names:
		check(ResourceLoader.exists("%s/%s.wav" % [Sounds.FOLDER, n]), n + " is there")


func test_floor_tunes_are_the_same_length() -> void:
	var a: AudioStream = load(Sounds.FOLDER + "/tune_explore.wav")
	var b: AudioStream = load(Sounds.FOLDER + "/tune_fight.wav")
	check(absf(a.get_length() - b.get_length()) < 0.001, "so they can play together")


func test_every_event_has_a_sound_or_a_reason() -> void:
	var rules: Dictionary = Tuning.shared()._data["sounds"]
	var kinds: Array = (World as Script).get_script_constant_map().values()
	for k: String in (rules["events"] as Dictionary).keys():
		check(k in kinds, k + " is something that happens")


func test_the_introduction_points_at_real_buttons() -> void:
	var hints: Array = JSON.parse_string(FileAccess.get_file_as_string(Guide.DATA))
	for h: Dictionary in hints:
		check(h["point"] in ["", "hero", "door", "stairs", "signal", "go", "box"], h["id"] + " points somewhere")
		check((h["text"] as String).length() < 110, h["id"] + " is short")
