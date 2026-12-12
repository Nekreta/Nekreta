"use client";

import { useEffect, useRef } from "react";

/**
 * A night sky with the northern lights, as if you lie in the snow and look up.
 * Drawn live with WebGL so the curtains slowly fold, the rays shimmer and the
 * stars twinkle. With reduced motion it is one still frame. Without WebGL the
 * dark background of the parent shows through.
 */

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}";

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<5;i++){ v += a*noise(p); p = p*2.03 + vec2(1.7,9.2); a *= 0.5; }
  return v;
}
float fbm3(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<3;i++){ v += a*noise(p); p = p*2.1 + vec2(3.1,1.3); a *= 0.5; }
  return v;
}

// one curtain: returns rgb contribution
vec3 curtain(vec2 uv, float id, float base, float slope, float amp, float bright, float t){
  float x = uv.x;
  float warp = fbm(vec2(x*0.7 + id*7.0, t*0.03 + id));
  float s = x + 0.30*(warp-0.5);                 // follows the folds
  float edge = base + slope*(x-0.9) - 0.22*pow(x-0.9,2.0)
             + amp*(fbm(vec2(s*0.8 + id*3.0, t*0.04 + id*2.0)) - 0.5)
             + 0.05*sin(s*3.2 + t*0.05 + id*2.0)
             + 0.012*(noise(vec2(s*30.0 + t*0.3, id)) - 0.5);
  float d = uv.y - edge;
  // rays: soft, several scales, drifting
  float r1 = fbm3(vec2(s*14.0 + t*0.12, t*0.10 + id*5.0));
  float r2 = noise(vec2(s*45.0 + t*0.45, t*0.3 + id));
  float r3 = noise(vec2(s*120.0 - t*0.8, id*3.0));
  float rays = smoothstep(0.25, 0.80, r1)*0.75 + r2*0.35 + r3*0.12;
  rays = 0.25 + rays;
  float pn = 0.65*noise(vec2(s*1.4 - t*0.035, id*9.0)) + 0.35*noise(vec2(s*3.1 + t*0.02, id*4.0));
  float patchy = 0.08 + 0.92*smoothstep(0.12, 0.88, pn);
  float h = 0.10 + 0.22*fbm(vec2(s*2.5 + 4.0, id + t*0.02));
  h *= mix(0.35, 1.0, patchy);
  rays *= mix(smoothstep(0.55,0.95,r1+0.25*r2)*1.6, 1.0, patchy);
  float up   = d > 0.0 ? exp(-d/h) : exp(-pow(d/0.018, 2.0));
  float core = d > 0.0 ? exp(-d/0.03) : exp(-pow(d/0.014, 2.0));
  float haze = d > 0.0 ? exp(-d/0.35) : exp(-pow(d/0.05, 2.0));
  vec3 green  = vec3(0.22, 1.00, 0.50);
  vec3 teal   = vec3(0.12, 0.80, 0.60);
  vec3 violet = vec3(0.50, 0.20, 0.70);
  vec3 col = mix(green, teal, smoothstep(0.02, 0.15, d));
  col = mix(col, violet, smoothstep(0.10, 0.40, d)*0.8);
  vec3 c = col*up*rays*1.1 + vec3(0.6,1.0,0.62)*core*rays*1.0 + vec3(0.02,0.18,0.10)*haze*patchy*0.45;
  c += vec3(0.85,0.2,0.45)*exp(-pow((d+0.02)/0.012,2.0))*rays*0.18;
  return c*patchy*bright;
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = vec2((frag.x - 0.5*uRes.x)/uRes.y + 0.9, frag.y/uRes.y); // centred so narrow screens see the middle of the arc
  float t = uTime;
  // sky
  float y = frag.y/uRes.y;
  vec3 sky = mix(vec3(0.020,0.035,0.055), vec3(0.004,0.006,0.016), smoothstep(0.0, 0.9, y));
  // stars
  vec3 stars = vec3(0.0);
  for(int l=0;l<2;l++){
    float sc = l==0 ? uRes.y/3.0 : uRes.y/6.5;
    vec2 g = frag/uRes.y*sc;
    vec2 id = floor(g); vec2 f = fract(g)-0.5;
    float r = hash(id + float(l)*17.0);
    if (r > (l==0 ? 0.985 : 0.992)) {
      vec2 off = vec2(hash(id+3.1), hash(id+7.7))-0.5;
      float dd = length(f - off*0.6);
      float tw = 0.65 + 0.35*sin(t*(1.5+r*3.0) + r*40.0);
      float b = (l==0 ? 0.55 : 1.0)*tw*smoothstep(0.12, 0.0, dd);
      stars += vec3(0.85,0.9,1.0)*b;
    }
  }
  // perspective: curtains a bit compressed toward the bottom
  vec2 a = vec2(uv.x, uv.y);
  vec3 au = vec3(0.0);
  au += curtain(a, 0.0, 0.40, 0.30, 0.40, 1.00, t);
  au += curtain(a, 1.0, 0.70, 0.18, 0.30, 0.45, t*0.9);
  // stars dimmed behind aurora
  float veil = clamp(dot(au, vec3(0.33)), 0.0, 1.0);
  vec3 col = sky + stars*(1.0-veil*0.8) + au;
  // tone map + slight vignette
  col = 1.0 - exp(-col*1.3);
  vec2 q = frag/uRes; col *= 0.75 + 0.25*smoothstep(1.1, 0.3, length(q-0.5));
  // dither
  col += (hash(frag + fract(t)) - 0.5)/255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Draw at a lower resolution and let CSS scale it up: the sky is soft anyway. */
const RENDER_SCALE = 0.5;
/** Start a little way in, where the curtains look good. */
const START_TIME = 40;

export function AuroraSky({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let sized = false;
    let elapsed = 0;
    let last = 0;

    const draw = () => {
      gl.uniform1f(uTime, START_TIME + elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2) * RENDER_SCALE;
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (!sized || canvas.width !== width || canvas.height !== height) {
        sized = true;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uRes, width, height);
      }
      draw();
    };

    const tick = (now: number) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
      frame = window.requestAnimationFrame(tick);
    };
    const start = () => {
      if (still || frame) return;
      last = 0;
      frame = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    intersectionObserver.observe(canvas);
    resize();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
