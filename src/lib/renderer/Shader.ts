export const colorVertexSource = `
#version 300 es
precision highp float;

layout(location = 0) in vec2 a_position;

uniform mat4 u_viewProjection;

void main() {
    gl_Position = u_viewProjection * vec4(a_position, 0.0, 1.0);
}
`;

export const colorFragmentSource = `
#version 300 es
precision mediump float;

uniform vec4 u_color;

out vec4 fragColor;

void main() {
    fragColor = u_color;
}
`;