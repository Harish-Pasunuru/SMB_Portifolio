/**
 * Shared portrait-silhouette-masked crimson energy & atmospheric renderer (V2.1).
 *
 * Uses a SINGLE offscreen WebGL1 GLSL fragment shader plus a 2D atmosphere pass
 * (subtle V1-inspired diagonal crimson lightning arcs, hairline architectural
 * plate seams, and floating red sparkles), then blits each finished frame onto
 * every diagonal polygon shard's 2D canvas. That guarantees pixel-locked alignment
 * across all shards during scroll separation while using only ONE WebGL context.
 *
 * Key V2.1 design:
 *  - Builds a multi-radius blurred alpha mask directly from the transparent
 *    portrait WebP (R = tight rim, G = mid organic splash, B = soft outer smoke)
 *    so deep crimson fluid energy tightly hugs the hair, head, and shoulders and
 *    fades cleanly into the predominantly dark obsidian background (~55% calmer
 *    than V2's broad explosion, aligned with Portfolio_Reference.mp4 00:02–00:09).
 *  - Graceful animated 2D Canvas fallback (also silhouette-masked) when WebGL is
 *    unavailable; pauses when hidden/offscreen/split; static under reduced motion.
 */

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uAnchor;
uniform vec2 uPointer;
uniform float uIsMobile;
uniform float uSplit;
uniform sampler2D uPortraitMask;
uniform float uHasMask;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(13.1, 7.7);
    a *= 0.50;
  }
  return v;
}

float ridged(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  mat2 rot = mat2(0.76, -0.65, 0.65, 0.76);
  for (int i = 0; i < 3; i++) {
    float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
    v += a * n * n;
    p = rot * p * 2.15 + vec2(5.4, 11.2);
    a *= 0.48;
  }
  return v;
}

