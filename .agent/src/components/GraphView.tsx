import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import type { GraphIndex } from '../lib/graph-index'
import { categoryLabel, colorFor, typeLabel } from '../lib/graph-index'
import type { ColorMode, MemoryNote } from '../types'
import { Icons } from './Icons'

type SimNode = MemoryNote & SimulationNodeDatum & { radius: number }

type SimLink = SimulationLinkDatum<SimNode> & {
  id: string
  kinds: string[]
  count: number
}

type Cluster = {
  id: string
  label: string
  color: string
  x: number
  y: number
}

type GraphViewProps = {
  index: GraphIndex
  colorMode: ColorMode
  activeIds: Set<string>
  selectedId: string | null
  focusRequest: { id: string; nonce: number } | null
  onSelect: (id: string | null) => void
}

type PanState = {
  startX: number
  startY: number
  originX: number
  originY: number
  moved: boolean
}

type ClusterBounds = {
  cx: number
  cy: number
  rx: number
  ry: number
}

type DragState = {
  id: string
  moved: boolean
  wasPinned: boolean
  dx: number
  dy: number
  bounds: ClusterBounds | null
}

type TouchPointer = {
  x: number
  y: number
  moved: boolean
}

type PinchState = {
  distance: number
  midX: number
  midY: number
  view: { x: number; y: number; k: number }
}

const MIN_ZOOM = 0.2
const MAX_ZOOM = 3.2
const KEYWORD_CHAR_WIDTH = 4.9
const KEYWORD_MAX_CHARS = 12
const MIN_NODE_RADIUS = 16
const MAX_NODE_RADIUS = 37
const CLUSTER_COLUMNS = 3
const CLUSTER_PAD_X = 32
const CLUSTER_PAD_TOP = 48
const CLUSTER_PAD_BOTTOM = 30

function keywordOf(note: MemoryNote): string {
  const raw = (note.keyword || note.title || note.id).trim()
  return raw.length > KEYWORD_MAX_CHARS ? `${raw.slice(0, KEYWORD_MAX_CHARS - 1)}…` : raw
}

// Le rond doit contenir son mot-clé : le rayon suit la longueur du texte,
// avec un léger bonus pour les notes les plus connectées.
function radiusFor(note: MemoryNote, keyword: string): number {
  const textWidth = keyword.length * KEYWORD_CHAR_WIDTH + 12
  const byText = Math.sqrt((textWidth / 2) ** 2 + 11 ** 2)
  const byDegree = Math.min(5, Math.sqrt(note.degree) * 1.4)
  return clamp(Math.max(MIN_NODE_RADIUS, byText) + byDegree, MIN_NODE_RADIUS, MAX_NODE_RADIUS)
}

function buildClusters(index: GraphIndex, width: number, height: number): Map<string, Cluster> {
  const groups = index.graph.config.categories
    .map((category) => ({
      category,
      count: index.notesByCategory.get(category.id)?.length ?? 0,
    }))
    .filter((group) => group.count > 0)

  const clusters = new Map<string, Cluster>()
  if (groups.length === 0) return clusters

  const columns = Math.min(CLUSTER_COLUMNS, Math.ceil(Math.sqrt(groups.length)))
  const rows = Math.ceil(groups.length / columns)
  const footprint = (count: number) => 56 + Math.sqrt(count) * 22
  const cell = Math.max(...groups.map((group) => footprint(group.count))) * 2.5
  const rowGap = cell * 1.5
  const totalWidth = (columns - 1) * cell
  const totalHeight = (rows - 1) * rowGap

  groups.forEach((group, position) => {
    const column = position % columns
    const row = Math.floor(position / columns)
    clusters.set(group.category.id, {
      id: group.category.id,
      label: group.category.label,
      color: group.category.color,
      x: width / 2 + (column * cell - totalWidth / 2),
      y: height / 2 + (row * rowGap - totalHeight / 2),
    })
  })

  return clusters
}

