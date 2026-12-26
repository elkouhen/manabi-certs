import { useEffect, useRef } from 'react'
import { active } from './certs'
import { t } from './lang'
import { isDark, onTheme } from './theme'

// Ciel procédural. `clear` va de 0 (couvert) à 100 (dégagé). Sans WebGL, le
// dégradé CSS de .sky reste visible.
const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float time, clear, night, dawn;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.; a *= .5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = vec2(uv.x * size.x / size.y, uv.y);
  vec3 top = mix(mix(vec3(.25,.34,.46), vec3(.05,.29,.75), clear), mix(vec3(.07,.10,.17), vec3(.02,.05,.21), clear), night);
  vec3 mid = mix(mix(vec3(.44,.52,.62), vec3(.24,.57,.95), clear), mix(vec3(.14,.18,.27), vec3(.10,.16,.44), clear), night);
  vec3 low = mix(mix(vec3(.72,.76,.82), vec3(.98,.86,.72), clear), mix(vec3(.20,.24,.34), vec3(.36,.28,.58), clear), night);
  // L'horizon dit la certification : aube pour AWS, plein jour pour Google Cloud.
  low = mix(low + mix(vec3(-.03, .0, .03), vec3(-.16, .05, .24), clear) * mix(1., .4, night), low + mix(vec3(.07, .0, -.07), vec3(.02, -.06, -.16), clear) * mix(1., .6, night), dawn);
  mid += dawn * mix(vec3(.05, .0, -.05), vec3(.06, .0, -.05), clear) * mix(1., .7, night);
  vec3 col = mix(low, mid, smoothstep(0., .5, uv.y));
  col = mix(col, top, smoothstep(.4, 1., uv.y));

  vec2 sun = vec2(.82 * size.x / size.y, .652);
  float d = distance(p, sun);
  vec3 warm = mix(vec3(1., .86, .56), vec3(.80, .86, 1.), night);
  col += warm * (exp(-d * 7.) * mix(.14, .45, clear) + exp(-d * 22.) * .5 * clear) * mix(1., .5, night);
  float star = step(.9965, hash(floor(gl_FragCoord.xy / 2.))) * night * clear * smoothstep(.35, .8, uv.y);
  col += star * .7;
  float disc = smoothstep(.058, mix(.046, .054, night), d);
  col = mix(col, mix(vec3(1., .97, .86), vec3(.93, .94, 1.) - .16 * fbm((p - sun) * 34.), night), disc * smoothstep(.05, .6, clear));

  vec2 q = p * vec2(2.6, 4.2) + vec2(time * .018, 0.);
  float warp = fbm(q * .7 + time * .006);
  float f = fbm(q + warp * 1.3);
  float lit = clamp((f - fbm(q + warp * 1.3 + normalize(sun - p + .001) * .22)) * 2.6 + .55, 0., 1.);
  float edge = mix(.30, .60, clear);
  float dens = smoothstep(edge, edge + .26, f) * mix(1., .35, smoothstep(.70, .92, uv.y));
  vec3 shade = mix(mix(vec3(.40,.47,.57), vec3(.62,.74,.92), clear), mix(vec3(.11,.14,.22), vec3(.17,.20,.42), clear), night);
  vec3 light = mix(mix(vec3(.74,.79,.85), vec3(1., .98, .95), clear), mix(vec3(.27,.32,.43), vec3(.50,.52,.78), clear), night);
  col = mix(col, mix(shade, light, lit), dens * .94);
  gl_FragColor = vec4(col + (hash(gl_FragCoord.xy) - .5) / 128., 1.);
}`

/** `from` : le ciel d'où l'on part. Quand `clear` change, le ciel s'y rend en douceur. */
export function Sky({ clear, from = clear }: { clear: number; from?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const goal = useRef(clear)
  const shown = useRef(from)
  const wake = useRef(() => {})
  useEffect(() => {
    goal.current = clear
    wake.current()
  }, [clear])
  useEffect(() => {
    const el = canvas.current!
    const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return void (el.hidden = true)
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return void (el.hidden = true)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(program, 0, 'a')
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
    const at = (name: string) => gl.getUniformLocation(program, name)
    const [size, time, level, night, dawn] = [at('size'), at('time'), at('clear'), at('night'), at('dawn')]
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    let frame = 0
    let previous = -Infinity

    function draw(now: number) {
      // Demi-définition : les nuages sont flous par nature, et la batterie compte.
      const w = Math.max(1, Math.round(el.clientWidth * 0.6))
      const h = Math.max(1, Math.round(el.clientHeight * 0.6))
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h]
      gl!.viewport(0, 0, w, h)
      gl!.uniform2f(size, w, h)
      gl!.uniform1f(time, 40 + (still.matches ? 0 : (now - start) / 1000))
      gl!.uniform1f(level, Math.min(1, Math.max(0, shown.current / 100)))
      gl!.uniform1f(night, isDark() ? 1 : 0)
      gl!.uniform1f(dawn, active() === 'sap' ? 1 : 0)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    }
    function loop(now: number) {
      const gap = goal.current - shown.current
      if (still.matches || Math.abs(gap) < 0.3) shown.current = goal.current
      // Vingt images par seconde suffisent aux nuages ; une éclaircie en veut davantage.
      if (now - previous > (gap ? 15 : 48)) {
        shown.current += gap && shown.current !== goal.current ? gap * (1 - Math.exp(-Math.min(now - previous, 100) / 700)) : 0
        previous = now
        draw(now)
      }
      frame = still.matches ? 0 : requestAnimationFrame(loop)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      previous = -Infinity
      frame = requestAnimationFrame(loop)
    }
    wake.current = restart
    const resize = new ResizeObserver(restart)
    resize.observe(el)
    still.addEventListener('change', restart)
    const off = onTheme(restart)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      still.removeEventListener('change', restart)
      off()
    }
  }, [])
  return <div className="sky" aria-hidden="true"><canvas ref={canvas} /></div>
}

export const STATES = [
  { from: 80, name: t('Grand soleil', 'Full sun') },
  { from: 55, name: t('Belles éclaircies', 'Sunny spells') },
  { from: 30, name: t('Nuageux', 'Cloudy') },
  { from: 10, name: t('Averses', 'Showers') },
  { from: 0, name: t('Orageux', 'Stormy') },
]
const CLOUD = 'M7.2 17.5a4.2 4.2 0 0 1-.3-8.4A5.7 5.7 0 0 1 17.7 9a4.3 4.3 0 0 1 .3 8.5Z'

/** Le temps qu'il fait sur un domaine, selon sa maîtrise. */
export function weather(mastery: number) {
  return STATES.find((s) => mastery >= s.from)!.name
}

export function WeatherIcon({ mastery }: { mastery: number }) {
  const state = STATES.findIndex((s) => mastery >= s.from)
  const wet = state >= 3
  return (
    <svg className="weather" viewBox="0 0 24 24" aria-hidden="true">
      {state === 0 && <>
        <circle cx="12" cy="12" r="4.8" className="w-sun" />
        <path className="w-ray" d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6" />
      </>}
      {state === 1 && <circle cx="15.5" cy="8.5" r="4.8" className="w-sun" />}
      {state > 0 && <path className={wet ? 'w-dark' : 'w-cloud'} transform={wet ? 'translate(0 -3)' : 'translate(0 1.5)'} d={CLOUD} />}
      {state === 3 && <path className="w-rain" d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3" />}
      {state === 4 && <path className="w-sun" d="M13.2 12.5 9 18h2.6l-1.1 4.5L15.5 16h-3Z" />}
    </svg>
  )
}

export function forecastTitle(readiness: number) {
  if (readiness >= 90) return t('Grand beau temps', 'Clear blue sky')
  if (readiness >= 70) return t('Belles éclaircies', 'Sunny spells')
  if (readiness >= 40) return t('Le ciel se dégage', 'The sky is clearing')
  if (readiness >= 10) return t('Premières éclaircies', 'First sunny spells')
  return t('Ciel couvert', 'Overcast')
}
