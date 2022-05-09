#version 300 es
precision mediump float;

uniform float width;
uniform float height;

out vec4 outColor;

vec2 mul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.x, a.y * b.x + a.x * b.y);
}

vec2 div(vec2 a, vec2 b) {
  return vec2((a.x * b.x + a.y * b.y) / (b.x * b.x + b.y * b.y), (a.y * b.x - a.x * b.y) / (b.x * b.x + b.y * b.y));
}

// float distance(vec2 a, vec2 b) {
//   return sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
// }

/*
  f = z^3 - 1
  fp = 3z^2
  point = point - f / fp
        = z - (z^3 -1) / 3z^2

  roots = [
    [1.0, 0.0],
    [-0.5, 0.8666666666666667],
    [-0.5, -0.8666666666666667],
  ]
*/
vec4 red = vec4(1, 0, 0, 1);
vec4 green = vec4(0, 1, 0, 1);
vec4 blue = vec4(0, 0, 1, 1);

/* return color of point */
vec4 newtonsMethod(vec2 point) {

  vec2 tmp = vec2(point);

  vec2 root1 = vec2(1.0, 0.0);
  vec2 root2 = vec2(-0.5, 0.866666);
  vec2 root3 = vec2(-0.5, -0.866666);
  int steps = 30;

  for(int i = 0; i < steps; i++) {
    tmp = tmp - div((mul(mul(tmp, tmp), tmp) - vec2(1.0, 0.0)), mul(tmp, tmp) * 2.0);
  }

  float dist1 = distance(tmp, root1);
  float dist2 = distance(tmp, root2);
  float dist3 = distance(tmp, root3);

  return dist1 < dist2 ? (dist1 < dist3 ? red : blue) : (dist2 < dist3 ? green : blue);

}

vec2 scale(vec2 point, float ratio) {
  return vec2(point.x / ratio, point.y / ratio);
}

void main() {
  vec2 position = gl_FragCoord.xy;

  // normalize to [-1, 1]
  float normalizedX = (position.x - width / 2.0) / width * 2.0;
  float normalizedY = (position.y - height / 2.0) / height * 2.0;

  outColor = newtonsMethod(scale(vec2(normalizedX, normalizedY), 0.1));

}
