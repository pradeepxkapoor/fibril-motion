// The same bed, pose and lens are shared by the strands, tips and occluder.
// Lengths are in world units until projection. Defocus is in sensor pixels.
const common = `#version 300 es
precision highp float;
precision highp int;

uniform highp sampler2D uMesh;
uniform vec4 uLens;       // world size x,y, camera distance, target
uniform vec4 uPose;       // orbit and elevation (cos, sin)
uniform vec4 uTilt;       // roll (cos, sin), focus, aperture
uniform vec4 uScreen;     // pixels, scale, exposure
uniform float uBeads;
uniform float uCarry;
uniform float uBacklight;
uniform vec4 uWeave;      // tension, fray, silk, glint
uniform vec4 uDetail;     // strands/edge, steps, tips/knot, time

struct Knot { vec3 p; float seed; vec3 d; float e; float mask; float gap; };
Knot knot(int id) {
  ivec2 tc = ivec2(3 * (id % 128), id / 128);
  vec4 a = texelFetch(uMesh, tc, 0);
  vec4 b = texelFetch(uMesh, tc + ivec2(1,0), 0);
  vec2 c = texelFetch(uMesh, tc + ivec2(2,0), 0).xy;
  return Knot(a.xyz, a.a, b.xyz, b.a, c.x, c.y);
}
vec2 rot(vec2 p, vec2 cs) {
  return vec2(cs.x*p.x - cs.y*p.y, cs.y*p.x + cs.x*p.y);
}
vec3 eye(vec3 p) {
  vec2 q = rot(p.xy, uPose.xy);
  vec2 yz = rot(vec2(q.y, p.z - uLens.w), vec2(uPose.w,-uPose.z));
  return vec3(rot(vec2(q.x, yz.x), uTilt.xy), -yz.y);
}
vec4 project(vec3 v) {
  float w = max(.04, 1. + v.z / uLens.z);
  return vec4(2. * v.xy / uLens.xy, v.z * .125, w);
}
float coc(vec3 p) {
  float d = abs(p.z - uTilt.z) / max(.35, 1. + p.z / uLens.z);
  return uTilt.w * uScreen.z * min(15. - 3.*uBeads, max(0., d - .165 - .025*uBeads - .09*uCarry) * (8.1 - 1.6*uBeads - 1.08*uCarry));
}
vec3 rand3(float n) {
  vec3 a = fract(n * vec3(.1031, .11369, .13787));
  a += dot(a, a.yzx+19.19);
  return fract((a.xxy+a.yzz)*a.zyx) - .5;
}
`

// Dark depth below the actual thread bundles. Hides the back of a breaking
// wave while leaving spaces open between the uppermost strands.
export const bedVertex = common + `
void main() {
  Knot k = knot(gl_VertexID);
  vec3 p = k.p + vec3(.2, .2, .16) * k.d;
  p.z -= .082;
  gl_Position = project(eye(p));
  if (k.mask < .05) gl_Position.z = gl_Position.w;
}
`
export const bedFragment = `#version 300 es
precision highp float;
out vec4 color;
void main() { color = vec4(gl_FragCoord.z,1.,0.,0.); }
`