void main() {
  // DOM coordinates: uv.y = 0 top, 1 bottom
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Predominantly dark obsidian-slate architectural backdrop (reference 00:02–00:09)
  vec3 bg = vec3(0.016, 0.018, 0.025);
  float diagSheen = smoothstep(0.92, 0.04, uv.x * 0.86 + uv.y * 0.54);
  bg += vec3(0.042, 0.048, 0.062) * pow(diagSheen, 1.75);

  // Subtle diagonal brushed catch-light across upper panels
  float band = exp(-pow((uv.x * 0.68 - uv.y * 0.36 - 0.08) * 4.8, 2.0));
  bg += vec3(0.018, 0.024, 0.032) * band * (1.0 - uv.y * 0.5);

  // Whisper of dark burgundy atmospheric lighting in lower-left & far-right corners
  vec2 bl = (uv - vec2(0.14, 0.90)) * vec2(aspect * 0.65, 1.55);
  float blMist = exp(-dot(bl, bl) * 3.0);
  bg += vec3(0.068, 0.004, 0.014) * blMist;

  // Aspect-corrected coordinates anchored around the portrait
  vec2 anchor = uAnchor;
  vec2 d = uv - anchor;
  d.x *= aspect;

  float t = uTime * 0.30;
  vec2 p = d * (uIsMobile > 0.5 ? 3.2 : 2.95) - uPointer * 0.22;

  // Slow organic upward smoke curl (zero radial starburst / zero atan seam)
  vec2 q = vec2(
    fbm(p + vec2(0.0, t * 0.52)),
    fbm(p + vec2(5.2, 1.4 - t * 0.44))
  );
  vec2 r = vec2(
    fbm(p + 2.8 * q + vec2(1.7, t * 0.66)),
    fbm(p + 2.6 * q + vec2(8.3, 2.8 - t * 0.56))
  );
  float plasma = fbm(p + 2.5 * r);

  // Organic noise displacement applied to the portrait silhouette alpha mask
  vec2 disp = ((r - 0.5) * 0.078 + (q - 0.5) * 0.042) * (uIsMobile > 0.5 ? 1.12 : 1.0);
  disp.x /= max(aspect, 0.55);
  // Slight upward & rightward drift so crimson smoke curls gently off hair & shoulders
  vec2 drift = vec2(0.005 + sin(uTime * 0.28 + uv.y * 5.0) * 0.004, -0.010);

  float mTight = 0.0;
  float mMid = 0.0;
  float mWide = 0.0;
  float mBase = 0.0;

  if (uHasMask > 0.5) {
    mBase  = texture2D(uPortraitMask, clamp(uv, 0.0, 1.0)).r;
    mTight = texture2D(uPortraitMask, clamp(uv + disp * 0.58 + drift * 0.55, 0.0, 1.0)).r;
    mMid   = texture2D(uPortraitMask, clamp(uv + disp * 1.15 + drift * 0.95, 0.0, 1.0)).g;
    mWide  = texture2D(uPortraitMask, clamp(uv + disp * 1.65 + drift * 1.35, 0.0, 1.0)).b;
  } else {
    // Tight analytic head+shoulder fallback before portrait bitmap uploads
    float hd = length((d - vec2(0.0, uIsMobile > 0.5 ? -0.05 : -0.10)) * vec2(2.6, 1.9));
    float sd = length((d - vec2(0.0, uIsMobile > 0.5 ? 0.14 : 0.20)) * vec2(1.45, 2.2));
    float cd = min(hd, sd);
    mTight = smoothstep(0.32, 0.12, cd);
    mMid   = smoothstep(0.46, 0.18, cd - (plasma - 0.5) * 0.16);
    mWide  = smoothstep(0.64, 0.22, cd - (plasma - 0.5) * 0.26);
    mBase  = mTight;
  }

  // Calm breathing pulse (very restrained, never flashy)
  float pulse = 0.93 + 0.07 * sin(uTime * 0.92) + 0.03 * cos(uTime * 0.53);

  // Carve irregular dark obsidian pockets & fine wisp breaks into the crimson fluid
  // so it reads as billowing organic ink/smoke rather than a uniform outline/halo
  float wisp = fbm(p * 2.35 + q * 2.4 - vec2(t * 0.22, t * 0.48));
  float darkPocket = smoothstep(0.36, 0.72, fbm(p * 1.95 - r * 2.25 + vec2(0.0, t * 0.34)));
  float splashShape = smoothstep(0.22, 0.74, mMid) * smoothstep(0.28, 0.76, plasma + 0.12);
  float smokeShape  = smoothstep(0.08, 0.62, mWide) * smoothstep(0.34, 0.78, plasma * 0.7 + wisp * 0.35);

  // Broken, painterly rim glow hugging the displaced silhouette (no solid outline)
  float rimBreak = smoothstep(0.28, 0.76, wisp) * (1.0 - darkPocket * 0.52);
  float rimBand = smoothstep(0.16, 0.74, mTight) * (0.24 + 0.76 * rimBreak);
  float outerLick = smoothstep(0.38, 0.10, abs(mMid - 0.32)) * smoothstep(0.44, 0.78, plasma * 0.65 + wisp * 0.4);

  // Sparse, restrained liquid-crimson filament veins only inside the mid envelope
  float veinA = ridged(p * 2.15 + q * 2.2 - vec2(t * 0.28, -t * 0.52));
  float veins = pow(veinA, 3.6) * smoothstep(0.14, 0.68, mMid);

  // Controlled deep crimson & dark burgundy palette (~55% reduced intensity vs V2)
  vec3 cBurgundy = vec3(0.21, 0.007, 0.028);
  vec3 cDeepRuby = vec3(0.52, 0.015, 0.058);
  vec3 cCrimson  = vec3(0.84, 0.042, 0.108);
  vec3 cScarlet  = vec3(0.98, 0.155, 0.188);

  vec3 energy = vec3(0.0);
  energy += cBurgundy * smokeShape * 0.72;
  energy += mix(cDeepRuby, cCrimson, clamp(plasma * 1.15, 0.0, 1.0)) * splashShape * (1.0 - darkPocket * 0.68) * 0.68;
  energy += cCrimson * outerLick * 0.36;
  energy += mix(cDeepRuby, cCrimson, 0.55) * rimBand * 0.34;
  energy += cScarlet * veins * 0.58;

  // Hard containment window so energy vanishes gracefully into pure obsidian
  // beyond the outer feathered silhouette boundary
  float containment = smoothstep(0.02, 0.34, mWide + mBase * 0.4);
  energy *= containment * pulse;

  // Subtle boost only as polygon shards actively separate on scroll
  energy *= (1.0 + uSplit * 0.22);

  // Extra safeguard keeping far-left typography area calm and dark on desktop
  float leftGuard = uIsMobile > 0.5 ? smoothstep(0.24, 0.48, uv.y) : smoothstep(0.30, 0.54, uv.x);
  energy *= mix(0.22, 1.0, leftGuard);

  vec3 col = bg + energy;

  // Clean bottom floor fade & subtle edge vignette
  float bottomFade = smoothstep(1.02, 0.80, uv.y);
  col *= mix(0.38, 1.0, bottomFade);
  float vig = smoothstep(1.38, 0.46, length((uv - 0.5) * vec2(1.12, 1.05)));
  col *= mix(0.68, 1.0, vig);

  // Soft filmic compression keeping deep reds rich, never washed-out or neon pink
  col = col / (1.0 + col * 0.28);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

/**
 * Generates a midpoint-displaced diagonal lightning bolt (V1 aesthetic).
 */
function buildBolt(x1, y1, x2, y2, displace, depth) {
  let pts = [
    { x: x1, y: y1 },
    { x: x2, y: y2 },
  ];
  let offset = displace;
  for (let d = 0; d < depth; d += 1) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) * 0.5 + (Math.random() - 0.5) * offset;
      const my = (a.y + b.y) * 0.5 + (Math.random() - 0.5) * offset;
      next.push(a, { x: mx, y: my });
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    offset *= 0.54;
  }
  return pts;
}

