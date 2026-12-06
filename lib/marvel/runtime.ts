/**
 * Suit Up's script. Loaded by `components/look-runtime.tsx` only while the look is
 * on, as its own chunk.
 *
 * Plain DOM code, no React: everything here decorates server-rendered markup. Each
 * page mounts it once, and `mount()` returns a cleanup that removes every listener,
 * frame loop and element it added, for client-side navigation.
 *
 * Wires up:
 * - the intro (homepage, first visit in a session): the AJ mark draws, the crossbar
 *   slams in, a red halftone floods the screen and clears to the hero;
 * - the WebGL hero, which reveals a comic version of the photo under the cursor;
 * - a HUD reticle cursor, a tilt on panels, the header that hides while reading down;
 * - the typed email, the post-credits scene, and a slower back-to-top glide.
 *
 * Everything that moves respects `prefers-reduced-motion`.
 */
import { MARK_BAR, MARK_STROKE, MARK_VIEWBOX } from '@/lib/og/mark';

type Cleanup = () => void;

const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mount(): Cleanup {
  const abort = new AbortController();
  const signal = abort.signal;
  const cleanups: Cleanup[] = [() => abort.abort()];

  const hero = document.querySelector<HTMLElement>('main .hero');
  labelTargets();
  cleanups.push(header(signal));
  cleanups.push(cursor(signal));
  tilt(signal);
  typedEmail(cleanups);
  postCredits(signal);
  backToTop(signal);

  if (hero) {
    const scene = suitUp(hero, signal);
    cleanups.push(scene.stop);
    if (document.documentElement.classList.contains('intro')) {
      cleanups.push(intro(hero, scene.sweep, signal));
    } else {
      scene.sweep();
    }
  }

  return () => cleanups.forEach((fn) => fn());
}

/** The cursor's labels. Only three things get one; everything else just locks on. */
function labelTargets() {
  document.querySelector<HTMLElement>('main .hero')?.setAttribute('data-cursor', 'Suit up');
  document.querySelectorAll<HTMLElement>('.project-card').forEach((el) => {
    el.dataset.cursor = 'View';
  });
  document.querySelectorAll<HTMLElement>('.contact-email').forEach((el) => {
    el.dataset.cursor = 'Ping';
  });
}

/** The header hides while you read down and comes back the moment you scroll up. */
function header(signal: AbortSignal): Cleanup {
  const head = document.querySelector<HTMLElement>('.site-head');
  if (!head) return () => {};
  let lastY = scrollY;
  let frame = 0;
  const update = () => {
    frame = 0;
    const y = scrollY;
    head.classList.toggle('scrolled', y > 24);
    // Only after the first screen, and never while a menu hanging off it is open.
    if (Math.abs(y - lastY) > 6) {
      const menuOpen = head.querySelector(':popover-open') !== null;
      head.classList.toggle('hide', y > lastY && y > innerHeight * 0.6 && !menuOpen);
    }
    lastY = y;
  };
  update();
  addEventListener('scroll', () => (frame ||= requestAnimationFrame(update)), {
    passive: true,
    signal,
  });
  return () => {
    cancelAnimationFrame(frame);
    head.classList.remove('scrolled', 'hide');
  };
}

/**
 * A HUD reticle. Mouse devices only. The dot follows exactly; the ring trails and its
 * loop sleeps once it catches up. What is under the pointer decides lock, label and
 * colour, checked on move and again when a scroll ends (a hit test mid-scroll would
 * force layout every frame).
 */
