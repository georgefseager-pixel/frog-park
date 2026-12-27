class_name Piece
extends RefCounted
## One handmade room, turned some way round. Its size in units fits the floor's grid.

static var _all: Array[Piece] = []

var name: String
## The boss it was built for, or "".
var boss: String
## The only part of the dungeon it's found in, or "" for anywhere.
var area: String
var rows: PackedStringArray
var size: Vector2i


static func all() -> Array[Piece]:
	if _all.is_empty():
		for d: Dictionary in JSON.parse_string(FileAccess.get_file_as_string("res://data/pieces.json")):
			var p := Piece.of(d["name"], PackedStringArray(d["rows"]))
			p.boss = d.get("for", "")
			p.area = d.get("area", "")
			_all.append(p)
	return _all


static func of(title: String, lines: PackedStringArray) -> Piece:
	var p := Piece.new()
	p.name = title
	p.rows = lines
	var unit := Tuning.i("floors", "unit_cells")
	p.size = Vector2i((lines[0].length() + 1) / unit, (lines.size() + 1) / unit)
	return p


## One of the eight ways round: flipped or not, then turned a quarter up to three times.
func turned(way: int) -> Piece:
	var out := rows
	if way >= 4:
		out = PackedStringArray()
		for row in rows:
			out.append(row.reverse())
	for k in way % 4:
		out = _quarter(out)
	var p := Piece.of(name, out)
	p.boss = boss
	p.area = area
	return p


static func _quarter(lines: PackedStringArray) -> PackedStringArray:
	var out := PackedStringArray()
	for x in lines[0].length():
		var row := ""
		for y in range(lines.size() - 1, -1, -1):
			row += lines[y][x]
		out.append(row)
	return out


## Where these letters are.
func spots(letters: String) -> Array[Vector2i]:
	var out: Array[Vector2i] = []
	for y in rows.size():
		for x in rows[y].length():
			if letters.contains(rows[y][x]):
				out.append(Vector2i(x, y))
	return out
