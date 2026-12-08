import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { GraphIndex } from '../lib/graph-index'
import { categoryLabel, colorFor } from '../lib/graph-index'
import type { CategoryDef, ColorMode, MemoryNote } from '../types'
import { Icons } from './Icons'

type SkyViewProps = {
  index: GraphIndex
  colorMode: ColorMode
  activeIds: Set<string>
  selectedId: string | null
  focusRequest: { id: string; nonce: number } | null
  onSelect: (id: string | null) => void
}

type GalaxyLayout = {
  category: CategoryDef
  notes: MemoryNote[]
  center: THREE.Vector3
  radius: number
  tiltX: number
  tiltZ: number
}

type StarEntry = {
  id: string
  note: MemoryNote
  halo: THREE.Sprite
  haloMaterial: THREE.SpriteMaterial
  core: THREE.Sprite
  coreMaterial: THREE.SpriteMaterial
  haloScale: number
  coreScale: number
  phase: number
  world: THREE.Vector3
  targetHalo: number
  targetCore: number
  targetBoost: number
}

type LinkEntry = {
  source: string
  target: string
  sameCluster: boolean
  curve: THREE.QuadraticBezierCurve3
  material: THREE.LineBasicMaterial
  targetOpacity: number
}

type Pulse = {
  sprite: THREE.Sprite
  material: THREE.SpriteMaterial
}

type SkyApi = {
  setSelected: (id: string | null) => void
  setActive: (ids: Set<string>) => void
  setColorMode: (mode: ColorMode) => void
  flyTo: (id: string) => void
  reset: () => void
}

const STARFIELD_COLOR = new THREE.Color('#c9d6f2')

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) / 4294967295
}

