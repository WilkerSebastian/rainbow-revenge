#version 300 es
precision mediump float;

in vec2 v_uv;
in vec4 v_color;
in float v_flash;

uniform sampler2D u_texture;
uniform float u_flash;

out vec4 fragColor;

void main() {

    vec4 texColor = texture(u_texture, v_uv);
    
    vec4 baseColor = texColor * v_color;
    
    float flash = clamp(v_flash + u_flash, 0.0, 1.0);
    
    vec4 flashColor = vec4(baseColor.a, baseColor.a, baseColor.a, baseColor.a);
    
    fragColor = mix(baseColor, flashColor, flash);

}