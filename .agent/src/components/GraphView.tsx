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

type DragState = {
  id: string
  moved: boolean
  wasPinned: boolean
  dx: number
  dy: number
}

const MIN_ZOOM = 0.2
const MAX_ZOOM = 3.2
const LABEL_CHAR_WIDTH = 5.15
const LABEL_MAX_CHARS_WIDE = 38
const LABEL_MAX_CHARS_NARROW = 26

function labelMaxChars(width: number) {
  return width < 720 ? LABEL_MAX_CHARS_NARROW : LABEL_MAX_CHARS_WIDE
}

function isPhoneViewport() {
  return typeof window !== 'undefined' && window.innerWidth < 560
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
  const labelTextElements = useRef(new Map<string, SVGTextElement>())
  const labelHitElements = useRef(new Map<string, SVGRectElement>())
  const dotHitElements = useRef(new Map<string, SVGCircleElement>())
  const simulationRef = useRef<Simulation<SimNode, SimLink> | null>(null)
  const nodesData = useRef<SimNode[]>([])
  const sizeRef = useRef({ w: 960, h: 720 })
  const [size, setSize] = useState({ w: 960, h: 720 })
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const viewRef = useRef(view)
  viewRef.current = view
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [labelSides, setLabelSides] = useState<LabelSides>({})
  const [tooltip, setTooltip] = useState<{ id: string; x: number; y: number } | null>(null)
  const [panning, setPanning] = useState(false)
  const panRef = useRef<PanState | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const viewInteracted = useRef(false)

  const simNodes = useMemo<SimNode[]>(
    () =>
      index.graph.notes.map((note) => ({
        ...note,
        radius: Math.min(17, 3.6 + Math.sqrt(note.degree) * 2.6),
      })),
    [index],
  )

  const simLinks = useMemo<SimLink[]>(
    () =>
      index.graph.links.map((link) => ({
        ...link,
        id: `${link.source}->${link.target}`,
      })),
    [index],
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

  const computeLabelSides = useCallback((): LabelSides => {
    const nodes = nodesData.current
    const sides: LabelSides = {}
    if (nodes.length === 0 || isPhoneViewport()) {
      setLabelSides(sides)
      return sides
    }

    const maxChars = labelMaxChars(sizeRef.current.w)
    const occupied: Box[] = nodes.map((node) => {
      const x = node.x ?? 0
      const y = node.y ?? 0
      return {
        left: x - node.radius - 3,
        right: x + node.radius + 3,
        top: y - node.radius - 3,
        bottom: y + node.radius + 3,
      }
    })

    const ordered = [...nodes].sort(
      (left, right) => right.degree - left.degree || left.title.localeCompare(right.title, 'fr'),
    )

    for (const node of ordered) {
      const x = node.x ?? 0
      const y = node.y ?? 0
      const width = Math.min(node.title.length, maxChars) * LABEL_CHAR_WIDTH + 8
      const rightBox = {
        left: x + node.radius + 6,
        right: x + node.radius + 6 + width,
        top: y - 5.5,
        bottom: y + 5.5,
      }
      const leftBox = {
        left: x - node.radius - 6 - width,
        right: x - node.radius - 6,
        top: y - 5.5,
        bottom: y + 5.5,
      }
      const side: 'left' | 'right' =
        overlapArea(leftBox, occupied) < overlapArea(rightBox, occupied) ? 'left' : 'right'
      sides[node.id] = side
      occupied.push(side === 'left' ? leftBox : rightBox)
    }

    setLabelSides(sides)
    return sides
  }, [])

  const fitView = useCallback((markInteracted = true, sides: LabelSides = {}) => {
    const nodes = nodesData.current.filter((node) => node.x != null && node.y != null)
    if (nodes.length === 0) return
    const { w, h } = sizeRef.current
    let minX = Number.POSITIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY
    const maxChars = labelMaxChars(sizeRef.current.w)
    const compact = isPhoneViewport()
    for (const node of nodes) {
      const x = node.x ?? 0
      const y = node.y ?? 0
      const textWidth = Math.min(node.title.length, maxChars) * LABEL_CHAR_WIDTH + 8
      minX = Math.min(minX, x - node.radius - 10)
      minY = Math.min(minY, y - node.radius - 12)
      maxX = Math.max(maxX, x + node.radius + 10)
      maxY = Math.max(maxY, y + node.radius + 14)
      if (compact) continue
      if ((sides[node.id] ?? 'right') === 'left') {
        minX = Math.min(minX, x - node.radius - 6 - textWidth)
      } else {
        maxX = Math.max(maxX, x + node.radius + 6 + textWidth)
      }
    }
    const padding = 44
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
    const sparse = nodes.length < 24
    nodes.forEach((node, position) => {
      const angle = position * 2.399963229728653
      const radius = 34 + Math.sqrt(position) * 24
      node.x = w / 2 + Math.cos(angle) * radius
      node.y = h / 2 + Math.sin(angle) * radius * 0.82
      node.vx = 0
      node.vy = 0
      node.fx = null
      node.fy = null
    })

    const simulation = forceSimulation<SimNode>(nodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(links)
          .id((node) => node.id)
          .distance((link) => {
            const source = link.source as SimNode
            const target = link.target as SimNode
            if (source.category === target.category) return sparse ? 96 : 62
            return sparse ? 176 : 118
          })
          .strength(0.32),
      )
      .force('charge', forceManyBody<SimNode>().strength(-190).distanceMax(600))
      .force(
        'collide',
        forceCollide<SimNode>((node) => node.radius + 6)
          .strength(0.9)
          .iterations(2),
      )
      .force('x', forceX<SimNode>(() => sizeRef.current.w / 2).strength(0.04))
      .force('y', forceY<SimNode>(() => sizeRef.current.h / 2).strength(0.055))
      .alpha(1)
      .alphaDecay(0.026)
      .velocityDecay(0.36) as Simulation<SimNode, SimLink>

    const applyPositions = () => {
      for (const node of nodes) {
        const element = nodeElements.current.get(node.id)
        if (element) element.setAttribute('transform', `translate(${node.x ?? 0} ${node.y ?? 0})`)
        const hit = dotHitElements.current.get(node.id)
        if (hit) hit.setAttribute('transform', `translate(${node.x ?? 0} ${node.y ?? 0})`)
      }
      for (const link of links) {
        const element = linkElements.current.get(link.id)
        if (!element) continue
        const source = link.source
        const target = link.target
        if (typeof source === 'string' || typeof source === 'number') continue
        if (typeof target === 'string' || typeof target === 'number') continue
        element.setAttribute('x1', String(source.x ?? 0))
        element.setAttribute('y1', String(source.y ?? 0))
        element.setAttribute('x2', String(target.x ?? 0))
        element.setAttribute('y2', String(target.y ?? 0))
      }
    }

    simulation.on('tick', applyPositions)
    simulation.on('end', () => {
      const sides = computeLabelSides()
      if (!viewInteracted.current) fitView(false, sides)
    })
    simulationRef.current = simulation
    applyPositions()

    const timer = window.setTimeout(() => {
      const sides = computeLabelSides()
      if (!viewInteracted.current) fitView(false, sides)
    }, 1300)

    return () => {
      window.clearTimeout(timer)
      simulation.stop()
      if (simulationRef.current === simulation) simulationRef.current = null
    }
  }, [simNodes, simLinks, fitView, computeLabelSides])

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
        window.requestAnimationFrame(() => {
          const sides = computeLabelSides()
          fitView(false, sides)
        })
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [computeLabelSides, fitView])

  useEffect(() => {
    computeLabelSides()
  }, [size.w, size.h, computeLabelSides])

  useLayoutEffect(() => {
    for (const node of simNodes) {
      const text = labelTextElements.current.get(node.id)
      const hit = labelHitElements.current.get(node.id)
      if (!text || !hit) continue
      const box = text.getBBox()
      if (box.width === 0 || box.height === 0) continue
      hit.setAttribute('x', String(box.x - 3))
      hit.setAttribute('y', String(box.y - 3))
      hit.setAttribute('width', String(box.width + 6))
      hit.setAttribute('height', String(box.height + 6))
    }
  }, [simNodes, labelSides, size.w])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const handleWheel = (event: WheelEvent) => {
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

  const reorganize = useCallback(() => {
    for (const node of nodesData.current) {
      node.fx = null
      node.fy = null
    }
    setHoverId(null)
    setTooltip(null)
    viewInteracted.current = false
    simulationRef.current?.alpha(0.9).restart()
    window.setTimeout(() => {
      const sides = computeLabelSides()
      if (!viewInteracted.current) fitView(false, sides)
    }, 1800)
  }, [computeLabelSides, fitView])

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
    if (event.button !== 0) return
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
    if (event.button !== 0) return
    event.stopPropagation()
    setTooltip(null)
    const point = toGraphPoint(event.clientX, event.clientY)
    dragRef.current = {
      id: node.id,
      moved: false,
      wasPinned: node.fx != null || node.fy != null,
      dx: (node.x ?? 0) - point.x,
      dy: (node.y ?? 0) - point.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    node.fx = node.x
    node.fy = node.y
    viewInteracted.current = true
    simulationRef.current?.alphaTarget(0.12).restart()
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
    const element = nodeElements.current.get(node.id)
    element?.setAttribute('transform', `translate(${x} ${y})`)
    dotHitElements.current.get(node.id)?.setAttribute('transform', `translate(${x} ${y})`)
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
    }
    computeLabelSides()
  }

  const compact = isPhoneViewport()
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
    <div className={`graph${compact ? ' is-compact' : ''}`} ref={containerRef}>
      <svg
        ref={svgRef}
        className={`graph-svg${panning ? ' is-panning' : ''}`}
        role="application"
        aria-label="Réseau de la mémoire du projet"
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
              const maxChars = labelMaxChars(size.w)
              const label =
                node.title.length > maxChars
                  ? `${node.title.slice(0, maxChars - 2)}…`
                  : node.title
              const labelSide = labelSides[node.id] ?? 'right'
              const labelX = labelSide === 'left' ? -(node.radius + 6) : node.radius + 6
              const labelWidth = label.length * LABEL_CHAR_WIDTH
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
                  aria-label={`${node.title} — ${categoryLabel(index, node.category)}`}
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
                  <rect
                    ref={(element) => {
                      if (element) labelHitElements.current.set(node.id, element)
                      else labelHitElements.current.delete(node.id)
                    }}
                    className="node-label-hit"
                    x={labelSide === 'left' ? labelX - labelWidth - 2 : labelX - 2}
                    y={-6.5}
                    width={labelWidth + 4}
                    height={13}
                    rx={3}
                    aria-hidden="true"
                  />
                  <text
                    ref={(element) => {
                      if (element) labelTextElements.current.set(node.id, element)
                      else labelTextElements.current.delete(node.id)
                    }}
                    className="node-label"
                    x={labelX}
                    y={1}
                    textAnchor={labelSide === 'left' ? 'end' : 'start'}
                  >
                    {label}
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
          onClick={() => fitView(true, computeLabelSides())}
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
          <b>Molette</b> zoomer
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

type LabelSides = Record<string, 'left' | 'right'>

type Box = {
  left: number
  right: number
  top: number
  bottom: number
}

function overlapArea(box: Box, others: Box[]): number {
  let total = 0
  for (const other of others) {
    const width = Math.min(box.right, other.right) - Math.max(box.left, other.left)
    const height = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top)
    if (width > 0 && height > 0) total += width * height
  }
  return total
}