// Project each catenary-like arc as a strip, with an analytic derivative
// for the screen-space normal. This keeps subpixel strands continuous.
export const silkVertex = common + `
layout(location = 0) in uvec2 edge;
out vec4 vLight;
out vec4 vLine;

void main() {
  Knot a = knot(int(edge.x)), b = knot(int(edge.y));
  float t = float(gl_VertexID / 2) / uDetail.y;
  float s = 1. - t;
  float side = float((gl_VertexID % 2) * 2 - 1);
  float id = float(gl_InstanceID) + 7.;
  vec3 f = rand3(id);
  vec3 g = rand3(id + 370.72);
  // Under strain wet fibers cling together in two or three finer cords.
  // Keep the individual variation within a cord much smaller than the gap.
  float cord = float(gl_InstanceID % 3);
  float group = float(gl_InstanceID / int(uDetail.x))*13.7 + cord*37.19;
  float wet = .847*uCarry;
  f = mix(f, rand3(group)*1.16, wet);
  g = mix(g, rand3(group+517.33)*1.16, wet);
  float tension = uWeave.x;
  float fray = uWeave.y;
  float p = 6.4 - 3.85 * tension + f.z * (1.1 + fray * 2.);
  float lift = .08 + .52 * tension;
  float spread = (.028 + fray * .62) * a.gap;
  vec3 da = a.d + f * spread * (.16 + a.e);
  vec3 db = b.d + g * spread * (.16 + b.e);
  vec3 mid = (da + db) * vec3(.16, .16, .77) * lift;
  mid.xy += spread * (f.xy - g.yz) * .73;
  mid.z += a.gap * (.14 + fray * .32) * g.z;
  mid.z += uCarry * a.gap * (cord - 1.) * .063;
  vec3 power = max(vec3(1.25), p * vec3(2.8, 2.8, .92));
  vec3 A = (da - mid) * pow(vec3(s),power - 1.);
  vec3 B = (db - mid) * pow(vec3(t),power - 1.);
  vec3 pos = mix(a.p, b.p, t) + mid + s * A + t * B;
  vec3 diff = b.p - a.p + power * (B - A);

  vec3 v = eye(pos);
  vec3 dv = eye(pos + diff) - v;
  vec2 slope = dv.xy - v.xy * (dv.z / max(.1, uLens.z + v.z));
  vec2 normal = normalize(vec2(-slope.y, slope.x) + vec2(.00001));
  gl_Position = project(v);
  float blur = coc(v);
  float width = .88 + uScreen.z * .23 + blur;
  gl_Position.xy += 2. * normal * width * side * gl_Position.w / uScreen.xy;

  float brightness = .74 + f.y * .75;
  float tip = max(pow(s, 9.),pow(t, 9.));
  float e = mix(a.e,b.e,t);
  float density = a.gap / .115;
  float exposure = uScreen.w * density * uScreen.z;
  float shade = (.42 + .58 * max(0., dot(normal,vec2(.36,.93)))) * .72 + .28;
  float base = (.45 + 1.83 * exp(-6. * e)) * brightness * shade;
  float edgeLuma = (.74 + e * (.32 + 2.74 * tip * tip));
  float energy = edgeLuma * base * exposure / uDetail.x * uWeave.z;
  energy *= mix(a.mask, b.mask, t);
  vLight = vec4(energy, energy * (.045 + e * 2. * tip * tip + .24 * exp(-8.*e) + uCarry*.122), 0., 0.);
  vLine = vec4(side, width, f.x + .5, t);
  if (a.mask + b.mask < .001) gl_Position = vec4(2.,2.,2.,1.);
}
`

const transmission = `
uniform highp sampler2D uScreenDepth;
uniform bool uWalls;
uniform vec2 uInvSize;
float transmission(float width) {
  if (!uWalls) return 1.;
  vec2 uv = gl_FragCoord.xy * uInvSize;
  vec2 d = textureLod(uScreenDepth,uv,log2(max(1.6,width*.9))).rg;
  float depth = d.r / max(.002,d.g);
  float hide = smoothstep(.0025,.0135,gl_FragCoord.z-depth);
  return 1. - .988 * d.g * hide;
}
`
export const silkFragment = `#version 300 es
precision highp float;
in vec4 vLight;
in vec4 vLine;
uniform float uBeads;
out vec4 color;
${transmission}
void main() {
  float q = max(0.,1. - vLine.x * vLine.x);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00583)) + vLine.z));
  float profile = q*q * mix(.57 + grain * .86, 1., smoothstep(1., 3.8, vLine.y));
  // The grain is tied to arc position. Shallow focus hides individual beads.
  float phase = vLine.w * (42. + 49. * vLine.z) + 171. * vLine.z;
  float speck = fract(sin(floor(phase) * .9137 + vLine.z*61.91) * 112.13);
  float drop = smoothstep(.04, .39, min(fract(phase), 1. - fract(phase)));
  float gather = .11 + drop * (speck * speck) * 4.88;
  profile *= mix(1., gather, uBeads*(1.-smoothstep(1.6,5.8,vLine.y)));
  color = vLight * (profile / max(vLine.y, .7)) * transmission(vLine.y);
}
`

