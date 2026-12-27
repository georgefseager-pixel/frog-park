class_name Sounds
extends Node
## Everything you can hear. One of these lives for as long as the page is open, so the music
## carries on from floor to floor. The files come from tools/make_sounds.py.

const FOLDER := "res://data/sounds"

static var sound_on := true
static var music_on := true
static var _it: Sounds

var _streams: Dictionary[String, AudioStreamWAV] = {}
var _players: Array[AudioStreamPlayer] = []
var _next := 0
var _count := 0
var _last: Dictionary[String, int] = {}
var _tunes: Dictionary[String, AudioStreamPlayer] = {}
var _mood := ""
var _rules: Dictionary


static func start(root: Window) -> void:
	if _it != null:
		return
	sound_on = Store.setting("sound") != "off"
	music_on = Store.setting("music") != "off"
	_it = Sounds.new()
	root.add_child.call_deferred(_it)


static func hear(what: String) -> void:
	if _it != null and what != "":
		_it._play(what)


## "explore", "fight", "camp" or "silence".
static func mood(what: String, area: String) -> void:
	if _it != null:
		_it._set_mood(what, area)


static func set_sound(on: bool) -> void:
	sound_on = on
	Store.set_setting("sound", "on" if on else "off")


static func set_music(on: bool) -> void:
	music_on = on
	Store.set_setting("music", "on" if on else "off")


## Nothing should play while the page is out of sight.
static func hold_breath(on: bool) -> void:
	AudioServer.set_bus_mute(0, on)


## Plays whatever goes with the things that just happened, but only if the party would know.
static func listen(events: Array[Dictionary], world: World) -> void:
	if _it == null:
		return
	for e in events:
		_it._play(_it._sound_of(e, world))


func _ready() -> void:
	_rules = Tuning.shared()._data["sounds"]
	for file in ResourceLoader.list_directory(FOLDER):
		if file.ends_with(".wav"):
			_streams[file.get_basename()] = load(FOLDER + "/" + file)
	for n in int(_rules["players"]):
		_players.append(AudioStreamPlayer.new())
		add_child(_players[n])
	for tune: String in ["explore", "fight", "camp"]:
		var stream := _streams["tune_" + tune]
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = roundi(stream.get_length() * stream.mix_rate)
		var p := AudioStreamPlayer.new()
		p.stream = stream
		p.volume_db = _rules["silent_db"]
		add_child(p)
		_tunes[tune] = p
	# Get everything ready now, so nothing stutters or starts late later on.
	if OS.has_feature("web"):
		for stream: AudioStream in _streams.values():
			AudioServer.register_stream_as_sample(stream)


func _sound_of(e: Dictionary, world: World) -> String:
	var kind: String = e["kind"]
	if e.has("monster") and not world.monsters[e["monster"]].was_seen and kind not in _rules["always"]:
		return ""
	match kind:
		World.SHOT:
			if e["hero"] >= 0:
				return "swing" if not e["ranged"] else ("bow" if world.heroes[e["hero"]].kind.id != "wizard" else "magic")
			return "bow" if e["ranged"] else "swing"
		World.HIT:
			return "clank" if e["amount"] <= 0 else ("ouch" if e.has("hero") else "hit")
		World.NOISE:
			return "horn" if e.has("call") else ""
		World.CONDITION:
			return _rules["conditions"].get(e["what"], "")
		World.CAST:
			return _rules["spells"].get(String(Card.find(e["card"]).icon), "magic")
		World.BIG_ATTACK:
			return "inhale" if world.monsters[e["monster"]].is_breathing else ""
		World.DOOR_OPENED:
			return {Waypoint.KICK: "kick", Waypoint.SMASH: "smash", Waypoint.BLAST: "", World.BURNT: "fire"}.get(e["how"], "creak")
	return _rules["events"].get(kind, "")


func _play(what: String) -> void:
	if not sound_on or not _streams.has(what):
		return
	var now := Time.get_ticks_msec()
	if now - _last.get(what, -100000) < int(_rules["again_ms"]):
		return
	_last[what] = now
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	_count += 1
	var pitches: Array = _rules["pitches"]
	p.stream = _streams[what]
	p.volume_db = float(_rules["volume_db"].get(what, 0.0)) + float(_rules["all_db"])
	p.pitch_scale = pitches[_count % pitches.size()] if what in _rules["varied"] else 1.0
	p.play()


func _set_mood(what: String, area: String) -> void:
	if not is_inside_tree() or _tunes.is_empty():
		return
	var speed: float = _rules["area_speed"].get(area, 1.0)
	if _tunes["explore"].pitch_scale != speed:
		_tunes["explore"].pitch_scale = speed
		_tunes["fight"].pitch_scale = speed
	_mood = what


func _process(delta: float) -> void:
	if _mood == "":
		return
	var silent: float = _rules["silent_db"]
	var floor_music := _mood in ["explore", "fight"]
	for tune in _tunes:
		var p := _tunes[tune]
		var on := music_on and (_mood == tune or tune == "explore" and floor_music)
		var want: float = _rules["tunes_db"][tune] if on else silent
		# The two floor tunes always run together, so they never drift apart.
		var needed := music_on and (floor_music if tune != "camp" else _mood == "camp")
		if needed and not p.playing:
			p.volume_db = silent
			p.play()
		p.volume_db = move_toward(p.volume_db, want, delta * float(_rules["fade_db_per_s"]))
		if p.playing and not needed and p.volume_db <= silent:
			p.stop()