/**
 * Draws a tinted alpha silhouette of `img` with optional CSS filter blur plus a
 * lightweight radial stamp fallback when `ctx.filter` is unsupported.
 */
function drawBlurredSilhouette(ctx, img, dx, dy, dw, dh, blurPx, tint, passes = 1) {
  ctx.save();
  const supportsFilter = typeof ctx.filter === 'string';
  if (supportsFilter) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    for (let i = 0; i < passes; i += 1) {
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.filter = 'none';
  } else {
    const steps = 10;
    ctx.globalAlpha = 0.24;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      ctx.drawImage(img, dx + Math.cos(a) * blurPx * 0.7, dy + Math.sin(a) * blurPx * 0.7, dw, dh);
    }
    ctx.globalAlpha = 1;
  }
  if (tint) {
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  ctx.restore();
}

export class HeroEnergyRenderer {
  constructor() {
    this.master = document.createElement('canvas');
    this.composite = document.createElement('canvas');
    this.compCtx = this.composite.getContext('2d', { alpha: false });

    // Multi-radius portrait silhouette mask canvas (R=tight, G=mid, B=wide)
    this.maskCanvas = document.createElement('canvas');
    this.maskCtx = this.maskCanvas.getContext('2d', { willReadFrequently: false });
    this.maskScratch = document.createElement('canvas');
    this.maskScratchCtx = this.maskScratch.getContext('2d', { willReadFrequently: false });
    this.hasMask = false;

    this.portraitImg = null;
    this.portraitBox = null; // normalized { x, y, w, h } inside .hero-stage

    this.targets = new Set();
    this.width = 640;
    this.height = 380;
    this.isMobile = false;
    this.anchor = { x: 0.755, y: 0.56 };
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.split = 0;
    this.reducedMotion = false;
    this.isVisible = true;
    this.rafId = 0;
    this.startTime = performance.now();
    this.lastFrame = 0;
    this.frameCount = 0;
    this.disposed = false;

    this.gl = null;
    this.program = null;
    this.uniforms = null;
    this.buffer = null;
    this.maskTex = null;
    this.ctx2d = null;
    this.fallbackSplashCanvas = null;

    this.arcs = [];
    this.sparkles = [];

    this._initContext();
    this._onVisibility = () => {
      if (!document.hidden && this.isVisible && !this.reducedMotion && !this.disposed) {
        this._schedule();
      }
    };
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  _initContext() {
    try {
      const gl =
        this.master.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'default',
          preserveDrawingBuffer: false,
        }) || this.master.getContext('experimental-webgl');

      if (gl) {
        const program = createProgram(gl);
        if (program) {
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );
          const posLoc = gl.getAttribLocation(program, 'aPos');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const tex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            1,
            1,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            new Uint8Array([0, 0, 0, 255])
          );

          this.gl = gl;
          this.program = program;
          this.buffer = buffer;
          this.maskTex = tex;
          this.uniforms = {
            uResolution: gl.getUniformLocation(program, 'uResolution'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uAnchor: gl.getUniformLocation(program, 'uAnchor'),
            uPointer: gl.getUniformLocation(program, 'uPointer'),
            uIsMobile: gl.getUniformLocation(program, 'uIsMobile'),
            uSplit: gl.getUniformLocation(program, 'uSplit'),
            uPortraitMask: gl.getUniformLocation(program, 'uPortraitMask'),
            uHasMask: gl.getUniformLocation(program, 'uHasMask'),
          };
          return;
        }
      }
    } catch {
      // Fall through cleanly to silhouette-masked 2D Canvas renderer
    }

    this.ctx2d = this.master.getContext('2d', { alpha: false });
  }

  get isWebGL() {
    return Boolean(this.gl && this.program);
  }

  setTargets(canvases) {
    this.targets.clear();
    canvases.forEach((canvas) => {
      if (canvas) {
        const ctx = canvas.getContext('2d', { alpha: false });
        if (ctx) this.targets.add({ canvas, ctx });
      }
    });
    this._syncTargetSizes();
    this.renderOnce(this.reducedMotion ? 4.2 : (performance.now() - this.startTime) * 0.001 + 2.5);
  }

  /**
   * Registers the loaded transparent portrait bitmap and its exact normalized
   * layout box inside `.hero-stage` ({ x, y, w, h } in 0..1) so the crimson
   * energy mask aligns pixel-for-pixel with Harish's silhouette.
   */
  setPortrait(img, box) {
    if (this.disposed) return;
    if (img && img.complete && img.naturalWidth > 0) {
      this.portraitImg = img;
    }
    if (box && box.w > 0 && box.h > 0) {
      this.portraitBox = box;
      this.anchor = {
        x: box.x + box.w * 0.5,
        y: box.y + box.h * 0.52,
      };
    }
    this._rebuildPortraitMask();
    this.renderOnce(this.reducedMotion ? 4.2 : (performance.now() - this.startTime) * 0.001 + 2.5);
  }

  _rebuildPortraitMask() {
    if (!this.portraitImg || !this.portraitBox || !this.maskCtx || !this.maskScratchCtx) return;

    const mw = this.isMobile ? 168 : 256;
    const mh = Math.max(96, Math.round(mw * (this.height / Math.max(this.width, 1))));
    this.maskCanvas.width = mw;
    this.maskCanvas.height = mh;
    this.maskScratch.width = mw;
    this.maskScratch.height = mh;

    const b = this.portraitBox;
    const dx = b.x * mw;
    const dy = b.y * mh;
    const dw = b.w * mw;
    const dh = b.h * mh;
    const unit = Math.min(dw, dh);

    const mCtx = this.maskCtx;
    const sCtx = this.maskScratchCtx;

    mCtx.save();
    mCtx.globalCompositeOperation = 'source-over';
    mCtx.fillStyle = '#000000';
    mCtx.fillRect(0, 0, mw, mh);

    // Pack 3 progressively dilated/feathered alpha channels using additive 'lighter'
    const channels = [
      { blur: Math.max(2, unit * 0.028), tint: '#ff0000', passes: 2, scale: 1.015 }, // R: tight rim
      { blur: Math.max(5, unit * 0.078), tint: '#00ff00', passes: 2, scale: 1.05 }, // G: mid splash
      { blur: Math.max(10, unit * 0.145), tint: '#0000ff', passes: 2, scale: 1.10 }, // B: soft outer smoke
    ];

    mCtx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < channels.length; i += 1) {
      const ch = channels[i];
      sCtx.clearRect(0, 0, mw, mh);
      const sw = dw * ch.scale;
      const sh = dh * ch.scale;
      const sx = dx - (sw - dw) * 0.5;
      const sy = dy - (sh - dh) * 0.62;
      drawBlurredSilhouette(sCtx, this.portraitImg, sx, sy, sw, sh, ch.blur, ch.tint, ch.passes);
      mCtx.drawImage(this.maskScratch, 0, 0);
    }

    // Softly mask out the very bottom seam so no flat horizontal red bar appears
    mCtx.globalCompositeOperation = 'source-over';
    const floorY = dy + dh * 0.84;
    const floorGrad = mCtx.createLinearGradient(0, floorY, 0, mh);
    floorGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
    mCtx.fillStyle = floorGrad;
    mCtx.fillRect(0, floorY, mw, mh - floorY);
    mCtx.restore();

    this.hasMask = true;

    if (this.gl && this.maskTex) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.maskCanvas);
    }

    // Pre-build a crisp silhouette-masked fallback splash bitmap for 2D mode
    if (!this.gl) {
      if (!this.fallbackSplashCanvas) {
        this.fallbackSplashCanvas = document.createElement('canvas');
      }
      this.fallbackSplashCanvas.width = mw;
      this.fallbackSplashCanvas.height = mh;
      const fCtx = this.fallbackSplashCanvas.getContext('2d');
      if (fCtx) {
        fCtx.clearRect(0, 0, mw, mh);
        sCtx.clearRect(0, 0, mw, mh);
        drawBlurredSilhouette(
          sCtx,
          this.portraitImg,
          dx - dw * 0.05,
          dy - dh * 0.06,
          dw * 1.1,
          dh * 1.1,
          Math.max(10, unit * 0.14),
          'rgba(128, 8, 28, 0.72)',
          2
        );
        fCtx.drawImage(this.maskScratch, 0, 0);

        sCtx.clearRect(0, 0, mw, mh);
        drawBlurredSilhouette(
          sCtx,
          this.portraitImg,
          dx - dw * 0.025,
          dy - dh * 0.03,
          dw * 1.05,
          dh * 1.05,
          Math.max(5, unit * 0.065),
          'rgba(204, 16, 40, 0.78)',
          2
        );
        fCtx.drawImage(this.maskScratch, 0, 0);

        sCtx.clearRect(0, 0, mw, mh);
        drawBlurredSilhouette(
          sCtx,
          this.portraitImg,
          dx,
          dy,
          dw,
          dh,
          Math.max(2, unit * 0.024),
          'rgba(255, 36, 58, 0.72)',
          1
        );
        fCtx.drawImage(this.maskScratch, 0, 0);
      }
    }
  }

  _seedAtmosphere() {
    const w = this.width;
    const h = this.height;
    const mob = this.isMobile;

    // Restrained V1-inspired midpoint-displaced diagonal crimson lightning arcs
    this.arcs = [
      {
        pts: buildBolt(w * (mob ? 0.12 : 0.24), -8, w * (mob ? 0.88 : 0.56), h + 8, mob ? 14 : 24, 4),
        baseAlpha: 0.34,
        phase: 0.5,
        freq: 0.01,
        width: 1.05,
      },
      {
        pts: buildBolt(w * (mob ? 0.56 : 0.62), -8, w * (mob ? 0.94 : 0.96), h * 0.62, mob ? 22 : 34, 4),
        baseAlpha: 0.38,
        phase: 2.3,
        freq: 0.012,
        width: 1.1,
      },
      {
        pts: buildBolt(w * (mob ? 0.06 : 0.44), h * 0.96, w * 0.98, h * (mob ? 0.52 : 0.50), mob ? 12 : 18, 4),
        baseAlpha: 0.36,
        phase: 4.1,
        freq: 0.0095,
        width: 1.15,
      },
    ];

    // Floating red/rose/white sparkles inside the hero stage (pixel-locked to shards)
    const count = mob ? 16 : 30;
    this.sparkles = Array.from({ length: count }, (_, i) => {
      const bright = i % 4 === 0;
      const bokeh = i % 9 === 0;
      return {
        bokeh,
        x: Math.random() * w,
        y: Math.random() * h,
        r: bokeh ? 6 + Math.random() * 12 : bright ? 1.15 + Math.random() * 1.1 : 0.65 + Math.random() * 0.8,
        vx: (Math.random() - 0.46) * 0.16,
        vy: -(0.1 + Math.random() * 0.28),
        alpha: bokeh ? 0.08 + Math.random() * 0.12 : bright ? 0.52 + Math.random() * 0.38 : 0.24 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        speed: 0.016 + Math.random() * 0.026,
        hue: bokeh
          ? '215, 18, 44'
          : bright
          ? i % 8 === 0
            ? '255, 240, 242'
            : '255, 168, 182'
          : '255, 42, 72',
      };
    });
  }

  resize(cssWidth, cssHeight, isMobile) {
    if (this.disposed || cssWidth <= 0 || cssHeight <= 0) return;
    this.isMobile = Boolean(isMobile);
    if (!this.portraitBox) {
      this.anchor = this.isMobile ? { x: 0.5, y: 0.78 } : { x: 0.755, y: 0.56 };
    }

    const cores = navigator.hardwareConcurrency || 4;
    const maxW = this.isMobile ? 420 : cores <= 4 ? 720 : 880;
    const scale = Math.min(1, maxW / cssWidth);
    this.width = Math.max(240, Math.round(cssWidth * scale));
    this.height = Math.max(180, Math.round(cssHeight * scale));

    this.master.width = this.width;
    this.master.height = this.height;
    this.composite.width = this.width;
    this.composite.height = this.height;
    if (this.gl) {
      this.gl.viewport(0, 0, this.width, this.height);
    }
    this._rebuildPortraitMask();
    this._seedAtmosphere();
    this._syncTargetSizes();
    this.renderOnce(this.reducedMotion ? 4.2 : (performance.now() - this.startTime) * 0.001 + 2.5);
  }

  _syncTargetSizes() {
    this.targets.forEach(({ canvas }) => {
      if (canvas.width !== this.width || canvas.height !== this.height) {
        canvas.width = this.width;
        canvas.height = this.height;
      }
    });
  }

  setPointer(nx, ny) {
    this.pointer.tx = nx;
    this.pointer.ty = ny;
  }

  setSplit(value) {
    const next = Math.max(0, Math.min(1, value));
    const wasHidden = this.split >= 0.995;
    const isHidden = next >= 0.995;
    this.split = next;
    if (isHidden) {
      this.stop();
    } else if (wasHidden && this.isVisible && !this.reducedMotion) {
      this.start();
    }
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
    if (this.reducedMotion) {
      this.stop();
      this.renderOnce(4.2, false);
    } else if (this.isVisible && this.split < 0.995) {
      this.start();
    }
  }

  setVisible(flag) {
    this.isVisible = Boolean(flag);
    if (this.isVisible && !this.reducedMotion && this.split < 0.995) {
      this.start();
    } else {
      this.stop();
    }
  }

  start() {
    if (this.disposed || this.reducedMotion || !this.isVisible || this.rafId) return;
    this._schedule();
  }

  stop() {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  _schedule() {
    this.rafId = window.requestAnimationFrame(this._tick);
  }

  _tick = (now) => {
    this.rafId = 0;
    if (this.disposed || this.reducedMotion || !this.isVisible || document.hidden) return;

    const minInterval = this.isMobile ? 33 : 20;
    if (now - this.lastFrame >= minInterval) {
      this.lastFrame = now;
      if (this.split < 0.995) {
        this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.08;
        this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.08;
        const elapsed = (now - this.startTime) * 0.001 + 2.5;
        this.renderOnce(elapsed, true);
      }
    }

    if (this.isVisible && !this.reducedMotion && !document.hidden && !this.disposed) {
      this._schedule();
    }
  };

  renderOnce(timeSec, animate = !this.reducedMotion) {
    if (this.disposed || this.targets.size === 0 || !this.compCtx) return;

    if (this.gl && this.program) {
      this._renderWebGL(timeSec);
    } else if (this.ctx2d) {
      this._render2D(timeSec);
    }

    // Composite shader output + V1 diagonal seams, subtle lightning arcs & sparkles
    const c = this.compCtx;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(this.master, 0, 0, this.width, this.height);
    this._drawAtmosphere(c, animate);

    // Blit single pixel-locked composite to every diagonal polygon shard
    this.targets.forEach(({ ctx }) => {
      ctx.drawImage(this.composite, 0, 0, this.width, this.height);
    });
  }

  _renderWebGL(timeSec) {
    const gl = this.gl;
    const u = this.uniforms;
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
    gl.uniform1i(u.uPortraitMask, 0);
    gl.uniform1f(u.uHasMask, this.hasMask ? 1.0 : 0.0);
    gl.uniform2f(u.uResolution, this.width, this.height);
    gl.uniform1f(u.uTime, timeSec);
    gl.uniform2f(u.uAnchor, this.anchor.x, this.anchor.y);
    gl.uniform2f(u.uPointer, this.pointer.x, this.pointer.y);
    gl.uniform1f(u.uIsMobile, this.isMobile ? 1.0 : 0.0);
    gl.uniform1f(u.uSplit, this.split);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _render2D(timeSec) {
    const ctx = this.ctx2d;
    const w = this.width;
    const h = this.height;

    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#10131b');
    base.addColorStop(0.5, '#07070c');
    base.addColorStop(1, '#110408');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    if (this.fallbackSplashCanvas) {
      const pulse = 0.72 + 0.08 * Math.sin(timeSec * 0.9);
      const ox = Math.sin(timeSec * 0.45) * 3;
      const oy = Math.cos(timeSec * 0.38) * 2.5 - 2;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = pulse;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.fallbackSplashCanvas, ox, oy, w, h);
      ctx.restore();
    } else {
      const ax = this.anchor.x * w;
      const ay = this.anchor.y * h;
      const r = Math.min(w, h) * 0.34;
      const g = ctx.createRadialGradient(ax, ay, r * 0.1, ax, ay, r);
      g.addColorStop(0, 'rgba(180, 14, 36, 0.42)');
      g.addColorStop(0.6, 'rgba(100, 6, 22, 0.14)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.globalCompositeOperation = 'source-over';
    const floor = ctx.createLinearGradient(0, h * 0.8, 0, h);
    floor.addColorStop(0, 'rgba(5, 5, 8, 0)');
    floor.addColorStop(1, 'rgba(5, 5, 8, 0.78)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, h * 0.8, w, h * 0.2);
  }

  _drawAtmosphere(ctx, animate) {
    const w = this.width;
    const h = this.height;
    const px = this.pointer.x * 8;
    const py = this.pointer.y * 5;

    ctx.save();
    // 1. Subtle V1 architectural diagonal hairline seams
    const drawSeam = (x1, y1, x2, y2, alpha, lw) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `rgba(220, 22, 50, ${(alpha * 0.85).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(255, 58, 82, ${(alpha * 0.48).toFixed(3)})`);
      g.addColorStop(1, `rgba(220, 22, 50, ${(alpha * 0.85).toFixed(3)})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    if (!this.isMobile) {
      drawSeam(w * 0.23 + px * 0.4, 0, w * 0.50 + px * 0.4, h, 0.34, 1.15);
      drawSeam(w * 0.48 + px * 0.55, 0, w * 0.75 + px * 0.55, h, 0.22, 0.85);
      drawSeam(w * 0.73 + px * 0.7, 0, w * 0.96 + px * 0.7, h, 0.16, 0.75);
      // Low sweeping crimson hairline behind the portrait shoulder (V1 signature)
      const sweep = ctx.createLinearGradient(w * 0.36, h * 0.99, w, h * 0.5);
      sweep.addColorStop(0, 'rgba(207, 17, 44, 0)');
      sweep.addColorStop(0.4, 'rgba(255, 30, 56, 0.38)');
      sweep.addColorStop(0.72, 'rgba(255, 224, 230, 0.34)');
      sweep.addColorStop(1, 'rgba(255, 30, 56, 0)');
      ctx.strokeStyle = sweep;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.99 + py * 0.4);
      ctx.lineTo(w, h * 0.50 + py * 0.4);
      ctx.stroke();
    } else {
      drawSeam(w * 0.16, 0, w * 0.82, h, 0.16, 0.8);
      drawSeam(w * 0.62, 0, w * 0.98, h * 0.64, 0.14, 0.7);
    }

    // 2. Subtle animated midpoint-displaced diagonal crimson lightning lines
    if (animate) {
      this.frameCount += 1;
      for (let i = 0; i < this.arcs.length; i += 1) {
        this.arcs[i].phase += this.arcs[i].freq;
      }
      if (this.frameCount % 88 === 0 && this.arcs.length > 0) {
        const idx = (this.frameCount / 88) % this.arcs.length;
        const mob = this.isMobile;
        const specs = [
          [w * (mob ? 0.12 : 0.24), -8, w * (mob ? 0.88 : 0.56), h + 8, mob ? 14 : 22],
          [w * (mob ? 0.56 : 0.62), -8, w * (mob ? 0.94 : 0.96), h * 0.62, mob ? 22 : 34],
          [w * (mob ? 0.06 : 0.44), h * 0.96, w * 0.98, h * (mob ? 0.52 : 0.50), mob ? 12 : 18],
        ];
        const s = specs[idx];
        if (s) this.arcs[idx].pts = buildBolt(s[0], s[1], s[2], s[3], s[4], 4);
      }
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < this.arcs.length; i += 1) {
      const arc = this.arcs[i];
      const wave = animate ? 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(arc.phase), 2) : 0.45;
      const alpha = arc.baseAlpha * wave;
      if (alpha < 0.03 || arc.pts.length < 2) continue;

      ctx.beginPath();
      ctx.moveTo(arc.pts[0].x, arc.pts[0].y);
      for (let j = 1; j < arc.pts.length; j += 1) {
        ctx.lineTo(arc.pts[j].x, arc.pts[j].y);
      }
      ctx.strokeStyle = `rgba(207, 17, 44, ${(alpha * 0.42).toFixed(3)})`;
      ctx.lineWidth = arc.width * 3.4;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 36, 64, ${(alpha * 0.78).toFixed(3)})`;
      ctx.lineWidth = arc.width * 1.15;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 224, 230, ${(alpha * 0.58).toFixed(3)})`;
      ctx.lineWidth = arc.width * 0.48;
      ctx.stroke();
    }

    // 3. Floating red & warm-white sparkles + soft bokeh inside the hero
    for (let i = 0; i < this.sparkles.length; i += 1) {
      const sp = this.sparkles[i];
      if (animate) {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.phase += sp.speed;
        const pad = sp.r * 2 + 8;
        if (sp.y < -pad) {
          sp.y = h + pad;
          sp.x = Math.random() * w;
        }
        if (sp.x < -pad) sp.x = w + pad;
        if (sp.x > w + pad) sp.x = -pad;
      }
      const tw = 0.58 + 0.42 * Math.sin(sp.phase);
      const a = sp.alpha * tw;
      const sx = sp.x + px * (sp.bokeh ? 0.3 : 0.75);
      const sy = sp.y + py * (sp.bokeh ? 0.3 : 0.75);

      if (sp.bokeh) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.r);
        g.addColorStop(0, `rgba(${sp.hue}, ${(a * 1.05).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(${sp.hue}, ${(a * 0.32).toFixed(3)})`);
        g.addColorStop(1, `rgba(${sp.hue}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${sp.hue}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  dispose() {
    this.disposed = true;
    this.stop();
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.targets.clear();
    if (this.gl) {
      if (this.maskTex) this.gl.deleteTexture(this.maskTex);
      if (this.buffer) this.gl.deleteBuffer(this.buffer);
      if (this.program) this.gl.deleteProgram(this.program);
      const lose = this.gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      this.gl = null;
    }
    this.ctx2d = null;
    this.fallbackSplashCanvas = null;
  }
}
