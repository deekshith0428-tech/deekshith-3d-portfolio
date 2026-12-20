// The quiet zone: the part of the picture that belongs to the topic you fly to.
// Lines and code stay out of it, so nothing moves behind a name or a screen. It grows when you come closer.
import * as THREE from 'three'
import { clamp, flight } from '../store.js'
import { LAST, SCREEN, STOPS, planes } from './path.js'

const HALF = { about: [4.4, 3.4], skills: [5.8, 3.3], projects: [14, 4.6], education: [3.8, 3.6], coding: [10.5, 4], resume: [9.5, 5] } // half width and half height of every topic
export const zone = new THREE.Vector4(0, 0, 0.001, 0.001), v = new THREE.Vector3()
export function findZone(camera) {
  const i = clamp(0, LAST, Math.floor(flight.u) + 1), s = STOPS[i], p = planes[i], [w, h] = HALF[s.id] || [SCREEN.w / 2 + 0.4, SCREEN.h / 2 + 0.4], k = 1 - flight.cruise, t = Math.tan((camera.fov * Math.PI) / 360)
  v.set(p.x + (s.id === 'skills' && camera.aspect >= 0.85 ? 2.95 : 0), p.y, p.z).applyMatrix4(camera.matrixWorldInverse); const d = Math.max(1.5, -v.z)
  zone.set(v.x / (d * t * camera.aspect), v.y / (d * t), Math.max(0.001, (w / (d * t * camera.aspect)) * k), Math.max(0.001, (h / (d * t)) * k))
}
// used inside the shaders of the lines and the code
export const ZONE = { head: 'uniform vec4 zone; varying vec4 at;', alpha: 'smoothstep(1.1, 1.8, length((at.xy / at.w - zone.xy) / zone.zw))' }
