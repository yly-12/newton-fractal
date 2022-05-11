#version 300 es
precision highp float;

uniform float width;
uniform float height;

uniform vec2 roots[8];
uniform vec3 colors[8];
uniform int rootCount;

uniform int iterations;

out vec4 outColor;

/* [ac-bd, bc+ad] */
vec2 mul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.x, a.y * b.x + a.x * b.y);
}

/* [(ac+bd)/c^2+d^2, (bc-ad)/c^2+d^2] */
vec2 div(vec2 a, vec2 b) {
  float d = dot(b, b);
  return vec2((a.x * b.x + a.y * b.y) / d, (a.y * b.x - a.x * b.y) / d);
}

vec2 c_pow(vec2 a, float b) {
  float r = pow(length(a), b);
  float theta = atan(a.y, a.x) * b;
  return vec2(r * cos(theta), r * sin(theta));
}

vec4 black = vec4(1, 1, 1, 1);

vec2 scale(vec2 point, float ratio) {
  return vec2(point.x / ratio, point.y / ratio);
}

void calc(vec2 z, vec2 fz, vec2 fpz) {
  vec2 p = z - roots[0];
  vec2 q = z - roots[1];

  for(int i = 2; i < rootCount - 1; i++) {

    if(i == rootCount - 1) {
      fz = mul(q, (z - roots[i - 1]));
      break;
    }
    p = mul((z - roots[i]), (p + q));
    q = mul(q, (z - roots[i - 1]));

  }
  fpz = p + q;
}

/* return color of point */
vec4 newtonsMethod(vec2 point) {

  vec2 z = vec2(point);

  for(int i = 0; i < rootCount; i++) {
    vec2 root = roots[i];
    float pdist = distance(z, root);
    if(pdist < 0.001)
      return black;
  }

  for(int i = 0; i < iterations; i++) {
    vec2 f, fp;
    calc(z, f, fp);
    vec2 fByfp = div(f, fp);
    z = z - fByfp;
  }

  float minDist = 100000.0;
  int minIndex = 0;

  for(int i = 0; i < rootCount; i++) {
    vec2 root = roots[i];
    float dist = distance(z, root);
    if(dist < minDist) {
      minDist = dist;
      minIndex = i;
    }
  }
  return vec4(colors[minIndex], 1.0);
}

void main() {
  vec2 position = gl_FragCoord.xy;

  // normalize to [-1, 1]
  float normalizedX = (position.x - width / 2.0) / height * 2.0;
  float normalizedY = (position.y - height / 2.0) / height * 2.0;

  outColor = newtonsMethod(scale(vec2(normalizedX, normalizedY), 1.0));

}