export default function GraphView({
  index,
  colorMode,
  activeIds,
  selectedId,
  focusRequest,
  onSelect,
}: GraphViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const nodeElements = useRef(new Map<string, SVGGElement>())
  const linkElements = useRef(new Map<string, SVGLineElement>())
  const clusterEllipses = useRef(new Map<string, SVGEllipseElement>())
  const clusterLabels = useRef(new Map<string, SVGTextElement>())
  const dotHitElements = useRef(new Map<string, SVGCircleElement>())
  const simulationRef = useRef<Simulation<SimNode, SimLink> | null>(null)
  const nodesData = useRef<SimNode[]>([])
  const sizeRef = useRef({ w: 960, h: 720 })
  const [size, setSize] = useState({ w: 960, h: 720 })
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const viewRef = useRef(view)
  viewRef.current = view
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<{ id: string; x: number; y: number } | null>(null)
  const [panning, setPanning] = useState(false)
  const panRef = useRef<PanState | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const clusterBounds = useRef(new Map<string, ClusterBounds>())
  const nodeReturn = useRef<{ id: string; frame: number } | null>(null)
  const viewInteracted = useRef(false)
  const touchPointers = useRef(new Map<number, TouchPointer>())
  const pinchRef = useRef<PinchState | null>(null)
  const touchTapRef = useRef<{ id: number; background: boolean } | null>(null)
  const pinchedRef = useRef(false)

  const clusters = useMemo(
    () => buildClusters(index, sizeRef.current.w, sizeRef.current.h),
    [index],
  )

  const clusterMembers = useMemo(() => {
    const map = new Map<string, SimNode[]>()
    for (const node of index.graph.notes.map((note) => ({
      ...note,
      radius: radiusFor(note, keywordOf(note)),
    }))) {
      const list = map.get(node.category) ?? []
      list.push(node)
      map.set(node.category, list)
    }
    return map
  }, [index])

  const simNodes = useMemo<SimNode[]>(
    () => [...clusterMembers.values()].flat(),
    [clusterMembers],
  )

  const simLinks = useMemo<SimLink[]>(
    () =>
      index.graph.links.map((link) => ({
        ...link,
        id: `${link.source}->${link.target}`,
      })),
    [index],
  )

  const linksByNode = useMemo(() => {
    const map = new Map<string, SimLink[]>()
    for (const link of simLinks) {
      const source = typeof link.source === 'object' ? link.source.id : String(link.source)
      const target = typeof link.target === 'object' ? link.target.id : String(link.target)
      for (const id of new Set([source, target])) {
        const list = map.get(id) ?? []
        list.push(link)
        map.set(id, list)
      }
    }
    return map
  }, [simLinks])

  const paintNode = useCallback((node: SimNode) => {
    const transform = `translate(${node.x ?? 0} ${node.y ?? 0})`
    nodeElements.current.get(node.id)?.setAttribute('transform', transform)
    dotHitElements.current.get(node.id)?.setAttribute('transform', transform)
  }, [])

  const paintLink = useCallback((link: SimLink) => {
    const source = link.source
    const target = link.target
    if (typeof source === 'string' || typeof source === 'number') return
    if (typeof target === 'string' || typeof target === 'number') return
    const element = linkElements.current.get(link.id)
    if (!element) return
    element.setAttribute('x1', String(source.x ?? 0))
    element.setAttribute('y1', String(source.y ?? 0))
    element.setAttribute('x2', String(target.x ?? 0))
    element.setAttribute('y2', String(target.y ?? 0))
  }, [])

  const paintCluster = useCallback(
    (categoryId: string) => {
      const members = clusterMembers.get(categoryId)
      if (!members || members.length === 0) return
      const ellipse = clusterEllipses.current.get(categoryId)
      const label = clusterLabels.current.get(categoryId)
      if (!ellipse && !label) return
      let minX = Number.POSITIVE_INFINITY
      let minY = Number.POSITIVE_INFINITY
      let maxX = Number.NEGATIVE_INFINITY
      let maxY = Number.NEGATIVE_INFINITY
      for (const node of members) {
        const x = node.x ?? 0
        const y = node.y ?? 0
        minX = Math.min(minX, x - node.radius)
        maxX = Math.max(maxX, x + node.radius)
        minY = Math.min(minY, y - node.radius)
        maxY = Math.max(maxY, y + node.radius)
      }
      const left = minX - CLUSTER_PAD_X
      const right = maxX + CLUSTER_PAD_X
      const top = minY - CLUSTER_PAD_TOP
      const bottom = maxY + CLUSTER_PAD_BOTTOM
      const centerX = (left + right) / 2
      const centerY = (top + bottom) / 2
      const rx = (right - left) / 2
      const ry = (bottom - top) / 2
      clusterBounds.current.set(categoryId, { cx: centerX, cy: centerY, rx, ry })
      ellipse?.setAttribute('cx', String(centerX))
      ellipse?.setAttribute('cy', String(centerY))
      ellipse?.setAttribute('rx', String(rx))
      ellipse?.setAttribute('ry', String(ry))
      label?.setAttribute('x', String(centerX))
      label?.setAttribute('y', String(top + 22))
    },
    [clusterMembers],
  )

  // Pendant un glisser, la simulation reste au repos : on ne repeint que le nœud
  // saisi, ses liens et l'ellipse de sa catégorie.
  const paintNodeArea = useCallback(
    (node: SimNode) => {
      paintNode(node)
      for (const link of linksByNode.get(node.id) ?? []) paintLink(link)
      paintCluster(node.category)
    },
    [linksByNode, paintCluster, paintLink, paintNode],
  )

  const hoveredNote = hoverId ? index.noteById.get(hoverId) : undefined
  const selectedNote = selectedId ? index.noteById.get(selectedId) : undefined
  const focusNote = hoveredNote ?? selectedNote

  const focusSet = useMemo(() => {
    if (!focusNote) return null
    const set = new Set<string>([focusNote.id])
    for (const neighbor of index.neighbors.get(focusNote.id) ?? []) set.add(neighbor)
    return set
  }, [focusNote, index])

  const fitView = useCallback((markInteracted = true) => {
    const nodes = nodesData.current.filter((node) => node.x != null && node.y != null)
    if (nodes.length === 0) return
    const { w, h } = sizeRef.current
    let minX = Number.POSITIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY
    for (const node of nodes) {
      const x = node.x ?? 0
      const y = node.y ?? 0
      minX = Math.min(minX, x - node.radius - 20)
      minY = Math.min(minY, y - node.radius - 24)
      maxX = Math.max(maxX, x + node.radius + 20)
      maxY = Math.max(maxY, y + node.radius + 24)
    }
    const padding = 42
    const k = clamp(
      Math.min((w - padding * 2) / Math.max(1, maxX - minX), (h - padding * 2) / Math.max(1, maxY - minY)),
      MIN_ZOOM + 0.06,
      1.5,
    )
    const next = {
      k,
      x: w / 2 - ((minX + maxX) / 2) * k,
      y: h / 2 - ((minY + maxY) / 2) * k,
    }
    viewRef.current = next
    setView(next)
    if (markInteracted) viewInteracted.current = true
  }, [])

  useLayoutEffect(() => {
    const nodes = simNodes
    const links = simLinks
    nodesData.current = nodes
    viewInteracted.current = false

    const { w, h } = sizeRef.current
    const placed = new Map<string, number>()
    nodes.forEach((node) => {
      const cluster = clusters.get(node.category)
      const position = placed.get(node.category) ?? 0
      placed.set(node.category, position + 1)
      const angle = position * 2.399963229728653
      const spread = position === 0 ? 0 : 14 + Math.sqrt(position) * (node.radius + 12)
      node.x = (cluster?.x ?? w / 2) + Math.cos(angle) * spread
      node.y = (cluster?.y ?? h / 2) + Math.sin(angle) * spread * 0.9
      node.vx = 0
      node.vy = 0
      node.fx = null
      node.fy = null
    })

    const anchorOf = (node: SimNode) => clusters.get(node.category)

    const simulation = forceSimulation<SimNode>(nodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(links)
          .id((node) => node.id)
          .distance((link) => {
            const source = link.source as SimNode
            const target = link.target as SimNode
            return source.category === target.category ? 66 : 190
          })
          .strength((link) => {
            const source = link.source as SimNode
            const target = link.target as SimNode
            return source.category === target.category ? 0.55 : 0.05
          }),
      )
      .force('charge', forceManyBody<SimNode>().strength(-90).distanceMax(320))
      .force(
        'collide',
        forceCollide<SimNode>((node) => node.radius + 4)
          .strength(0.95)
          .iterations(3),
      )
      .force('x', forceX<SimNode>((node) => anchorOf(node)?.x ?? w / 2).strength(0.26))
      .force('y', forceY<SimNode>((node) => anchorOf(node)?.y ?? h / 2).strength(0.3))
      .alpha(1)
      .alphaDecay(0.028)
      .velocityDecay(0.36) as Simulation<SimNode, SimLink>

    const applyPositions = () => {
      for (const node of nodes) paintNode(node)
      for (const link of links) paintLink(link)
      for (const categoryId of clusterMembers.keys()) paintCluster(categoryId)
    }

    simulation.on('tick', applyPositions)
    simulation.on('end', () => {
      if (!viewInteracted.current) fitView(false)
    })
    simulationRef.current = simulation
    applyPositions()

    const timer = window.setTimeout(() => {
      if (!viewInteracted.current) fitView(false)
    }, 1300)

    return () => {
      window.clearTimeout(timer)
      simulation.stop()
      if (simulationRef.current === simulation) simulationRef.current = null
    }
  }, [simNodes, simLinks, clusters, clusterMembers, fitView, paintNode, paintLink, paintCluster])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const update = () => {
      const rect = element.getBoundingClientRect()
      const next = { w: Math.max(240, rect.width), h: Math.max(240, rect.height) }
      const changed = next.w !== sizeRef.current.w || next.h !== sizeRef.current.h
      sizeRef.current = next
      setSize(next)
      if (changed && nodesData.current.length > 0) {
        window.requestAnimationFrame(() => fitView(false))
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [fitView])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const handleWheel = (event: WheelEvent) => {
      // Le zoom n'obéit qu'à un geste à deux doigts : le pincement tactile
      // (deux pointeurs, plus bas) ou le pincement d'un pavé tactile, que le
      // navigateur signale par un wheel avec ctrlKey. Une molette seule ne zoome pas.
      if (!event.ctrlKey) return
      event.preventDefault()
      viewInteracted.current = true
      const rect = svg.getBoundingClientRect()
      const pointerX = event.clientX - rect.left
      const pointerY = event.clientY - rect.top
      const current = viewRef.current
      const nextK = clamp(current.k * Math.exp(-event.deltaY * 0.0016), MIN_ZOOM, MAX_ZOOM)
      const ratio = nextK / current.k
      const next = {
        k: nextK,
        x: pointerX - (pointerX - current.x) * ratio,
        y: pointerY - (pointerY - current.y) * ratio,
      }
      viewRef.current = next
      setView(next)
    }
    svg.addEventListener('wheel', handleWheel, { passive: false })
    return () => svg.removeEventListener('wheel', handleWheel)
  }, [])

  // Pincement tactile : deux doigts zooment autour de leur milieu, un doigt déplace la vue.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const startPinch = () => {
      const points = [...touchPointers.current.values()].slice(0, 2)
      if (points.length < 2) return
      const rect = svg.getBoundingClientRect()
      const [a, b] = points
      pinchRef.current = {
        distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        midX: (a.x + b.x) / 2 - rect.left,
        midY: (a.y + b.y) / 2 - rect.top,
        view: { ...viewRef.current },
      }
      pinchedRef.current = true
      touchTapRef.current = null
      panRef.current = null
      setPanning(false)
      const drag = dragRef.current
      if (drag) {
        const node = nodesData.current.find((entry) => entry.id === drag.id)
        if (node) {
          node.fx = null
          node.fy = null
        }
        dragRef.current = null
      }
      viewInteracted.current = true
    }

    const applyPinch = () => {
      const pinch = pinchRef.current
      const points = [...touchPointers.current.values()].slice(0, 2)
      if (!pinch || points.length < 2) return
      const rect = svg.getBoundingClientRect()
      const [a, b] = points
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const midX = (a.x + b.x) / 2 - rect.left
      const midY = (a.y + b.y) / 2 - rect.top
      const k = clamp(pinch.view.k * (distance / pinch.distance), MIN_ZOOM, MAX_ZOOM)
      const anchorX = (pinch.midX - pinch.view.x) / pinch.view.k
      const anchorY = (pinch.midY - pinch.view.y) / pinch.view.k
      const next = { k, x: midX - anchorX * k, y: midY - anchorY * k }
      viewRef.current = next
      setView(next)
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || event.button > 0) return
      touchPointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        moved: false,
      })
      const target = event.target instanceof Element ? event.target : null
      touchTapRef.current = {
        id: event.pointerId,
        background: !target?.closest('.node'),
      }
      if (touchPointers.current.size >= 2) startPinch()
    }

    const handlePointerMove = (event: PointerEvent) => {
      const pointer = touchPointers.current.get(event.pointerId)
      if (!pointer) return
      const dx = event.clientX - pointer.x
      const dy = event.clientY - pointer.y
      if (Math.abs(dx) + Math.abs(dy) > 3) pointer.moved = true
      pointer.x = event.clientX
      pointer.y = event.clientY

      if (pinchRef.current && touchPointers.current.size >= 2) {
        applyPinch()
        return
      }
      if (touchPointers.current.size !== 1 || dragRef.current) return
      if (dx === 0 && dy === 0) return
      viewInteracted.current = true
      const current = viewRef.current
      const next = { ...current, x: current.x + dx, y: current.y + dy }
      viewRef.current = next
      setView(next)
    }

    const handlePointerUp = (event: PointerEvent) => {
      const pointer = touchPointers.current.get(event.pointerId)
      if (!pointer) return
      touchPointers.current.delete(event.pointerId)
      const wasPinching = pinchRef.current != null
      if (touchPointers.current.size < 2) pinchRef.current = null

      if (touchPointers.current.size === 0) {
        const tap = touchTapRef.current
        if (
          tap &&
          tap.id === event.pointerId &&
          tap.background &&
          !pointer.moved &&
          !wasPinching &&
          !pinchedRef.current
        ) {
          onSelect(null)
        }
        pinchedRef.current = false
        touchTapRef.current = null
      }
    }

    svg.addEventListener('pointerdown', handlePointerDown, true)
    svg.addEventListener('pointermove', handlePointerMove, true)
    window.addEventListener('pointerup', handlePointerUp, true)
    window.addEventListener('pointercancel', handlePointerUp, true)
    return () => {
      svg.removeEventListener('pointerdown', handlePointerDown, true)
      svg.removeEventListener('pointermove', handlePointerMove, true)
      window.removeEventListener('pointerup', handlePointerUp, true)
      window.removeEventListener('pointercancel', handlePointerUp, true)
    }
  }, [onSelect])

  useEffect(() => {
    if (!focusRequest) return
    const node = nodesData.current.find((entry) => entry.id === focusRequest.id)
    if (!node || node.x == null || node.y == null) return
    const { w, h } = sizeRef.current
    const k = clamp(viewRef.current.k, 1.05, 1.8)
    const next = { k, x: w / 2 - node.x * k, y: h / 2 - node.y * k }
    viewRef.current = next
    setView(next)
    viewInteracted.current = true
  }, [focusRequest])

  useEffect(() => {
    if (nodeReturn.current) {
      cancelAnimationFrame(nodeReturn.current.frame)
      nodeReturn.current = null
    }
    setHoverId(null)
    setTooltip(null)
  }, [index])

  const zoomBy = useCallback((factor: number) => {
    viewInteracted.current = true
    const { w, h } = sizeRef.current
    const current = viewRef.current
    const k = clamp(current.k * factor, MIN_ZOOM, MAX_ZOOM)
    const ratio = k / current.k
    const next = {
      k,
      x: w / 2 - (w / 2 - current.x) * ratio,
      y: h / 2 - (h / 2 - current.y) * ratio,
    }
    viewRef.current = next
    setView(next)
  }, [])

  const cancelReturn = useCallback(() => {
    if (!nodeReturn.current) return
    cancelAnimationFrame(nodeReturn.current.frame)
    nodeReturn.current = null
  }, [])

  // Une bulle lâchée hors de son île y revient d'elle-même : on la ramène en douceur
  // à l'intérieur de l'ellipse, puis on relâche l'épingle pour que la simulation la stabilise.
  const returnInsideCluster = useCallback(
    (node: SimNode, bounds: ClusterBounds) => {
      const startX = node.x ?? bounds.cx
      const startY = node.y ?? bounds.cy
      const dx = startX - bounds.cx
      const dy = startY - bounds.cy
      const rx = Math.max(1, bounds.rx)
      const ry = Math.max(1, bounds.ry)
      const distance = Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2)
      const scale = distance > 0 ? 0.85 / distance : 0
      const targetX = bounds.cx + dx * scale
      const targetY = bounds.cy + dy * scale
      const duration = 420
      const start = performance.now()

      const move = (x: number, y: number) => {
        node.fx = x
        node.fy = y
        node.x = x
        node.y = y
        paintNodeArea(node)
      }

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration)
        const eased = 1 - (1 - progress) ** 3
        move(startX + (targetX - startX) * eased, startY + (targetY - startY) * eased)
        if (progress < 1) {
          nodeReturn.current = { id: node.id, frame: requestAnimationFrame(step) }
          return
        }
        nodeReturn.current = null
        node.fx = null
        node.fy = null
        simulationRef.current?.alpha(0.2).restart()
      }

      cancelReturn()
      nodeReturn.current = { id: node.id, frame: requestAnimationFrame(step) }
    },
    [cancelReturn, paintNodeArea],
  )

  const reorganize = useCallback(() => {
    cancelReturn()
    for (const node of nodesData.current) {
      node.fx = null
      node.fy = null
    }
    setHoverId(null)
    setTooltip(null)
    viewInteracted.current = false
    simulationRef.current?.alpha(0.9).restart()
    window.setTimeout(() => {
      if (!viewInteracted.current) fitView(false)
    }, 1800)
  }, [cancelReturn, fitView])

  const centerOn = useCallback((node: SimNode) => {
    const { w, h } = sizeRef.current
    const k = clamp(Math.max(1.15, viewRef.current.k), 1.15, 2)
    const next = { k, x: w / 2 - (node.x ?? 0) * k, y: h / 2 - (node.y ?? 0) * k }
    viewRef.current = next
    setView(next)
    viewInteracted.current = true
  }, [])

  const toGraphPoint = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect()
    const current = viewRef.current
    const x = clientX - (rect?.left ?? 0)
    const y = clientY - (rect?.top ?? 0)
    return { x: (x - current.x) / current.k, y: (y - current.y) / current.k }
  }, [])

  function handleBackgroundPointerDown(event: ReactPointerEvent<SVGRectElement>) {
    if (event.button !== 0 || event.pointerType !== 'mouse') return
    viewInteracted.current = true
    const current = viewRef.current
    panRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: current.x,
      originY: current.y,
      moved: false,
    }
    svgRef.current?.setPointerCapture(event.pointerId)
    setPanning(true)
  }

  function handleCanvasPointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    const pan = panRef.current
    if (!pan) return
    const dx = event.clientX - pan.startX
    const dy = event.clientY - pan.startY
    if (Math.abs(dx) + Math.abs(dy) > 3) pan.moved = true
    const current = viewRef.current
    const next = { ...current, x: pan.originX + dx, y: pan.originY + dy }
    viewRef.current = next
    setView(next)
  }

  function handleCanvasPointerUp(event: ReactPointerEvent<SVGSVGElement>) {
    const pan = panRef.current
    if (!pan) return
    panRef.current = null
    setPanning(false)
    if (svgRef.current?.hasPointerCapture(event.pointerId)) {
      svgRef.current.releasePointerCapture(event.pointerId)
    }
    if (!pan.moved) onSelect(null)
  }

  const handleNodePointerEnter = (event: ReactPointerEvent<SVGElement>, node: SimNode) => {
    setHoverId(node.id)
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      setTooltip({
        id: node.id,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }
  }

  const handleNodePointerLeave = () => {
    setHoverId(null)
    setTooltip(null)
  }

  function handleNodePointerDown(event: ReactPointerEvent<SVGElement>, node: SimNode) {
    if (event.button !== 0 || touchPointers.current.size >= 2) return
    event.stopPropagation()
    setTooltip(null)
    const wasReturning = nodeReturn.current?.id === node.id
    cancelReturn()
    const point = toGraphPoint(event.clientX, event.clientY)
    const bounds = clusterBounds.current.get(node.category)
    dragRef.current = {
      id: node.id,
      moved: false,
      wasPinned: !wasReturning && (node.fx != null || node.fy != null),
      dx: (node.x ?? 0) - point.x,
      dy: (node.y ?? 0) - point.y,
      bounds: bounds ? { ...bounds } : null,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    node.fx = node.x
    node.fy = node.y
    viewInteracted.current = true
    // Pas de redémarrage de la simulation : peindre tout le graphe à chaque frame
    // provoquait un à-coup à la prise du nœud. Seule sa zone est repeinte au glisser.
    simulationRef.current?.alphaTarget(0)
  }

  function handleNodePointerMove(event: ReactPointerEvent<SVGElement>, node: SimNode) {
    const drag = dragRef.current
    if (!drag || drag.id !== node.id) return
    const point = toGraphPoint(event.clientX, event.clientY)
    const x = point.x + drag.dx
    const y = point.y + drag.dy
    if (!drag.moved && (Math.abs(x - (node.x ?? 0)) > 1 || Math.abs(y - (node.y ?? 0)) > 1)) {
      drag.moved = true
    }
    node.fx = x
    node.fy = y
    node.x = x
    node.y = y
    paintNodeArea(node)
  }

  function handleNodePointerUp(event: ReactPointerEvent<SVGElement>, node: SimNode) {
    const drag = dragRef.current
    if (!drag || drag.id !== node.id) return
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    simulationRef.current?.alphaTarget(0)
    if (!drag.moved) {
      if (!drag.wasPinned) {
        node.fx = null
        node.fy = null
      }
      onSelect(node.id)
      return
    }
    if (drag.bounds) {
      const x = node.x ?? 0
      const y = node.y ?? 0
      const { cx, cy, rx, ry } = drag.bounds
      const outside = ((x - cx) / Math.max(1, rx)) ** 2 + ((y - cy) / Math.max(1, ry)) ** 2 > 1
      if (outside) returnInsideCluster(node, drag.bounds)
    }
  }

  const tooltipNote = tooltip ? index.noteById.get(tooltip.id) : undefined
  const tooltipStyle: CSSProperties | undefined = tooltip
    ? {
        left: tooltip.x,
        top: tooltip.y,
        transform:
          tooltip.x > size.w - 290
            ? 'translate(calc(-100% - 16px), -50%)'
            : 'translate(16px, -50%)',
      }
    : undefined

  return (
    <div className="graph" ref={containerRef}>
      <svg
        ref={svgRef}
        className={`graph-svg${panning ? ' is-panning' : ''}`}
        role="application"
        aria-label="Réseau de la mémoire du projet, groupé par catégorie"
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
      >
        <rect
          className="graph-bg"
          x={0}
          y={0}
          width="100%"
          height="100%"
          onPointerDown={handleBackgroundPointerDown}
        />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <g className="clusters" aria-hidden="true">
            {[...clusterMembers.entries()].map(([categoryId, members]) => {
              const cluster = clusters.get(categoryId)
              if (!cluster) return null
              const quiet = !members.some((node) => activeIds.has(node.id))
              return (
                <ellipse
                  key={categoryId}
                  ref={(element) => {
                    if (element) clusterEllipses.current.set(categoryId, element)
                    else clusterEllipses.current.delete(categoryId)
                  }}
                  className={`cluster-ellipse${quiet ? ' is-quiet' : ''}`}
                  fill={cluster.color}
                  stroke={cluster.color}
                />
              )
            })}
          </g>
          <g className="links">
            {simLinks.map((link) => {
              const sourceId = endpointId(link.source)
              const targetId = endpointId(link.target)
              const related =
                !focusNote || sourceId === focusNote.id || targetId === focusNote.id
              const filtered = !activeIds.has(sourceId) || !activeIds.has(targetId)
              const classNames = ['link']
              if (focusNote && !related) classNames.push('is-dimmed')
              if (filtered) classNames.push('is-filtered')
              if (focusNote && related) classNames.push('is-active')
              return (
                <line
                  key={link.id}
                  ref={(element) => {
                    if (element) linkElements.current.set(link.id, element)
                    else linkElements.current.delete(link.id)
                  }}
                  className={classNames.join(' ')}
                />
              )
            })}
          </g>
          <g className="nodes">
            {simNodes.map((node) => {
              const selected = selectedId === node.id
              const focused = focusSet?.has(node.id) ?? false
              const classNames = ['node']
              if (selected) classNames.push('is-selected')
              if (hoverId === node.id) classNames.push('is-hovered')
              if (focused) classNames.push('is-focus')
              else if (focusSet) classNames.push('is-dimmed')
              if (!activeIds.has(node.id)) classNames.push('is-filtered')
              const color = colorFor(index, node, colorMode)
              const keyword = keywordOf(node)
              return (
                <g
                  key={node.id}
                  ref={(element) => {
                    if (element) nodeElements.current.set(node.id, element)
                    else nodeElements.current.delete(node.id)
                  }}
                  className={classNames.join(' ')}
                  tabIndex={0}
                  role="button"
                  aria-label={`${keyword} · ${node.title} — ${categoryLabel(index, node.category)}`}
                  onPointerDown={(event) => handleNodePointerDown(event, node)}
                  onPointerMove={(event) => handleNodePointerMove(event, node)}
                  onPointerUp={(event) => handleNodePointerUp(event, node)}
                  onPointerEnter={(event) => handleNodePointerEnter(event, node)}
                  onPointerLeave={handleNodePointerLeave}
                  onDoubleClick={(event) => {
                    event.stopPropagation()
                    centerOn(node)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelect(node.id)
                    }
                  }}
                >
                  <circle className="node-halo" r={node.radius + 8} fill={color} />
                  <circle className="node-dot" r={node.radius} fill={color} />
                  <text className="node-keyword" textAnchor="middle" y={2.7}>
                    {keyword}
                  </text>
                </g>
              )
            })}
          </g>
          <g className="node-dot-layer">
            {simNodes.map((node) => (
              <circle
                key={node.id}
                ref={(element) => {
                  if (element) dotHitElements.current.set(node.id, element)
                  else dotHitElements.current.delete(node.id)
                }}
                className="node-dot-hit"
                r={node.radius + 3}
                transform={`translate(${node.x ?? 0} ${node.y ?? 0})`}
                aria-hidden="true"
                onPointerDown={(event) => handleNodePointerDown(event, node)}
                onPointerMove={(event) => handleNodePointerMove(event, node)}
                onPointerUp={(event) => handleNodePointerUp(event, node)}
                onPointerEnter={(event) => handleNodePointerEnter(event, node)}
                onPointerLeave={handleNodePointerLeave}
                onDoubleClick={(event) => {
                  event.stopPropagation()
                  centerOn(node)
                }}
              />
            ))}
          </g>
          <g className="cluster-labels" aria-hidden="true">
            {[...clusterMembers.keys()].map((categoryId) => {
              const cluster = clusters.get(categoryId)
              const quiet = !(clusterMembers.get(categoryId) ?? []).some((node) =>
                activeIds.has(node.id),
              )
              if (!cluster) return null
              return (
                <text
                  key={categoryId}
                  ref={(element) => {
                    if (element) clusterLabels.current.set(categoryId, element)
                    else clusterLabels.current.delete(categoryId)
                  }}
                  className={`cluster-label${quiet ? ' is-quiet' : ''}`}
                  fill={cluster.color}
                  textAnchor="middle"
                >
                  {cluster.label.toUpperCase()}
                </text>
              )
            })}
          </g>
        </g>
      </svg>

      {activeIds.size === 0 && simNodes.length > 0 ? (
        <div className="graph-empty" role="status">
          <Icons.Search size={18} />
          <p>Aucune note ne correspond à ces filtres.</p>
        </div>
      ) : null}

      <div className="graph-controls" role="group" aria-label="Contrôles du graphe">
        <button type="button" onClick={() => zoomBy(1.25)} title="Zoom avant" aria-label="Zoom avant">
          <Icons.Plus size={14} />
        </button>
        <button type="button" onClick={() => zoomBy(0.8)} title="Zoom arrière" aria-label="Zoom arrière">
          <Icons.Minus size={14} />
        </button>
        <span className="control-divider" />
        <button
          type="button"
          onClick={() => fitView(true)}
          title="Ajuster la vue"
          aria-label="Ajuster la vue"
        >
          <Icons.Fit size={14} />
        </button>
        <button
          type="button"
          onClick={reorganize}
          title="Relâcher les nœuds et relancer la simulation"
          aria-label="Réorganiser le graphe"
        >
          <Icons.Refresh size={14} />
        </button>
      </div>

      <div className="graph-hint" aria-hidden="true">
        <span>
          <b>Pincer</b> zoomer
        </span>
        <span>
          <b>Glisser</b> déplacer
        </span>
        <span>
          <b>Clic</b> ouvrir
        </span>
      </div>

      {tooltipNote && tooltip ? (
        <div className="graph-tooltip" style={tooltipStyle}>
          <span className="tt-cat" style={{ color: colorFor(index, tooltipNote, colorMode) }}>
            {categoryLabel(index, tooltipNote.category)}
          </span>
          <strong>{tooltipNote.title}</strong>
          <span className="tt-meta">
            {typeLabel(index, tooltipNote.type)} · {tooltipNote.degree} connexion
            {tooltipNote.degree > 1 ? 's' : ''}
          </span>
        </div>
      ) : null}

      {index.graph.notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-card">
            <span className="eyebrow">Mémoire vide</span>
            <h2>La carte est encore vierge</h2>
            <p>
              Créez une première note, puis régénérez l'index. Le réseau se dessinera au prochain
              chargement.
            </p>
            <code>npm --prefix .agent run memory:new -- --title "Première note"</code>
            <code>npm --prefix .agent run memory:index</code>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function endpointId(endpoint: SimNode | string | number): string {
  return typeof endpoint === 'object' ? endpoint.id : String(endpoint)
}
