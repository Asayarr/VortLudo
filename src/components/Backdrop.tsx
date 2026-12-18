import { useEffect, useRef } from 'react';

export type Palette = 'title' | 'play' | 'boss' | 'shop';

// 每套配色三种颜色：亮带 / 暗底 / 中间色
const PALETTES: Record<Palette, number[][]> = {
  title: [[0.86, 0.3, 0.25], [0.09, 0.18, 0.36], [0.13, 0.13, 0.19]],
  play: [[0.2, 0.58, 0.4], [0.05, 0.2, 0.15], [0.1, 0.36, 0.26]],
  boss: [[0.66, 0.16, 0.3], [0.17, 0.04, 0.11], [0.36, 0.09, 0.22]],
  shop: [[0.84, 0.56, 0.2], [0.2, 0.1, 0.28], [0.44, 0.24, 0.38]],
};

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

// 原创旋涡"油彩"桌布：极坐标扭转 + 迭代扰动，再量化成像素块
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uBoost;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
void main(){
  float px = max(2.0, floor(length(uRes) / 380.0));
  vec2 fc = floor(gl_FragCoord.xy / px) * px;
  vec2 uv = (fc - 0.5 * uRes) / length(uRes);
  float r = length(uv);
  float twist = 3.2 + uBoost * 0.45;
  float ang = atan(uv.y, uv.x) - twist * r + uTime * 0.07;
  vec2 p = vec2(cos(ang), sin(ang)) * r * (26.0 + uBoost * 1.6);
  vec2 q = p;
  float t = uTime * 0.6;
  for (int i = 0; i < 5; i++) {
    q += sin(max(q.x, q.y)) + p;
    p += 0.5 * vec2(cos(5.11 + 0.35 * q.y + t * 0.131), sin(q.x - 0.113 * t));
    p -= cos(p.x + p.y) - sin(p.x * 0.711 - p.y);
  }
  float paint = clamp(length(p) * (0.022 + uBoost * 0.0016), 0.0, 2.0);
  float ca = max(0.0, 1.0 - 2.0 * abs(1.0 - paint));
  float cb = max(0.0, 1.0 - 2.0 * abs(paint));
  float cc = 1.0 - min(1.0, ca + cb);
  vec3 col = uA * ca + uB * cb + uC * cc;
  float vig = 0.78 + 0.22 * (1.0 - r * 1.4);
  col = col * (vig + uBoost * 0.06) + uA * (ca * uBoost * 0.085);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export function SwirlBackground({
  palette,
  lowPower,
  intensity = 0,
}: {
  palette: Palette;
  lowPower: boolean;
  intensity?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(PALETTES[palette]);
  const lowRef = useRef(lowPower);
  const targetIntensityRef = useRef(0);
  target.current = PALETTES[palette];
  lowRef.current = lowPower;
  targetIntensityRef.current = Math.max(0, Math.min(1.6, intensity));

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
    if (!gl) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uBoost = gl.getUniformLocation(prog, 'uBoost');
    const uCol = ['uA', 'uB', 'uC'].map((n) => gl.getUniformLocation(prog, n));

    const cur = target.current.map((c) => [...c]);
    let curIntensity = 0;
    let raf = 0;
    let last = performance.now();
    let time = 20;
    const resize = () => {
      // 半分辨率渲染，再由 CSS 放大，省电又更有像素味
      const w = Math.max(1, Math.floor(window.innerWidth / 2));
      const h = Math.max(1, Math.floor(window.innerHeight / 2));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!lowRef.current) {
        curIntensity += (targetIntensityRef.current - curIntensity) * Math.min(1, dt * 3.0);
        time += dt * (1 + curIntensity * 0.65);
      }
      const k = Math.min(1, dt * 2.5);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) cur[i][j] += (target.current[i][j] - cur[i][j]) * k;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uBoost, lowRef.current ? 0 : curIntensity);
      uCol.forEach((u, i) => gl.uniform3f(u, cur[i][0], cur[i][1], cur[i][2]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="swirl-bg" />;
}

export function CrtOverlay({ enabled }: { enabled: boolean }) {
  if (!enabled) return <div className="vignette" />;
  return (
    <>
      <div className="vignette" />
      <div className="crt" />
    </>
  );
}
