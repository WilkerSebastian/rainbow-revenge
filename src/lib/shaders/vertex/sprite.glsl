#version 300 es
precision highp float;

layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 i_rect;
layout(location = 3) in vec4 i_uv;
layout(location = 4) in vec4 i_color;
layout(location = 5) in vec4 i_extra;

uniform mat4 u_viewProjection;

out vec2 v_uv;
out vec4 v_color;
out float v_flash;

void main() {

    vec2 local = (a_position - 0.5) * i_rect.zw;

    float c = cos(i_extra.x);
    float s = sin(i_extra.x);

    vec2 rotated = vec2(
    local.x * c - local.y * s,
    local.x * s + local.y * c
    );

    vec2 world = i_rect.xy + rotated;

    v_uv = mix(i_uv.xy, i_uv.zw, a_uv);
    v_color = i_color;
    v_flash = i_extra.y;

    gl_Position = u_viewProjection * vec4(world, 0.0, 1.0);

}