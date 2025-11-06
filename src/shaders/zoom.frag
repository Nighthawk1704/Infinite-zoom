// zoom.frag
precision highp float;
uniform float uTime;
uniform float uSpeed;        // positive speed
uniform float uDirection;    // 1.0 or -1.0
uniform sampler2D uTexA;     // current scene
uniform sampler2D uTexB;     // next scene
uniform float uMix;          // crossfade between scenes (0..1)
uniform vec2 uResolution;
uniform vec2 uPointer;       // normalized pointer [0..1], center is 0.5
varying vec2 vUv;

// noise helper
float rand(vec2 co){ return fract(sin(dot(co.xy,vec2(12.9898,78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = rand(i);
  float b = rand(i + vec2(1.0, 0.0));
  float c = rand(i + vec2(0.0, 1.0));
  float d = rand(i + vec2(1.0, 1.0));
  vec2 u = f*f*(3.0-2.0*f);
  return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

// filmic tone mapping (simple)
vec3 filmic(vec3 x){
  x = max(vec3(0.0), x - 0.004);
  x = (x*(6.2*x+0.5)) / (x*(6.2*x+1.7)+0.06);
  return pow(x, vec3(1.0/1.2));
}

void main(){
  // normalized coords - center origin
  vec2 uv = vUv;
  vec2 center = vec2(0.5, 0.5);

  // pointer parallax offset: small shift based on pointer relative to center
  vec2 p = (uPointer - 0.5) * 0.08; // tweak for parallax strength

  // compute a continuous log-scale "L" that moves over time (frame-rate independent)
  float t = uTime * uSpeed * uDirection * 0.2;

  // Exponential zoom: scale = exp(L), map uv -> (uv-center)/scale + center
  // We'll create two sample scales so we can blend resolution smoothly
  float scaleA = exp(t);          // zoom amount for scene A
  float scaleB = exp(t + 1.2);    // next scene a little further ahead
  // clamp scales to avoid extreme values
  scaleA = clamp(scaleA, 0.0005, 200.0);
  scaleB = clamp(scaleB, 0.0005, 200.0);

  vec2 uvA = (uv - center - p) / scaleA + center + p * 0.5;
  vec2 uvB = (uv - center - p) / scaleB + center + p * 0.5;

  // optionally wrap so textures tile when zooming out-of-bounds
  uvA = fract(uvA);
  uvB = fract(uvB);

  // sample textures
  vec3 colA = texture2D(uTexA, uvA).rgb;
  vec3 colB = texture2D(uTexB, uvB).rgb;

  // crossfade using uMix (drives scene transitions, controlled from JS)
  vec3 col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

  // add subtle animated grain
  float g = (noise(uv * uResolution.xy * 0.2 + uTime * 0.5) - 0.5) * 0.03;
  col += g;

  // vignette
  float dist = distance(uv, center);
  col *= smoothstep(0.8, 0.3, dist);

  // filmic color
  col = filmic(col);

  gl_FragColor = vec4(col, 1.0);
}
