class_name Angles
extends RefCounted
## Directions are whole tenths of a degree, 0 to 3599. 0 is right, 900 is down the screen.

const FULL := 3600
const HALF := 1800


static func of(v: Vector2i) -> int:
	return posmod(roundi(rad_to_deg(atan2(float(v.y), float(v.x))) * 10.0), FULL)


## The short way round from one direction to another, -1800 to 1799.
static func diff(from: int, to: int) -> int:
	return posmod(to - from + HALF, FULL) - HALF


static func turn(from: int, to: int, most: int) -> int:
	return posmod(from + clampi(diff(from, to), -most, most), FULL)


static func radians(a: int) -> float:
	return deg_to_rad(a / 10.0)