// The diameter of a tip grows with the circle of confusion. Divide by
// projected area so a blurred bead still carries the same total light.
export const tipVertex = common + `
out vec2 vTip;
void main() {
  Knot k = knot(gl_InstanceID);
  vec3 rnd = rand3(float(gl_VertexID) * 7.129 + float(gl_InstanceID) * 32.51);
  vec3 jitter = rnd * (.145 + .6 * uWeave.y) * k.gap * (.18 + k.e);
  vec3 p = eye(k.p + k.d + jitter);
  gl_Position = project(p);
  float blur = coc(p);
  float s = uScreen.z / gl_Position.w;
  float hot = k.e * (1.34 + rnd.z) * (1.-.64*uCarry);
  float size = (1. + .4 * rnd.y + hot * .91) * s;
  float radius = sqrt(.52 + size * size + blur * blur);
  gl_PointSize = 2. * radius;
  float density = k.gap / .115;
  float e = (.094 + hot * 3.4) * k.mask * size * size * density * density;
  e *= uScreen.w * uWeave.w / (radius * radius * uDetail.z);
  vTip = vec2(e, blur / radius);
  if (k.mask <= .001) gl_Position = vec4(2.,2.,2.,1.);
}
`

export const tipFragment = `#version 300 es
precision highp float;
in vec2 vTip;
out vec4 color;
${transmission}
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r = dot(p,p);
  float q = max(0.,1.-r);
  float profile = mix(3. * q*q, 1.19 * (1.-smoothstep(.55,1.,r)), vTip.y);
  float emission = profile * vTip.x * transmission(1.6+vTip.y*6.);
  color = vec4(0., emission, 0., 0.);
}
`

// Each sample across a crest specifies a cubic spine. Thread index controls
// where we sit within a bundle, page index controls which crest we sample.
const traceCommon = common + `
uniform highp sampler2D uTrace;
uniform vec4 uBundle; // samples per path, fibers per sample, seed, turbulence

void loadFiber(int id, out vec4 a, out vec4 b, out vec4 c, out vec4 d) {
  ivec2 tc = ivec2(4*(id % 64), id / 64);
  a = texelFetch(uTrace,tc,0);
  b = texelFetch(uTrace,tc+ivec2(1,0),0);
  c = texelFetch(uTrace,tc+ivec2(2,0),0);
  d = texelFetch(uTrace,tc+ivec2(3,0),0);
}
void spine(int id, float index, out vec4 a, out vec4 b, out vec4 c, out vec4 d, out vec3 rnd, out float along, out vec3 across) {
  int n = int(uBundle.x);
  int j = id + id/n;
  vec4 a1,b1,c1,d1;
  loadFiber(j,a,b,c,d);
  loadFiber(j+1,a1,b1,c1,d1);
  across = mix(c1.xyz-c.xyz,d1.xyz-d.xyz,.33);
  float k = float(id % n);
  float p = k + uBundle.z * .18;
  rnd = rand3(p * 141.563 + 2.3 * index);
  float u = (index + .5 + .13 * rnd.x) / uBundle.y;
  float v = u + .26 * sin(u * 3.14159) * cos((k + u) * 2.0944);
  a = mix(a,a1,u);
  b = mix(b,b1,u);
  c = mix(c,c1,v);
  d = mix(d,d1,v);
  along = (k + v) / uBundle.x;
  float t = uDetail.w;
  float bundle = p + u;
  float corrugation = .5 + .5 * sin(1.72 * bundle + 1.2 * sin(.163*bundle + t*2.3));
  float noise = sin(.81 * bundle + 2.11*t) * sin(2.3*bundle - 1.7*t);
  float scatter = uWeave.y * c.w;
  float teeth = uBundle.w * (.038 * noise + .032 * corrugation) * (1. - uCarry*.38);
  vec3 offset = vec3(.36*teeth,.62*teeth,teeth) + rnd * (.006 + scatter * .029);
  d.xyz += offset;
  c.xyz += .67 * offset + scatter * rnd.zxy * .024;
  b.xyz += scatter * rnd.xzy * .032;
  b.w *= .56 + .84 * corrugation * corrugation;
}

// A neck under strain opens small gaps that let the far fibers shine
// through. The surface closes again once the lip has unfurled.
float stretch(vec4 a, vec4 b, vec4 d) {
  float reach = length(d.xy - b.xy);
  return uCarry * smoothstep(.36,.56,d.z-a.z) *
    smoothstep(.017,.124,reach) * (1.-smoothstep(.28,.64,reach)) *
    (1.-smoothstep(1.4,2.5,d.w));
}
`

