class_name Store
extends RefCounted
## Where the saved run is kept. On the web that's the browser's own storage, because it
## finishes writing at once, even while the page is being closed. Other games on this
## address share it, so everything of ours starts with "threshold/".

const KEY := "threshold/run"
const FILE := "user://run.txt"


static func write(text: String) -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("try { localStorage.setItem('%s', '%s') } catch (e) {}" % [KEY, text], true)
		return
	var f := FileAccess.open(FILE, FileAccess.WRITE)
	if f != null:
		f.store_string(text)


static func read() -> String:
	if OS.has_feature("web"):
		var got: Variant = JavaScriptBridge.eval("localStorage.getItem('%s') || ''" % KEY, true)
		return got if got is String else ""
	return FileAccess.get_file_as_string(FILE) if FileAccess.file_exists(FILE) else ""


static func clear() -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("localStorage.removeItem('%s')" % KEY, true)
	elif FileAccess.file_exists(FILE):
		DirAccess.remove_absolute(FILE)


## Small choices that aren't part of a run, like whether the music is on.
static func setting(name: String) -> String:
	if OS.has_feature("web"):
		var got: Variant = JavaScriptBridge.eval("localStorage.getItem('threshold/%s') || ''" % name, true)
		return got if got is String else ""
	var file := "user://%s.txt" % name
	return FileAccess.get_file_as_string(file) if FileAccess.file_exists(file) else ""


static func set_setting(name: String, value: String) -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("try { localStorage.setItem('threshold/%s', '%s') } catch (e) {}" % [name, value], true)
		return
	var f := FileAccess.open("user://%s.txt" % name, FileAccess.WRITE)
	if f != null:
		f.store_string(value)