function cursor(signal: AbortSignal): Cleanup {
  if (!matchMedia(FINE_POINTER).matches) return () => {};
  const root = document.documentElement;
  const cur = document.createElement('div');
  cur.className = 'm-cursor out';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<i class="ring"></i><i class="dot"></i><b class="tag"></b>';
  document.body.append(cur);
  root.classList.add('has-cursor');
  const [ring, dot, tag] = Array.from(cur.children) as HTMLElement[];
  const still = reducedMotion();
  let x = -100;
  let y = -100;
  let rx = x;
  let ry = y;
  let raf = 0;

  const step = () => {
    rx += (x - rx) * (still ? 1 : 0.2);
    ry += (y - ry) * (still ? 1 : 0.2);
    // `translate`, not `transform`: the lock state's `rotate` would spin the offset too.
    ring!.style.translate = tag!.style.translate = `${rx}px ${ry}px`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(step) : 0;
  };
  const sense = (el: Element | null) => {
    if (!el) return;
    const target = el.closest<HTMLElement>('a, button, summary, [data-cursor]');
    const label = target?.dataset.cursor ?? '';
    cur.classList.toggle('lock', target !== null);
    if (tag!.textContent !== label) tag!.textContent = label;
    cur.classList.toggle(
      'on-red',
      el.closest('#contact, .hero-name, .hero-actions a:first-child, body:has(.contact-page)') !==
        null
    );
  };

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (cur.classList.contains('out')) {
        rx = x;
        ry = y;
      }
      dot!.style.translate = `${x}px ${y}px`;
      raf ||= requestAnimationFrame(step);
      sense(e.target as Element);
      cur.classList.remove('out');
    },
    { passive: true, signal }
  );
  addEventListener('scrollend', () => sense(document.elementFromPoint(x, y)), { signal });
  document.addEventListener('pointerleave', () => cur.classList.add('out'), { signal });
  addEventListener('blur', () => cur.classList.add('out'), { signal });

  return () => {
    cancelAnimationFrame(raf);
    cur.remove();
    root.classList.remove('has-cursor');
  };
}

/**
 * Panels tilt toward the cursor. Uses the separate `rotate` property, so it stacks on
 * the scroll animations' `transform` instead of fighting them. Mouse only.
 */
function tilt(signal: AbortSignal) {
  if (!matchMedia(FINE_POINTER).matches || reducedMotion()) return;
  const panels = document.querySelectorAll<HTMLElement>(
    '.project-card, #experience > div:nth-child(2) > ol > li'
  );
  panels.forEach((el) => {
    let frame = 0;
    el.addEventListener(
      'pointermove',
      (e) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          el.style.rotate = `${-py} ${px} 0 ${Math.hypot(px, py) * 12}deg`;
        });
      },
      { signal }
    );
    el.addEventListener(
      'pointerleave',
      () => {
        cancelAnimationFrame(frame);
        el.style.rotate = '';
      },
      { signal }
    );
  });
}

/** The email types itself out the first time it scrolls into view. */
function typedEmail(cleanups: Cleanup[]) {
  if (reducedMotion()) return;
  const emails = document.querySelectorAll('.contact-email');
  if (emails.length === 0) return;
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('typing');
        seen.unobserve(entry.target);
      }),
    { threshold: 0.6 }
  );
  emails.forEach((el) => seen.observe(el));
  cleanups.push(() => seen.disconnect());
}

/**
 * The post-credits scene grows over half a second, so while it opens the page stays
 * pinned to the bottom and the message ends up in view.
 */
function postCredits(signal: AbortSignal) {
  const credits = document.querySelector<HTMLDetailsElement>('.post-credits');
  credits?.addEventListener(
    'toggle',
    () => {
      if (!credits.open) return;
      const end = performance.now() + (reducedMotion() ? 0 : 560);
      const follow = () => {
        scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        if (performance.now() < end) requestAnimationFrame(follow);
      };
      follow();
    },
    { signal }
  );
}

/**
 * Back to top: a slower, eased glide than the browser's smooth scroll, which can't be
 * tuned. Longer pages get a little more time. Any wheel, touch or key hands control back.
 */
function backToTop(signal: AbortSignal) {
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  document.querySelectorAll('.foot-base .top').forEach((link) =>
    link.addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        const from = scrollY;
        if (!from) return;
        if (reducedMotion()) {
          scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
        const duration = Math.min(1800, Math.max(1100, from * 0.45));
        const t0 = performance.now();
        const halt = new AbortController();
        for (const type of ['wheel', 'touchstart', 'keydown']) {
          addEventListener(type, () => halt.abort(), {
            once: true,
            passive: true,
            signal: halt.signal,
          });
        }
        signal.addEventListener('abort', () => halt.abort());
        const step = (now: number) => {
          if (halt.signal.aborted) return;
          const p = Math.min(1, (now - t0) / duration);
          scrollTo({ top: from * (1 - ease(p)), behavior: 'instant' });
          if (p < 1) requestAnimationFrame(step);
          else halt.abort();
        };
        requestAnimationFrame(step);
      },
      { signal }
    )
  );
}

