class_name Chatter
extends RefCounted
## Decides who says something, and what. Never more than two lines in a fight, and nobody
## repeats themselves until they've run out.

var seed_number: int = 0
## How many lines each personality has used for each kind of moment.
var used: Dictionary = {}
## Lines since the last fight ended.
var this_fight: int = 0
var has_stacked: bool = false
## How much each hero has said, so everybody gets a turn.
var turns: Dictionary = {}
var hits_before: int = 0


## Looks at what just happened. Returns [{hero, text}], usually empty.
func listen(session: Session) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var w := session.world
	for e in w.events:
		match e["kind"]:
			World.HERO_DIED:
				_say(out, w, "death", -1, w.heroes[e["hero"]], true)
			World.HIT:
				if e.has("hero") and e["amount"] > 0:
					var hero := w.heroes[e["hero"]]
					if hero.is_alive() and hero.health <= Tuning.i("team", "near_miss_health") and hero.max_health() > hero.health + 1:
						_say(out, w, "near_miss", hero.index)
			World.FIGHT_OVER:
				if session.hits_taken == hits_before:
					_say(out, w, "clean")
				hits_before = session.hits_taken
				this_fight = 0
				has_stacked = false
	return out


## Everybody is ready at a door.
func stacked(session: Session) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if session.state == Session.WAITING and not has_stacked and not session.world.is_fighting() and session.world.monsters_left() > 0:
		has_stacked = true
		_say(out, session.world, "stack")
	return out


## Somebody was given something good.
func pulled(w: World, hero: int, card: Card) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if card.rarity != "common":
		_say(out, w, "pull", hero, null, true)
	return out


func _say(out: Array[Dictionary], w: World, moment: String, who: int = -1, about: Hero = null, always: bool = false) -> void:
	if this_fight >= Tuning.i("team", "lines_a_fight") and not always:
		return
	if who < 0:
		for hero in w.heroes:
			if hero.is_alive() and hero.nature != "" and (who < 0 or turns.get(hero.title, 0) < turns.get(w.heroes[who].title, 0)):
				who = hero.index
	if who < 0 or w.heroes[who].nature == "":
		return
	this_fight += 1
	out.append({"hero": who, "text": line(w.heroes[who], moment, about)})


## The next thing this person would say. The order is shuffled again each time round.
func line(hero: Hero, moment: String, about: Hero = null) -> String:
	var lines: Array = People.nature(hero.nature)["lines"].get(moment, [])
	if lines.is_empty():
		return ""
	var key := "%s/%s" % [hero.nature, moment]
	var n: int = used.get(key, 0)
	used[key] = n + 1
	turns[hero.title] = turns.get(hero.title, 0) + 1
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([seed_number, key, n / lines.size()])
	var order := range(lines.size())
	for k in range(order.size() - 1, 0, -1):
		var j := rng.randi_range(0, k)
		var t: int = order[k]
		order[k] = order[j]
		order[j] = t
	return (lines[order[n % lines.size()]] as String).replace("{friend}", about.title if about != null else "my friend")
