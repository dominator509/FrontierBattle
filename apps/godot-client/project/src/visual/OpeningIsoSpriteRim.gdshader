shader_type canvas_item;

void fragment() {
	vec4 pixel = texture(TEXTURE, UV);
	vec2 step_uv = TEXTURE_PIXEL_SIZE * 7.0;
	float edge = max(max(texture(TEXTURE, UV + vec2(step_uv.x, 0.0)).a, texture(TEXTURE, UV - vec2(step_uv.x, 0.0)).a),
		max(texture(TEXTURE, UV + vec2(0.0, step_uv.y)).a, texture(TEXTURE, UV - vec2(0.0, step_uv.y)).a));
	vec4 rim = vec4(0.65, 0.83, 0.93, edge * 0.9);
	COLOR = mix(rim, pixel, pixel.a);
}