/* ================= intro ================= */

/**
 * Timeline, in ms before PACE: the mark draws (50-670), the crossbar slams in
 * (640-780), the depth extrudes with speed lines and a shake (760-1240), red halftone
 * floods out from the mark (1250-1680), then the dots shrink away from the centre to
 * uncover the hero (1720-2260). PACE 1.4 plays it 40% slower than those numbers.
 *
 * The page is held still while it plays (`html.intro`, set before first paint). Any
 * wheel, touch or key press skips to the end, and a wheel still scrolls by its own
 * amount, so the input that skipped isn't lost.
 */
const PACE = 1.4;

function intro(hero: HTMLElement, sweep: () => void, signal: AbortSignal): Cleanup {
  const root = document.documentElement;
  sessionStorage.setItem('suit-intro', '1');

  const layer = `<path class="bar" d="${MARK_BAR}"/><path class="stroke" d="${MARK_STROKE}"/>`;
  const loader = document.createElement('div');
  loader.className = 'm-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = `<div class="stage"><div class="lines"></div><svg viewBox="${MARK_VIEWBOX}"><g class="depth">${`<g>${layer}</g>`.repeat(
    7
  )}</g><g class="face"><path class="bar" pathLength="1" d="${MARK_BAR}"/><path class="stroke" pathLength="1" d="${MARK_STROKE}"/></g></svg></div><canvas></canvas>`;
  document.body.append(loader);

  const stage = loader.querySelector<HTMLElement>('.stage')!;
  const svg = loader.querySelector('svg')!;
  const dots = loader.querySelector('canvas')!;
  const ctx = dots.getContext('2d')!;
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const play = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) =>
    el.animate(frames, {
      fill: 'both',
      ...opts,
      delay: (opts.delay ?? 0) * PACE,
      duration: (opts.duration as number) * PACE,
    });
  let done = false;
  let raf = 0;
  let timer = 0;

  const finish = (e?: Event) => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    loader.remove();
    hero.classList.add('enter');
    root.classList.remove('intro', 'intro-clear');
    history.scrollRestoration = 'auto';
    sweep();
    if (e instanceof WheelEvent) scrollBy(0, e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY);
  };
  for (const type of ['wheel', 'touchstart', 'keydown']) {
    addEventListener(type, finish, { once: true, passive: true, signal });
  }

  // Halftone: a dot grid where each dot's size depends on progress and distance from the centre.
  const draw = (p: number, direction: 'in' | 'out') => {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = innerWidth * dpr;
    const h = innerHeight * dpr;
    if (dots.width !== w || dots.height !== h) {
      dots.width = w;
      dots.height = h;
    }
    const cell = 24 * dpr;
    const max = cell * 0.74;
    const cx = w / 2;
    const cy = h / 2;
    const far = Math.hypot(cx, cy);
    const spread = 0.9;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#e62429';
    ctx.beginPath();
    for (let yy = 0, row = 0; yy < h + cell; yy += cell, row++) {
      for (let xx = row % 2 ? cell / 2 : 0; xx < w + cell; xx += cell) {
        const local = Math.min(
          1,
          Math.max(0, p * (1 + spread) - (Math.hypot(xx - cx, yy - cy) / far) * spread) * 1.6
        );
        const r = (direction === 'in' ? local : 1 - local) * max;
        if (r > 0.3) {
          ctx.moveTo(xx + r, yy);
          ctx.arc(xx, yy, r, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
  };
  const halftone = (ms: number, direction: 'in' | 'out') =>
    new Promise<void>((resolve) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (done) return resolve();
        const p = ease(Math.min(1, (now - t0) / (ms * PACE)));
        draw(p, direction);
        if (p < 1) raf = requestAnimationFrame(tick);
        else resolve();
      };
      raf = requestAnimationFrame(tick);
    });
  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, ms * PACE);
    });

  const run = async () => {
    scrollTo(0, 0);
    const [bar, stroke] = Array.from(loader.querySelectorAll('.face path'));
    play(stroke!, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 620,
      delay: 50,
      easing: 'cubic-bezier(.65, 0, .35, 1)',
    });
    play(bar!, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 140,
      delay: 640,
      easing: 'cubic-bezier(.16, 1, .3, 1)',
    });
    // Impact.
    loader.querySelectorAll('.depth g').forEach((g, i) => {
      const d = (7 - i) * 0.9;
      play(
        g,
        [
          { opacity: 1, transform: 'translate(0, 0)' },
          { opacity: 1, transform: `translate(${d}px, ${d}px)` },
        ],
        { duration: 320, delay: 760, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' }
      );
    });
    play(
      svg,
      [
        { transform: 'none' },
        { transform: 'scale(1.1) rotate(-4deg)', offset: 0.22 },
        { transform: 'translate(-2px, 1px) scale(1.03) rotate(-3deg)', offset: 0.42 },
        { transform: 'translate(1px, -1px) scale(1.03) rotate(-3deg)', offset: 0.6 },
        { transform: 'scale(1.03) rotate(-3deg)' },
      ],
      { duration: 480, delay: 760, easing: 'cubic-bezier(.16, 1, .3, 1)' }
    );
    play(
      loader.querySelector('.lines')!,
      [
        { opacity: 0, transform: 'scale(.7) rotate(0deg)' },
        { opacity: 1, transform: 'scale(1) rotate(4deg)', offset: 0.18 },
        { opacity: 0, transform: 'scale(1.3) rotate(8deg)' },
      ],
      { duration: 560, delay: 760, easing: 'ease-out' }
    );

    await wait(1250);
    if (done) return;
    await halftone(430, 'in');
    if (done) return;
    stage.style.visibility = 'hidden';
    // The static cover under the loader has done its job.
    root.classList.add('intro-clear');
    await wait(40);
    hero.classList.add('enter');
    await halftone(540, 'out');
    finish();
  };
  // Anton has to be ready, or the hero's name block reflows as the intro clears.
  void document.fonts
    .load(`100px ${getComputedStyle(root).getPropertyValue('--font-anton')}`)
    .then(run, run);

  return () => {
    finish();
  };
}

/* ================= suit-up reveal (WebGL2, no library) ================= */

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

// Trail: where the cursor has been. Fades linearly so the comic gives way to the photo again.
const TRAIL = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D prev; uniform vec2 a, b; uniform float r, aspect, fade, on;
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0., 1.); return length(pa - ba * h); }
void main() {
  float v = texture(prev, uv).r - fade;
  vec2 s = vec2(aspect, 1.);
  float d = seg(uv * s, a * s, b * s);
  v = max(v, on * smoothstep(r, r * .35, d));
  o = vec4(max(v, 0.), 0., 0., 1.);
}`;

