class_name GroundLayer
extends Node2D
## Shows the surfaces, or the clouds, the party knows about. One rectangle whatever is on it.

var _view: WorldView
var _clouds: bool
var _picture: ImageTexture
var _paint := ShaderMaterial.new()


func setup(view: WorldView, clouds: bool) -> void:
	_view = view
	_clouds = clouds
	_paint.shader = preload("res://view/ground.gdshader")
	_paint.set_shader_parameter("size", Vector2(view.session.map.w, view.session.map.h))
	_paint.set_shader_parameter("clouds", clouds)
	material = _paint


func show_cells(picture: ImageTexture) -> void:
	_picture = picture
	_paint.set_shader_parameter("cells", picture)
	queue_redraw()


func _draw() -> void:
	if _picture != null:
		draw_texture_rect(_picture, Rect2(Vector2.ZERO, Vector2(_view.session.map.size_mm()) * MapCamera.CM), false)
