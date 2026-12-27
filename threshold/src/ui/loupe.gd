class_name Loupe
extends CanvasLayer
## A magnified view above the finger, so it never hides what it's drawing.

const MASK := "shader_type canvas_item;
uniform vec4 ring : source_color;
void fragment() {
	float d = distance(UV, vec2(0.5)) * 2.0;
	float px = fwidth(d);
	COLOR = mix(texture(TEXTURE, UV), ring, smoothstep(0.93 - px, 0.93, d));
	COLOR.a = 1.0 - smoothstep(1.0 - px, 1.0, d);
}"

var _port := SubViewport.new()
var _glass := TextureRect.new()
var _size := 0.0


func setup(world: World2D) -> void:
	layer = 5
	_size = Tuning.f("touch", "loupe_size_pt")
	_port.world_2d = world
	_port.render_target_update_mode = SubViewport.UPDATE_DISABLED
	add_child(_port)
	_glass.texture = _port.get_texture()
	_glass.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_glass.size = Vector2(_size, _size)
	_glass.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var shader := Shader.new()
	shader.code = MASK
	var paint := ShaderMaterial.new()
	paint.shader = shader
	paint.set_shader_parameter("ring", Palette.PAPER)
	_glass.material = paint
	add_child(_glass)
	visible = false


func look(on: bool, focus_mm: Vector2, finger: Vector2, cam: MapCamera, screen: Vector2) -> void:
	if on != visible:
		visible = on
		_port.render_target_update_mode = SubViewport.UPDATE_ALWAYS if on else SubViewport.UPDATE_DISABLED
	if not on:
		return
	var sharp := get_window().content_scale_factor
	_port.size = Vector2i.ONE * roundi(_size * sharp)
	var s := cam.scale() * Tuning.f("touch", "loupe_zoom") * sharp
	_port.canvas_transform = Transform2D(0.0, Vector2.ONE * s, 0.0, Vector2(_port.size) / 2.0 - focus_mm * MapCamera.CM * s)
	var gap := Tuning.f("touch", "loupe_gap_pt")
	var at := finger + Vector2(-_size / 2.0, -_size - gap)
	if at.y < 4.0:
		at = finger + Vector2(-_size - gap if finger.x > screen.x / 2.0 else gap, -_size / 2.0)
	_glass.position = at.clamp(Vector2(4, 4), screen - Vector2(_size + 4, _size + 4))
