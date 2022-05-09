#version 300 es
precision highp float;

in vec4 aVertexPosition;

void main() {
  gl_Position = aVertexPosition;
}
