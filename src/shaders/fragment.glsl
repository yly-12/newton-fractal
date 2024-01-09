#version 300 es
precision highp float;

uniform float width;
uniform float height;

uniform vec2 roots[10];
uniform vec3 colors[10];
uniform int rootCount;

uniform int iterations;

out vec4 outColor;

#define rootDispRadius 0.008

/* [ac-bd, bc+ad] */
vec2 mul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.y, a.y * b.x + a.x * b.y);
}

/* [(ac+bd)/c^2+d^2, (bc-ad)/c^2+d^2] */
vec2 div(vec2 a, vec2 b) {
  float d = dot(b, b);
  return vec2((a.x * b.x + a.y * b.y), (a.y * b.x - a.x * b.y)) / d;
}

vec4 black = vec4(0, 0, 0, 1);
vec4 white = vec4(1, 1, 1, 1);

vec2 scale(vec2 point, float ratio) {
  return vec2(point.x / ratio, point.y / ratio);
}

/* return color of point */
vec4 newtonsMethod(vec2 z) {

  // show root as a white point whith radius rootDispRadius
  for(int i = 0; i < rootCount; i++) {
    if(length(z - roots[i]) < rootDispRadius) {
      return white;
    }
  }

  // Newton Iteration
  vec2 f, fp;
  for(int i = 0; i < iterations; i++) {
    vec2 p = z - roots[0];
    vec2 q = z - roots[1];

    for(int i = 2; i <= rootCount; i++) {
      if(i > rootCount - 1) {
        f = mul(p, (z - roots[i - 1]));
        break;
      }
      q = mul((z - roots[i]), (p + q));
      p = mul(p, (z - roots[i - 1]));

    }
    fp = p + q;

    vec2 fByfp = div(f, fp);
    z = z - fByfp;
  }

  float minDist = 1000000000.0;
  int minIndex = 0;

  // find nearest root
  for(int i = 0; i < rootCount; i++) {
    float dist = distance(z, roots[i]);
    if(dist < minDist) {
      minDist = dist;
      minIndex = i;
    }
  }
  // if(minDist > 0.1)
  //   return black;

  return vec4(colors[minIndex], 1.0);
}

void main() {
  vec2 position = gl_FragCoord.xy;

  // normalize to [-1, 1]
  float normalizedX = (position.x - width / 2.0) / height * 2.0;
  float normalizedY = (position.y - height / 2.0) / height * 2.0;

  outColor = newtonsMethod(scale(vec2(normalizedX, normalizedY), 1.0));

}
