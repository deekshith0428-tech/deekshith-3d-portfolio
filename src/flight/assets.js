// Everything the website must download. Nine parts, one for each letter of DEEKSHITH:
// a letter on the loading screen appears only when one real part has arrived.
import { projects } from '../content/projects.js'
import laptopUrl from '../assets/models/laptop.glb'
import booksUrl from '../assets/models/books.glb'

export const assets = { Flight: null, laptop: null, books: null, screens: [] }
const picture = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = url })
const tries = async (f, n = 3) => { for (let i = 0; ; i++) try { return await f() } catch (e) { if (i >= n) throw e; await new Promise((r) => setTimeout(r, 700 * (i + 1))) } }

const parts = [
  () => document.fonts.load('900 40px Display', 'DEKSHIT'),
  () => document.fonts.load('500 20px Body', 'abc'),
  () => document.fonts.load('600 20px Code', 'abc'),
  async () => {
    const [flight, { GLTFLoader }] = await Promise.all([import('./Flight.jsx'), import('three/examples/jsm/loaders/GLTFLoader.js')]), L = new GLTFLoader()
    const get = async (u) => L.parseAsync(await (await fetch(u)).arrayBuffer(), ''); [assets.laptop, assets.books] = (await Promise.all([get(laptopUrl), get(booksUrl)])).map((g) => g.scene); assets.Flight = flight.default
  },
  ...projects.slice(0, 5).map((p, i) => async () => { assets.screens[i] = await picture(p.screen) }),
]
export const PARTS = parts.length

let started
export function loadAll(step) { started ??= Promise.all(parts.map((f) => tries(f).then(() => step()))); return started }