export const wallVertex = traceCommon + `
out float weight;
void main() {
  int n = int(uBundle.x);
  int knotID = gl_InstanceID + gl_InstanceID / n + (gl_VertexID % 2);
  vec4 a,b,c,d;
  loadFiber(knotID,a,b,c,d);
  float t = float(gl_VertexID/2)/uDetail.y;
  float s = 1.-t;
  vec3 ab = mix(a.xyz,b.xyz,t), bc = mix(b.xyz,c.xyz,t), cd = mix(c.xyz,d.xyz,t);
  vec3 pos = mix(mix(ab,bc,t),mix(bc,cd,t),t);
  pos.z += (uWeave.x-.5) * t*s * d.z;
  gl_Position = project(eye(pos));
  weight = smoothstep(.0,.17,t) * (1.-smoothstep(.84,1.,t)) * min(1.,a.w) * (1.-.356*stretch(a,b,d));
  if (uBacklight > 0.) {
    float u = float(knotID % (n + 1)) / float(n);
    float open = smoothstep(.12,.32,d.z-a.z)*smoothstep(.039,.173,length(d.xy-b.xy))*(1.-smoothstep(.37,.71,length(d.xy-b.xy)));
    float bars = smoothstep(.13,.34,.5+.5*sin(6.283185*42.*u+.97*cos(19.*u)));
    weight *= 1. - uBacklight*open*(.96*bars)*smoothstep(.338,.726,t);
  }
}
`
export const wallFragment = `#version 300 es
precision highp float;
in float weight;
out vec4 color;
void main() {
  if (weight < .02) discard;
  color = vec4(weight * gl_FragCoord.z, weight,0.,0.);
}
`
export const traceVertex = traceCommon + `
out vec4 vLight;
out vec4 vLine;
void main() {
  float t = float(gl_VertexID/2) / uDetail.y;
  float s = 1.-t;
  float side = float((gl_VertexID%2)*2-1);
  vec4 a,b,c,d; vec3 rnd, across; float along;
  int threads = int(uBundle.y);
  spine(gl_InstanceID/threads, float(gl_InstanceID%threads),a,b,c,d,rnd,along,across);
  vec3 ab = mix(a.xyz,b.xyz,t), bc = mix(b.xyz,c.xyz,t), cd = mix(c.xyz,d.xyz,t);
  float taut = uWeave.x - .5;
  vec3 left = mix(ab,bc,t), right = mix(bc,cd,t);
  vec3 pos = mix(left,right,t);
  pos.z += taut * t*s * d.z;
  vec3 v = eye(pos);
  vec3 dv = eye(pos + right - left + vec3(0.,0.,taut*(s-t)*d.z/3.)) - v;
  vec2 slope = dv.xy - v.xy * (dv.z / max(.1, uLens.z + v.z));
  vec2 normal = normalize(vec2(-slope.y,slope.x) + vec2(.00001));
  gl_Position = project(v);
  float width = .88 + uScreen.z * .23 + coc(v);
  gl_Position.xy += 2. * normal * width * side * gl_Position.w / uScreen.xy;
  float power = a.w * (.9 + rnd.y) * uScreen.z * uScreen.w * (384. / uBundle.x) / uBundle.y;
  float over = pow(t,8.+19.*uBeads);
  float ribs = pow(.5+.5*sin(along*6.283185*99. + 1.14*sin(37.*along + uDetail.w)),2.);
  float shaft = smoothstep(.12,.8,t) * (.33 + .48 * over) * (.52 + b.w) * (.095 + 1.21 * ribs);
  float rim = over * (.38 - .11*uBeads + (2.37 - .40*uBeads) * over) * (.51 + .88*ribs);
  float shade = .19 + .77 * abs(normal.x*.51+normal.y*.86);
  float fleck = clamp(.56+1.25*rnd.z,0.,1.);
  shaft *= (.59 + .61*fleck) * d.w;
  rim *= .5 + .98*fleck;
  // Colored light arrives through the inside of the lip. The front
  // remains nearly dark, so the near threads silhouette against it.
  float back = smoothstep(-.083,.146,eye(d.xyz).z-eye(b.xyz).z);
  float bud = uCarry*smoothstep(2.7,3.9,d.w)*(1.-smoothstep(.19,.51,b.w));
  float grazing = smoothstep(.16,.72,t) * (1.-.71*over);
  float forward = uCarry*back*grazing*(.012+.115*b.w)*(.42+.58*fleck)*(1.-bud);
  float stretchLight = stretch(a,b,d);
  forward += stretchLight * .085 * back * grazing;
  shaft *= 1.-uCarry*(.66-.68*back);
  shaft *= 1.-.64*stretchLight;
  shaft += bud*.39*smoothstep(.005,.28,t)*(1.-smoothstep(.24,.68,t))*(.48+.51*ribs);
  rim *= (1.-.29*uCarry)*(1.-.92*bud);
  if (uBacklight > 0.) {
    vec3 n = cross(across,right-left);
    vec3 ne = (eye(pos+n)-v) / max(1e-6,length(n));
    vec3 view = normalize(vec3(v.xy,uLens.z+v.z));
    float facing = clamp(dot(ne,view),-1.,1.);
    float through = smoothstep(-.11,.45,facing);
    float rimLight = pow(1.-abs(facing),6.);
    float strain = smoothstep(.19,.42,d.z-a.z)*(1.-smoothstep(.42,.79,length(d.xy-b.xy)));
    float falloff = smoothstep(.072,.8,t)*(1.-over*.82);
    float spread = smoothstep(.178,.426,length(d.xy-b.xy))*(1.-smoothstep(.267,.438,d.z-a.z));
    float lit = .118 + .64*through - .114*strain + spread*(.857+1.73*(1.-through));
    shaft *= mix(1.,lit,uBacklight);
    forward *= mix(1.,.016+.76*through+.12*spread,uBacklight);
    forward += uBacklight * spread * smoothstep(.05,.415,t) * (.138+.288*b.w) * (.98-.56*through) * (.347+1.072*ribs);
    forward += uBacklight*falloff*((.0008+.229*b.w)*strain*through*smoothstep(.41,.896,t) + .066*rimLight*(.59+.71*strain))*(.64+.36*fleck);
  }
  vLight = vec4(uWeave.z * shaft * shade, uWeave.w * (rim * b.w + forward),0.,0.) * power * 3.86;
  vLine = vec4(side,width,rnd.y+.5,t);
  if (a.w < .0001) gl_Position = vec4(2.,2.,2.,1.);
}
`

