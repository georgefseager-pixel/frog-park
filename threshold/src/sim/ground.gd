class_name Ground
extends RefCounted
## What is lying on the floor and hanging in the air: one surface and one cloud for each
## half-metre. Elements change them by the table in data/reactions.json. Anything that
## spreads does it a step at a time, and always uses something up, so it always ends.

enum { BARE, WATER, OIL, ICE, FIRE, POISON }
enum { CLEAR, GAS, STEAM, SMOKE }

const SURFACES: Array[String] = ["", "water", "oil", "ice", "fire", "poison"]
const CLOUDS: Array[String] = ["", "gas", "steam", "smoke"]
const NEXT_TO: Array[Vector2i] = [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]

static var _table: Dictionary

var map: FloorMap
var surface: PackedByteArray
## Time left, or 0 for things that stay until something changes them.
var surface_ms: PackedInt32Array
var cloud: PackedByteArray
var cloud_ms: PackedInt32Array
## Time left on electrified water or steam, and which bolt it came from.
var charge_ms: PackedInt32Array
var charge_id: PackedInt32Array
var door_burn_ms: PackedInt32Array
## Goes up whenever anything changes.
var version: int = 0

## Cells with a clock running.
var _live: Dictionary[int, bool] = {}
## Things about to happen: {tick, cell, element, chain, by, dir}
var _pending: Array[Dictionary] = []
## Clouds being blown along: {cell, at, dir, left}
var _drifts: Array[Dictionary] = []
var _chain: int = 0


static func table() -> Dictionary:
	if _table.is_empty():
		_table = JSON.parse_string(FileAccess.get_file_as_string("res://data/reactions.json"))
	return _table


func _init(floor_map: FloorMap) -> void:
	map = floor_map
	var count := map.w * map.h
	surface.resize(count)
	surface_ms.resize(count)
	cloud.resize(count)
	cloud_ms.resize(count)
	charge_ms.resize(count)
	charge_id.resize(count)
	door_burn_ms.resize(map.doors.size())


## Only what the party has looked at, for the preview.
func copy_known(seen: PackedByteArray) -> Ground:
	var g := Ground.new(map)
	for n in surface.size():
		if seen[n] == 1 and (surface[n] != BARE or cloud[n] != CLEAR):
			g.surface[n] = surface[n]
			g.surface_ms[n] = surface_ms[n]
			g.cloud[n] = cloud[n]
			g.cloud_ms[n] = cloud_ms[n]
			if surface_ms[n] > 0 or cloud_ms[n] > 0:
				g._live[n] = true
	return g


## What the map starts with. It stays until something changes it.
func lay_out() -> void:
	for p in map.puddles:
		surface[p.x] = p.y
	for cell in map.gas:
		cloud[cell] = GAS
	version += 1


func new_chain() -> int:
	_chain += 1
	return _chain


func at(p: Vector2i) -> int:
	return p.y / FloorMap.CELL * map.w + p.x / FloorMap.CELL


func centre(cell: int) -> Vector2i:
	return map.cell_centre(Vector2i(cell % map.w, cell / map.w))


## Nothing left that will change by itself, apart from things burning down or blowing away.
func is_quiet() -> bool:
	return _pending.is_empty() and _drifts.is_empty()


func is_empty() -> bool:
	return is_quiet() and _live.is_empty()


## Is this somewhere a careful goblin wouldn't step?
func is_scary(cell: int) -> bool:
	return surface[cell] == FIRE or cloud[cell] == GAS or charge_ms[cell] > 0


func step(w: World) -> void:
	_run_pending(w)
	_run_drifts(w)
	var every := Tuning.i("ground", "timer_steps")
	if w.tick % every != 0 or _live.is_empty():
		return
	var ms := Tuning.shared().step_ms * every
	for n: int in _live.keys():
		var busy := false
		if surface_ms[n] > 0:
			surface_ms[n] -= ms
			if surface_ms[n] <= 0:
				surface[n] = BARE
				surface_ms[n] = 0
				version += 1
			else:
				busy = true
		if cloud_ms[n] > 0:
			cloud_ms[n] -= ms
			if cloud_ms[n] <= 0:
				_clear_cloud(w, n)
			else:
				busy = true
		if charge_ms[n] > 0:
			charge_ms[n] -= ms
			if charge_ms[n] <= 0:
				charge_ms[n] = 0
				version += 1
			else:
				busy = true
		if not busy:
			_live.erase(n)
	_burn_doors(w, ms)


# --- Areas -------------------------------------------------------------------------------

## Can anything lie here? Not in walls or shut doors, and nothing lasts on lava.
func is_open(w: World, cell: int) -> bool:
	return w.blocks_way[cell] == 0 and map.lava[cell] == 0


