extends SceneTree
## godot --headless --path . --script tests/run.gd -- test_paths.gd:test_map_loads
## With no names it runs everything. With --list it prints the names instead.


func _init() -> void:
	var names := OS.get_cmdline_user_args()
	var only_list := names.has("--list")
	if names.is_empty() or only_list:
		names = _all_names()
	if only_list:
		for title in names:
			print("test ", title)
		quit()
		return
	var failed := 0
	for title in names:
		if not _run(title.get_slice(":", 0), title.get_slice(":", 1)):
			failed += 1
	quit(1 if failed > 0 else 0)


func _all_names() -> PackedStringArray:
	var out := PackedStringArray()
	for file in DirAccess.get_files_at("res://tests"):
		if not file.begins_with("test_") or not file.ends_with(".gd") or file == "test_case.gd":
			continue
		var script: GDScript = load("res://tests/" + file)
		if script == null or not script.can_instantiate():
			out.append(file + ":would_not_load")
			continue
		for method: Dictionary in script.get_script_method_list():
			if (method["name"] as String).begins_with("test_"):
				out.append("%s:%s" % [file, method["name"]])
	return out


func _run(file: String, title: String) -> bool:
	var script: GDScript = load("res://tests/" + file)
	if script == null or not script.can_instantiate():
		print("FAIL  %s would not load" % file)
		return false
	var case: TestCase = script.new()
	var began := Time.get_ticks_msec()
	case.call(title)
	var ok := case.failures.is_empty() and case.checks > 0
	print("%s  %s / %s  (%d checks, %d ms)" % ["ok  " if ok else "FAIL", file.get_basename(), title, case.checks, Time.get_ticks_msec() - began])
	if case.checks == 0:
		print("        checked nothing")
	for f in case.failures:
		print("        ", f)
	return ok
