shader_type canvas_item;
// Every surface and cloud on the floor in one go. `cells` holds one pixel for each half-metre:
// red is the surface, green the cloud (both times 32), blue is lit when it's electrified.
uniform sampler2D cells : filter_nearest, repeat_disable;
uniform vec2 size = vec2(20.0, 20.0);
uniform bool clouds = false;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec4 look(int kind, vec2 p, float edge) {
	float t = TIME;
	if (kind == 1) { // water: slow ripples
		float w = sin(p.x * 3.0 + sin(p.y * 2.0 + t) * 1.5 + t * 0.8) * sin(p.y * 4.0 - t * 0.6);
		vec3 c = mix(vec3(0.13, 0.52, 0.95), vec3(0.55, 0.86, 1.0), smoothstep(0.55, 0.8, w));
		return vec4(mix(vec3(0.75, 0.94, 1.0), c, smoothstep(0.5, 0.62, edge)), 0.82);
	}
	if (kind == 2) { // oil: black with a rainbow in it
		float w = noise(p * 1.3 + vec2(t * 0.1, 0.0)) * 6.0;
		vec3 sheen = 0.5 + 0.5 * cos(w * 2.5 + vec3(0.0, 2.1, 4.2));
		return vec4(mix(vec3(0.10, 0.06, 0.16), sheen * 0.7, 0.32 * smoothstep(0.55, 0.9, edge)), 0.93);
	}
	if (kind == 3) { // ice: pale with sharp cracks
		vec2 q = p * 0.9;
		float crack = min(abs(fract(q.x + noise(p) * 0.6) - 0.5), abs(fract(q.x * 0.5 - q.y + noise(p.yx) * 0.5) - 0.5));
		return vec4(mix(vec3(1.0), vec3(0.68, 0.92, 1.0), smoothstep(0.0, 0.07, crack)), 0.88);
	}
	if (kind == 4) { // fire: tongues going up
		float f = noise(vec2(p.x * 3.2, p.y * 2.2 + t * 4.5)) * 0.65 + noise(vec2(p.x * 7.0, p.y * 5.0 + t * 7.0)) * 0.35;
		vec3 c = mix(vec3(0.95, 0.20, 0.05), vec3(1.0, 0.62, 0.08), smoothstep(0.3, 0.55, f));
		c = mix(c, vec3(1.0, 0.95, 0.55), smoothstep(0.58, 0.75, f));
		return vec4(c, 0.95);
	}
	if (kind == 6) { // lava: slow and glowing, with dark crust floating on it
		float n = noise(p * 1.4 + vec2(t * 0.12, t * 0.05)) * 0.6 + noise(p * 3.1 - vec2(t * 0.1, t * 0.16)) * 0.4;
		vec3 c = mix(vec3(0.42, 0.06, 0.08), vec3(0.98, 0.32, 0.05), smoothstep(0.32, 0.46, n));
		c = mix(c, vec3(1.0, 0.82, 0.25), smoothstep(0.52, 0.72, n));
		return vec4(mix(vec3(0.30, 0.05, 0.10), c, smoothstep(0.5, 0.66, edge)), 1.0);
	}
	// poison: green with popping bubbles
	vec2 g = p * 1.8;
	vec2 id = floor(g);
	float life = fract(t * 0.5 + hash(id));
	float d = length(fract(g) - 0.5 - 0.2 * vec2(hash(id + 3.0) - 0.5, hash(id + 7.0) - 0.5));
	float ring = smoothstep(0.07, 0.0, abs(d - life * 0.36)) * (1.0 - life);
	return vec4(mix(vec3(0.36, 0.72, 0.12), vec3(0.85, 1.0, 0.45), ring), 0.88);
}

vec4 cloud_look(int kind, vec2 p) {
	float t = TIME;
	float n = noise(p * 1.1 + vec2(t * 0.35, t * 0.12)) * 0.6 + noise(p * 2.6 - vec2(t * 0.3, 0.0)) * 0.4;
	if (kind == 1) return vec4(mix(vec3(0.40, 0.75, 0.10), vec3(0.78, 1.0, 0.30), n), 0.42 + 0.30 * n);
	if (kind == 2) return vec4(mix(vec3(0.82, 0.88, 0.95), vec3(1.0), n), 0.70 + 0.28 * n);
	return vec4(mix(vec3(0.20, 0.20, 0.27), vec3(0.42, 0.42, 0.50), n), 0.78 + 0.2 * n);
}

void fragment() {
	vec2 p = UV * size;
	// Wobbling the edge keeps the squares from showing.
	vec2 q = p + 0.13 * vec2(sin(p.y * 4.1 + 0.7), sin(p.x * 3.7)) - 0.5;
	ivec2 base = ivec2(floor(q));
	vec2 f = fract(q);
	f = f * f * (3.0 - 2.0 * f);
	int kinds[4];
	float weights[4];
	float charge = 0.0;
	for (int k = 0; k < 4; k++) {
		ivec2 o = ivec2(k & 1, k >> 1);
		ivec2 at = clamp(base + o, ivec2(0), ivec2(size) - 1);
		vec4 cell = texelFetch(cells, at, 0);
		kinds[k] = int((clouds ? cell.g : cell.r) * 255.0 / 32.0 + 0.5);
		weights[k] = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
		charge += cell.b * weights[k];
	}
	int best = 0;
	float most = 0.0;
	for (int a = 0; a < 4; a++) {
		if (kinds[a] == 0) continue;
		float sum = 0.0;
		for (int b = 0; b < 4; b++) if (kinds[b] == kinds[a]) sum += weights[b];
		if (sum > most) { most = sum; best = kinds[a]; }
	}
	vec4 c = vec4(0.0);
	if (best > 0) {
		if (clouds) {
			c = cloud_look(best, p);
			c.a *= smoothstep(0.25, 0.75, most);
		} else if (most > 0.46) {
			c = look(best, p, most);
			c.a *= smoothstep(0.46, 0.52, most);
		}
	}
	if (charge > 0.3 && c.a > 0.1) {
		float z = abs(fract(p.x * 0.7 + 0.35 * sin(p.y * 6.0 + floor(TIME * 14.0) * 1.7)) - 0.5);
		float flash = smoothstep(0.09, 0.0, z) * step(0.35, fract(TIME * 7.0 + floor(p.y)));
		c.rgb = mix(c.rgb, vec3(1.0, 0.97, 0.45), max(flash, 0.18));
	}
	COLOR = c;
}