export const pearlVertex = traceCommon + `
out vec2 vTip;
void main() {
  vec4 a,b,c,d; vec3 rnd, across; float along;
  spine(gl_InstanceID,float(gl_VertexID),a,b,c,d,rnd,along,across);
  vec3 p = eye(d.xyz + rnd.zxy * (.01 + .043*uWeave.y) * c.w);
  gl_Position = project(p);
  float blur = coc(p);
  float s = uScreen.z / gl_Position.w;
  float size = (.68 + .91 * rnd.z + b.w * .39) * (1. + .17*uBeads - .124*uCarry) * s;
  blur *= 1.-.459*uBacklight;
  float radius = sqrt(.52 + size * size + blur * blur);
  gl_PointSize = 2. * radius;
  float bud = uCarry*smoothstep(2.7,3.9,d.w)*(1.-smoothstep(.19,.51,b.w));
  float e = (14.2 + 22.*bud) * a.w * b.w * size * size * (384. / uBundle.x);
  e *= uScreen.w * uWeave.w / (radius * radius * uBundle.y);
  vTip = vec2(e, blur / radius);
  if (a.w < .0001) gl_Position = vec4(2.,2.,2.,1.);
}
`

export const fullscreen = `#version 300 es
precision highp float;
out vec2 uv;
void main() {
  uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(2.*uv-1.,0.,1.);
}
`

