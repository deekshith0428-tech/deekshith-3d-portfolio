// A glass screen made of small squares. When you dive into it, the squares fly apart and let you through.
import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { tint } from './tint.js'

const NX = 30, NY = 19
function tiles(w, h, curve) {
  const pos = [], mid = [], uv = [], rnd = [], idx = [], R = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(3), z = (x) => Math.pow(x / (w / 2), 2) * curve
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x0 = (i / NX - 0.5) * w, x1 = ((i + 1) / NX - 0.5) * w, y0 = (j / NY - 0.5) * h, y1 = ((j + 1) / NY - 0.5) * h, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = [R(), R(), R(), R()], n = pos.length / 3
    for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { pos.push(x, y, z(x)); mid.push(cx, cy, z(cx)); uv.push(x / w + 0.5, y / h + 0.5); rnd.push(...r) }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('rnd', new THREE.Float32BufferAttribute(rnd, 4)); g.setIndex(idx); return g
}
const VERT = `attribute vec3 mid; attribute vec4 rnd; uniform float burst, flat_; uniform vec2 size; varying vec2 vUv; varying float d, k;
mat3 turn(vec3 a, float t){ float c = cos(t), s = sin(t), o = 1. - c; return mat3(o*a.x*a.x+c, o*a.x*a.y-a.z*s, o*a.z*a.x+a.y*s, o*a.x*a.y+a.z*s, o*a.y*a.y+c, o*a.y*a.z-a.x*s, o*a.z*a.x-a.y*s, o*a.y*a.z+a.x*s, o*a.z*a.z+c); }
void main(){ vUv = uv; vec2 n = mid.xy / (size * .5); float r = length(n); k = smoothstep(0., 1., burst * 2.3 - r * .85 - rnd.x * .25);
 vec3 p = turn(normalize(rnd.yzw - .5), k * (3. + rnd.x * 5.)) * ((position - mid) * vec3(1., 1., 1. - flat_)) * (1. - k * .55);
 vec3 c = mid; c.z *= 1. - flat_; c.xy += normalize(n + (rnd.yz - .5) * .4 + .0001) * k * (1.6 + rnd.w * 3.2) * (1.3 - r * .4); c.z += k * (rnd.z * 4.6 - 1.);
 vec4 m = modelViewMatrix * vec4(c + p, 1.); d = -m.z; gl_Position = projectionMatrix * m; }`
const FRAG = `uniform sampler2D map; uniform vec3 bg, edge; uniform vec2 size; uniform float radius, hot, rim, show, flat_; varying vec2 vUv; varying float d, k;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){ float b = box((vUv - .5) * size, size * .5, radius), w = fwidth(b) + .0001, a = 1. - smoothstep(-w, w * .4, b); if (a < .01) discard; vec4 pic = texture2D(map, vUv); vec3 c = pic.rgb; a *= pic.a; if (a < .01) discard;
 float s = vUv.x + vUv.y * .35; c += vec3(.05) * (smoothstep(.72, .86, s) - smoothstep(.9, 1.12, s)) * (1. - k); c = mix(c, edge, smoothstep(-.055, -.035, b) * rim * (1. - k)); c = mix(c, edge, hot * (smoothstep(-.11, -.09, b))); c = mix(c, vec3(.00699, .00651, .00605), smoothstep(.5, .9, flat_));
 float f = smoothstep(17., 58., d); gl_FragColor = vec4(mix(c, bg, f), a * show * smoothstep(.05, .7, d));
#include <colorspace_fragment>
}`
const SHADOW = `uniform vec2 size; uniform float o; varying vec2 vUv; varying float d; float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){ float b = box((vUv - .5) * (size + 4.), size * .5, .4); gl_FragColor = vec4(0., 0., 0., o * pow(1. - smoothstep(-.7, 1.9, b), 1.6) * (1. - smoothstep(17., 55., d))); }`

export function screenMaterial(image, w, h, radius = 0.2, rim = 0.5) {
  const map = image.isTexture ? image : new THREE.Texture(image); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 12; map.needsUpdate = true
  return new THREE.ShaderMaterial({ transparent: true, side: 2, uniforms: { map: { value: map }, bg: { value: tint.bg }, edge: { value: tint.line }, size: { value: new THREE.Vector2(w, h) }, burst: { value: 0 }, flat_: { value: 0 }, radius: { value: radius }, hot: { value: 0 }, show: { value: 1 }, rim: { value: rim } }, vertexShader: VERT, fragmentShader: FRAG })
}
// look(): returns how far the screen is broken, 0 to 1. flat(): 1 = no curve and no picture, only a dark box, ready to turn into the project page
export default function TileScreen({ image, w, h, curve = 0, radius, rim, look, seen, flat, shadow = true, hover, ...rest }) {
  const { geo, mat, sh, sg } = useMemo(() => ({ geo: tiles(w, h, curve), mat: screenMaterial(image, w, h, radius, rim), sg: new THREE.PlaneGeometry(w + 4, h + 4), sh: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { size: { value: new THREE.Vector2(w, h) }, o: { value: 0.4 } }, vertexShader: 'varying vec2 vUv; varying float d; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.); d = -m.z; gl_Position = projectionMatrix * m; }', fragmentShader: SHADOW }) }), [image, w, h, curve, radius, rim])
  useFrame(() => { const b = look(), v = seen ? seen() : 1; mat.uniforms.burst.value = b; mat.uniforms.flat_.value = flat ? flat() : 0; mat.uniforms.show.value = v; mat.uniforms.hot.value += ((hover?.current ? 1 : 0) - mat.uniforms.hot.value) * 0.16; sh.uniforms.o.value = 0.34 * v * (1 - Math.min(1, b * 6)) })
  return <group {...rest}>{shadow && <mesh geometry={sg} material={sh} position={[0.25, -0.85, -0.9]} raycast={() => null} renderOrder={-1} />}<mesh geometry={geo} material={mat} frustumCulled={false} /></group>
}
