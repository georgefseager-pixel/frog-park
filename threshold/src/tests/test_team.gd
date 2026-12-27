extends TestCase
## Names, camp, levels, recruits, dying for good, and what people say.


func test_everybody_is_somebody() -> void:
	for n in 20:
		var heroes := Run.fresh(n).session.world.heroes
		var names := {}
		var natures := {}
		for h in heroes:
			names[h.title] = true
			natures[h.nature] = true
			check(h.look != 0, "has a face")
		same([names.size(), natures.size()], [4, 4], "four names, four personalities")


func test_lines_are_whole() -> void:
	var natures: Dictionary = People.all()["personalities"]
	same(natures.size(), 6, "personalities")
	var seen := {}
	for id: String in natures:
		for moment: String in ["stack", "clean", "near_miss", "pull", "death", "camp", "hello"]:
			var lines: Array = natures[id]["lines"][moment]
			check(lines.size() >= 2, "%s has something to say about %s" % [id, moment])
			for l: String in lines:
				check(not seen.has(l), "only one person says: " + l)
				check(l.length() <= 80, "short: " + l)
				seen[l] = true


func test_nobody_repeats_themselves() -> void:
	var run := Run.fresh(4)
	var hero := run.session.world.heroes[0]
	var all: Array = People.nature(hero.nature)["lines"]["stack"]
	for go in 3:
		var said := {}
		for n in all.size():
			said[run.chatter.line(hero, "stack")] = true
			# Closing the game half way through doesn't make them forget.
			if n == 3:
				run = Run.from_text(run.to_text())
				hero = run.session.world.heroes[0]
		same(said.size(), all.size(), "every line once, round %d" % go)


func test_two_lines_a_fight() -> void:
	var run := Run.fresh(4)
	var w := run.session.world
	var count := 0
	for n in 8:
		w.events.clear()
		w.heroes[n % 4].health = 1
		w.events.append({"kind": World.HIT, "hero": n % 4, "amount": 2, "pos": Vector2i.ZERO})
		count += run.chatter.listen(run.session).size()
	same(count, 2, "and then they concentrate")
	w.events.clear()
	w.events.append({"kind": World.FIGHT_OVER})
	run.chatter.listen(run.session)
	w.events.clear()
	w.events.append({"kind": World.HIT, "hero": 1, "amount": 2, "pos": Vector2i.ZERO})
	same(run.chatter.listen(run.session).size(), 1, "until the next one")


func test_a_death_is_for_good() -> void:
	var run := Run.fresh(4)
	var w := run.session.world
	var them := w.heroes[2]
	them.give(Card.find("blink"))
	w.hurt_hero(them, 99, "an orc", them.pos)
	run.mourn(them, "an orc")
	same(run.fallen[0]["title"], them.title, "remembered")
	same(run.fallen[0]["cards"], ["blink"], "with what they carried")
	var again := Run.from_text(run.to_text())
	check(not again.session.world.heroes[2].is_alive(), "still dead after closing the game")
	check(not again.session.orders.can_undo() or not again.session.world.heroes[2].is_alive(), "undo can't help")
	while again.session.orders.can_undo():
		again.session.orders.undo()
	check(not again.session.world.heroes[2].is_alive(), "even all the way back")
	var line := again.chatter.line(again.session.world.heroes[0], "death", them)
	check(line != "" and not line.contains("{"), "somebody says something")


func test_recruits() -> void:
	var run := Run.fresh(4)
	var w := run.session.world
	run.depth = 4
	var gone := w.heroes[1].title
	w.heroes[1].health = 0
	run.make_camp()
	check(not run.camp_is_done(), "somebody is missing")
	var three: Array = run.camp["recruits"]["1"]
	same(three.size(), 3, "three to choose from")
	var kinds := {}
	for h: Hero in three:
		kinds[h.kind.id] = true
		same(h.level, 2, "one level behind")
		same(h.cards.filter(func(c: HeldCard) -> bool: return c.card.type == "upgrade").size(), 1, "with what that level teaches")
		same(h.cards.filter(func(c: HeldCard) -> bool: return c.card.rarity != "").size(), 1, "and one card")
		check(h.title != gone and h.is_alive(), "somebody else")
	same(kinds.size(), 3, "three classes")
	var again := Run.from_text(run.to_text())
	same((again.camp["recruits"]["1"] as Array).map(func(h: Hero) -> String: return h.title), three.map(func(h: Hero) -> String: return h.title), "the same three after closing the game")
	again.take_recruit(1, 2)
	for n: int in (again.camp["levels"] as Array).duplicate():
		again.level_up(again.session.world.heroes[n], again.upgrades_for(again.session.world.heroes[n])[0])
	check(again.camp_is_done(), "ready to go")
	again.depth = 2
	again.go_down()
	same(again.session.world.heroes[1].title, (three[2] as Hero).title, "they came along")
	same(again.session.world.heroes[1].kind.id, (three[2] as Hero).kind.id, "as themselves")


func test_levels() -> void:
	var run := Run.fresh(4)
	run.make_camp()
	check(run.camp_is_done(), "nothing after the first floor")
	run.go_down()
	run.session.world.heroes[0].health = 1
	run.make_camp()
	same(run.camp["levels"], [0, 1, 2, 3], "everybody after the second")
	same(run.session.world.heroes[0].health, 8, "and healed")
	var knight := run.session.world.heroes[0]
	var two := run.upgrades_for(knight)
	same(two.size(), 2, "two to choose from")
	run.level_up(knight, two[0])
	same([knight.level, knight.health], [2, 11], "stronger")
	var wizard := run.session.world.heroes[2]
	run.level_up(wizard, Card.find("second_helping"))
	same(wizard.held("fireball").uses_left, 2, "two fireballs")
	run.level_up(run.session.world.heroes[1], Card.find("deep_pockets"))
	run.level_up(run.session.world.heroes[3], Card.find("big_bandages"))
	run.go_down()
	same(run.session.world.heroes[2].held("fireball").uses(), 2, "on the next floor too")
	same(run.session.world.heroes[1].held("oil_flask").uses_left, 4, "four flasks")
	same(run.session.world.heroes[0].health, 11, "still tough")


func test_every_upgrade_does_something() -> void:
	for id: String in ["knight", "rogue", "wizard", "cleric"]:
		var kind := UnitKind.hero(id)
		same(kind.upgrades.size(), 4, "four levels")
		for pair: Array in kind.upgrades:
			same(pair.size(), 2, "two each")
			for name: String in pair:
				var card := Card.find(name)
				check(not card.stats.is_empty() or not card.boosts.is_empty() or not card.flags.is_empty(), name)
				for other: String in card.boosts:
					check(other == "*" or kind.cards.has(other), "%s is about something they have" % name)


func test_rename_is_kept() -> void:
	var run := Run.fresh(4)
	run.session.world.heroes[0].title = "Sir Bob"
	run.session.world.heroes[0].tint = 5
	run.go_down()
	run = Run.from_text(run.to_text())
	same([run.session.world.heroes[0].title, run.session.world.heroes[0].tint], ["Sir Bob", 5], "still Sir Bob")