export const resolveFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uLight;
uniform vec3 uBase;
uniform vec3 uTint;
uniform vec3 uPeak;
uniform vec4 uGround;
uniform vec4 uPost;
out vec4 color;

// Approximate a smooth Gaussian with a cubic B-spline on each mip level.
// Four hardware-filtered reads cover 16 neighboring texels. Blending whole
// levels keeps the scattering radius continuous across resizes and zooms.
vec2 halo(float level) {
  vec2 dim = vec2(textureSize(uLight, int(level)));
  vec2 pos = uv * dim - .5;
  vec2 base = floor(pos);
  vec2 a = pos - base, b = 1. - a;
  vec2 v0 = b*b*b/6.;
  vec2 v1 = (4. - 6.*a*a + 3.*a*a*a)/6.;
  vec2 v2 = (4. - 6.*b*b + 3.*b*b*b)/6.;
  vec2 v3 = a*a*a/6.;
  vec2 left = v0 + v1, right = v2 + v3;
  vec2 lo = (base - .5 + v1 / left) / dim;
  vec2 hi = (base + 1.5 + v3 / right) / dim;
  vec2 a0 = mix(textureLod(uLight,lo,level).rg,textureLod(uLight,vec2(hi.x,lo.y),level).rg,right.x);
  vec2 a1 = mix(textureLod(uLight,vec2(lo.x,hi.y),level).rg,textureLod(uLight,hi,level).rg,right.x);
  return mix(a0,a1,right.y);
}

void main() {
  vec2 f = textureLod(uLight, uv, 0.).rg;
  vec2 spread = vec2(0.);
  if (uPost.x > 0.) {
    float end = floor(log2(float(max(textureSize(uLight,0).x,textureSize(uLight,0).y))));
    float level = clamp(1.94+log2(uPost.z),0.,end);
    float k = min(end,floor(level));
    float t = fract(level);
    vec2 a = halo(k);
    vec2 b = halo(min(k+1.,end));
    vec2 c = halo(min(k+2.,end));
    vec2 d = halo(min(k+3.,end));
    spread = mix(.31*a+.21*b+.33*c, .31*b+.21*c+.33*d,t);
  }
  vec2 l = (f + spread * uPost.x) * uPost.y;
  float silk = 1. - exp(-max(0.,l.x-.03));
  float light = 1. - exp(-l.y*l.y/(l.y+.012));
  float peak = 1. - exp(-.136 * l.y);
  vec3 c = mix(silk * uBase, mix(uTint, uPeak, peak), light);
  float alpha = mix(silk, 1., light);
  float lens = 1. - .29 * dot(uv-.5,uv-.5);
  c *= lens;
  alpha *= lens;
  color = vec4(c + (1.-alpha)*uGround.rgb, alpha + (1.-alpha)*uGround.a);
}
`