// Final: the photo, with the comic showing through the trail as growing halftone dots.
const FINAL = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D photo, comic, trail;
uniform vec2 res, mouse, frame; uniform float imgAspect, global, time, zoom;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1)), f.x), f.y); }
void main() {
  // Cover-fit the image, keeping the head in frame, with a slight parallax toward the cursor.
  float screenAspect = res.x / res.y;
  vec2 st = uv;
  vec2 scale = screenAspect > imgAspect ? vec2(1., imgAspect / screenAspect) : vec2(screenAspect / imgAspect, 1.);
  scale /= 1.04;
  vec2 focus = vec2(.5, .9);
  st = (st - focus) * scale + focus + mouse * vec2(-.008, .006);
  // Pull back so the face doesn't fill the screen.
  st = (st - frame) * zoom + frame;
  // Soft edges where the zoomed-out photo ends, so it melts into the page.
  float edge = smoothstep(0., .32, st.x) * smoothstep(1., .68, st.x) * smoothstep(0., .22, st.y) * smoothstep(1., .8, st.y);
  st.y = 1. - st.y;
  vec3 ph = texture(photo, st).rgb;
  vec3 co = texture(comic, st).rgb;
  co = max(co - .035, 0.) / .965;
  float m = max(texture(trail, uv).r, global);
  m += (noise(uv * res / 90. + time * .3) - .5) * .25 * m * (1. - m);
  // Halftone transition: a 45° dot grid; dots grow with the trail value.
  vec2 px = uv * res;
  mat2 rot = mat2(.7071, -.7071, .7071, .7071);
  vec2 cell = fract(rot * px / 11.) - .5;
  float d = length(cell) * 1.42;
  // The last factor shuts the dots off at rest. Without it each dot's centre is still half
  // comic when m is 0, and the photo wears a fixed grid of specks.
  float k = smoothstep(d - .12, d + .12, m * 1.35) * smoothstep(0., .05, m);
  vec3 col = mix(ph, co, k);
  // A thin red ink edge where the two meet, only once a dot has some size: at a faint
  // trail or a slight scroll, tiny red-ringed dots across the photo read as grime.
  col = mix(col, vec3(.9, .14, .16), (k * (1. - k)) * 1.2 * smoothstep(.12, .3, m) * step(m, .98));
  float v = smoothstep(1.25, .35, length((uv - vec2(.5, .55)) * vec2(1.3, 1.)));
  // Lift the photo's black backdrop to the page's charcoal, so there's no darker halo.
  vec3 bg = vec3(.090, .090, .106);
  col = col + bg * (1. - col);
  col = mix(bg, col, v * edge);
  o = vec4(col, 1.);
}`;

function suitUp(hero: HTMLElement, signal: AbortSignal): { sweep: () => void; stop: Cleanup } {
  const canvas = document.createElement('canvas');
  canvas.className = 'suit';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
  if (!gl) return { sweep: () => {}, stop: () => {} };
  hero.append(canvas);

  const hint = document.createElement('span');
  hint.className = 'hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = 'Move to suit up ↗';
  if (matchMedia(FINE_POINTER).matches) hero.append(hint);

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = (frag: string) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    const cache: Record<string, WebGLUniformLocation | null> = {};
    const u = (name: string) => (cache[name] ??= gl.getUniformLocation(p, name));
    return { p, u };
  };
  const trailProg = program(TRAIL);
  const finalProg = program(FINAL);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (img: HTMLImageElement | null) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    return t;
  };

  // Ping-pong trail buffers at quarter resolution.
  let trails: { t: WebGLTexture; f: WebGLFramebuffer }[] = [];
  let tw = 0;
  let th = 0;
  const makeTrails = () => {
    trails.forEach(({ t, f }) => {
      gl.deleteTexture(t);
      gl.deleteFramebuffer(f);
    });
    tw = Math.max(64, canvas.width >> 2);
    th = Math.max(64, canvas.height >> 2);
    trails = [0, 1].map(() => {
      const t = texture(null);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { t, f };
    });
  };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    // A phone in desktop-site mode asks for about 2000×4400. The GPU can hand back a
    // smaller buffer, and drawing at the asked-for size then lands off-screen.
    canvas.width = gl.drawingBufferWidth;
    canvas.height = gl.drawingBufferHeight;
    makeTrails();
  };

  // The effect only redraws while something is changing: pointer, sweep, scroll or
  // resize. It then keeps going until the trail has fully faded, and the last frame
  // stays on screen. Counted in frames, not seconds: the trail fades by a fixed step
  // per frame, so on a slow or throttled frame rate a timer would stop it half-faded
  // and leave a field of red-edged dots behind.
  const FADE_FRAMES = Math.ceil(255 / 1.2) + 8;
  let framesLeft = 0;
  const wake = () => {
    framesLeft = FADE_FRAMES;
  };
  const pointer = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, active: false };
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let sweepAt: { t0: number; x?: number; y?: number } | null = null;
  let visible = true;
  let lastGlobal = -1;
  let cur = 0;
  let raf = 0;
  let photoTex: WebGLTexture | null = null;
  let comicTex: WebGLTexture | null = null;
  let imgAspect = 16 / 9;
  const still = reducedMotion();

  addEventListener(
    'resize',
    () => {
      resize();
      wake();
    },
    { signal }
  );
  hero.addEventListener(
    'pointermove',
    (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = 1 - (e.clientY - r.top) / r.height;
      if (!pointer.active) {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
      }
      pointer.active = true;
      look.tx = pointer.x * 2 - 1;
      look.ty = pointer.y * 2 - 1;
      hint.classList.add('gone');
      wake();
    },
    { signal }
  );
  hero.addEventListener(
    'pointerleave',
    () => {
      pointer.active = false;
      wake();
    },
    { signal }
  );
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  io.observe(hero);

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || !photoTex) return;
    // Scrolling down suits you up fully, so touch screens get the effect too.
    const scrolled = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.55)));
    if (scrolled !== lastGlobal) {
      lastGlobal = scrolled;
      wake();
    }
    if (sweepAt) wake();
    if (framesLeft <= 0) return;
    framesLeft--;

    // Brush position: the cursor, or the scripted sweep.
    let on = 0;
    let ax = pointer.px;
    let ay = pointer.py;
    let bx = pointer.x;
    let by = pointer.y;
    if (sweepAt) {
      const p = (now - sweepAt.t0) / 1500;
      if (p >= 1) sweepAt = null;
      else {
        const e = 1 - Math.pow(1 - p, 3);
        const sx = 0.25 + 0.5 * e;
        const sy = 0.62 + Math.sin(e * Math.PI * 2) * 0.1;
        ax = sweepAt.x ?? sx;
        ay = sweepAt.y ?? sy;
        bx = sx;
        by = sy;
        sweepAt.x = sx;
        sweepAt.y = sy;
        on = 1;
      }
    }
    if (pointer.active) on = 1;
    pointer.px = pointer.x;
    pointer.py = pointer.y;

    const src = trails[cur]!;
    const dst = trails[1 - cur]!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f);
    gl.viewport(0, 0, tw, th);
    gl.useProgram(trailProg.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.t);
    gl.uniform1i(trailProg.u('prev'), 0);
    gl.uniform2f(trailProg.u('a'), ax, ay);
    gl.uniform2f(trailProg.u('b'), bx, by);
    gl.uniform1f(trailProg.u('r'), 0.13);
    gl.uniform1f(trailProg.u('aspect'), canvas.width / canvas.height);
    gl.uniform1f(trailProg.u('fade'), (1 / 255) * 1.2);
    gl.uniform1f(trailProg.u('on'), on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cur = 1 - cur;

    look.x += (look.tx - look.x) * (still ? 1 : 0.06);
    look.y += (look.ty - look.y) * (still ? 1 : 0.06);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(finalProg.p);
    (
      [
        [photoTex, 'photo'],
        [comicTex, 'comic'],
        [dst.t, 'trail'],
      ] as const
    ).forEach(([tex, name], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(finalProg.u(name), i);
    });
    // Pull back on every screen. Phones need more, since a tall screen crops to the face.
    const wide = canvas.width > canvas.height;
    gl.uniform2f(finalProg.u('res'), canvas.width, canvas.height);
    gl.uniform2f(finalProg.u('mouse'), look.x, look.y);
    gl.uniform1f(finalProg.u('imgAspect'), imgAspect);
    gl.uniform1f(finalProg.u('zoom'), wide ? 1.55 : 1.9);
    gl.uniform2f(finalProg.u('frame'), 0.5, wide ? 0.62 : 0.7);
    gl.uniform1f(finalProg.u('global'), scrolled);
    gl.uniform1f(finalProg.u('time'), now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const load = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  resize();
  void Promise.all([load('/looks/marvel/photo.webp'), load('/looks/marvel/comic.webp')]).then(
    ([photo, comic]) => {
      if (signal.aborted) return;
      photoTex = texture(photo);
      comicTex = texture(comic);
      imgAspect = photo.width / photo.height;
      wake();
      raf = requestAnimationFrame(frame);
    },
    () => {}
  );

  return {
    // One brush stroke across the face, so visitors see what the cursor does.
    sweep: () => {
      if (still) return;
      sweepAt = { t0: performance.now() };
      wake();
    },
    stop: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.remove();
      hint.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