## Every open cell whose middle is this close and not behind something.
func cells_near(w: World, p: Vector2i, radius_mm: int) -> PackedInt32Array:
	var out: PackedInt32Array = []
	var c := map.cell_of(p)
	var reach := radius_mm / FloorMap.CELL + 1
	for y in range(maxi(c.y - reach, 0), mini(c.y + reach, map.h - 1) + 1):
		for x in range(maxi(c.x - reach, 0), mini(c.x + reach, map.w - 1) + 1):
			var n := y * map.w + x
			if w.blocks_way[n] == 1:
				continue
			var q := map.cell_centre(Vector2i(x, y))
			if FloorMap.length(q - p) <= radius_mm and Sight.clear_line(map, w.blocks_way, p, q):
				out.append(n)
	return out


## Cells within reach walking across open floor, so it goes round corners but not through walls.
func _spread_from(w: World, cell: int, reach_mm: int) -> PackedInt32Array:
	var out: PackedInt32Array = [cell]
	var steps: Dictionary[int, int] = {cell: 0}
	var n := 0
	while n < out.size():
		var here := out[n]
		n += 1
		if steps[here] >= reach_mm / FloorMap.CELL:
			continue
		for to in _next_cells(w, here):
			if not steps.has(to):
				steps[to] = steps[here] + 1
				out.append(to)
	return out


func _next_cells(w: World, cell: int) -> PackedInt32Array:
	var out: PackedInt32Array = []
	var c := Vector2i(cell % map.w, cell / map.w)
	for step_to in NEXT_TO:
		var to := c + step_to
		if map.inside(to) and w.blocks_way[to.y * map.w + to.x] == 0:
			out.append(to.y * map.w + to.x)
	return out


# --- Putting things down --------------------------------------------------------------------

## Puts a surface down. `ms` of 0 means however long that kind usually lasts.
func place(w: World, cell: int, kind: int, chain: int = 0, by: int = -1, ms: int = 0) -> void:
	if not is_open(w, cell):
		return
	var burning := surface[cell] == FIRE
	if burning and (kind == OIL or kind == POISON):
		# Pouring something on a fire doesn't put it out.
		surface[cell] = kind
		_later(w, "burn_spread_ms", cell, "fire", chain, by)
	surface[cell] = kind
	surface_ms[cell] = ms if ms > 0 else _lasts(kind)
	if kind != WATER and cloud[cell] != STEAM:
		charge_ms[cell] = 0
	version += 1
	if surface_ms[cell] > 0:
		_live[cell] = true
	if kind == FIRE:
		if cloud[cell] == GAS:
			_later(w, "burn_spread_ms", cell, "fire", chain, by)
		for to in _next_cells(w, cell):
			if surface[to] == OIL or cloud[to] == GAS:
				_later(w, "burn_spread_ms", to, "fire", chain, by)
	elif kind == OIL and _is_by_fire(w, cell):
		_later(w, "burn_spread_ms", cell, "fire", chain, by)


func place_cloud(w: World, cell: int, kind: int, chain: int = 0, by: int = -1, ms: int = 0) -> void:
	if w.blocks_way[cell] == 1:
		return
	# Gas is the one that matters, so nothing covers it up.
	if cloud[cell] == GAS and kind != GAS:
		return
	cloud[cell] = kind
	cloud_ms[cell] = ms if ms > 0 else Tuning.i("ground", ["", "gas_ms", "steam_ms", "smoke_ms"][kind])
	if kind != STEAM and surface[cell] != WATER:
		charge_ms[cell] = 0
	_live[cell] = true
	version += 1
	w.set_cloud_sight(cell, kind != GAS)
	if kind == GAS and (surface[cell] == FIRE or _is_by_fire(w, cell)):
		_later(w, "burn_spread_ms", cell, "fire", chain, by)


func _clear_cloud(w: World, cell: int) -> void:
	cloud[cell] = CLEAR
	cloud_ms[cell] = 0
	if surface[cell] != WATER:
		charge_ms[cell] = 0
	version += 1
	w.set_cloud_sight(cell, false)


func _is_by_fire(w: World, cell: int) -> bool:
	if map.lava[cell] == 1:
		return true
	for to in _next_cells(w, cell):
		if surface[to] == FIRE or map.lava[to] == 1:
			return true
	return false


static func _lasts(kind: int) -> int:
	match kind:
		ICE:
			return Tuning.i("ground", "ice_ms")
		FIRE:
			return Tuning.i("ground", "fire_ms")
		POISON:
			return Tuning.i("ground", "poison_ms")
	return 0


# --- Reactions ----------------------------------------------------------------------------------