// Chaque catégorie habitée devient une galaxie sur un grand anneau.
// Les notes y sont réparties en spirale, la poussière est purement décorative.
function layoutGalaxies(index: GraphIndex, compact: boolean): GalaxyLayout[] {
  const populated = index.graph.config.categories
    .map((category) => ({
      category,
      notes: index.notesByCategory.get(category.id) ?? [],
    }))
    .filter((entry) => entry.notes.length > 0)

  const count = populated.length
  // Anneau large sur desktop, ellipse verticale sur une preview étroite :
  // les galaxies restent assez grosses pour que leurs disques se lisent.
  const ringX = compact ? 15.5 : 28
  const ringZ = compact ? 26 : 28

  return populated.map((entry, position) => {
    const angle = (position / Math.max(1, count)) * Math.PI * 2 + 0.42
    return {
      ...entry,
      center: new THREE.Vector3(
        Math.cos(angle) * ringX,
        position % 2 === 0 ? -2.4 : 3.2,
        Math.sin(angle) * ringZ,
      ),
      radius:
        (compact ? 4.7 : 5.3) + Math.sqrt(entry.notes.length) * (compact ? 1.3 : 1.45),
      tiltX: (position % 2 === 0 ? -1 : 1) * 0.15,
      tiltZ: (position % 3 === 0 ? 1 : -0.6) * 0.1,
    }
  })
}

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponible')
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.12, 'rgba(255, 255, 255, 0.96)')
  gradient.addColorStop(0.34, 'rgba(255, 255, 255, 0.38)')
  gradient.addColorStop(0.66, 'rgba(255, 255, 255, 0.08)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeRingTexture(): THREE.CanvasTexture {
  const size = 192
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponible')
  const center = size / 2
  context.strokeStyle = 'rgba(255, 255, 255, 0.92)'
  context.lineWidth = 4
  context.beginPath()
  context.arc(center, center, size * 0.39, 0, Math.PI * 2)
  context.stroke()
  const halo = context.createRadialGradient(center, center, size * 0.3, center, center, size * 0.5)
  halo.addColorStop(0, 'rgba(255, 255, 255, 0)')
  halo.addColorStop(0.55, 'rgba(255, 255, 255, 0.16)')
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
  context.fillStyle = halo
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function SkyView({
  index,
  colorMode,
  activeIds,
  selectedId,
  focusRequest,
  onSelect,
}: SkyViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const galaxyLabelRefs = useRef(new Map<string, HTMLDivElement>())
  const hoverRef = useRef<HTMLDivElement | null>(null)
  const hoverCategoryRef = useRef<HTMLSpanElement | null>(null)
  const hoverTitleRef = useRef<HTMLElement | null>(null)
  const hoverMetaRef = useRef<HTMLSpanElement | null>(null)
  const skyApi = useRef<SkyApi | null>(null)
  const activeIdsRef = useRef(activeIds)
  activeIdsRef.current = activeIds
  const selectedIdRef = useRef(selectedId)
  selectedIdRef.current = selectedId

  const [compact, setCompact] = useState(() =>
    window.matchMedia('(max-width: 900px)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)')
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const galaxies = useMemo(() => layoutGalaxies(index, compact), [index, compact])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const glow = makeGlowTexture()
    const ring = makeRingTexture()
    const scene = new THREE.Scene()
    const size = {
      w: Math.max(1, container.clientWidth),
      h: Math.max(1, container.clientHeight),
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    })
    // Le ciel est fait de halos additifs : un DPR plafonné garde le geste fluide
    // sur les écrans haute densité sans rendre le rendu inutilement coûteux.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(size.w, size.h)
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.className = 'sky-canvas-element'
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.setAttribute(
      'aria-label',
      'Ciel de la mémoire : une galaxie par catégorie, une étoile par note, des filaments pour les liens.',
    )
    container.appendChild(renderer.domElement)

    const camera = new THREE.PerspectiveCamera(44, size.w / size.h, 0.1, 600)
    const initialAspect = size.w / size.h
    const initialDistance =
      initialAspect < 0.85 ? 108 : initialAspect < 1.15 ? 105 : initialAspect < 1.35 ? 95 : 87
    camera.position.set(0, initialDistance * 0.76, initialDistance * 0.65)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.rotateSpeed = 0.55
    controls.zoomSpeed = 0.85
    controls.panSpeed = 0.55
    controls.minDistance = 12
    controls.maxDistance = 180
    controls.maxPolarAngle = Math.PI * 0.495
    controls.autoRotate = !reducedMotion
    controls.autoRotateSpeed = 0.16
    controls.update()

    const stars = new Map<string, StarEntry>()
    const links: LinkEntry[] = []
    const pickMeshes: THREE.Object3D[] = []
    const dustFades: Array<{ material: THREE.PointsMaterial; base: number }> = []
    const hazeFades: Array<{ material: THREE.SpriteMaterial; base: number }> = []
    const white = new THREE.Color('#ffffff')

    for (const galaxy of galaxies) {
      const group = new THREE.Group()
      group.position.copy(galaxy.center)
      group.rotation.x = galaxy.tiltX
      group.rotation.z = galaxy.tiltZ
      scene.add(group)

      const color = new THREE.Color(galaxy.category.color)

      const hazeMaterial = new THREE.SpriteMaterial({
        map: glow,
        color,
        transparent: true,
        opacity: 0.085,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const haze = new THREE.Sprite(hazeMaterial)
      haze.scale.setScalar(galaxy.radius * 3.6)
      group.add(haze)
      hazeFades.push({ material: hazeMaterial, base: 0.085 })

      const coreMaterial = new THREE.SpriteMaterial({
        map: glow,
        color,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const core = new THREE.Sprite(coreMaterial)
      core.scale.setScalar(galaxy.radius * 1.55)
      group.add(core)

      const pinMaterial = new THREE.SpriteMaterial({
        map: glow,
        color: white,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const pin = new THREE.Sprite(pinMaterial)
      pin.scale.setScalar(galaxy.radius * 0.24)
      group.add(pin)

      const dustPositions: number[] = []
      const dustColors: number[] = []
      const dustCount = 240 + galaxy.notes.length * 32
      for (let point = 0; point < dustCount; point += 1) {
        const arm = point % 2
        const t = Math.pow(Math.random(), 0.58)
        const theta = arm * Math.PI + t * Math.PI * 2.8 + (Math.random() - 0.5) * 0.6
        const radius = 0.7 + t * galaxy.radius * 1.04
        const spread = 0.2 + t * galaxy.radius * 0.15
        const x = Math.cos(theta) * radius + (Math.random() - 0.5) * spread
        const z = Math.sin(theta) * radius * 0.82 + (Math.random() - 0.5) * spread
        const y = (Math.random() - 0.5) * 0.55
        dustPositions.push(x, y, z)
        const tone = color.clone().lerp(white, 0.22 + Math.random() * 0.62)
        dustColors.push(tone.r, tone.g, tone.b)
      }
      const dustGeometry = new THREE.BufferGeometry()
      dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3))
      dustGeometry.setAttribute('color', new THREE.Float32BufferAttribute(dustColors, 3))
      const dustMaterial = new THREE.PointsMaterial({
        size: 0.21,
        map: glow,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
      const dust = new THREE.Points(dustGeometry, dustMaterial)
      group.add(dust)
      dustFades.push({ material: dustMaterial, base: 0.6 })

      galaxy.notes.forEach((note, order) => {
        const t = (order + 0.5) / galaxy.notes.length
        const arm = order % 2
        const theta = arm * Math.PI + t * Math.PI * 2.5 + hashString(note.id) * 0.7
        const radius = 1.1 + Math.sqrt(t) * galaxy.radius * 0.73
        const local = new THREE.Vector3(
          Math.cos(theta) * radius,
          (hashString(`${note.id}:y`) - 0.5) * 0.9,
          Math.sin(theta) * radius * 0.86,
        )

        const starColor = new THREE.Color(colorFor(index, note, colorMode))
        const coreScale = 1.15 + Math.min(1.45, Math.sqrt(note.degree) * 0.26)
        const haloScale = coreScale * 3.8

        const haloMaterial = new THREE.SpriteMaterial({
          map: glow,
          color: starColor,
          transparent: true,
          opacity: 0.46,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        const halo = new THREE.Sprite(haloMaterial)
        halo.position.copy(local)
        halo.scale.setScalar(haloScale)
        group.add(halo)

        const coreMaterial = new THREE.SpriteMaterial({
          map: glow,
          color: white,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        const core = new THREE.Sprite(coreMaterial)
        core.position.copy(local)
        core.scale.setScalar(coreScale)
        group.add(core)

        const pick = new THREE.Mesh(
          new THREE.SphereGeometry(Math.max(1.5, coreScale * 1.8), 10, 8),
          new THREE.MeshBasicMaterial({ visible: false }),
        )
        pick.position.copy(local)
        pick.userData.starId = note.id
        group.add(pick)
        pickMeshes.push(pick)

        stars.set(note.id, {
          id: note.id,
          note,
          halo,
          haloMaterial,
          core,
          coreMaterial,
          haloScale,
          coreScale,
          phase: hashString(note.id) * Math.PI * 2,
          world: new THREE.Vector3(),
          targetHalo: 0.46,
          targetCore: 0.94,
          targetBoost: 1,
        })
      })
    }

    scene.updateMatrixWorld(true)
    for (const entry of stars.values()) entry.core.getWorldPosition(entry.world)

    for (const link of index.graph.links) {
      const source = stars.get(link.source)
      const target = stars.get(link.target)
      if (!source || !target) continue
      const sameCluster = source.note.category === target.note.category
      const distance = source.world.distanceTo(target.world)
      const middle = source.world.clone().lerp(target.world, 0.5)
      middle.y += sameCluster ? Math.min(4, 0.8 + distance * 0.15) : 3.2 + distance * 0.09
      const side = new THREE.Vector3(
        -(target.world.z - source.world.z),
        0,
        target.world.x - source.world.x,
      )
      if (side.lengthSq() > 0.0001) {
        side.normalize().multiplyScalar(
          (hashString(link.source + link.target) - 0.5) * Math.min(3.4, distance * 0.13),
        )
        middle.add(side)
      }
      const curve = new THREE.QuadraticBezierCurve3(
        source.world.clone(),
        middle,
        target.world.clone(),
      )
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(sameCluster ? 18 : 28))
      const material = new THREE.LineBasicMaterial({
        color: '#9fb2d8',
        transparent: true,
        opacity: sameCluster ? 0.16 : 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const line = new THREE.Line(geometry, material)
      scene.add(line)
      links.push({
        source: link.source,
        target: link.target,
        sameCluster,
        curve,
        material,
        targetOpacity: sameCluster ? 0.16 : 0.08,
      })
    }

    const ringMaterial = new THREE.SpriteMaterial({
      map: ring,
      color: '#dfe9ff',
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const selectionRing = new THREE.Sprite(ringMaterial)
    selectionRing.scale.setScalar(4.6)
    selectionRing.visible = false
    scene.add(selectionRing)

    const pulses: Pulse[] = []
    for (let pulse = 0; pulse < 14; pulse += 1) {
      const material = new THREE.SpriteMaterial({
        map: glow,
        color: new THREE.Color('#e8f0ff'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const sprite = new THREE.Sprite(material)
      sprite.scale.setScalar(0.9)
      sprite.visible = false
      scene.add(sprite)
      pulses.push({ sprite, material })
    }

    const ambientPositions: number[] = []
    for (let point = 0; point < 820; point += 1) {
      const radius = 55 + Math.random() * 150
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      ambientPositions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.7,
        radius * Math.sin(phi) * Math.sin(theta),
      )
    }
    const ambientGeometry = new THREE.BufferGeometry()
    ambientGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ambientPositions, 3))
    const ambientMaterial = new THREE.PointsMaterial({
      size: 0.46,
      map: glow,
      color: STARFIELD_COLOR,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
    const ambient = new THREE.Points(ambientGeometry, ambientMaterial)
    scene.add(ambient)

    let hoveredId: string | null = null
    let focusedLinks: LinkEntry[] = []
    let flight: {
      fromPosition: THREE.Vector3
      toPosition: THREE.Vector3
      fromTarget: THREE.Vector3
      toTarget: THREE.Vector3
      started: number
      duration: number
    } | null = null

    const applyVisualState = () => {
      const focus = hoveredId ?? selectedIdRef.current
      const neighbors = focus ? (index.neighbors.get(focus) ?? new Set<string>()) : null

      for (const entry of stars.values()) {
        const isActive = activeIdsRef.current.has(entry.id)
        const isFocus = entry.id === focus
        const isNeighbor = neighbors?.has(entry.id) ?? false
        const dim = !isActive ? 0.14 : focus && !isFocus && !isNeighbor ? 0.34 : 1
        entry.targetHalo = (isFocus ? 0.88 : 0.46) * dim
        entry.targetCore = 0.94 * Math.max(0.3, dim)
        entry.targetBoost = isFocus ? 1.5 : isNeighbor ? 1.16 : 1
      }

      for (const link of links) {
        const isActive = activeIdsRef.current.has(link.source) && activeIdsRef.current.has(link.target)
        const connected = focus != null && (link.source === focus || link.target === focus)
        link.targetOpacity = !isActive
          ? 0.02
          : focus
            ? connected
              ? 0.62
              : 0.035
            : link.sameCluster
              ? 0.16
              : 0.08
        link.material.color.set(connected ? '#e4ecff' : '#9fb2d8')
      }

      focusedLinks = focus
        ? links.filter((link) => link.source === focus || link.target === focus)
        : []

      const selected = selectedIdRef.current ? stars.get(selectedIdRef.current) : null
      if (selected) {
        selectionRing.position.copy(selected.world)
        selectionRing.visible = true
      } else {
        selectionRing.visible = false
      }

      const focusCategory = focus ? stars.get(focus)?.note.category : undefined
      for (const galaxy of galaxies) {
        const label = galaxyLabelRefs.current.get(galaxy.category.id)
        if (!label) continue
        const hasActive = galaxy.notes.some((note) => activeIdsRef.current.has(note.id))
        label.dataset.opacity = String(
          !hasActive ? 0.16 : focusCategory && focusCategory !== galaxy.category.id ? 0.28 : 0.95,
        )
      }
    }

    const flyTo = (id: string) => {
      const entry = stars.get(id)
      if (!entry) return
      controls.autoRotate = false
      const target = entry.world.clone()
      const direction = camera.position.clone().sub(target)
      if (direction.lengthSq() < 0.001) direction.set(0, 0.4, 1)
      direction.normalize()
      // Assez loin pour garder la galaxie autour de l'étoile, assez près pour la lire.
      const distance = THREE.MathUtils.clamp(camera.position.distanceTo(target) * 0.52, 32, 46)
      const destination = target.clone().add(direction.multiplyScalar(distance))
      destination.y = Math.max(destination.y, target.y + 2.2)
      flight = {
        fromPosition: camera.position.clone(),
        toPosition: destination,
        fromTarget: controls.target.clone(),
        toTarget: target,
        started: performance.now(),
        duration: reducedMotion ? 0 : 850,
      }
    }

    const resetView = () => {
      const aspect = size.w / Math.max(1, size.h)
      const distance =
        aspect < 0.85 ? 108 : aspect < 1.15 ? 105 : aspect < 1.35 ? 95 : 87
      controls.autoRotate = false
      flight = {
        fromPosition: camera.position.clone(),
        toPosition: new THREE.Vector3(0, distance * 0.76, distance * 0.65),
        fromTarget: controls.target.clone(),
        toTarget: new THREE.Vector3(0, 0, 0),
        started: performance.now(),
        duration: reducedMotion ? 0 : 700,
      }
    }

    const api: SkyApi = {
      setSelected(id) {
        selectedIdRef.current = id
        applyVisualState()
      },
      setActive(ids) {
        activeIdsRef.current = ids
        applyVisualState()
      },
      setColorMode(mode) {
        for (const entry of stars.values()) {
          entry.haloMaterial.color.set(colorFor(index, entry.note, mode))
        }
      },
      flyTo,
      reset: resetView,
    }
    skyApi.current = api
    applyVisualState()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const starAt = (clientX: number, clientY: number): string | null => {
      const bounds = renderer.domElement.getBoundingClientRect()
      pointer.set(
        ((clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
        -((clientY - bounds.top) / Math.max(1, bounds.height)) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(pickMeshes, false)[0]
      return (hit?.object.userData.starId as string | undefined) ?? null
    }

    const updateHoverCard = (note: MemoryNote, clientX: number, clientY: number) => {
      const card = hoverRef.current
      if (!card) return
      card.hidden = false
      if (hoverCategoryRef.current) {
        hoverCategoryRef.current.textContent = categoryLabel(index, note.category)
        hoverCategoryRef.current.style.color =
          index.categoryById.get(note.category)?.color ?? '#9baec8'
      }
      if (hoverTitleRef.current) hoverTitleRef.current.textContent = note.title
      if (hoverMetaRef.current) {
        hoverMetaRef.current.textContent = `${note.keyword} · ${note.degree} connexion${note.degree > 1 ? 's' : ''}`
      }
      const bounds = container.getBoundingClientRect()
      const x = Math.min(clientX - bounds.left + 18, Math.max(8, bounds.width - 258))
      const y = Math.min(Math.max(8, clientY - bounds.top - 14), Math.max(8, bounds.height - 92))
      card.style.transform = `translate(${x}px, ${y}px)`
    }

    const hideHoverCard = () => {
      if (hoverRef.current) hoverRef.current.hidden = true
    }

    let downPoint: { x: number; y: number } | null = null

    const onPointerMove = (event: PointerEvent) => {
      const id = starAt(event.clientX, event.clientY)
      if (id !== hoveredId) {
        hoveredId = id
        applyVisualState()
      }
      if (id) {
        const entry = stars.get(id)
        if (entry) updateHoverCard(entry.note, event.clientX, event.clientY)
        renderer.domElement.style.cursor = 'pointer'
      } else {
        hideHoverCard()
        renderer.domElement.style.cursor = downPoint ? 'grabbing' : 'grab'
      }
    }

    const onPointerLeave = () => {
      hoveredId = null
      hideHoverCard()
      applyVisualState()
      renderer.domElement.style.cursor = 'grab'
    }

    const onPointerDown = (event: PointerEvent) => {
      downPoint = { x: event.clientX, y: event.clientY }
      renderer.domElement.style.cursor = 'grabbing'
      controls.autoRotate = false
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!downPoint) return
      const moved = Math.hypot(event.clientX - downPoint.x, event.clientY - downPoint.y)
      downPoint = null
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab'
      if (moved > 6) return
      onSelect(starAt(event.clientX, event.clientY))
    }

    const onControlsStart = () => {
      controls.autoRotate = false
      flight = null
    }

    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerleave', onPointerLeave)
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    controls.addEventListener('start', onControlsStart)

    const resizeObserver = new ResizeObserver(() => {
      size.w = Math.max(1, container.clientWidth)
      size.h = Math.max(1, container.clientHeight)
      camera.aspect = size.w / size.h
      camera.updateProjectionMatrix()
      renderer.setSize(size.w, size.h)
    })
    resizeObserver.observe(container)

    const labelProjection = new THREE.Vector3()
    const labelPosition = new THREE.Vector3()
    const updateLabels = () => {
      const boundsWidth = size.w
      const boundsHeight = size.h
      for (const galaxy of galaxies) {
        const label = galaxyLabelRefs.current.get(galaxy.category.id)
        if (!label) continue
        labelPosition.copy(galaxy.center)
        labelPosition.y += 2.6
        labelProjection.copy(labelPosition).project(camera)
        const visible = labelProjection.z > -1 && labelProjection.z < 1
        const x = (labelProjection.x * 0.5 + 0.5) * boundsWidth
        const y = (-labelProjection.y * 0.5 + 0.5) * boundsHeight
        label.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        label.style.opacity = visible ? (label.dataset.opacity ?? '0.95') : '0'
      }
    }

    const clock = new THREE.Clock()
    const startedAt = performance.now()
    let animationFrame = 0
    let disposed = false

    const animate = () => {
      if (disposed) return
      animationFrame = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const intro = reducedMotion
        ? 1
        : Math.min(1, (performance.now() - startedAt) / 950)
      const introEase = 1 - Math.pow(1 - intro, 3)

      if (flight) {
        const progress = Math.min(
          1,
          (performance.now() - flight.started) / Math.max(1, flight.duration),
        )
        const eased = 1 - Math.pow(1 - progress, 3)
        camera.position.lerpVectors(flight.fromPosition, flight.toPosition, eased)
        controls.target.lerpVectors(flight.fromTarget, flight.toTarget, eased)
        if (progress >= 1) flight = null
      }

      for (const entry of stars.values()) {
        const twinkle = reducedMotion
          ? 1
          : 0.86 + 0.14 * Math.sin(elapsed * (0.75 + (entry.phase % 0.8)) + entry.phase)
        entry.haloMaterial.opacity = entry.targetHalo * twinkle * introEase
        entry.coreMaterial.opacity = entry.targetCore * introEase
        const haloScale =
          entry.haloScale *
          introEase *
          entry.targetBoost *
          (0.97 + 0.03 * Math.sin(elapsed * 1.3 + entry.phase))
        entry.halo.scale.setScalar(haloScale)
        entry.core.scale.setScalar(entry.coreScale * introEase * entry.targetBoost)
      }

      for (const link of links) link.material.opacity = link.targetOpacity * introEase
      for (const dust of dustFades) dust.material.opacity = dust.base * introEase
      for (const haze of hazeFades) haze.material.opacity = haze.base * introEase

      if (selectionRing.visible) {
        selectionRing.scale.setScalar(4.3 + 0.35 * Math.sin(elapsed * 2.3))
        ringMaterial.opacity = (0.55 + 0.22 * Math.sin(elapsed * 2.3)) * introEase
      }

      for (const pulse of pulses) pulse.sprite.visible = false
      if (focusedLinks.length > 0 && !reducedMotion) {
        const count = Math.min(pulses.length, focusedLinks.length)
        for (let indexPulse = 0; indexPulse < count; indexPulse += 1) {
          const pulse = pulses[indexPulse]
          const link = focusedLinks[indexPulse]
          const t = (elapsed * 0.16 + indexPulse * 0.13) % 1
          link.curve.getPoint(t, pulse.sprite.position)
          pulse.sprite.visible = true
          pulse.material.opacity = 0.72 * introEase
          pulse.sprite.scale.setScalar(0.75 + 0.2 * Math.sin(elapsed * 3 + indexPulse))
        }
      }

      ambient.rotation.y = elapsed * 0.006
      controls.update()
      updateLabels()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      disposed = true
      window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.removeEventListener('start', onControlsStart)
      controls.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Sprite) {
          // Les sprites partagent une géométrie interne : on ne libère que leurs matériaux.
          const material = object.material
          if (Array.isArray(material)) material.forEach((entry) => entry.dispose())
          else material.dispose()
          return
        }
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Line ||
          object instanceof THREE.Points
        ) {
          object.geometry?.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((entry) => entry.dispose())
          else material.dispose()
        }
      })
      glow.dispose()
      ring.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      if (skyApi.current === api) skyApi.current = null
    }
  }, [index, galaxies, onSelect])

  useEffect(() => {
    skyApi.current?.setSelected(selectedId)
  }, [selectedId])

  useEffect(() => {
    skyApi.current?.setActive(activeIds)
  }, [activeIds])

  useEffect(() => {
    skyApi.current?.setColorMode(colorMode)
  }, [colorMode])

  useEffect(() => {
    if (focusRequest) skyApi.current?.flyTo(focusRequest.id)
  }, [focusRequest])

  return (
    <div className="sky-view" ref={containerRef}>
      <div className="sky-labels" aria-hidden="true">
        {galaxies.map((galaxy) => (
          <div
            key={galaxy.category.id}
            ref={(element) => {
              if (element) galaxyLabelRefs.current.set(galaxy.category.id, element)
              else galaxyLabelRefs.current.delete(galaxy.category.id)
            }}
            className="sky-galaxy-label"
            style={{ color: galaxy.category.color }}
          >
            <b>{galaxy.category.label}</b>
            <span>{galaxy.notes.length}</span>
          </div>
        ))}
      </div>

      <div className="graph-hint sky-hint" aria-hidden="true">
        <span>
          <b>Glisser</b> orbiter
        </span>
        <span>
          <b>Molette</b> zoomer
        </span>
        <span>
          <b>Clic</b> ouvrir une étoile
        </span>
      </div>

      <div className="graph-controls sky-controls" role="group" aria-label="Contrôles du ciel">
        <button
          type="button"
          onClick={() => skyApi.current?.reset()}
          title="Recentrer la vue"
          aria-label="Recentrer la vue"
        >
          <Icons.Fit size={14} />
        </button>
      </div>

      <div className="graph-tooltip sky-hover" ref={hoverRef} aria-hidden="true" hidden>
        <span className="tt-cat" ref={hoverCategoryRef} />
        <strong ref={hoverTitleRef} />
        <span className="tt-meta" ref={hoverMetaRef} />
      </div>
    </div>
  )
}
