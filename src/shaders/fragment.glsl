#version 300 es
precision highp float;

uniform float width;
uniform float height;

out vec4 outColor;

/* [ac-bd, bc+ad] */
vec2 mul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.x, a.y * b.x + a.x * b.y);
}
/* [(ac+bd)/c^2+d^2, (bc-ad)/c^2+d^2] */
vec2 div(vec2 a, vec2 b) {
  float d = b.x * b.x + b.y * b.y;
  if(d == 0.0) {
    return vec2(10000.0, 10000);
  }
  return vec2((a.x * b.x + a.y * b.y) / d, (a.y * b.x - a.x * b.y) / d);
}

#define abs(a) length(a)

float arg(vec2 z) {
  if(z == vec2(0, 0)) {
    return 10000.0;
  }
  return atan(z.y, z.x);
}

vec2 c_pow(vec2 a, vec2 b) {
  float r = abs(a);
  float theta = arg(a);

  float r_ = pow(r, b.x);
  float theta_ = theta * b.x;

  if(b.y != 0.0) {
    r_ *= exp(-b.y * theta);
    theta_ += b.y * log(r);
  }

  return vec2(r_ * cos(theta_), r_ * sin(theta_));
}

vec4 red = vec4(1, 0, 0, 1);
vec4 green = vec4(0, 1, 0, 1);
vec4 blue = vec4(0, 0, 1, 1);

/* return color of point */
vec4 newtonsMethod(vec2 point) {

  vec2 z = vec2(point);
  vec2 z1 = z.xy;

  vec2 root1 = vec2(1.0, 0.0);
  vec2 root2 = vec2(-0.5, 0.8660254);
  vec2 root3 = vec2(-0.5, -0.8660254);
  int steps = 50;

  float pdist1 = distance(z, root1);
  float pdist2 = distance(z, root2);
  float pdist3 = distance(z, root3);

  if(pdist1 < 0.01 || pdist2 < 0.01 || pdist3 < 0.01) {
    return vec4(1.0, 1.0, 1.0, 1.0);
  }

  /*
    f = z^3 - 1
    fp = 3z^2
    point = point - f / fp
          = z - (z^3 - 1) / 3z^2

    roots = [
      [1.0, 0.0],
      [-0.5, 0.8660254],
      [-0.5, -0.8660254],
    ]
  */
  for(int i = 0; i < steps; i++) {
    vec2 f = c_pow(z, vec2(3.0, 0)) - vec2(1.0, 0.0);
    vec2 fp = c_pow(z, vec2(2.0, 0)) * 3.0;
    vec2 fByfp = div(f, fp);
    z1 = z - fByfp;
    z = z1.xy;
  }

  float dist1 = distance(z1, root1);
  float dist2 = distance(z1, root2);
  float dist3 = distance(z1, root3);

  // if(dist1 > 0.01 && dist2 > 0.01 && dist3 > 0.01) {
  //   return vec4(0.0, 0.0, 0.0, 1.0);
  // }

  return dist1 < dist2 ? (dist1 < dist3 ? red : blue) : (dist2 < dist3 ? green : blue);

}

vec2 scale(vec2 point, float ratio) {
  return vec2(point.x / ratio, point.y / ratio);
}

void main() {
  vec2 position = gl_FragCoord.xy;

  // normalize to [-1, 1]
  float normalizedX = (position.x - width / 2.0) / height * 2.0;
  float normalizedY = (position.y - height / 2.0) / height * 2.0;

  outColor = newtonsMethod(scale(vec2(normalizedX, normalizedY), 1.0));

}