## An element hits a set of cells at once. With `put`, bare floor gets its surface too.
## `from` is where wind blows from.
func hit(w: World, cells: PackedInt32Array, element: String, chain: int, by: int, put: bool = false, from := Vector2i.ZERO) -> void:
	var was: Array[Vector2i] = []
	for cell in cells:
		was.append(Vector2i(surface[cell], cloud[cell]))
	for n in cells.size():
		var cell := cells[n]
		if map.lava[cell] == 1 and w.blocks_way[cell] == 0 and (element == "water" or element == "frost"):
			place_cloud(w, cell, STEAM, chain, by)
		if not is_open(w, cell):
			continue
		if surface[cell] == was[n].x and cloud[cell] == was[n].y:
			react(w, cell, element, chain, by, centre(cell) - from)
		if put and was[n].x == BARE and surface[cell] == BARE:
			if element == "fire":
				place(w, cell, FIRE, chain, by)
			elif element == "water":
				place(w, cell, WATER, chain, by)
			elif element == "frost":
				place(w, cell, ICE, chain, by)


## One element, one cell. The surface goes first, then whatever is in the air above it.
func react(w: World, cell: int, element: String, chain: int, by: int, dir := Vector2i.ZERO) -> void:
	var below := surface[cell]
	var above := cloud[cell]
	if below != BARE:
		_do(w, table()[SURFACES[below]][element], cell, true, chain, by, dir)
	if above != CLEAR and cloud[cell] == above:
		_do(w, table()[CLOUDS[above]][element], cell, false, chain, by, dir)


func _do(w: World, what: String, cell: int, on_floor: bool, chain: int, by: int, dir: Vector2i) -> void:
	match what:
		"steam":
			_dry(cell)
			place_cloud(w, cell, STEAM, chain, by)
		"ice":
			place(w, cell, ICE, chain, by)
		"melt":
			place(w, cell, WATER, chain, by)
		"burn":
			place(w, cell, FIRE, chain, by)
		"longer":
			surface_ms[cell] = mini(surface_ms[cell] + _lasts(surface[cell]), _lasts(surface[cell]) * 2)
			version += 1
		"out":
			_dry(cell)
		"out_steam":
			_dry(cell)
			place_cloud(w, cell, STEAM, chain, by)
		"gone":
			if on_floor:
				_dry(cell)
			else:
				_clear_cloud(w, cell)
		"settle":
			_clear_cloud(w, cell)
			place(w, cell, POISON, chain, by)
		"rain":
			_clear_cloud(w, cell)
			place(w, cell, WATER, chain, by)
		"to_gas":
			_dry(cell)
			place_cloud(w, cell, GAS, chain, by)
		"spread":
			var kind := surface[cell]
			for to in _spread_from(w, cell, Tuning.i("ground", "liquid_spread_mm")):
				if surface[to] == BARE:
					place(w, to, kind, chain, by)
		"electrify":
			_electrify(w, cell, chain, by)
		"explode":
			_explode(w, cell, chain, by)
		"fan":
			_fan(w, cell, chain, by, dir)
		"push":
			_drifts.append({"cell": cell, "at": centre(cell), "dir": _along(dir), "left": Tuning.i("ground", "push_mm") / FloorMap.CELL, "kind": cloud[cell]})


func _dry(cell: int) -> void:
	surface[cell] = BARE
	surface_ms[cell] = 0
	if cloud[cell] != STEAM:
		charge_ms[cell] = 0
	version += 1


## Runs through every bit of water and steam that touches.
func _electrify(w: World, cell: int, chain: int, by: int) -> void:
	if charge_id[cell] == chain and charge_ms[cell] > 0:
		return
	charge_ms[cell] = Tuning.i("ground", "charge_ms")
	charge_id[cell] = chain
	_live[cell] = true
	version += 1
	for to in _next_cells(w, cell):
		if (surface[to] == WATER or cloud[to] == STEAM) and not (charge_id[to] == chain and charge_ms[to] > 0):
			_later(w, "charge_spread_ms", to, "lightning", chain, by)


## Wind carries fire a little way, over bare floor or oil.
func _fan(w: World, cell: int, chain: int, by: int, dir: Vector2i) -> void:
	var way := _along(dir)
	var step_ticks := Tuning.i("ground", "fan_spread_ms") / Tuning.shared().step_ms
	for k in range(1, Tuning.i("ground", "fan_mm") / FloorMap.CELL + 1):
		var p := centre(cell) + way * k * FloorMap.CELL / 1000
		var c := map.cell_of(p)
		if not map.inside(c) or not is_open(w, c.y * map.w + c.x):
			return
		_pending.append({"tick": w.tick + k * step_ticks, "cell": c.y * map.w + c.x, "element": "fire", "chain": chain, "by": by, "put": true})


## The same direction, 1000 long. Straight down if there isn't one.
static func _along(dir: Vector2i) -> Vector2i:
	var len := FloorMap.length(dir)
	return Vector2i(0, 1000) if len == 0 else dir * 1000 / len


## Uses up the poison round about, hurts everyone close, sets off what's near, leaves smoke.
func _explode(w: World, cell: int, chain: int, by: int) -> void:
	var middle := centre(cell)
	for to in cells_near(w, middle, Tuning.i("ground", "blast_eats_mm")):
		if cloud[to] == GAS:
			_clear_cloud(w, to)
		if surface[to] == POISON:
			_dry(to)
	if cloud[cell] == GAS:
		_clear_cloud(w, cell)
	if surface[cell] == POISON:
		_dry(cell)
	w.explosion(middle, chain, by)
	for to in cells_near(w, middle, Tuning.i("ground", "blast_mm")):
		if surface[to] == OIL or surface[to] == POISON or cloud[to] == GAS:
			_later(w, "blast_spread_ms", to, "fire", chain, by)
		if cloud[to] == CLEAR:
			place_cloud(w, to, SMOKE, chain, by)


## Everything about to go off: {pos, ms left}.
func fuses(w: World) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for p in _pending:
		if p["element"] == "fuse":
			out.append({"pos": centre(p["cell"]), "ms": (int(p["tick"]) - w.tick) * Tuning.shared().step_ms})
	return out


## Goes off a little later, so there's time to run.
func light_fuse(w: World, cell: int, ms: int, chain: int, by: int) -> void:
	_pending.append({"tick": w.tick + ms / Tuning.shared().step_ms, "cell": cell, "element": "fuse", "chain": chain, "by": by, "put": false})
	w.events.append({"kind": World.FUSE, "pos": centre(cell), "ms": ms})


func _later(w: World, delay: String, cell: int, element: String, chain: int, by: int) -> void:
	_pending.append({"tick": w.tick + Tuning.i("ground", delay) / Tuning.shared().step_ms, "cell": cell, "element": element, "chain": chain, "by": by, "put": false})


func _run_pending(w: World) -> void:
	if _pending.is_empty():
		return
	var due: Array[Dictionary] = []
	var rest: Array[Dictionary] = []
	for p in _pending:
		if p["tick"] <= w.tick:
			due.append(p)
		else:
			rest.append(p)
	_pending = rest
	for p in due:
		var cell: int = p["cell"]
		if p["element"] == "fuse":
			_explode(w, cell, p["chain"], p["by"])
		elif p["put"]:
			hit(w, [cell], p["element"], p["chain"], p["by"], true)
		elif p["element"] != "fire" or surface[cell] == OIL or surface[cell] == POISON or cloud[cell] == GAS:
			react(w, cell, p["element"], p["chain"], p["by"])


## Each cloud moves a cell at a time, the ones in front first, until something stops it.
func _run_drifts(w: World) -> void:
	if _drifts.is_empty():
		return
	_drifts.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var da: Vector2i = a["dir"]
		var db: Vector2i = b["dir"]
		var pa: Vector2i = a["at"]
		var pb: Vector2i = b["at"]
		return pa.x * da.x + pa.y * da.y > pb.x * db.x + pb.y * db.y)
	var still: Array[Dictionary] = []
	for d in _drifts:
		var from: int = d["cell"]
		if cloud[from] != d["kind"]:
			continue
		d["at"] += d["dir"] * FloorMap.CELL / 1000
		d["left"] -= 1
		var c := map.cell_of(d["at"])
		var to := c.y * map.w + c.x
		if not map.inside(c) or w.blocks_way[to] == 1:
			continue
		if to != from:
			if cloud[to] != CLEAR and cloud[to] != d["kind"]:
				continue
			var ms := maxi(cloud_ms[from], cloud_ms[to])
			_clear_cloud(w, from)
			place_cloud(w, to, d["kind"], 0, -1, ms)
			d["cell"] = to
		# Gas that touches a flame has gone far enough.
		var caught: bool = d["kind"] == GAS and (surface[to] == FIRE or _is_by_fire(w, to))
		if d["left"] > 0 and not caught:
			still.append(d)
	_drifts = still


## Fire against a shut wooden door burns it down.
func _burn_doors(w: World, ms: int) -> void:
	for d in map.doors:
		if w.door_open[d.id] == 1 or d.iron or d.wall:
			continue
		var lit := false
		var box := d.cells.grow(1)
		for y in range(maxi(box.position.y, 0), mini(box.end.y, map.h)):
			for x in range(maxi(box.position.x, 0), mini(box.end.x, map.w)):
				lit = lit or surface[y * map.w + x] == FIRE
		if not lit:
			continue
		door_burn_ms[d.id] += ms
		if door_burn_ms[d.id] >= Tuning.i("ground", "door_burn_ms"):
			w.burn_door(d)
