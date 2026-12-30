(function (root) {
  'use strict'

  const META_PREFIX = '%% kettu-mermaid-meta'
  const MAX_ID_LENGTH = 32

  const FLOW_SHAPES = [
    { kind: 'process', label: { en: 'Process', 'zh-CN': '流程' } },
    { kind: 'rounded', label: { en: 'Rounded', 'zh-CN': '圆角流程' } },
    { kind: 'stadium', label: { en: 'Start / End', 'zh-CN': '开始 / 结束' } },
    { kind: 'decision', label: { en: 'Decision', 'zh-CN': '判断' } },
    { kind: 'input', label: { en: 'Input / Output', 'zh-CN': '输入 / 输出' } },
    { kind: 'database', label: { en: 'Database', 'zh-CN': '数据库' } },
    { kind: 'circle', label: { en: 'Circle', 'zh-CN': '圆形' } },
    { kind: 'doubleCircle', label: { en: 'Double circle', 'zh-CN': '双圆' } },
    { kind: 'subroutine', label: { en: 'Subroutine', 'zh-CN': '子流程' } },
    { kind: 'inputAlt', label: { en: 'Input / Output (alt)', 'zh-CN': '输入 / 输出（反向）' } },
    { kind: 'hexagon', label: { en: 'Hexagon', 'zh-CN': '六边形' } },
    { kind: 'asymmetric', label: { en: 'Asymmetric', 'zh-CN': '不对称' } },
    { kind: 'trapezoid', label: { en: 'Trapezoid', 'zh-CN': '梯形' } },
    { kind: 'trapezoidAlt', label: { en: 'Trapezoid (alt)', 'zh-CN': '反向梯形' } },
  ]

  const FLOW_ARROWS = ['-->', '---', '-.->', '==>', '<-->', '--x', '--o']
  const SEQUENCE_ARROWS = ['->>', '-->>', '->', '-->', '-x', '--x', '-)', '--)']
  const CLASS_ARROWS = ['-->', '<--', '<|--', '--|>', '*--', '--*', 'o--', '--o', '..>', '<..', '<|..', '..|>']
  const ER_LEFT = ['||', '|o', '}o', '}|']
  const ER_RIGHT = ['||', '|o', 'o|', '|{', 'o{', '}{']
  const ER_LINES = ['--', '..']
  const VISUAL_ARROWS = ['-->', '---', '-.->', '==>']
  const NATIVE_RELATION_TYPES = new Set(['flowchart', 'sequence', 'class', 'er', 'state'])
  const QUADRANT_STAGE = {
    left: 120,
    top: 60,
    width: 660,
    height: 480,
    pointWidth: 96,
    pointHeight: 68,
  }

  function normalizeSource(source) {
    return String(source ?? '').replace(/\r\n?/g, '\n')
  }

  function detectType(source) {
    const lines = normalizeSource(source).split('\n')
    for (const raw of lines) {
      const line = raw.trim()
      if (!line || line.startsWith('%%')) continue
      const lower = line.toLowerCase()
      if (/^(flowchart|graph)\b/.test(lower)) return 'flowchart'
      if (lower === 'sequencediagram') return 'sequence'
      if (lower === 'classdiagram') return 'class'
      if (lower === 'erdiagram') return 'er'
      if (/^statediagram(?:-v2)?$/.test(lower)) return 'state'
      if (lower === 'gantt') return 'gantt'
      if (/^pie(?:\s|$)/.test(lower)) return 'pie'
      if (lower === 'mindmap') return 'mindmap'
      if (lower === 'gitgraph') return 'git'
      if (lower === 'timeline') return 'timeline'
      if (lower === 'journey') return 'journey'
      if (lower === 'quadrantchart') return 'quadrant'
      if (/^xychart-beta\b/.test(lower)) return 'xychart'
      return 'unknown'
    }
    return 'unknown'
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
  }

  function unquote(value) {
    const text = String(value ?? '').trim()
    if (
      text.length >= 2
      && ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'")))
    ) {
      return text.slice(1, -1)
    }
    return text
  }

  function decodeLabel(value) {
    return unquote(
      String(value ?? '')
        .replace(/#quot;/gi, '"')
        .replace(/#39;/g, "'")
        .replace(/#124;/g, '|')
        .replace(/<br\s*\/?>/gi, ' '),
    )
  }

  function cleanLabel(value) {
    return String(value ?? '').replace(/\s+/g, ' ').trim()
  }

  function contentLines(value) {
    return String(value ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }

  function mermaidText(value) {
    return cleanLabel(value).replace(/"/g, "'").replace(/\|/g, '/')
  }

  function quoted(value) {
    return `"${mermaidText(value)}"`
  }

  function formatQuadrantCoordinate(value) {
    const number = clamp(Number(value) || 0, 0, 1)
    const rounded = Math.round(number * 100) / 100
    return rounded === 1 ? '1' : rounded.toFixed(2)
  }

  function normalizeQuadrantAxis(value) {
    const text = cleanLabel(value)
    if (!text) return 'Low --> High'
    return text.includes('-->') ? text : `${text} --> ${text}`
  }

  function normalizeXyTitle(value) {
    return quoted(cleanLabel(unquote(value)) || 'Title')
  }

  function normalizeXyXAxis(value) {
    const text = cleanLabel(value)
    if (!text) return '["A", "B"]'
    if (text.includes('-->')) return text
    const inner = text.startsWith('[') && text.endsWith(']') ? text.slice(1, -1) : text
    const labels = inner
      .split(',')
      .map((entry) => cleanLabel(unquote(entry)))
      .filter(Boolean)
    return `[${(labels.length ? labels : ['A', 'B']).map((entry) => quoted(entry)).join(', ')}]`
  }

  function normalizeXyYAxis(value) {
    const text = cleanLabel(value)
    if (!text) return '"Y" 0 --> 10'
    if (text.startsWith('"') || text.startsWith("'")) return text
    if (/^-?\d+(?:\.\d+)?\s*-->\s*-?\d+(?:\.\d+)?$/.test(text)) return text
    const range = /^(.*?)\s+(-?\d+(?:\.\d+)?\s*-->\s*-?\d+(?:\.\d+)?)$/.exec(text)
    if (range) return `${quoted(unquote(range[1]))} ${range[2]}`
    return quoted(text)
  }

  function normalizeXySeries(value) {
    const text = cleanLabel(value)
    if (!text) return '[1, 2, 3]'
    return text.startsWith('[') && text.endsWith(']') ? text : `[${text}]`
  }

  function parseXyNumberArray(value) {
    const text = String(value ?? '')
    const match = /\[([^\]]*)\]/.exec(text)
    const inner = match ? match[1] : text
    return inner
      .split(',')
      .map((entry) => cleanLabel(entry))
      .filter(Boolean)
      .map((entry) => Number(entry))
      .filter((entry) => Number.isFinite(entry))
  }

  function parseXyRange(value) {
    const match = /(-?\d+(?:\.\d+)?)\s*-->\s*(-?\d+(?:\.\d+)?)/.exec(String(value ?? ''))
    if (!match) return null
    const first = Number(match[1])
    const second = Number(match[2])
    if (!Number.isFinite(first) || !Number.isFinite(second)) return null
    return { min: Math.min(first, second), max: Math.max(first, second) }
  }

  function xyAxisTitle(value) {
    const text = cleanLabel(
      String(value ?? '')
        .replace(/-?\d+(?:\.\d+)?\s*-->\s*-?\d+(?:\.\d+)?/g, '')
        .replace(/\[[^\]]*\]/g, ''),
    )
    return cleanLabel(unquote(text))
  }

  function parseXyCategories(value) {
    const match = /\[([^\]]*)\]/.exec(String(value ?? ''))
    if (!match) return null
    return match[1]
      .split(',')
      .map((entry) => cleanLabel(unquote(entry)))
      .filter(Boolean)
  }

  function formatXyNumber(value) {
    const number = Number(value)
    if (!Number.isFinite(number)) return '0'
    const rounded = Math.round(number * 100) / 100
    return Object.is(rounded, -0) ? '0' : String(rounded)
  }

  function formatXychartValues(values) {
    return `[${(Array.isArray(values) ? values : []).map(formatXyNumber).join(', ')}]`
  }

  function niceXyCeil(value) {
    if (!Number.isFinite(value) || value <= 0) return 1
    const power = 10 ** Math.floor(Math.log10(value))
    const normalized = value / power
    const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
    return step * power
  }

  function xychartData(doc) {
    if (!doc || doc.type !== 'xychart') return null
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const xaxisItem = doc.items.find((item) => item.kind === 'xaxis')
    const yaxisItem = doc.items.find((item) => item.kind === 'yaxis')
    const xaxisValue = String(xaxisItem?.fields?.value ?? '')
    const yaxisValue = String(yaxisItem?.fields?.value ?? '')
    const categories = parseXyCategories(xaxisValue)
    const xRange = parseXyRange(xaxisValue)
    const series = doc.items
      .filter((item) => ['bar', 'line'].includes(item.kind))
      .map((item) => ({
        id: item.id,
        kind: item.kind,
        label: item.label || item.fields?.label || item.id,
        values: parseXyNumberArray(item.fields?.value),
      }))
    const pointCount = Math.max(
      1,
      categories?.length || 0,
      ...series.map((entry) => entry.values.length),
      xRange ? 3 : 0,
    )
    let xLabels = categories
    if (!xLabels?.length) {
      if (xRange) {
        xLabels = Array.from({ length: pointCount }, (_, index) => {
          const ratio = pointCount === 1 ? 0.5 : index / (pointCount - 1)
          return formatXyNumber(xRange.min + (xRange.max - xRange.min) * ratio)
        })
      } else {
        xLabels = Array.from({ length: pointCount }, (_, index) => String(index + 1))
      }
    }
    const values = series.flatMap((entry) => entry.values)
    const explicitRange = parseXyRange(yaxisValue)
    let yMin = 0
    let yMax = 10
    if (explicitRange) {
      yMin = explicitRange.min
      yMax = explicitRange.max
      if (yMax <= yMin) yMax = yMin + 1
    } else if (values.length) {
      const low = Math.min(...values)
      const high = Math.max(...values)
      yMin = low < 0 ? -niceXyCeil(Math.abs(low)) : 0
      yMax = niceXyCeil(high)
      if (yMax <= yMin) yMax = yMin + 1
    }
    return {
      title: cleanLabel(unquote(titleItem?.fields?.value || titleItem?.label || '')),
      titleId: titleItem?.id || '',
      xAxisId: xaxisItem?.id || '',
      yAxisId: yaxisItem?.id || '',
      xTitle: xyAxisTitle(xaxisValue),
      yTitle: xyAxisTitle(yaxisValue),
      xLabels,
      yMin,
      yMax,
      series,
    }
  }

  function xychartSeriesLength(doc) {
    const xaxis = doc.items.find((item) => item.kind === 'xaxis')
    const axisText = String(xaxis?.fields?.value || '')
    if (axisText.includes('-->')) return 3
    const source = xaxis
      ? axisText
      : String(doc.items.find((item) => ['bar', 'line'].includes(item.kind))?.fields?.value || '')
    const match = /\[([^\]]*)\]/.exec(source)
    const inner = match ? match[1] : source
    if (!inner) return 3
    const count = inner
      .split(',')
      .map((entry) => cleanLabel(unquote(entry)))
      .filter(Boolean)
      .length
    return clamp(count || 3, 1, 64)
  }

  function defaultXySeriesValue(doc) {
    const count = xychartSeriesLength(doc)
    return `[${Array.from({ length: count }, (_, index) => index + 1).join(', ')}]`
  }

  function hashText(value) {
    let hash = 2166136261
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index)
      hash = Math.imul(hash, 16777619)
    }
    return (hash >>> 0).toString(36)
  }

  function stableId(doc, prefix, rawValue) {
    const raw = String(rawValue ?? '')
    const sanitized = raw.replace(/[^A-Za-z0-9_]/g, '_').replace(/^_+/, '') || 'item'
    const hash = hashText(`${prefix}:${raw}`)
    let id = `${prefix}_${sanitized}`.slice(0, MAX_ID_LENGTH)
    if (id.length === MAX_ID_LENGTH) id = `${id.slice(0, MAX_ID_LENGTH - hash.length)}${hash}`
    if (doc.items.some((item) => item.id === id) && !rawValue) {
      let suffix = 2
      while (doc.items.some((item) => item.id === `${prefix}${suffix}`)) suffix += 1
      id = `${prefix}${suffix}`
    }
    let attempt = 1
    let candidate = id
    while (doc.items.some((item) => item.id === candidate)) {
      const tail = `_${hashText(`${prefix}:${raw}:${attempt}`)}`
      candidate = `${id.slice(0, MAX_ID_LENGTH - tail.length)}${tail}`
      attempt += 1
    }
    return candidate
  }

  function nextId(doc, prefix) {
    let index = 1
    while (doc.items.some((item) => item.id === `${prefix}${index}`)) index += 1
    return `${prefix}${index}`
  }

  function nextRelationId(doc, prefix) {
    let index = 1
    while (doc.relations.some((relation) => relation.id === `${prefix}${index}`)) index += 1
    return `${prefix}${index}`
  }

  function createDoc(type, source) {
    return {
      type,
      entries: [],
      items: [],
      relations: [],
      nextEntry: 1,
      nextObject: 1,
    }
  }

  function rawEntry(doc, raw) {
    const entry = {
      id: `entry${doc.nextEntry++}`,
      raw,
      dirty: false,
      deleted: false,
      render: null,
      itemIds: [],
      relationIds: [],
    }
    doc.entries.push(entry)
    return entry
  }

  function semanticEntry(doc, raw, render, itemIds = [], relationIds = []) {
    const entry = {
      id: `entry${doc.nextEntry++}`,
      raw,
      dirty: false,
      deleted: false,
      render,
      itemIds: [...new Set(itemIds)],
      relationIds: [...new Set(relationIds)],
    }
    doc.entries.push(entry)
    return entry
  }

  function appendIndex(doc) {
    const metaIndex = doc.entries.findIndex((entry) => entry.raw.startsWith(META_PREFIX))
    if (metaIndex >= 0) return metaIndex
    let index = doc.entries.length
    while (index > 0 && !doc.entries[index - 1].dirty && doc.entries[index - 1].raw === '') index -= 1
    return index
  }

  function insertEntry(doc, entry, index) {
    const at = Math.max(0, Math.min(doc.entries.length, Number.isInteger(index) ? index : appendIndex(doc)))
    doc.entries.splice(at, 0, entry)
    return entry
  }

  function addSemanticEntry(doc, render, itemIds = [], relationIds = [], index = appendIndex(doc)) {
    const entry = {
      id: `entry${doc.nextEntry++}`,
      raw: '',
      dirty: true,
      deleted: false,
      render,
      itemIds: [...new Set(itemIds)],
      relationIds: [...new Set(relationIds)],
    }
    return insertEntry(doc, entry, index)
  }

  function touchItem(doc, id) {
    for (const entry of doc.entries) {
      if (entry.itemIds.includes(id)) entry.dirty = true
    }
  }

  function touchRelation(doc, id) {
    for (const entry of doc.entries) {
      if (entry.relationIds.includes(id)) entry.dirty = true
    }
  }

  function itemById(doc, id) {
    return doc.items.find((item) => item.id === id) || null
  }

  function relationById(doc, id) {
    return doc.relations.find((relation) => relation.id === id) || null
  }

  function addItemObject(doc, item) {
    const next = {
      id: item.id,
      kind: item.kind,
      label: cleanLabel(item.label),
      fields: { ...(item.fields || {}) },
      x: Number.isFinite(item.x) ? item.x : 60,
      y: Number.isFinite(item.y) ? item.y : 60,
      implicit: Boolean(item.implicit),
    }
    doc.items.push(next)
    return next
  }

  function addRelationObject(doc, relation) {
    const next = {
      id: relation.id,
      kind: relation.kind,
      from: relation.from,
      to: relation.to,
      label: cleanLabel(relation.label),
      fields: { ...(relation.fields || {}) },
      derived: Boolean(relation.derived),
      visual: Boolean(relation.visual),
    }
    doc.relations.push(next)
    return next
  }

  function nextBendOffset(doc, fromId, toId) {
    const fromItem = itemById(doc, fromId)
    const toItem = itemById(doc, toId)
    const peers = doc.relations.filter((relation) => {
      if (relation.derived) return false
      if (relation.from === fromId && relation.to === toId) return true
      const otherFrom = itemById(doc, relation.from)
      const otherTo = itemById(doc, relation.to)
      if (!fromItem || !toItem || !otherFrom || !otherTo) return false
      return Math.abs(otherFrom.y - fromItem.y) < 60 && Math.abs(otherTo.y - toItem.y) < 60
    })
    const used = new Set(peers.map((relation) => Number(relation.fields.bend || 0)))
    const steps = [0, -44, 44, -88, 88, -132, 132, -176, 176]
    return steps.find((step) => !used.has(step)) ?? (peers.length % 2 ? -220 : 220)
  }

  function removeRelation(doc, id) {
    const relation = relationById(doc, id)
    if (!relation || relation.derived) return false
    doc.relations = doc.relations.filter((item) => item.id !== id)
    for (const entry of doc.entries) {
      if (!entry.relationIds.includes(id)) continue
      entry.relationIds = entry.relationIds.filter((value) => value !== id)
      if (entry.relationIds.length === 0) entry.deleted = true
      else entry.dirty = true
    }
    return true
  }

  function removeItem(doc, id) {
    const item = itemById(doc, id)
    if (!item) return false

    if (doc.type === 'mindmap') {
      return removeMindmapSubtree(doc, id)
    }

    if (doc.type === 'gantt' && item.kind === 'section') {
      for (const task of doc.items.filter((entry) => entry.fields.sectionId === id)) removeItem(doc, task.id)
    }
    if (doc.type === 'journey' && item.kind === 'section') {
      for (const task of doc.items.filter((entry) => entry.fields.sectionId === id)) removeItem(doc, task.id)
    }

    for (const relation of doc.relations.filter((entry) => entry.from === id || entry.to === id)) {
      if (!relation.derived) removeRelation(doc, relation.id)
    }

    for (const entry of doc.entries) {
      if (!entry.itemIds.includes(id)) continue
      if (entry.relationIds.length === 0) entry.deleted = true
      else {
        entry.itemIds = entry.itemIds.filter((value) => value !== id)
        entry.dirty = true
      }
    }
    doc.items = doc.items.filter((entry) => entry.id !== id)
    if (doc.type === 'git') rebuildGitRelations(doc)
    return true
  }

  function serialize(doc) {
    if (!doc) return ''
    return doc.entries
      .filter((entry) => !entry.deleted)
      .map((entry) => (entry.dirty && entry.render ? entry.render(doc) : entry.raw))
      .join('\n')
  }

  function parseNodeShape(shapeText, fallbackKind = 'process') {
    const shape = String(shapeText ?? '')
    if (!shape) return { kind: fallbackKind, label: '', hasShape: false }
    const pairs = [
      ['doubleCircle', '(((', ')))'],
      ['circle', '((', '))'],
      ['stadium', '([', '])'],
      ['subroutine', '[[', ']]'],
      ['database', '[(', ')]'],
      ['hexagon', '{{', '}}'],
      ['decision', '{', '}'],
      ['trapezoid', '[/', '\\]'],
      ['input', '[/', '/]'],
      ['trapezoidAlt', '[\\', '/]'],
      ['inputAlt', '[\\', '\\]'],
      ['asymmetric', '>', ']'],
      ['rounded', '(', ')'],
      ['process', '[', ']'],
    ]
    for (const [kind, open, close] of pairs) {
      if (!shape.startsWith(open)) continue
      if (!shape.endsWith(close) || shape.length < open.length + close.length) continue
      return {
        kind,
        label: decodeLabel(shape.slice(open.length, -close.length)),
        hasShape: true,
      }
    }
    return { kind: fallbackKind, label: decodeLabel(shape.slice(1, -1)), hasShape: true }
  }

  function renderShapeToken(name, kind, label) {
    const safe = mermaidText(label || name)
    const quotedSafe = `"${safe}"`
    switch (kind) {
      case 'doubleCircle':
        return `${name}((("${safe}")))`
      case 'stadium':
        return `${name}(["${safe}"])`
      case 'rounded':
        return `${name}("${safe}")`
      case 'subroutine':
        return `${name}[["${safe}"]]`
      case 'database':
        return `${name}[("${safe}")]`
      case 'decision':
        return `${name}{"${safe}"}`
      case 'input':
        return `${name}[/${quotedSafe}/]`
      case 'circle':
        return `${name}(("${safe}"))`
      case 'hexagon':
        return `${name}{{"${safe}"}}`
      case 'asymmetric':
        return `${name}>${quotedSafe}]`
      case 'trapezoid':
        return `${name}[/${quotedSafe}\\]`
      case 'trapezoidAlt':
        return `${name}[\\${quotedSafe}/]`
      case 'inputAlt':
        return `${name}[\\${quotedSafe}\\]`
      default:
        return `${name}["${safe}"]`
    }
  }

  function parseFlowNodeAt(text, start) {
    let index = start
    while (index < text.length && /\s/.test(text[index])) index += 1
    const idMatch = /^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(index))
    if (!idMatch) return null
    const name = idMatch[0]
    index += name.length
    const shapePatterns = [
      /^\(\(\([\s\S]*?\)\)\)/,
      /^\(\[[\s\S]*?\]\)/,
      /^\(\([\s\S]*?\)\)/,
      /^\[\[[\s\S]*?\]\]/,
      /^\[\([\s\S]*?\)\]/,
      /^\{\{[\s\S]*?\}\}/,
      /^\[\/[\s\S]*?\\\]/,
      /^\[\\[\s\S]*?\\\]/,
      /^\[\\[\s\S]*?\/\]/,
      /^\[\/[\s\S]*?\/\]/,
      /^>[\s\S]*?\]/,
      /^\[[\s\S]*?\]/,
      /^\([\s\S]*?\)/,
      /^\{[\s\S]*?\}/,
    ]
    let shape = ''
    for (const pattern of shapePatterns) {
      const match = pattern.exec(text.slice(index))
      if (!match) continue
      shape = match[0]
      index += shape.length
      break
    }
    const parsed = parseNodeShape(shape)
    return {
      name,
      kind: parsed.kind,
      label: parsed.label || name,
      hasShape: parsed.hasShape,
      end: index,
    }
  }

  function readFlowEdge(text, start) {
    let index = start
    while (index < text.length && /\s/.test(text[index])) index += 1
    const arrows = ['<-->', '<==>', '-.->', '==>', '-->', '---', '--x', '--o', '~~~', '-.-', '==']
    const arrow = arrows.find((candidate) => text.startsWith(candidate, index))
    if (!arrow) return null
    index += arrow.length
    let label = ''
    if (text[index] === '|') {
      const close = text.indexOf('|', index + 1)
      if (close < 0) return null
      label = decodeLabel(text.slice(index + 1, close))
      index = close + 1
    }
    return { arrow, label, end: index }
  }

  function parseFlowStatement(line) {
    const nodes = []
    const edges = []
    let first = parseFlowNodeAt(line, 0)
    if (!first) return null
    nodes.push(first)
    let index = first.end
    while (index < line.length) {
      const edge = readFlowEdge(line, index)
      if (!edge) return null
      const next = parseFlowNodeAt(line, edge.end)
      if (!next) return null
      nodes.push(next)
      edges.push(edge)
      index = next.end
    }
    if (line.slice(index).trim()) return null
    return { nodes, edges }
  }

  function flowItem(doc, node) {
    let item = doc.items.find((entry) => entry.fields.name === node.name)
    if (!item) {
      item = addItemObject(doc, {
        id: stableId(doc, 'flow', node.name),
        kind: node.kind,
        label: node.label || node.name,
        fields: { name: node.name, shape: node.kind },
        implicit: !node.hasShape,
      })
    } else if (node.hasShape) {
      item.kind = node.kind
      item.label = node.label || node.name
      item.fields.shape = node.kind
      item.implicit = false
    }
    return item
  }

  function renderFlowNodeUse(doc, itemId, includeShape) {
    const item = itemById(doc, itemId)
    if (!item) return itemId
    const name = item.fields.name || item.id
    return includeShape ? renderShapeToken(name, item.fields.shape || item.kind, item.label) : name
  }

  function renderFlowEntry(doc, relationIds) {
    let line = '  '
    relationIds.forEach((relationId, index) => {
      const relation = relationById(doc, relationId)
      if (!relation) return
      if (index === 0) {
        line += renderFlowNodeUse(doc, relation.from, relation.fields.fromInline)
      }
      const label = relation.label ? `|${mermaidText(relation.label)}|` : ''
      line += ` ${relation.fields.arrow || '-->'}${label} `
      line += renderFlowNodeUse(doc, relation.to, relation.fields.toInline)
    })
    return line
  }

  function parseFlowchart(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('flowchart', source)
    for (const line of lines) {
      const trimmed = line.trim()
      if (
        !trimmed
        || trimmed.startsWith('%%')
        || /^(subgraph|end|classDef|class|style|linkStyle|click|direction|accTitle|accDescr)\b/i.test(trimmed)
      ) {
        rawEntry(doc, line)
        continue
      }
      const statement = parseFlowStatement(line)
      if (!statement) {
        rawEntry(doc, line)
        continue
      }
      const items = statement.nodes.map((node) => flowItem(doc, node))
      if (statement.edges.length === 0) {
        const item = items[0]
        semanticEntry(doc, line, () => `  ${renderFlowNodeUse(doc, item.id, true)}`, [item.id])
        continue
      }
      const relationIds = []
      for (let index = 0; index < statement.edges.length; index += 1) {
        const edge = statement.edges[index]
        const relation = addRelationObject(doc, {
          id: nextRelationId(doc, 'flowRel'),
          kind: 'flow',
          from: items[index].id,
          to: items[index + 1].id,
          label: edge.label,
          fields: {
            arrow: edge.arrow,
            fromInline: statement.nodes[index].hasShape,
            toInline: statement.nodes[index + 1].hasShape,
          },
        })
        relationIds.push(relation.id)
      }
      semanticEntry(
        doc,
        line,
        () => renderFlowEntry(doc, relationIds),
        items.map((item) => item.id),
        relationIds,
      )
    }
    return doc
  }

  function parseSequence(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('sequence', source)
    const participant = (rawName, kind = 'participant') => {
      const name = cleanLabel(rawName)
      let item = doc.items.find((entry) => entry.fields.name === name)
      if (!item) {
        item = addItemObject(doc, {
          id: stableId(doc, 'seq', name),
          kind,
          label: name,
          fields: { name },
          implicit: true,
        })
      }
      return item
    }

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      const participantMatch = /^(participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/i.exec(trimmed)
      if (participantMatch) {
        const kind = participantMatch[1].toLowerCase()
        const name = cleanLabel(unquote(participantMatch[2]))
        const label = cleanLabel(participantMatch[3] || name)
        let item = doc.items.find((entry) => entry.fields.name === name)
        if (!item) {
          item = addItemObject(doc, {
            id: stableId(doc, 'seq', name),
            kind,
            label,
            fields: { name },
          })
        } else {
          item.kind = kind
          item.label = label
          item.implicit = false
        }
        semanticEntry(
          doc,
          line,
          () => `  ${item.fields.kind || item.kind} ${item.fields.name} as ${item.label}`,
          [item.id],
        )
        continue
      }

      const noteMatch = /^Note\s+(over|left of|right of)\s+([^:]+):\s*(.*)$/i.exec(trimmed)
      if (noteMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'note'),
          kind: 'note',
          label: cleanLabel(noteMatch[3]) || 'Note',
          fields: {
            position: noteMatch[1].toLowerCase(),
            targets: cleanLabel(noteMatch[2]),
            text: cleanLabel(noteMatch[3]),
          },
        })
        semanticEntry(
          doc,
          line,
          () => `  Note ${item.fields.position} ${item.fields.targets}: ${item.fields.text}`,
          [item.id],
        )
        continue
      }

      const messageMatch = /^([A-Za-z_][\w.-]*?)\s*(-->>|->>|-->|->|--x|-x|--\)|-\))\s*([+-])?\s*([A-Za-z_][\w.-]*)\s*:\s*(.*)$/.exec(trimmed)
      if (messageMatch) {
        const from = participant(messageMatch[1])
        const fromItem = from
        const to = participant(messageMatch[4])
        const relation = addRelationObject(doc, {
          id: nextRelationId(doc, 'msg'),
          kind: 'message',
          from: fromItem.id,
          to: to.id,
          label: cleanLabel(messageMatch[5]),
          fields: {
            arrow: messageMatch[2],
            activation: messageMatch[3] || '',
          },
        })
        semanticEntry(
          doc,
          line,
          () => {
            const sourceItem = itemById(doc, relation.from)
            const targetItem = itemById(doc, relation.to)
            const fromName = sourceItem?.fields.name || relation.from
            const toName = targetItem?.fields.name || relation.to
            return `  ${fromName}${relation.fields.arrow || '->>'}${relation.fields.activation || ''}${toName}: ${relation.label}`
          },
          [fromItem.id, to.id],
          [relation.id],
        )
        continue
      }

      rawEntry(doc, line)
    }
    return doc
  }

  function parseClassEndpoint(raw, side) {
    let text = raw.trim()
    let cardinality = ''
    if (side === 'left') {
      const match = /^(.*?)\s+"([^"]*)"$/.exec(text)
      if (match) {
        text = match[1].trim()
        cardinality = match[2]
      }
      const name = /^([A-Za-z_][\w-]*)/.exec(text)
      return { name: name?.[1] || text, cardinality }
    }
    const match = /^"([^"]*)"\s+(.+)$/.exec(text)
    if (match) {
      cardinality = match[1]
      text = match[2].trim()
    }
    const names = text.match(/[A-Za-z_][\w-]*/g)
    return { name: names?.[names.length - 1] || text, cardinality }
  }

  function splitClassBody(lines) {
    let stereotype = ''
    const attributes = []
    const methods = []
    for (const line of lines) {
      const stereotypeMatch = /^<<(.+)>>$/.exec(line)
      if (stereotypeMatch) {
        stereotype = cleanLabel(stereotypeMatch[1])
        continue
      }
      if (line.includes('(')) methods.push(line)
      else attributes.push(line)
    }
    return {
      stereotype,
      attributes: attributes.join('\n'),
      methods: methods.join('\n'),
    }
  }

  function renderClassItem(item) {
    const stereotype = cleanLabel(item.fields.stereotype)
    const body = [
      ...(stereotype ? [`<<${stereotype}>>`] : []),
      ...contentLines(item.fields.attributes),
      ...contentLines(item.fields.methods),
    ]
    if (!body.length) return `  class ${item.fields.name}`
    return [
      `  class ${item.fields.name} {`,
      ...body.map((line) => `    ${line}`),
      '  }',
    ].join('\n')
  }

  function parseClass(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('class', source)
    const classItem = (name) => {
      const clean = cleanLabel(name)
      let item = doc.items.find((entry) => entry.fields.name === clean)
      if (!item) {
        item = addItemObject(doc, {
          id: stableId(doc, 'class', clean),
          kind: 'class',
          label: clean,
          fields: { name: clean, stereotype: '', attributes: '', methods: '' },
          implicit: true,
        })
      }
      return item
    }

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]
      const trimmed = line.trim()
      const blockMatch = /^class\s+([A-Za-z_][\w-]*)\s*\{$/.exec(trimmed)
      if (blockMatch) {
        const name = blockMatch[1]
        const blockLines = [line]
        let close = index + 1
        while (close < lines.length && lines[close].trim() !== '}') {
          blockLines.push(lines[close])
          close += 1
        }
        if (close < lines.length) blockLines.push(lines[close])
        const members = splitClassBody(contentLines(lines.slice(index + 1, close).join('\n')))
        let item = classItem(name)
        item.implicit = false
        item.fields.stereotype = members.stereotype
        item.fields.attributes = members.attributes
        item.fields.methods = members.methods
        const raw = blockLines.join('\n')
        semanticEntry(
          doc,
          raw,
          () => renderClassItem(item),
          [item.id],
        )
        index = close
        continue
      }
      const classMatch = /^class\s+([A-Za-z_][\w-]*)(?:\s+~([^~]+)~)?$/.exec(trimmed)
      if (classMatch) {
        const item = classItem(classMatch[1])
        item.implicit = false
        semanticEntry(doc, line, () => renderClassItem(item), [item.id])
        continue
      }
      if (trimmed && !trimmed.startsWith('%%')) {
        const labelIndex = line.indexOf(':')
        const body = (labelIndex >= 0 ? line.slice(0, labelIndex) : line).trim()
        const label = labelIndex >= 0 ? line.slice(labelIndex + 1).trim() : ''
        const arrow = CLASS_ARROWS.find((candidate) => body.includes(candidate))
        if (arrow) {
          const at = body.indexOf(arrow)
          const left = parseClassEndpoint(body.slice(0, at), 'left')
          const right = parseClassEndpoint(body.slice(at + arrow.length), 'right')
          if (left.name && right.name) {
            const from = classItem(left.name)
            const to = classItem(right.name)
            const relation = addRelationObject(doc, {
              id: nextRelationId(doc, 'classRel'),
              kind: 'association',
              from: from.id,
              to: to.id,
              label,
              fields: {
                arrow,
                fromCardinality: left.cardinality,
                toCardinality: right.cardinality,
              },
            })
            semanticEntry(
              doc,
              line,
              () => {
                const sourceItem = itemById(doc, relation.from)
                const targetItem = itemById(doc, relation.to)
                const fromText = `${sourceItem?.fields.name || relation.from}${relation.fields.fromCardinality ? ` "${relation.fields.fromCardinality}"` : ''}`
                const toText = `${relation.fields.toCardinality ? `"${relation.fields.toCardinality}" ` : ''}${targetItem?.fields.name || relation.to}`
                const labelText = relation.label ? ` : ${relation.label}` : ''
                return `  ${fromText} ${relation.fields.arrow || '-->'} ${toText}${labelText}`
              },
              [from.id, to.id],
              [relation.id],
            )
            continue
          }
        }
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parseEr(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('er', source)
    const entityItem = (name) => {
      const clean = cleanLabel(name)
      let item = doc.items.find((entry) => entry.fields.name === clean)
      if (!item) {
        item = addItemObject(doc, {
          id: stableId(doc, 'er', clean),
          kind: 'entity',
          label: clean,
          fields: { name: clean, attributes: '' },
          implicit: true,
        })
      }
      return item
    }

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]
      const trimmed = line.trim()
      const blockMatch = /^([A-Za-z_][\w-]*)\s*\{$/.exec(trimmed)
      if (blockMatch) {
        const blockLines = [line]
        let close = index + 1
        while (close < lines.length && lines[close].trim() !== '}') {
          blockLines.push(lines[close])
          close += 1
        }
        if (close < lines.length) blockLines.push(lines[close])
        const attributes = lines.slice(index + 1, close).map((entry) => entry.trim()).filter(Boolean)
        const item = entityItem(blockMatch[1])
        item.implicit = false
        item.fields.attributes = attributes.join('\n')
        const raw = blockLines.join('\n')
        semanticEntry(
          doc,
          raw,
          () => renderErItem(item),
          [item.id],
        )
        index = close
        continue
      }
      const relationMatch = /^([A-Za-z_][\w-]*)\s+([|o}]{1,2}(?:--|\.\.)[|{o}]{1,2})\s+([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(trimmed)
      if (relationMatch) {
        const from = entityItem(relationMatch[1])
        const to = entityItem(relationMatch[3])
        const parts = relationMatch[2].split(/(--|\.\.)/)
        const relation = addRelationObject(doc, {
          id: nextRelationId(doc, 'erRel'),
          kind: 'relationship',
          from: from.id,
          to: to.id,
          label: cleanLabel(relationMatch[4]),
          fields: {
            leftCardinality: parts[0] || '||',
            line: parts[1] || '--',
            rightCardinality: parts[2] || '||',
          },
        })
        semanticEntry(
          doc,
          line,
          () => {
            const sourceItem = itemById(doc, relation.from)
            const targetItem = itemById(doc, relation.to)
            return `  ${sourceItem?.fields.name || relation.from} ${relation.fields.leftCardinality}${relation.fields.line}${relation.fields.rightCardinality} ${targetItem?.fields.name || relation.to} : ${relation.label}`
          },
          [from.id, to.id],
          [relation.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function renderErItem(item) {
    const attributes = contentLines(item.fields.attributes)
    if (!attributes.length) return `  ${item.fields.name} {\n  }`
    return [
      `  ${item.fields.name} {`,
      ...attributes.map((line) => `    ${line}`),
      '  }',
    ].join('\n')
  }

  function renderStateDeclaration(item) {
    const stereotype = cleanLabel(item.fields.stereotype)
    return `  state ${item.fields.name}${stereotype ? ` <<${stereotype}>>` : ''}`
  }

  function parseState(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('state', source)
    const stateItem = (name) => {
      const clean = cleanLabel(name)
      let item = doc.items.find((entry) => entry.fields.name === clean)
      if (!item) {
        item = addItemObject(doc, {
          id: clean === '[*]' ? 'state_terminal' : stableId(doc, 'state', clean),
          kind: clean === '[*]' ? 'terminal' : 'state',
          label: clean,
          fields: { name: clean, style: 'plain', stereotype: '' },
          implicit: true,
        })
      }
      return item
    }

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      const aliasMatch = /^state\s+"([^"]*)"\s+as\s+([A-Za-z_][\w-]*)$/.exec(trimmed)
      if (aliasMatch) {
        const item = stateItem(aliasMatch[2])
        item.implicit = false
        item.fields.style = 'alias'
        item.label = aliasMatch[1]
        semanticEntry(doc, line, () => `  state "${mermaidText(item.label)}" as ${item.fields.name}`, [item.id])
        continue
      }
      const stereotypeMatch = /^state\s+([A-Za-z_][\w-]*)\s+<<([^>]+)>>$/.exec(trimmed)
      if (stereotypeMatch) {
        const item = stateItem(stereotypeMatch[1])
        item.implicit = false
        item.fields.style = 'plain'
        item.fields.stereotype = cleanLabel(stereotypeMatch[2])
        semanticEntry(doc, line, () => renderStateDeclaration(item), [item.id])
        continue
      }
      const declaration = /^state\s+([A-Za-z_][\w-]*)$/.exec(trimmed)
      if (declaration) {
        const item = stateItem(declaration[1])
        item.implicit = false
        item.fields.style = 'plain'
        semanticEntry(doc, line, () => renderStateDeclaration(item), [item.id])
        continue
      }
      const transition = /^(.+?)\s*-->\s*(.+?)(?:\s*:\s*(.*))?$/.exec(trimmed)
      if (transition) {
        const from = stateItem(transition[1].trim())
        const to = stateItem(transition[2].trim())
        const relation = addRelationObject(doc, {
          id: nextRelationId(doc, 'stateRel'),
          kind: 'transition',
          from: from.id,
          to: to.id,
          label: cleanLabel(transition[3] || ''),
          fields: {},
        })
        semanticEntry(
          doc,
          line,
          () => {
            const sourceItem = itemById(doc, relation.from)
            const targetItem = itemById(doc, relation.to)
            return `  ${sourceItem?.fields.name || relation.from} --> ${targetItem?.fields.name || relation.to}${relation.label ? `: ${relation.label}` : ''}`
          },
          [from.id, to.id],
          [relation.id],
        )
        continue
      }
      const description = /^([A-Za-z_][\w-]*)\s*:\s*(.+)$/.exec(trimmed)
      if (description) {
        const item = stateItem(description[1])
        item.implicit = false
        item.fields.style = 'description'
        item.label = description[2]
        semanticEntry(doc, line, () => `  ${item.fields.name} : ${mermaidText(item.label)}`, [item.id])
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parseMindNode(text) {
    const match = /^([A-Za-z_][\w-]*)?(\(\([\s\S]*\)\)|\([\s\S]*\)|\[[\s\S]*\]|\{\{[\s\S]*\}\})$/.exec(text)
    if (!match || !match[2]) return { kind: 'plain', label: text, entityId: '', hasShape: false }
    const shapeText = match[2]
    let kind = 'rounded'
    if (shapeText.startsWith('((')) kind = 'circle'
    else if (shapeText.startsWith('{{')) kind = 'hexagon'
    else if (shapeText.startsWith('[')) kind = 'process'
    const open = kind === 'circle' ? '((' : kind === 'hexagon' ? '{{' : kind === 'process' ? '[' : '('
    const close = kind === 'circle' ? '))' : kind === 'hexagon' ? '}}' : kind === 'process' ? ']' : ')'
    return {
      kind,
      label: decodeLabel(shapeText.slice(open.length, -close.length)),
      entityId: match[1] || '',
      hasShape: true,
    }
  }

  function renderMindToken(item) {
    const label = mermaidText(item.label)
    const prefix = item.fields.entityId || ''
    switch (item.fields.shape) {
      case 'circle':
        return `${prefix}((${label}))`
      case 'hexagon':
        return `${prefix}{{${label}}}`
      case 'process':
        return `${prefix}[${label}]`
      case 'rounded':
        return `${prefix}(${label})`
      default:
        return item.fields.entityId ? `${prefix}[${label}]` : item.label
    }
  }

  function parseMindmap(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('mindmap', source)
    const stack = []
    let headerSeen = false
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      if (!headerSeen && /^mindmap$/i.test(trimmed)) {
        headerSeen = true
        rawEntry(doc, line)
        continue
      }
      const indent = (line.match(/^\s*/) || [''])[0].length
      const parsed = parseMindNode(trimmed)
      while (stack.length && stack[stack.length - 1].depth >= indent) stack.pop()
      const parent = stack[stack.length - 1] || null
      const item = addItemObject(doc, {
        id: nextId(doc, 'mind'),
        kind: parsed.kind === 'plain' ? 'mindNode' : parsed.kind,
        label: parsed.label,
        fields: {
          shape: parsed.kind,
          entityId: parsed.entityId,
          depth: indent,
          parentId: parent?.id || '',
        },
      })
      const itemIndent = ' '.repeat(indent)
      semanticEntry(doc, line, () => `${itemIndent}${renderMindToken(item)}`, [item.id])
      stack.push({ id: item.id, depth: indent })
      if (parent) {
        addRelationObject(doc, {
          id: nextRelationId(doc, 'mindRel'),
          kind: 'branch',
          from: parent.id,
          to: item.id,
          label: '',
          derived: true,
        })
      }
    }
    return doc
  }

  function parseGantt(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('gantt', source)
    let currentSection = ''
    let sectionIndex = 0
    let taskIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      const sectionMatch = /^section\s+(.+)$/i.exec(trimmed)
      if (sectionMatch) {
        sectionIndex += 1
        const item = addItemObject(doc, {
          id: `ganttSection${sectionIndex}`,
          kind: 'section',
          label: cleanLabel(sectionMatch[1]),
          fields: { label: cleanLabel(sectionMatch[1]) },
        })
        currentSection = item.id
        semanticEntry(doc, line, () => `  section ${mermaidText(item.fields.label)}`, [item.id])
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'ganttTitle'),
          kind: 'title',
          label: cleanLabel(titleMatch[1]),
          fields: { text: cleanLabel(titleMatch[1]) },
        })
        semanticEntry(doc, line, () => `  title ${item.fields.text}`, [item.id])
        continue
      }
      const taskMatch = /^(.+?)\s*:\s*(.+)$/.exec(trimmed)
      if (taskMatch && !/^(dateFormat|axisFormat|excludes|todayMarker|weekday|tickInterval|inclusiveEndDates|topAxis|displayMode|accTitle|accDescr)\b/i.test(trimmed)) {
        taskIndex += 1
        const item = addItemObject(doc, {
          id: `ganttTask${taskIndex}`,
          kind: 'task',
          label: cleanLabel(taskMatch[1]),
          fields: {
            label: cleanLabel(taskMatch[1]),
            meta: taskMatch[2].trim(),
            sectionId: currentSection,
          },
          x: 80,
          y: 60 + (taskIndex - 1) * 76,
        })
        semanticEntry(
          doc,
          line,
          () => `  ${mermaidText(item.fields.label)} : ${item.fields.meta}`,
          [item.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parsePie(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('pie', source)
    let headerSeen = false
    let sliceIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      if (!headerSeen && /^pie(?:\s|$)/i.test(trimmed)) {
        headerSeen = true
        rawEntry(doc, line)
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'pieTitle'),
          kind: 'title',
          label: cleanLabel(titleMatch[1]),
          fields: { text: cleanLabel(titleMatch[1]) },
        })
        semanticEntry(doc, line, () => `  title ${item.fields.text}`, [item.id])
        continue
      }
      const sliceMatch = /^"((?:[^"\\]|\\.)*)"\s*:\s*([0-9]+(?:\.[0-9]+)?)/.exec(trimmed)
      if (sliceMatch) {
        sliceIndex += 1
        const item = addItemObject(doc, {
          id: `pieSlice${sliceIndex}`,
          kind: 'slice',
          label: decodeLabel(sliceMatch[1]),
          fields: { label: decodeLabel(sliceMatch[1]), value: Number(sliceMatch[2]) },
          x: 70 + ((sliceIndex - 1) % 4) * 210,
          y: 70 + Math.floor((sliceIndex - 1) / 4) * 96,
        })
        semanticEntry(
          doc,
          line,
          () => `  "${mermaidText(item.fields.label)}" : ${Number(item.fields.value) || 0}`,
          [item.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function commitLabel(options, fallback) {
    const id = /\bid\s*:\s*"([^"]*)"/.exec(options)
    if (id) return { label: decodeLabel(id[1]), labelKey: 'id' }
    const message = /\bmsg\s*:\s*"([^"]*)"/.exec(options)
    if (message) return { label: decodeLabel(message[1]), labelKey: 'msg' }
    return { label: fallback, labelKey: 'id' }
  }

  function renderCommit(item) {
    const key = item.fields.labelKey === 'msg' ? 'msg' : 'id'
    const pattern = new RegExp(`\\b${key}\\s*:\\s*"[^"]*"`)
    const rest = String(item.fields.options || '')
      .replace(pattern, '')
      .replace(/^\s*,\s*/, '')
      .replace(/\s*,\s*$/, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
    const labelPart = `${key}: "${mermaidText(item.label)}"`
    return `  commit ${rest ? `${labelPart}, ${rest}` : labelPart}`
  }

  function rebuildGitRelations(doc) {
    doc.relations = doc.relations.filter((relation) => !relation.derived)
    const tips = new Map([['main', '']])
    let current = 'main'
    const addParent = (fromId, toId, kind = 'commitParent') => {
      if (!fromId || !toId || fromId === toId) return
      addRelationObject(doc, {
        id: nextRelationId(doc, 'gitRel'),
        kind,
        from: fromId,
        to: toId,
        label: '',
        derived: true,
      })
    }
    for (const item of doc.items) {
      if (item.kind === 'commit') {
        addParent(tips.get(current) || '', item.id)
        tips.set(current, item.id)
      } else if (item.kind === 'branch') {
        const name = cleanLabel(item.fields.name)
        if (name && !tips.has(name)) tips.set(name, tips.get(current) || '')
      } else if (item.kind === 'checkout') {
        const name = cleanLabel(item.fields.name)
        if (name) {
          current = name
          if (!tips.has(current)) tips.set(current, '')
        }
      } else if (item.kind === 'merge') {
        const target = cleanLabel(item.fields.name)
        addParent(tips.get(current) || '', item.id, 'merge')
        addParent(tips.get(target) || '', item.id, 'merge')
        tips.set(current, item.id)
      }
    }
  }

  function gitGraphState(doc) {
    let current = 'main'
    const tips = new Map([['main', '']])
    for (const item of doc.items) {
      if (item.kind === 'commit') {
        tips.set(current, item.id)
      } else if (item.kind === 'branch') {
        const name = cleanLabel(item.fields.name)
        if (name && !tips.has(name)) tips.set(name, tips.get(current) || '')
      } else if (item.kind === 'checkout') {
        const name = cleanLabel(item.fields.name)
        if (name) {
          current = name
          if (!tips.has(current)) tips.set(current, '')
        }
      } else if (item.kind === 'merge') {
        tips.set(current, item.id)
      }
    }
    return { current, tips }
  }

  function parseGit(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('git', source)
    let headerSeen = false
    let commitIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      if (!headerSeen && /^gitGraph\b/i.test(trimmed)) {
        headerSeen = true
        rawEntry(doc, line)
        continue
      }
      const commitMatch = /^commit(?:\s+(.*))?$/.exec(trimmed)
      if (commitMatch) {
        commitIndex += 1
        const options = commitMatch[1] || ''
        const parsed = commitLabel(options, `Commit ${commitIndex}`)
        const item = addItemObject(doc, {
          id: `gitCommit${commitIndex}`,
          kind: 'commit',
          label: parsed.label,
          fields: { labelKey: parsed.labelKey, options },
          x: 70 + (commitIndex - 1) * 170,
          y: 80 + (commitIndex % 3) * 110,
        })
        semanticEntry(doc, line, () => renderCommit(item), [item.id])
        continue
      }
      const directiveMatch = /^(branch|checkout|merge)\s+([^\s()]+)/.exec(trimmed)
      if (directiveMatch) {
        const kind = directiveMatch[1].toLowerCase()
        const item = addItemObject(doc, {
          id: nextId(doc, `git${kind}`),
          kind,
          label: directiveMatch[2],
          fields: { name: directiveMatch[2] },
          x: 100,
          y: 80,
        })
        semanticEntry(
          doc,
          line,
          () => `  ${kind === 'checkout' ? 'checkout' : kind} ${item.fields.name}`,
          [item.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    rebuildGitRelations(doc)
    return doc
  }

  function parseTimeline(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('timeline', source)
    let headerSeen = false
    let periodIndex = 0
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      if (!headerSeen && /^timeline$/i.test(trimmed)) {
        headerSeen = true
        rawEntry(doc, line)
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'timelineTitle'),
          kind: 'title',
          label: cleanLabel(titleMatch[1]),
          fields: { text: cleanLabel(titleMatch[1]) },
        })
        semanticEntry(doc, line, () => `  title ${item.fields.text}`, [item.id])
        continue
      }
      if (trimmed.startsWith(':')) {
        rawEntry(doc, line)
        continue
      }
      const colon = line.indexOf(':')
      if (colon >= 0) {
        periodIndex += 1
        const periodName = cleanLabel(line.slice(0, colon))
        const events = [cleanLabel(line.slice(colon + 1))]
        const blockLines = [line]
        let cursor = index + 1
        while (cursor < lines.length && lines[cursor].trim().startsWith(':')) {
          blockLines.push(lines[cursor])
          const eventText = cleanLabel(lines[cursor].trim().slice(1))
          if (eventText) events.push(eventText)
          cursor += 1
        }
        const item = addItemObject(doc, {
          id: `timelinePeriod${periodIndex}`,
          kind: 'period',
          label: periodName,
          fields: { label: periodName, events: events.filter(Boolean).join('\n') },
          x: 70 + (periodIndex - 1) * 240,
          y: 100,
        })
        semanticEntry(
          doc,
          blockLines.join('\n'),
          () => {
            const entries = String(item.fields.events || '').split('\n').map((entry) => entry.trim()).filter(Boolean)
            if (!entries.length) return `  ${mermaidText(item.fields.label)}`
            const label = mermaidText(item.fields.label)
            const continuation = ' '.repeat(label.length + 3)
            return entries
              .map((entry, eventIndex) => `${eventIndex === 0 ? `  ${label}` : continuation} : ${entry}`)
              .join('\n')
          },
          [item.id],
        )
        index = cursor - 1
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parseJourney(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('journey', source)
    let currentSection = ''
    let sectionIndex = 0
    let taskIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'journeyTitle'),
          kind: 'title',
          label: cleanLabel(titleMatch[1]),
          fields: { text: cleanLabel(titleMatch[1]) },
        })
        semanticEntry(doc, line, () => `  title ${item.fields.text}`, [item.id])
        continue
      }
      const sectionMatch = /^section\s+(.+)$/i.exec(trimmed)
      if (sectionMatch) {
        sectionIndex += 1
        const item = addItemObject(doc, {
          id: `journeySection${sectionIndex}`,
          kind: 'section',
          label: cleanLabel(sectionMatch[1]),
          fields: { label: cleanLabel(sectionMatch[1]) },
        })
        currentSection = item.id
        semanticEntry(doc, line, () => `  section ${mermaidText(item.fields.label)}`, [item.id])
        continue
      }
      const taskMatch = /^(.+?)\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*:\s*(.+)$/.exec(trimmed)
      if (taskMatch) {
        taskIndex += 1
        const item = addItemObject(doc, {
          id: `journeyTask${taskIndex}`,
          kind: 'task',
          label: cleanLabel(taskMatch[1]),
          fields: {
            label: cleanLabel(taskMatch[1]),
            score: Number(taskMatch[2]),
            actors: cleanLabel(taskMatch[3]),
            sectionId: currentSection,
          },
          x: 90,
          y: 70 + (taskIndex - 1) * 80,
        })
        semanticEntry(
          doc,
          line,
          () => `    ${mermaidText(item.fields.label)}: ${Number(item.fields.score) || 0}: ${item.fields.actors}`,
          [item.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parseQuadrant(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('quadrant', source)
    let pointIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const item = addItemObject(doc, {
          id: nextId(doc, 'quadrantTitle'),
          kind: 'title',
          label: cleanLabel(titleMatch[1]),
          fields: { text: cleanLabel(titleMatch[1]) },
        })
        semanticEntry(doc, line, () => `  title ${item.fields.text}`, [item.id])
        continue
      }
      const axisMatch = /^(x-axis|y-axis)\s+(.+)$/i.exec(trimmed)
      if (axisMatch) {
        const kind = axisMatch[1].toLowerCase().startsWith('x') ? 'xaxis' : 'yaxis'
        const item = addItemObject(doc, {
          id: nextId(doc, kind),
          kind,
          label: cleanLabel(axisMatch[2]),
          fields: { value: cleanLabel(axisMatch[2]) },
        })
        semanticEntry(
          doc,
          line,
          () => `  ${kind === 'xaxis' ? 'x-axis' : 'y-axis'} ${normalizeQuadrantAxis(item.fields.value)}`,
          [item.id],
        )
        continue
      }
      const quadrantMatch = /^quadrant-([1-4])\s+(.+)$/i.exec(trimmed)
      if (quadrantMatch) {
        const index = Number(quadrantMatch[1])
        const item = addItemObject(doc, {
          id: `quadrant${index}`,
          kind: 'quadrant',
          label: cleanLabel(quadrantMatch[2]),
          fields: { index, label: cleanLabel(quadrantMatch[2]) },
        })
        semanticEntry(doc, line, () => `  quadrant-${item.fields.index} ${mermaidText(item.fields.label)}`, [item.id])
        continue
      }
      const pointMatch = /^(.+?)\s*:\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]$/.exec(trimmed)
      if (pointMatch) {
        pointIndex += 1
        const x = clamp(Number(pointMatch[2]), 0, 1)
        const y = clamp(Number(pointMatch[3]), 0, 1)
        const item = addItemObject(doc, {
          id: `quadrantPoint${pointIndex}`,
          kind: 'point',
          label: cleanLabel(pointMatch[1]),
          fields: { label: cleanLabel(pointMatch[1]), x, y },
          x: 120 + x * 660,
          y: 60 + (1 - y) * 480,
        })
        semanticEntry(
          doc,
          line,
          () => `  ${mermaidText(item.fields.label)}: [${formatQuadrantCoordinate(item.fields.x)}, ${formatQuadrantCoordinate(item.fields.y)}]`,
          [item.id],
        )
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function parseXychart(source) {
    const lines = normalizeSource(source).split('\n')
    const doc = createDoc('xychart', source)
    let headerSeen = false
    let seriesIndex = 0
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('%%')) {
        rawEntry(doc, line)
        continue
      }
      if (!headerSeen && /^xychart-beta\b/i.test(trimmed)) {
        headerSeen = true
        rawEntry(doc, line)
        continue
      }
      const titleMatch = /^title\s+(.+)$/i.exec(trimmed)
      if (titleMatch) {
        const value = titleMatch[1].trim()
        const item = addItemObject(doc, {
          id: nextId(doc, 'xyTitle'),
          kind: 'title',
          label: cleanLabel(unquote(value)),
          fields: { value: cleanLabel(unquote(value)) },
        })
        semanticEntry(doc, line, () => `  title ${normalizeXyTitle(item.fields.value)}`, [item.id])
        continue
      }
      const axisMatch = /^(x-axis|y-axis)\s+(.+)$/i.exec(trimmed)
      if (axisMatch) {
        const kind = axisMatch[1].toLowerCase().startsWith('x') ? 'xaxis' : 'yaxis'
        const item = addItemObject(doc, {
          id: nextId(doc, kind),
          kind,
          label: cleanLabel(axisMatch[2]),
          fields: { value: axisMatch[2].trim() },
        })
        semanticEntry(
          doc,
          line,
          () => `  ${kind === 'xaxis' ? 'x-axis' : 'y-axis'} ${kind === 'xaxis' ? normalizeXyXAxis(item.fields.value) : normalizeXyYAxis(item.fields.value)}`,
          [item.id],
        )
        continue
      }
      const seriesMatch = /^(bar|line)\s+(.+)$/i.exec(trimmed)
      if (seriesMatch) {
        seriesIndex += 1
        const kind = seriesMatch[1].toLowerCase()
        const item = addItemObject(doc, {
          id: `xySeries${seriesIndex}`,
          kind,
          label: `${kind} ${seriesIndex}`,
          fields: { value: seriesMatch[2].trim() },
          x: 70 + (seriesIndex - 1) * 250,
          y: 100,
        })
        semanticEntry(doc, line, () => `  ${kind} ${normalizeXySeries(item.fields.value)}`, [item.id])
        continue
      }
      rawEntry(doc, line)
    }
    return doc
  }

  function safeIdentifier(value, fallback) {
    const text = String(value ?? '').trim()
    return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(text) ? text : fallback
  }

  function uniqueIdentifierAmong(items, desired, currentId = '') {
    const base = safeIdentifier(desired, 'Node')
    let candidate = base
    let index = 2
    while (
      items.some(
        (item) => item.id !== currentId && cleanLabel(item.fields.name) === candidate,
      )
    ) {
      candidate = `${base}${index}`
      index += 1
    }
    return candidate
  }

  function uniqueIdentifier(doc, desired, currentId = '') {
    return uniqueIdentifierAmong(doc.items, desired, currentId)
  }

  function nextNamedValue(doc, prefix) {
    let index = 1
    while (doc.items.some((item) => cleanLabel(item.fields.name) === `${prefix}${index}`)) {
      index += 1
    }
    return `${prefix}${index}`
  }

  function entryIndexForItem(doc, itemId) {
    let last = -1
    doc.entries.forEach((entry, index) => {
      if (!entry.deleted && entry.itemIds.includes(itemId)) last = index
    })
    return last
  }

  function insertAfterItems(doc, itemIds) {
    let index = -1
    doc.entries.forEach((entry, entryIndex) => {
      if (!entry.deleted && itemIds.some((id) => entry.itemIds.includes(id))) index = entryIndex
    })
    return index >= 0 ? index + 1 : appendIndex(doc)
  }

  function mindmapDescendants(doc, itemId) {
    const descendants = new Set([itemId])
    let changed = true
    while (changed) {
      changed = false
      for (const item of doc.items) {
        if (!descendants.has(item.id) && descendants.has(item.fields.parentId)) {
          descendants.add(item.id)
          changed = true
        }
      }
    }
    return descendants
  }

  function removeMindmapSubtree(doc, id) {
    if (!itemById(doc, id)) return false
    const ids = mindmapDescendants(doc, id)
    for (const entry of doc.entries) {
      if (entry.itemIds.some((itemId) => ids.has(itemId))) entry.deleted = true
    }
    doc.items = doc.items.filter((item) => !ids.has(item.id))
    doc.relations = doc.relations.filter((relation) => !ids.has(relation.from) && !ids.has(relation.to))
    return true
  }

  function addItem(doc, kind, options = {}) {
    const label = cleanLabel(options.label || kind)
    const x = Number.isFinite(options.x) ? options.x : 70
    const y = Number.isFinite(options.y) ? options.y : 70
    if (doc.type === 'flowchart') {
      const name = uniqueIdentifier(doc, options.name || nextNamedValue(doc, 'N'))
      const shape = FLOW_SHAPES.some((entry) => entry.kind === kind) ? kind : 'process'
      const item = addItemObject(doc, {
        id: stableId(doc, 'flow', name),
        kind: shape,
        label,
        fields: { name, shape },
        x,
        y,
      })
      addSemanticEntry(doc, () => `  ${renderShapeToken(item.fields.name, item.fields.shape, item.label)}`, [item.id])
      return item
    }
    if (doc.type === 'sequence') {
      if (kind === 'participant' || kind === 'actor') {
        const name = uniqueIdentifier(doc, options.name || nextNamedValue(doc, 'P'), '')
        const item = addItemObject(doc, {
          id: stableId(doc, 'seq', name),
          kind,
          label,
          fields: { name },
          x,
          y,
        })
        addSemanticEntry(
          doc,
          () => `  ${kind} ${item.fields.name}${item.label !== item.fields.name ? ` as ${item.label}` : ''}`,
          [item.id],
        )
        return item
      }
      if (kind === 'note') {
        const fallbackTarget = doc.items.find((entry) => ['participant', 'actor'].includes(entry.kind))?.fields?.name || 'A'
        const item = addItemObject(doc, {
          id: nextId(doc, 'note'),
          kind: 'note',
          label,
          fields: { position: 'over', targets: options.targets || fallbackTarget, text: label },
          x,
          y,
        })
        addSemanticEntry(
          doc,
          () => `  Note ${item.fields.position} ${item.fields.targets}: ${item.fields.text}`,
          [item.id],
        )
        return item
      }
      return null
    }
    if (doc.type === 'class') {
      const stereotypes = {
        class: '',
        interface: 'interface',
        abstract: 'abstract',
        enumeration: 'enumeration',
        service: 'service',
      }
      if (kind === 'attribute' || kind === 'method') {
        let target = options.targetId ? itemById(doc, options.targetId) : null
        if (!target || target.kind !== 'class') {
          target = doc.items.find((item) => item.kind === 'class') || null
        }
        if (!target) {
          const name = uniqueIdentifier(doc, nextNamedValue(doc, 'Class'))
          target = addItemObject(doc, {
            id: stableId(doc, 'class', name),
            kind: 'class',
            label: name,
            fields: { name, stereotype: '', attributes: '', methods: '' },
            x,
            y,
          })
          addSemanticEntry(doc, () => renderClassItem(target), [target.id])
        }
        const key = kind === 'attribute' ? 'attributes' : 'methods'
        const lines = contentLines(target.fields[key])
        lines.push(label)
        target.fields[key] = lines.join('\n')
        touchItem(doc, target.id)
        return target
      }
      if (!(kind in stereotypes)) return null
      const prefix = kind === 'class'
        ? 'Class'
        : kind === 'abstract'
          ? 'AbstractClass'
          : kind === 'enumeration'
            ? 'Enum'
            : kind === 'interface'
              ? 'Interface'
              : 'Service'
      const name = uniqueIdentifier(doc, options.name || nextNamedValue(doc, prefix))
      const legacy = splitClassBody(contentLines(options.members))
      const item = addItemObject(doc, {
        id: stableId(doc, 'class', name),
        kind: 'class',
        label: name,
        fields: {
          name,
          stereotype: cleanLabel(options.stereotype || stereotypes[kind]),
          attributes: options.attributes != null ? contentLines(options.attributes).join('\n') : legacy.attributes,
          methods: options.methods != null ? contentLines(options.methods).join('\n') : legacy.methods,
        },
        x,
        y,
      })
      addSemanticEntry(doc, () => renderClassItem(item), [item.id])
      return item
    }
    if (doc.type === 'er') {
      if (kind === 'attribute') {
        let target = options.targetId ? itemById(doc, options.targetId) : null
        if (!target || target.kind !== 'entity') {
          target = doc.items.find((item) => item.kind === 'entity') || null
        }
        if (!target) {
          const name = uniqueIdentifier(doc, nextNamedValue(doc, 'Entity'))
          target = addItemObject(doc, {
            id: stableId(doc, 'er', name),
            kind: 'entity',
            label: name,
            fields: { name, attributes: '' },
            x,
            y,
          })
          addSemanticEntry(doc, () => renderErItem(target), [target.id])
        }
        const attributes = contentLines(target.fields.attributes)
        attributes.push(label)
        target.fields.attributes = attributes.join('\n')
        touchItem(doc, target.id)
        return target
      }
      if (kind !== 'entity') return null
      const name = uniqueIdentifier(doc, options.name || nextNamedValue(doc, 'Entity'))
      const item = addItemObject(doc, {
        id: stableId(doc, 'er', name),
        kind: 'entity',
        label: name,
        fields: { name, attributes: contentLines(options.attributes).join('\n') },
        x,
        y,
      })
      addSemanticEntry(doc, () => renderErItem(item), [item.id])
      return item
    }
    if (doc.type === 'state') {
      const stereotypes = { state: '', choice: 'choice', fork: 'fork', join: 'join' }
      if (!(kind in stereotypes)) return null
      const prefix = kind === 'state' ? 'State' : kind[0].toUpperCase() + kind.slice(1)
      const name = uniqueIdentifier(doc, options.name || nextNamedValue(doc, prefix))
      const item = addItemObject(doc, {
        id: stableId(doc, 'state', name),
        kind: 'state',
        label: name,
        fields: { name, style: 'plain', stereotype: options.stereotype || stereotypes[kind] },
        x,
        y,
      })
      addSemanticEntry(doc, () => renderStateDeclaration(item), [item.id])
      return item
    }
    if (doc.type === 'mindmap') {
      if (!['node', 'mindNode', 'plain', 'rounded', 'circle', 'process', 'hexagon'].includes(kind)) return null
      const shape = kind === 'mindNode' || kind === 'node' ? 'plain' : kind
      let parent = options.parentId ? itemById(doc, options.parentId) : null
      if (!parent) parent = doc.items.find((item) => !item.fields.parentId) || null
      const depth = parent ? Number(parent.fields.depth || 0) + 2 : 2
      const item = addItemObject(doc, {
        id: nextId(doc, 'mind'),
        kind: shape === 'plain' ? 'mindNode' : shape,
        label,
        fields: { shape, entityId: '', depth, parentId: parent?.id || '' },
        x,
        y,
      })
      const subtree = parent ? mindmapDescendants(doc, parent.id) : new Set()
      const insertIndex = parent
        ? Math.max(entryIndexForItem(doc, parent.id), insertAfterItems(doc, [...subtree]) - 1) + 1
        : appendIndex(doc)
      addSemanticEntry(
        doc,
        () => `${' '.repeat(depth)}${renderMindToken(item)}`,
        [item.id],
        [],
        insertIndex,
      )
      if (parent) {
        addRelationObject(doc, {
          id: nextRelationId(doc, 'mindRel'),
          kind: 'branch',
          from: parent.id,
          to: item.id,
          label: '',
          derived: true,
        })
      }
      return item
    }
    if (doc.type === 'gantt') {
      if (kind === 'title') {
        let item = doc.items.find((entry) => entry.kind === 'title')
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, 'ganttTitle'),
          kind: 'title',
          label,
          fields: { text: label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  title ${item.fields.text}`, [item.id])
        return item
      }
      if (kind === 'section') {
        const item = addItemObject(doc, {
          id: nextId(doc, 'ganttSection'),
          kind: 'section',
          label,
          fields: { label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  section ${mermaidText(item.fields.label)}`, [item.id])
        return item
      }
      if (kind === 'task' || kind === 'milestone') {
        let section = options.sectionId ? itemById(doc, options.sectionId) : null
        if (!section || section.kind !== 'section') {
          section = [...doc.items].reverse().find((item) => item.kind === 'section') || null
        }
        if (!section) section = addItem(doc, 'section', { label: options.sectionLabel || 'Section', x: 60, y: 40 })
        const item = addItemObject(doc, {
          id: nextId(doc, 'ganttTask'),
          kind: 'task',
          label,
          fields: {
            label,
            meta: options.meta || (kind === 'milestone'
              ? 'milestone, m1, 2026-01-01, 0d'
              : 'task1, 2026-01-01, 1d'),
            sectionId: section.id,
          },
          x,
          y,
        })
        const siblings = doc.items.filter((entry) => entry.fields.sectionId === section.id && entry.id !== item.id).map((entry) => entry.id)
        const insertIndex = siblings.length
          ? insertAfterItems(doc, siblings)
          : entryIndexForItem(doc, section.id) + 1
        addSemanticEntry(
          doc,
          () => `  ${mermaidText(item.fields.label)} : ${item.fields.meta}`,
          [item.id],
          [],
          insertIndex,
        )
        return item
      }
      return null
    }
    if (doc.type === 'pie') {
      if (kind === 'title') {
        let item = doc.items.find((entry) => entry.kind === 'title')
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, 'pieTitle'),
          kind: 'title',
          label,
          fields: { text: label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  title ${item.fields.text}`, [item.id])
        return item
      }
      if (kind !== 'slice') return null
      const item = addItemObject(doc, {
        id: nextId(doc, 'pieSlice'),
        kind: 'slice',
        label,
        fields: { label, value: Number(options.value) || 1 },
        x,
        y,
      })
      addSemanticEntry(
        doc,
        () => `  "${mermaidText(item.fields.label)}" : ${Number(item.fields.value) || 0}`,
        [item.id],
      )
      return item
    }
    if (doc.type === 'git') {
      if (kind === 'commit') {
        const item = addItemObject(doc, {
          id: nextId(doc, 'gitCommit'),
          kind: 'commit',
          label,
          fields: { labelKey: options.labelKey || 'id', options: String(options.options || '') },
          x,
          y,
        })
        addSemanticEntry(doc, () => renderCommit(item), [item.id])
        rebuildGitRelations(doc)
        return item
      }
      if (
        ['branch', 'checkout', 'merge'].includes(kind)
        && !doc.items.some((entry) => entry.kind === 'commit')
      ) {
        addItem(doc, 'commit', { label: 'initial', options: '', x, y })
      }
      if (kind === 'branch') {
        const branches = doc.items.filter((entry) => entry.kind === 'branch')
        const name = uniqueIdentifierAmong(
          branches,
          options.name || nextNamedValue(doc, 'branch'),
        )
        const item = addItemObject(doc, {
          id: nextId(doc, `git${kind}`),
          kind,
          label: name,
          fields: { name },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  ${kind} ${item.fields.name}`, [item.id])
        rebuildGitRelations(doc)
        return item
      }
      if (kind === 'checkout' || kind === 'merge') {
        const branches = doc.items.filter((entry) => entry.kind === 'branch')
        const state = gitGraphState(doc)
        const current = state.current
        let names = branches.map((entry) => cleanLabel(entry.fields.name)).filter(Boolean)
        if (!names.includes('main')) names.unshift('main')
        if (kind === 'merge') {
          names = names.filter((entry) => Boolean(state.tips.get(entry)))
        }
        const requested = cleanLabel(options.name)
        let name = requested && names.includes(requested) ? requested : ''
        if (name && kind === 'merge' && name === current) name = ''
        if (!name) {
          const alternatives = names.filter((entry) => entry !== current)
          name = alternatives[alternatives.length - 1] || ''
        }
        if (!name) {
          const createdName = uniqueIdentifierAmong(
            branches,
            options.name || nextNamedValue(doc, 'branch'),
          )
          const created = addItem(doc, 'branch', { name: createdName, label: createdName, x, y })
          name = created.fields.name
        }
        if (kind === 'merge') {
          const mergeState = gitGraphState(doc)
          if ((mergeState.tips.get(mergeState.current) || '') === (mergeState.tips.get(name) || '')) {
            addItem(doc, 'commit', { label: 'merge prep', options: '', x, y })
          }
        }
        const item = addItemObject(doc, {
          id: nextId(doc, `git${kind}`),
          kind,
          label: name,
          fields: { name },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  ${kind} ${item.fields.name}`, [item.id])
        rebuildGitRelations(doc)
        return item
      }
      return null
    }
    if (doc.type === 'timeline') {
      if (kind === 'title') {
        let item = doc.items.find((entry) => entry.kind === 'title')
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, 'timelineTitle'),
          kind: 'title',
          label,
          fields: { text: label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  title ${item.fields.text}`, [item.id])
        return item
      }
      if (kind !== 'period') return null
      const item = addItemObject(doc, {
        id: nextId(doc, 'timelinePeriod'),
        kind: 'period',
        label,
        fields: { label, events: String(options.events || label) },
        x,
        y,
      })
      addSemanticEntry(
        doc,
        () => {
          const events = String(item.fields.events || '').split('\n').map((entry) => entry.trim()).filter(Boolean)
          if (!events.length) return `  ${mermaidText(item.fields.label)}`
          const label = mermaidText(item.fields.label)
          const continuation = ' '.repeat(label.length + 3)
          return events
            .map((entry, index) => `${index === 0 ? `  ${label}` : continuation} : ${entry}`)
            .join('\n')
        },
        [item.id],
      )
      return item
    }
    if (doc.type === 'journey') {
      if (kind === 'title') {
        let item = doc.items.find((entry) => entry.kind === 'title')
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, 'journeyTitle'),
          kind: 'title',
          label,
          fields: { text: label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  title ${item.fields.text}`, [item.id])
        return item
      }
      if (kind === 'section') {
        const item = addItemObject(doc, {
          id: nextId(doc, 'journeySection'),
          kind: 'section',
          label,
          fields: { label },
          x,
          y,
        })
        addSemanticEntry(doc, () => `  section ${mermaidText(item.fields.label)}`, [item.id])
        return item
      }
      if (kind === 'task') {
        let section = options.sectionId ? itemById(doc, options.sectionId) : null
        if (!section || section.kind !== 'section') {
          section = [...doc.items].reverse().find((item) => item.kind === 'section') || null
        }
        if (!section) section = addItem(doc, 'section', { label: options.sectionLabel || 'Section', x: 60, y: 40 })
        const item = addItemObject(doc, {
          id: nextId(doc, 'journeyTask'),
          kind: 'task',
          label,
          fields: { label, score: Number(options.score) || 3, actors: options.actors || 'User', sectionId: section.id },
          x,
          y,
        })
        const siblings = doc.items.filter((entry) => entry.fields.sectionId === section.id && entry.id !== item.id).map((entry) => entry.id)
        const insertIndex = insertAfterItems(doc, siblings)
        addSemanticEntry(
          doc,
          () => `    ${mermaidText(item.fields.label)}: ${Number(item.fields.score) || 0}: ${item.fields.actors}`,
          [item.id],
          [],
          siblings.length ? insertIndex : entryIndexForItem(doc, section.id) + 1,
        )
        return item
      }
      return null
    }
    if (doc.type === 'quadrant') {
      if (kind === 'title') {
        let item = doc.items.find((entry) => entry.kind === 'title')
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, 'quadrantTitle'),
          kind: 'title',
          label,
          fields: { text: label },
          x,
          y,
        })
        Object.assign(item, quadrantItemPosition(item))
        addSemanticEntry(doc, () => `  title ${item.fields.text}`, [item.id])
        return item
      }
      if (kind === 'xaxis' || kind === 'yaxis') {
        let item = doc.items.find((entry) => entry.kind === kind)
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, kind),
          kind,
          label,
          fields: { value: label },
          x,
          y,
        })
        Object.assign(item, quadrantItemPosition(item))
        addSemanticEntry(
          doc,
          () => `  ${kind === 'xaxis' ? 'x-axis' : 'y-axis'} ${normalizeQuadrantAxis(item.fields.value)}`,
          [item.id],
        )
        return item
      }
      const quadrantMatch = /^quadrant([1-4])$/.exec(kind)
      if (quadrantMatch) {
        const index = Number(quadrantMatch[1])
        let item = doc.items.find((entry) => entry.kind === 'quadrant' && Number(entry.fields.index) === index)
        if (item) return item
        let id = `quadrant${index}`
        if (itemById(doc, id)) id = nextId(doc, 'quadrant')
        item = addItemObject(doc, {
          id,
          kind: 'quadrant',
          label,
          fields: { index, label },
          x,
          y,
        })
        Object.assign(item, quadrantItemPosition(item))
        addSemanticEntry(doc, () => `  quadrant-${item.fields.index} ${mermaidText(item.fields.label)}`, [item.id])
        return item
      }
      if (kind !== 'point') return null
      const pointX = clamp(Number(options.pointX ?? 0.5), 0, 1)
      const pointY = clamp(Number(options.pointY ?? 0.5), 0, 1)
      const item = addItemObject(doc, {
        id: nextId(doc, 'quadrantPoint'),
        kind: 'point',
        label,
        fields: { label, x: pointX, y: pointY },
        x: 120 + pointX * 660,
        y: 60 + (1 - pointY) * 480,
      })
      addSemanticEntry(
        doc,
        () => `  ${mermaidText(item.fields.label)}: [${formatQuadrantCoordinate(item.fields.x)}, ${formatQuadrantCoordinate(item.fields.y)}]`,
        [item.id],
      )
      return item
    }
    if (doc.type === 'xychart') {
      if (kind === 'title' || kind === 'xaxis' || kind === 'yaxis') {
        const value = cleanLabel(options.value || label)
        let item = doc.items.find((entry) => entry.kind === kind)
        if (item) return item
        item = addItemObject(doc, {
          id: nextId(doc, kind === 'title' ? 'xyTitle' : kind),
          kind,
          label: value,
          fields: { value },
          x,
          y,
        })
        const prefix = kind === 'title' ? 'title' : kind === 'xaxis' ? 'x-axis' : 'y-axis'
        addSemanticEntry(
          doc,
          () => `  ${prefix} ${
            kind === 'title'
              ? normalizeXyTitle(item.fields.value)
              : kind === 'xaxis'
                ? normalizeXyXAxis(item.fields.value)
                : normalizeXyYAxis(item.fields.value)
          }`,
          [item.id],
        )
        return item
      }
      if (!['bar', 'line'].includes(kind)) return null
      const item = addItemObject(doc, {
        id: nextId(doc, 'xySeries'),
        kind,
        label,
        fields: { value: options.value || defaultXySeriesValue(doc) },
        x,
        y,
      })
      addSemanticEntry(doc, () => `  ${kind} ${normalizeXySeries(item.fields.value)}`, [item.id])
      return item
    }
    return null
  }

  function itemDisplayName(item) {
    return cleanLabel(item?.fields?.name || item?.label || item?.id || '')
  }

  function addRelation(doc, kind, options = {}) {
    if (!doc) return null
    const relationLabel = cleanLabel(options.label || '')
    const bend = Number.isFinite(Number(options.bend)) ? Number(options.bend) : undefined
    const from = itemById(doc, options.from)
    const to = itemById(doc, options.to)
    if (!from || !to || from.id === to.id || !canConnectFrom(doc, from) || !canConnectFrom(doc, to)) return null
    if (doc.type === 'flowchart') {
      const fromDeclared = doc.entries.some((entry) => entry.itemIds.includes(from.id) && entry.relationIds.length === 0)
      const toDeclared = doc.entries.some((entry) => entry.itemIds.includes(to.id) && entry.relationIds.length === 0)
      const relation = addRelationObject(doc, {
        id: nextRelationId(doc, 'flowRel'),
        kind: 'flow',
        from: from.id,
        to: to.id,
        label: relationLabel,
        fields: {
          arrow: FLOW_ARROWS.includes(options.arrow) ? options.arrow : '-->',
          fromInline: !fromDeclared,
          toInline: !toDeclared,
          ...(bend !== undefined ? { bend } : {}),
        },
      })
      addSemanticEntry(
        doc,
        () => renderFlowEntry(doc, [relation.id]),
        [from.id, to.id],
        [relation.id],
      )
      return relation
    }
    if (doc.type === 'sequence') {
      const relation = addRelationObject(doc, {
        id: nextRelationId(doc, 'msg'),
        kind: 'message',
        from: from.id,
        to: to.id,
        label: relationLabel,
        fields: {
          arrow: SEQUENCE_ARROWS.includes(options.arrow) ? options.arrow : '->>',
          activation: ['+', '-'].includes(options.activation) ? options.activation : '',
          ...(bend !== undefined ? { bend } : {}),
        },
      })
      addSemanticEntry(
        doc,
        () => {
          const sourceItem = itemById(doc, relation.from)
          const targetItem = itemById(doc, relation.to)
          return `  ${itemDisplayName(sourceItem)}${relation.fields.arrow}${relation.fields.activation}${itemDisplayName(targetItem)}: ${relation.label}`
        },
        [from.id, to.id],
        [relation.id],
      )
      return relation
    }
    if (doc.type === 'class') {
      const relation = addRelationObject(doc, {
        id: nextRelationId(doc, 'classRel'),
        kind: 'association',
        from: from.id,
        to: to.id,
        label: relationLabel,
        fields: {
          arrow: CLASS_ARROWS.includes(options.arrow) ? options.arrow : '-->',
          fromCardinality: options.fromCardinality || '',
          toCardinality: options.toCardinality || '',
          ...(bend !== undefined ? { bend } : {}),
        },
      })
      addSemanticEntry(
        doc,
        () => {
          const sourceItem = itemById(doc, relation.from)
          const targetItem = itemById(doc, relation.to)
          const fromText = `${itemDisplayName(sourceItem)}${relation.fields.fromCardinality ? ` "${relation.fields.fromCardinality}"` : ''}`
          const toText = `${relation.fields.toCardinality ? `"${relation.fields.toCardinality}" ` : ''}${itemDisplayName(targetItem)}`
          return `  ${fromText} ${relation.fields.arrow} ${toText}${relation.label ? ` : ${relation.label}` : ''}`
        },
        [from.id, to.id],
        [relation.id],
      )
      return relation
    }
    if (doc.type === 'er') {
      const relation = addRelationObject(doc, {
        id: nextRelationId(doc, 'erRel'),
        kind: 'relationship',
        from: from.id,
        to: to.id,
        label: relationLabel,
        fields: {
          leftCardinality: ER_LEFT.includes(options.leftCardinality) ? options.leftCardinality : '||',
          line: ER_LINES.includes(options.line) ? options.line : '--',
          rightCardinality: ER_RIGHT.includes(options.rightCardinality) ? options.rightCardinality : '||',
          ...(bend !== undefined ? { bend } : {}),
        },
      })
      addSemanticEntry(
        doc,
        () => {
          const sourceItem = itemById(doc, relation.from)
          const targetItem = itemById(doc, relation.to)
          return `  ${itemDisplayName(sourceItem)} ${relation.fields.leftCardinality}${relation.fields.line}${relation.fields.rightCardinality} ${itemDisplayName(targetItem)} : ${relation.label}`
        },
        [from.id, to.id],
        [relation.id],
      )
      return relation
    }
    if (doc.type === 'state') {
      const relation = addRelationObject(doc, {
        id: nextRelationId(doc, 'stateRel'),
        kind: 'transition',
        from: from.id,
        to: to.id,
        label: relationLabel,
        fields: bend !== undefined ? { bend } : {},
      })
      addSemanticEntry(
        doc,
        () => {
          const sourceItem = itemById(doc, relation.from)
          const targetItem = itemById(doc, relation.to)
          return `  ${itemDisplayName(sourceItem)} --> ${itemDisplayName(targetItem)}${relation.label ? `: ${relation.label}` : ''}`
        },
        [from.id, to.id],
        [relation.id],
      )
      return relation
    }
    return addRelationObject(doc, {
      id: nextRelationId(doc, 'visRel'),
      kind: 'visual',
      from: from.id,
      to: to.id,
      label: relationLabel,
      visual: true,
      fields: {
        arrow: VISUAL_ARROWS.includes(options.arrow) ? options.arrow : '-->',
        bend: bend !== undefined ? bend : nextBendOffset(doc, from.id, to.id),
      },
    })
    return null
  }

  function clampQuadrantPosition(doc, item) {
    if (doc.type !== 'quadrant' || item.kind !== 'point') return
    item.fields.x = clamp(Number(item.fields.x), 0, 1)
    item.fields.y = clamp(Number(item.fields.y), 0, 1)
    item.x = QUADRANT_STAGE.left + item.fields.x * QUADRANT_STAGE.width - QUADRANT_STAGE.pointWidth / 2
    item.y = QUADRANT_STAGE.top + (1 - item.fields.y) * QUADRANT_STAGE.height - QUADRANT_STAGE.pointHeight / 2
  }

  function quadrantItemPosition(item) {
    if (!item) return null
    if (item.kind === 'title') return { x: 386, y: 6 }
    if (item.kind === 'xaxis') return { x: 386, y: 548 }
    if (item.kind === 'yaxis') return { x: 12, y: 270 }
    if (item.kind !== 'quadrant') return null
    const index = Number(item.fields?.index) || 1
    const positions = {
      1: { x: 608, y: 76 },
      2: { x: 144, y: 76 },
      3: { x: 144, y: 492 },
      4: { x: 608, y: 492 },
    }
    return positions[index] || positions[1]
  }

  function updateItem(doc, id, patch = {}) {
    const item = itemById(doc, id)
    if (!item) return null
    const previousName = cleanLabel(item.fields.name)
    const nextFields = { ...item.fields, ...(patch.fields || {}) }
    if ('name' in nextFields) {
      nextFields.name = uniqueIdentifier(doc, nextFields.name, item.id)
    }
    if ('label' in patch) item.label = cleanLabel(patch.label)
    if (doc.type === 'flowchart' && 'shape' in nextFields) {
      item.kind = FLOW_SHAPES.some((shape) => shape.kind === nextFields.shape) ? nextFields.shape : item.kind
      nextFields.shape = item.kind
    }
    if (doc.type === 'mindmap' && 'shape' in nextFields) {
      item.kind = nextFields.shape === 'plain' ? 'mindNode' : nextFields.shape
    }
    if (doc.type === 'class') {
      nextFields.stereotype = cleanLabel(nextFields.stereotype)
      nextFields.attributes = contentLines(nextFields.attributes).join('\n')
      nextFields.methods = contentLines(nextFields.methods).join('\n')
      if ('name' in nextFields) item.label = cleanLabel(nextFields.name) || item.label
    }
    if (doc.type === 'er') {
      nextFields.attributes = contentLines(nextFields.attributes).join('\n')
      if ('name' in nextFields) item.label = cleanLabel(nextFields.name) || item.label
    }
    if (doc.type === 'state') {
      nextFields.stereotype = cleanLabel(nextFields.stereotype)
      if ((nextFields.style || 'plain') === 'plain' && 'name' in nextFields && !('label' in patch)) {
        item.label = cleanLabel(nextFields.name) || item.label
      }
    }
    item.fields = nextFields
    if (!('label' in patch) && 'label' in nextFields) {
      item.label = cleanLabel(nextFields.label) || item.label
    }
    if (
      doc.type === 'sequence'
      && ['participant', 'actor'].includes(item.kind)
      && previousName
      && previousName !== item.fields.name
    ) {
      for (const note of doc.items.filter((entry) => entry.kind === 'note')) {
        const targets = String(note.fields.targets || '')
          .split(',')
          .map((entry) => cleanLabel(entry))
          .filter(Boolean)
        let changed = false
        const nextTargets = targets.map((target) => {
          if (target !== previousName) return target
          changed = true
          return item.fields.name
        })
        if (!changed) continue
        note.fields.targets = nextTargets.join(', ')
        touchItem(doc, note.id)
      }
    }
    if (doc.type === 'quadrant') clampQuadrantPosition(doc, item)
    if (doc.type === 'pie' && item.kind === 'slice') {
      item.label = cleanLabel(item.fields.label)
      item.fields.value = Math.max(0, Number(item.fields.value) || 0)
    }
    if (doc.type === 'journey' && item.kind === 'task') {
      item.label = cleanLabel(item.fields.label)
      item.fields.score = clamp(Number(item.fields.score) || 0, 0, 5)
    }
    if ((doc.type === 'gantt' || doc.type === 'pie' || doc.type === 'timeline' || doc.type === 'journey')
      && item.kind === 'title') {
      item.label = cleanLabel(item.fields.text) || item.label
    }
    if (doc.type === 'quadrant' && item.kind === 'title') {
      item.label = cleanLabel(item.fields.text) || item.label
    }
    if (doc.type === 'quadrant' && ['xaxis', 'yaxis'].includes(item.kind)) {
      item.label = cleanLabel(item.fields.value) || item.label
    }
    if (doc.type === 'xychart') {
      if (item.kind === 'title') {
        item.fields.value = cleanLabel(unquote(item.fields.value))
        item.label = item.fields.value || item.label
      } else if (['xaxis', 'yaxis'].includes(item.kind)) {
        item.label = cleanLabel(unquote(item.fields.value)) || item.label
      } else if (['bar', 'line'].includes(item.kind)) {
        item.fields.value = normalizeXySeries(item.fields.value)
      }
    }
    if (doc.type === 'git') {
      if (item.kind === 'branch') {
        const branches = doc.items.filter((entry) => entry.kind === 'branch')
        item.fields.name = uniqueIdentifierAmong(branches, item.fields.name, item.id)
        item.label = item.fields.name
        if (previousName && previousName !== item.fields.name) {
          for (const reference of doc.items.filter((entry) =>
            ['checkout', 'merge'].includes(entry.kind) && cleanLabel(entry.fields.name) === previousName
          )) {
            reference.fields.name = item.fields.name
            reference.label = item.fields.name
            touchItem(doc, reference.id)
          }
        }
      } else if (['checkout', 'merge'].includes(item.kind)) {
        const branches = doc.items.filter((entry) => entry.kind === 'branch')
        const names = branches.map((entry) => cleanLabel(entry.fields.name))
        if (names.length && !names.includes(cleanLabel(item.fields.name))) {
          item.fields.name = names.includes(previousName) ? previousName : names[names.length - 1]
        }
        item.label = item.fields.name
      }
      rebuildGitRelations(doc)
    }
    touchItem(doc, item.id)
    return item
  }

  function updateRelation(doc, id, patch = {}) {
    const relation = relationById(doc, id)
    if (!relation || relation.derived) return null
    const from = patch.from ? itemById(doc, String(patch.from)) : null
    const to = patch.to ? itemById(doc, String(patch.to)) : null
    if ('from' in patch && (!from || !canConnectFrom(doc, from))) return null
    if ('to' in patch && (!to || !canConnectFrom(doc, to))) return null
    if (from) relation.from = from.id
    if (to) relation.to = to.id
    if (relation.from === relation.to) return null
    relation.fields = { ...relation.fields, ...(patch.fields || {}) }
    if ('label' in patch) relation.label = cleanLabel(patch.label)
    else if ('label' in relation.fields) relation.label = cleanLabel(relation.fields.label)
    touchRelation(doc, relation.id)
    return relation
  }

  function canConnectFrom(doc, item) {
    if (!doc || !item) return false
    if (!NATIVE_RELATION_TYPES.has(doc.type)) return true
    if (doc.type === 'sequence') return ['participant', 'actor'].includes(item.kind)
    if (doc.type === 'class') return item.kind === 'class'
    if (doc.type === 'er') return item.kind === 'entity'
    return true
  }

  function relationKindFor(doc) {
    if (!doc) return 'visual'
    if (doc.type === 'sequence') return 'message'
    if (doc.type === 'class') return 'association'
    if (doc.type === 'er') return 'relationship'
    if (doc.type === 'state') return 'transition'
    return NATIVE_RELATION_TYPES.has(doc.type) ? 'flow' : 'visual'
  }

  function paletteItems(type) {
    const entries = (items) => items.map(([kind, en, zh, icon, extra]) => ({
      kind,
      role: 'item',
      label: { en, 'zh-CN': zh },
      defaultLabel: { en, 'zh-CN': zh },
      icon: icon || kind,
      ...(extra || {}),
    }))
    if (type === 'flowchart') {
      return FLOW_SHAPES.map((shape) => ({
        kind: shape.kind,
        role: 'item',
        label: shape.label,
        defaultLabel: { en: `New ${shape.label.en}`, 'zh-CN': `新${shape.label['zh-CN']}` },
        icon: shape.kind,
      }))
    }
    if (type === 'sequence') {
      return [
        ...entries([
          ['participant', 'Participant', '参与者', 'participant'],
          ['actor', 'Actor', '角色', 'actor'],
          ['note', 'Note', '备注', 'note'],
        ]),
        { kind: 'message', role: 'relation', label: { en: 'Message', 'zh-CN': '消息' }, defaultLabel: { en: 'Message', 'zh-CN': '消息' }, icon: 'arrow' },
      ]
    }
    if (type === 'class') {
      return [
        ...entries([
          ['class', 'Class', '类', 'class'],
          ['interface', 'Interface', '接口', 'class', {
            stereotype: 'interface',
            defaultLabel: { en: 'NewInterface', 'zh-CN': '新接口' },
          }],
          ['abstract', 'Abstract class', '抽象类', 'class', {
            stereotype: 'abstract',
            defaultLabel: { en: 'NewAbstractClass', 'zh-CN': '新抽象类' },
          }],
          ['enumeration', 'Enumeration', '枚举', 'class', {
            stereotype: 'enumeration',
            defaultLabel: { en: 'NewEnum', 'zh-CN': '新枚举' },
          }],
          ['attribute', 'Attribute', '属性', 'attribute', {
            member: true,
            defaultLabel: { en: '+String value', 'zh-CN': '+String 值' },
          }],
          ['method', 'Method', '方法', 'method', {
            member: true,
            defaultLabel: { en: '+method()', 'zh-CN': '+method()' },
          }],
        ]),
        { kind: 'association', role: 'relation', label: { en: 'Association', 'zh-CN': '关系' }, defaultLabel: { en: 'Association', 'zh-CN': '关系' }, icon: 'arrow' },
      ]
    }
    if (type === 'er') {
      return [
        ...entries([
          ['entity', 'Entity', '实体', 'entity'],
          ['attribute', 'Attribute', '属性', 'attribute', {
            member: true,
            defaultLabel: { en: 'string value', 'zh-CN': 'string 值' },
          }],
        ]),
        { kind: 'relationship', role: 'relation', label: { en: 'Relationship', 'zh-CN': '关系' }, defaultLabel: { en: 'Relationship', 'zh-CN': '关系' }, icon: 'arrow' },
      ]
    }
    if (type === 'state') {
      return [
        ...entries([
          ['state', 'State', '状态', 'state'],
          ['choice', 'Choice', '选择', 'state', {
            stereotype: 'choice',
            defaultLabel: { en: 'Choice1', 'zh-CN': '选择1' },
          }],
          ['fork', 'Fork', '分叉', 'state', {
            stereotype: 'fork',
            defaultLabel: { en: 'Fork1', 'zh-CN': '分叉1' },
          }],
          ['join', 'Join', '汇合', 'state', {
            stereotype: 'join',
            defaultLabel: { en: 'Join1', 'zh-CN': '汇合1' },
          }],
        ]),
        { kind: 'transition', role: 'relation', label: { en: 'Transition', 'zh-CN': '迁移' }, defaultLabel: { en: 'Transition', 'zh-CN': '迁移' }, icon: 'arrow' },
      ]
    }
    if (type === 'mindmap') {
      return entries([
        ['node', 'Node', '节点', 'node'],
        ['rounded', 'Rounded', '圆角', 'rounded'],
        ['circle', 'Circle', '圆形', 'circle'],
        ['process', 'Box', '方框', 'process'],
        ['hexagon', 'Hexagon', '六边形', 'hexagon'],
      ])
    }
    if (type === 'gantt') {
      return entries([
        ['title', 'Title', '标题', 'title', { singleton: true }],
        ['section', 'Section', '分组', 'section'],
        ['task', 'Task', '任务', 'task'],
        ['milestone', 'Milestone', '里程碑', 'milestone', {
          defaultLabel: { en: 'Milestone', 'zh-CN': '里程碑' },
        }],
      ])
    }
    if (type === 'pie') return entries([
      ['title', 'Title', '标题', 'title', { singleton: true }],
      ['slice', 'Slice', '扇区', 'slice'],
    ])
    if (type === 'git') {
      return entries([
        ['commit', 'Commit', '提交', 'commit'],
        ['branch', 'Branch', '分支', 'branch'],
        ['checkout', 'Checkout', '切换分支', 'checkout'],
        ['merge', 'Merge', '合并', 'merge'],
      ])
    }
    if (type === 'timeline') return entries([
      ['title', 'Title', '标题', 'title', { singleton: true }],
      ['period', 'Period', '时间段', 'period'],
    ])
    if (type === 'journey') {
      return entries([
        ['title', 'Title', '标题', 'title', { singleton: true }],
        ['section', 'Section', '阶段', 'section'],
        ['task', 'Task', '步骤', 'task'],
      ])
    }
    if (type === 'quadrant') {
      return entries([
        ['title', 'Title', '标题', 'title', { singleton: true }],
        ['xaxis', 'X axis', 'X 轴', 'axis', {
          singleton: true,
          defaultLabel: { en: 'Low --> High', 'zh-CN': '左 --> 右' },
        }],
        ['yaxis', 'Y axis', 'Y 轴', 'axis', {
          singleton: true,
          defaultLabel: { en: 'Low --> High', 'zh-CN': '下 --> 上' },
        }],
        ['quadrant1', 'Quadrant 1', '象限 1', 'quadrant', { singleton: true }],
        ['quadrant2', 'Quadrant 2', '象限 2', 'quadrant', { singleton: true }],
        ['quadrant3', 'Quadrant 3', '象限 3', 'quadrant', { singleton: true }],
        ['quadrant4', 'Quadrant 4', '象限 4', 'quadrant', { singleton: true }],
        ['point', 'Point', '数据点', 'point'],
      ])
    }
    if (type === 'xychart') {
      return entries([
        ['title', 'Title', '标题', 'title', { singleton: true }],
        ['xaxis', 'X axis', 'X 轴', 'axis', {
          singleton: true,
          defaultLabel: { en: 'A, B, C', 'zh-CN': '甲, 乙, 丙' },
        }],
        ['yaxis', 'Y axis', 'Y 轴', 'axis', {
          singleton: true,
          defaultLabel: { en: 'Value 0 --> 10', 'zh-CN': '数值 0 --> 10' },
        }],
        ['bar', 'Bar series', '柱状序列', 'bar'],
        ['line', 'Line series', '折线序列', 'line'],
      ])
    }
    return []
  }

  function palette(type) {
    const entries = paletteItems(type)
    if (entries.length && !entries.some((entry) => entry.role === 'relation')) {
      return [
        ...entries,
        {
          kind: 'link',
          role: 'relation',
          label: { en: 'Connection', 'zh-CN': '连线' },
          defaultLabel: { en: '', 'zh-CN': '' },
          icon: 'arrow',
        },
      ]
    }
    return entries
  }

  function localizedLabel(en, zh) {
    return { en, 'zh-CN': zh }
  }

  function field(key, en, zh, type = 'text', value = '', extra = {}) {
    return { key, label: localizedLabel(en, zh), type, value, ...extra }
  }

  function selectOptions(values, labels = {}) {
    return values.map((value) => ({ value, label: labels[value] || localizedLabel(value, value) }))
  }

  function fieldsForItem(doc, item) {
    if (!doc || !item) return []
    if (doc.type === 'flowchart') {
      return [
        field('name', 'Node ID', '节点 ID', 'text', item.fields.name || ''),
        field('label', 'Text', '节点文字', 'text', item.label),
        field(
          'shape',
          'Shape',
          '形状',
          'select',
          item.fields.shape || item.kind,
          { options: FLOW_SHAPES.map((shape) => ({ value: shape.kind, label: shape.label })) },
        ),
      ]
    }
    if (doc.type === 'sequence') {
      if (item.kind === 'note') {
        return [
          field('position', 'Position', '位置', 'select', item.fields.position, {
            options: selectOptions(['over', 'left of', 'right of'], {
              over: localizedLabel('Over', '覆盖'),
              'left of': localizedLabel('Left of', '左侧'),
              'right of': localizedLabel('Right of', '右侧'),
            }),
          }),
          field('targets', 'Participants', '参与者', 'text', item.fields.targets),
          field('text', 'Text', '内容', 'textarea', item.fields.text),
        ]
      }
      return [
        field('name', 'Participant ID', '参与者 ID', 'text', item.fields.name),
        field('label', 'Display name', '显示名称', 'text', item.label),
      ]
    }
    if (doc.type === 'class') {
      return [
        field('name', 'Class name', '类名', 'text', item.fields.name),
        field('stereotype', 'Stereotype', '构造型', 'select', item.fields.stereotype || '', {
          options: [
            { value: '', label: localizedLabel('None', '无') },
            { value: 'interface', label: localizedLabel('Interface', '接口') },
            { value: 'abstract', label: localizedLabel('Abstract class', '抽象类') },
            { value: 'enumeration', label: localizedLabel('Enumeration', '枚举') },
            { value: 'service', label: localizedLabel('Service', '服务') },
          ],
        }),
        field('attributes', 'Attributes (one per line)', '属性（每行一个）', 'textarea', item.fields.attributes || ''),
        field('methods', 'Methods (one per line)', '方法（每行一个）', 'textarea', item.fields.methods || ''),
      ]
    }
    if (doc.type === 'er') {
      return [
        field('name', 'Entity name', '实体名', 'text', item.fields.name),
        field('attributes', 'Attributes', '属性', 'textarea', item.fields.attributes || ''),
      ]
    }
    if (doc.type === 'state') {
      const fields = [
        field('name', 'State ID', '状态 ID', 'text', item.fields.name),
        field('label', 'Description', '描述', 'text', item.label),
        field('style', 'Declaration style', '声明方式', 'select', item.fields.style || 'plain', {
          options: selectOptions(['plain', 'description', 'alias'], {
            plain: localizedLabel('State ID', '状态 ID'),
            description: localizedLabel('ID : description', 'ID : 描述'),
            alias: localizedLabel('“description” as ID', '“描述” as ID'),
          }),
        }),
      ]
      if ((item.fields.style || 'plain') === 'plain') {
        fields.push(field('stereotype', 'State kind', '状态类型', 'select', item.fields.stereotype || '', {
          options: [
            { value: '', label: localizedLabel('State', '状态') },
            { value: 'choice', label: localizedLabel('Choice', '选择') },
            { value: 'fork', label: localizedLabel('Fork', '分叉') },
            { value: 'join', label: localizedLabel('Join', '汇合') },
          ],
        }))
      }
      return fields
    }
    if (doc.type === 'mindmap') {
      return [
        field('label', 'Text', '节点文字', 'text', item.label),
        field('shape', 'Shape', '形状', 'select', item.fields.shape || 'plain', {
          options: selectOptions(['plain', 'rounded', 'circle', 'process', 'hexagon'], {
            plain: localizedLabel('Text', '文本'),
            rounded: localizedLabel('Rounded', '圆角'),
            circle: localizedLabel('Circle', '圆形'),
            process: localizedLabel('Box', '方框'),
            hexagon: localizedLabel('Hexagon', '六边形'),
          }),
        }),
        field('entityId', 'Optional ID', '可选 ID', 'text', item.fields.entityId || ''),
      ]
    }
    if (doc.type === 'gantt') {
      if (item.kind === 'section') return [field('label', 'Section', '分组名称', 'text', item.fields.label)]
      return [
        field('label', 'Task', '任务名称', 'text', item.fields.label),
        field('meta', 'Task settings', '任务设置', 'textarea', item.fields.meta || ''),
      ]
    }
    if (doc.type === 'pie') {
      if (item.kind === 'title') return [field('text', 'Title', '标题', 'text', item.fields.text)]
      return [
        field('label', 'Label', '名称', 'text', item.fields.label),
        field('value', 'Value', '数值', 'number', item.fields.value, { min: 0, step: 1 }),
      ]
    }
    if (doc.type === 'git') {
      if (item.kind === 'commit') {
        return [
          field('label', 'Commit label', '提交名称', 'text', item.label),
          field('options', 'Commit options', '提交选项', 'textarea', item.fields.options || ''),
        ]
      }
      return [field('name', 'Name', '名称', 'text', item.fields.name)]
    }
    if (doc.type === 'timeline') {
      if (item.kind === 'title') return [field('text', 'Title', '标题', 'text', item.fields.text)]
      return [
        field('label', 'Period', '时间段', 'text', item.fields.label),
        field('events', 'Events (one per line)', '事件（每行一个）', 'textarea', item.fields.events || ''),
      ]
    }
    if (doc.type === 'journey') {
      if (item.kind === 'title') return [field('text', 'Title', '标题', 'text', item.fields.text)]
      if (item.kind === 'section') return [field('label', 'Section', '阶段', 'text', item.fields.label)]
      return [
        field('label', 'Step', '步骤', 'text', item.fields.label),
        field('score', 'Score', '评分', 'number', item.fields.score, { min: 0, max: 5, step: 1 }),
        field('actors', 'Actors', '角色', 'text', item.fields.actors),
      ]
    }
    if (doc.type === 'quadrant') {
      if (item.kind === 'point') {
        return [
          field('label', 'Label', '名称', 'text', item.fields.label),
          field('x', 'X (0–1)', 'X（0–1）', 'number', item.fields.x, { min: 0, max: 1, step: 0.01 }),
          field('y', 'Y (0–1)', 'Y（0–1）', 'number', item.fields.y, { min: 0, max: 1, step: 0.01 }),
        ]
      }
      if (['xaxis', 'yaxis'].includes(item.kind)) {
        return [field('value', 'Axis labels (low --> high)', '坐标轴标签（低 --> 高）', 'text', item.fields.value)]
      }
      if (item.kind === 'quadrant') return [field('label', 'Quadrant label', '象限名称', 'text', item.fields.label)]
      return [field('text', 'Title', '标题', 'text', item.fields.text)]
    }
    if (doc.type === 'xychart') {
      if (item.kind === 'title') return [field('value', 'Title', '标题', 'text', item.fields.value)]
      if (['xaxis', 'yaxis'].includes(item.kind)) {
        return [
          field(
            'value',
            item.kind === 'xaxis' ? 'Categories or range' : 'Label and range',
            item.kind === 'xaxis' ? '分类或范围' : '标签与范围',
            'text',
            item.fields.value,
          ),
        ]
      }
      return [field('value', 'Values', '数值', 'textarea', item.fields.value)]
    }
    return []
  }

  function itemDetails(doc, item) {
    if (!doc || !item) return []
    const details = []
    const push = (kind, value) => {
      const text = cleanLabel(value)
      if (text) details.push({ kind, text })
    }

    if (doc.type === 'class') {
      const stereotype = cleanLabel(item.fields.stereotype)
      if (stereotype) push('stereotype', `<<${stereotype}>>`)
      for (const line of contentLines(item.fields.attributes)) push('attribute', line)
      for (const line of contentLines(item.fields.methods)) push('method', line)
    } else if (doc.type === 'er') {
      for (const line of contentLines(item.fields.attributes)) push('attribute', line)
    } else if (doc.type === 'sequence') {
      if (item.kind === 'note') push('note', item.fields.text)
      else if (item.fields.name && item.fields.name !== item.label) push('id', item.fields.name)
    } else if (doc.type === 'state') {
      push('stereotype', item.fields.stereotype && `<<${item.fields.stereotype}>>`)
    } else if (doc.type === 'mindmap') {
      push('id', item.fields.entityId)
    } else if (doc.type === 'gantt' && item.kind === 'task') {
      push('meta', item.fields.meta)
    } else if (doc.type === 'pie' && item.kind === 'slice') {
      push('value', String(Number(item.fields.value) || 0))
    } else if (doc.type === 'git' && item.kind === 'commit') {
      push('meta', item.fields.options)
    } else if (doc.type === 'timeline' && item.kind === 'period') {
      for (const event of contentLines(item.fields.events)) push('event', event)
    } else if (doc.type === 'journey' && item.kind === 'task') {
      push('score', `${Number(item.fields.score) || 0}/5`)
      for (const actor of String(item.fields.actors || '').split(',')) push('actor', actor)
    } else if (doc.type === 'quadrant') {
      if (item.kind === 'point') {
        push('position', `[${formatQuadrantCoordinate(item.fields.x)}, ${formatQuadrantCoordinate(item.fields.y)}]`)
      }
    } else if (doc.type === 'xychart') {
      if (['bar', 'line'].includes(item.kind)) push('series', item.fields.value)
    }
    return details
  }

  function fieldsForRelation(doc, relation, creating = false) {
    if (!doc || (!relation && !creating) || relation?.derived) return []
    const subject = relation || { label: '', fields: {} }
    const endpointOptions = doc.items
      .filter((item) => canConnectFrom(doc, item))
      .map((item) => ({
        value: item.id,
        label: localizedLabel(itemDisplayName(item), itemDisplayName(item)),
      }))
    const placeholder = { value: '', label: localizedLabel('Select entity…', '选择实体…') }
    const endpoints = [
      field('from', 'From entity', '起点实体', 'select', creating ? '' : (relation?.from || ''), {
        options: [placeholder, ...endpointOptions],
      }),
      field('to', 'To entity', '终点实体', 'select', creating ? '' : (relation?.to || ''), {
        options: [placeholder, ...endpointOptions],
      }),
    ]
    let typeFields = []
    if (doc.type === 'flowchart') {
      typeFields = [
        field('arrow', 'Arrow', '箭头', 'select', subject.fields.arrow || '-->', { options: selectOptions(FLOW_ARROWS) }),
        field('label', 'Label', '连线文字', 'text', subject.label),
      ]
    }
    else if (doc.type === 'sequence') {
      typeFields = [
        field('arrow', 'Arrow', '箭头', 'select', subject.fields.arrow || '->>', { options: selectOptions(SEQUENCE_ARROWS) }),
        field('label', 'Message', '消息', 'text', subject.label),
        field('activation', 'Activation', '激活', 'select', subject.fields.activation || '', {
          options: [
            { value: '', label: localizedLabel('None', '无') },
            { value: '+', label: localizedLabel('Activate target', '激活目标') },
            { value: '-', label: localizedLabel('Deactivate target', '停用目标') },
          ],
        }),
      ]
    }
    else if (doc.type === 'class') {
      typeFields = [
        field('arrow', 'Arrow', '箭头', 'select', subject.fields.arrow || '-->', { options: selectOptions(CLASS_ARROWS) }),
        field('label', 'Label', '关系文字', 'text', subject.label),
        field('fromCardinality', 'From cardinality', '源基数', 'text', subject.fields.fromCardinality || ''),
        field('toCardinality', 'To cardinality', '目标基数', 'text', subject.fields.toCardinality || ''),
      ]
    }
    else if (doc.type === 'er') {
      typeFields = [
        field('line', 'Line', '连线', 'select', subject.fields.line || '--', {
          options: selectOptions(ER_LINES, {
            '--': localizedLabel('Solid', '实线'),
            '..': localizedLabel('Dashed', '虚线'),
          }),
        }),
        field('label', 'Label', '关系文字', 'text', subject.label),
        field('leftCardinality', 'Left cardinality', '左侧基数', 'select', subject.fields.leftCardinality || '||', { options: selectOptions(ER_LEFT) }),
        field('rightCardinality', 'Right cardinality', '右侧基数', 'select', subject.fields.rightCardinality || '||', { options: selectOptions(ER_RIGHT) }),
      ]
    }
    else if (doc.type === 'state') {
      typeFields = [field('label', 'Transition', '迁移文字', 'text', subject.label)]
    }
    else if (relationKindFor(doc) === 'visual') {
      typeFields = [
        field('arrow', 'Arrow', '箭头', 'select', subject.fields.arrow || '-->', {
          options: selectOptions(VISUAL_ARROWS, {
            '-->': localizedLabel('Arrow', '箭头'),
            '---': localizedLabel('Line', '直线'),
            '-.->': localizedLabel('Dashed arrow', '虚线箭头'),
            '==>': localizedLabel('Thick arrow', '粗箭头'),
          }),
        }),
        field('label', 'Label', '连线文字', 'text', subject.label),
      ]
    }
    if (creating) {
      const arrowIndex = typeFields.findIndex((item) => item.key === 'arrow')
      if (arrowIndex >= 0) {
        return [
          ...typeFields.slice(0, arrowIndex + 1),
          ...endpoints,
          ...typeFields.slice(arrowIndex + 1),
        ]
      }
      return [...typeFields, ...endpoints]
    }
    return [...endpoints, ...typeFields]
  }

  function layoutItemSize(doc, item) {
    const details = itemDetails(doc, item).length
    let width = 144
    let height = 54
    if (item.kind === 'circle') {
      width = 104
      height = 104
    } else if (item.kind === 'decision') {
      width = 144
      height = 86
    } else if (item.kind === 'point') {
      width = 96
      height = 68
    }
    if (doc.type === 'xychart' && item.kind === 'xaxis') width = 184
    if (details) {
      width = Math.max(width, 220)
      height = Math.min(220, Math.max(height, 54 + details * 14))
    }
    if (doc.type === 'sequence' && ['participant', 'actor'].includes(item.kind)) width = 184
    return { width, height }
  }

  function freePosition(doc, item) {
    if (!doc || !item) return { x: 20, y: 20 }
    const size = layoutItemSize(doc, item)
    const width = Math.min(900, size.width)
    const height = Math.min(600, size.height)
    const margin = 20
    const gap = 16
    const others = doc.items
      .filter((entry) => entry.id !== item.id)
      .map((entry) => ({ ...entry, ...layoutItemSize(doc, entry) }))
    const fits = (x, y) => {
      if (x < margin || y < margin || x + width > 900 - margin || y + height > 600 - margin) return false
      return others.every((other) =>
        x + width + gap <= other.x
        || other.x + other.width + gap <= x
        || y + height + gap <= other.y
        || other.y + other.height + gap <= y
      )
    }
    const columns = [20, 236, 452, 668]
    const rows = [20, 152, 284, 416]
    for (const y of rows) {
      for (const x of columns) {
        if (fits(x, y)) return { x, y }
      }
    }
    const maxX = Math.max(margin, 900 - width - margin)
    const maxY = Math.max(margin, 600 - height - margin)
    for (let y = margin; y <= maxY; y += 20) {
      for (let x = margin; x <= maxX; x += 20) {
        if (fits(x, y)) return { x, y }
      }
    }
    return {
      x: clamp(Number(item.x) || margin, margin, maxX),
      y: clamp(Number(item.y) || margin, margin, maxY),
    }
  }

  function layoutBand(doc, items, sizes, startY, options = {}) {
    if (!items.length) return startY
    const gapX = options.gapX ?? 50
    const maxGap = options.maxGap ?? gapX
    const gapY = options.gapY ?? 44
    const availableWidth = 840
    let cursorY = startY
    let index = 0
    while (index < items.length) {
      const row = []
      let rowWidth = 0
      while (index < items.length) {
        const item = items[index]
        const widthNeeded = row.length
          ? rowWidth + gapX + sizes.get(item.id).width
          : sizes.get(item.id).width
        if (row.length && widthNeeded > availableWidth) break
        row.push(item)
        rowWidth = widthNeeded
        index += 1
      }
      const contentWidth = row.reduce((sum, item) => sum + sizes.get(item.id).width, 0)
      const gap = row.length > 1
        ? Math.max(gapX, Math.min(maxGap, (availableWidth - contentWidth) / (row.length - 1)))
        : 0
      const totalWidth = contentWidth + gap * Math.max(0, row.length - 1)
      const rowHeight = Math.max(54, ...row.map((item) => sizes.get(item.id).height))
      let cursorX = (900 - totalWidth) / 2
      for (const item of row) {
        const size = sizes.get(item.id)
        item.x = clamp(Math.round(cursorX), 12, 900 - size.width - 12)
        item.y = Math.max(12, Math.round(cursorY + (rowHeight - size.height) / 2))
        cursorX += size.width + gap
      }
      cursorY += rowHeight + gapY
    }
    return cursorY - gapY
  }

  function layoutGrid(doc, sizes) {
    layoutBand(doc, doc.items, sizes, 56, { gapX: 50, maxGap: 50, gapY: 44 })
  }

  function layoutSequence(doc, sizes) {
    const participants = doc.items.filter((item) => ['participant', 'actor'].includes(item.kind))
    const notes = doc.items.filter((item) => item.kind === 'note')
    const otherItems = doc.items.filter((item) => !participants.includes(item) && !notes.includes(item))
    let cursorY = 56
    if (participants.length) {
      cursorY = layoutBand(doc, participants, sizes, cursorY, { gapX: 28, maxGap: 120, gapY: 44 }) + 44
    }
    if (otherItems.length) {
      cursorY = layoutBand(doc, otherItems, sizes, cursorY, { gapX: 50, maxGap: 50, gapY: 44 }) + 44
    }
    const placed = []
    for (const note of notes) {
      const size = sizes.get(note.id)
      const targets = String(note.fields?.targets || '')
        .split(',')
        .map(cleanLabel)
        .filter(Boolean)
      const targetItems = participants.filter((participant) =>
        targets.includes(cleanLabel(participant.fields.name)) || targets.includes(cleanLabel(participant.label))
      )
      const centerX = targetItems.length
        ? targetItems.reduce(
            (sum, participant) => sum + participant.x + sizes.get(participant.id).width / 2,
            0,
          ) / targetItems.length
        : 450
      const x = clamp(Math.round(centerX - size.width / 2), 12, 900 - size.width - 12)
      let y = cursorY
      let changed = true
      while (changed) {
        changed = false
        for (const other of placed) {
          if (
            x < other.x + other.width + 12
            && x + size.width + 12 > other.x
            && y < other.y + other.height + 20
            && y + size.height + 20 > other.y
          ) {
            y = other.y + other.height + 28
            changed = true
          }
        }
      }
      note.x = x
      note.y = y
      placed.push({ x, y, width: size.width, height: size.height })
    }
  }

  function layoutRelationGraph(doc, sizes) {
    const ids = new Set(doc.items.map((item) => item.id))
    const outgoing = new Map(doc.items.map((item) => [item.id, []]))
    const incoming = new Set()
    for (const relation of doc.relations) {
      if (!ids.has(relation.from) || !ids.has(relation.to)) continue
      outgoing.get(relation.from).push(relation.to)
      incoming.add(relation.to)
    }
    const levelMap = new Map()
    const visit = (queue) => {
      while (queue.length) {
        const current = queue.shift()
        if (levelMap.has(current.id)) continue
        levelMap.set(current.id, current.level)
        for (const target of outgoing.get(current.id) || []) {
          if (!levelMap.has(target)) {
            queue.push({ id: target, level: Math.min(current.level + 1, 12) })
          }
        }
      }
    }
    visit(
      doc.items
        .filter((item) => !incoming.has(item.id))
        .map((item) => ({ id: item.id, level: 0 })),
    )
    for (const item of doc.items) {
      if (!levelMap.has(item.id)) visit([{ id: item.id, level: 0 }])
    }

    const levels = [...new Set(doc.items.map((item) => levelMap.get(item.id)))].sort((a, b) => a - b)
    const groups = new Map(
      levels.map((level) => [
        level,
        doc.items.filter((item) => levelMap.get(item.id) === level),
      ]),
    )
    const columnWidths = new Map(
      levels.map((level) => [
        level,
        Math.max(...groups.get(level).map((item) => sizes.get(item.id).width)),
      ]),
    )
    const availableWidth = 840
    const minimumGap = 48
    let capacity = 0
    let usedWidth = 0
    for (const level of levels) {
      const width = columnWidths.get(level)
      const needed = capacity ? usedWidth + minimumGap + width : width
      if (capacity && needed > availableWidth) break
      usedWidth = needed
      capacity += 1
    }
    capacity = Math.max(1, capacity)
    const rowCount = Math.ceil(levels.length / capacity)
    const perRow = Math.ceil(levels.length / rowCount)
    const rows = []
    for (let index = 0; index < levels.length; index += perRow) {
      rows.push(levels.slice(index, index + perRow))
    }

    let cursorY = 56
    for (const rowLevels of rows) {
      const rowGroups = rowLevels.map((level) => groups.get(level))
      const widths = rowLevels.map((level) => columnWidths.get(level))
      const contentWidth = widths.reduce((sum, width) => sum + width, 0)
      const gap = rowLevels.length > 1
        ? Math.max(0, Math.min(200, (availableWidth - contentWidth) / (rowLevels.length - 1)))
        : 0
      const totalWidth = contentWidth + gap * Math.max(0, rowLevels.length - 1)
      const stackHeights = rowGroups.map((group) => group.reduce(
        (sum, item, index) => sum + sizes.get(item.id).height + (index ? 28 : 0),
        0,
      ))
      const rowHeight = Math.max(54, ...stackHeights)
      let cursorX = (900 - totalWidth) / 2
      rowGroups.forEach((group, groupIndex) => {
        let currentY = cursorY + (rowHeight - stackHeights[groupIndex]) / 2
        for (const item of group) {
          const size = sizes.get(item.id)
          item.x = clamp(Math.round(cursorX), 12, 900 - size.width - 12)
          item.y = Math.max(12, Math.round(currentY))
          currentY += size.height + 28
        }
        cursorX += widths[groupIndex] + gap
      })
      cursorY += rowHeight + 44
    }
  }

  function layoutMindmap(doc, sizes) {
    const items = doc.items
    if (!items.length) return
    const byId = new Map(items.map((item) => [item.id, item]))
    const children = new Map(items.map((item) => [item.id, []]))
    const roots = []
    for (const item of items) {
      const parentId = item.fields?.parentId
      if (parentId && byId.has(parentId) && parentId !== item.id) {
        children.get(parentId).push(item)
      } else {
        roots.push(item)
      }
    }

    const visited = new Set()
    const leaves = []
    const collect = (item) => {
      if (visited.has(item.id)) return
      visited.add(item.id)
      const kids = children.get(item.id)
      if (!kids.length) {
        leaves.push(item)
        return
      }
      kids.forEach(collect)
    }
    roots.forEach(collect)
    items.forEach((item) => {
      if (!visited.has(item.id)) collect(item)
    })
    if (!leaves.length) {
      leaves.push(items[0])
    }

    const levelMap = new Map()
    const assignLevels = (queue) => {
      while (queue.length) {
        const current = queue.shift()
        if (levelMap.has(current.id)) continue
        levelMap.set(current.id, current.level)
        for (const child of children.get(current.id) || []) {
          if (!levelMap.has(child.id)) queue.push({ id: child.id, level: current.level + 1 })
        }
      }
    }
    assignLevels(roots.map((item) => ({ id: item.id, level: 0 })))
    for (const item of items) {
      if (!levelMap.has(item.id)) assignLevels([{ id: item.id, level: 0 }])
    }

    const levels = [...new Set(items.map((item) => levelMap.get(item.id)))].sort((a, b) => a - b)
    const widths = new Map(
      levels.map((level) => [
        level,
        Math.max(
          ...items
            .filter((item) => levelMap.get(item.id) === level)
            .map((item) => sizes.get(item.id).width),
        ),
      ]),
    )
    const availableWidth = 840
    const contentWidth = levels.reduce((sum, level) => sum + widths.get(level), 0)
    const gap = levels.length > 1
      ? (availableWidth - contentWidth) / (levels.length - 1)
      : 0
    if (levels.length > 1 && gap < 8) {
      layoutGrid(doc, sizes)
      return
    }
    const columnGap = Math.max(0, Math.min(160, gap))
    const totalWidth = contentWidth + columnGap * Math.max(0, levels.length - 1)
    let cursorX = (900 - totalWidth) / 2
    const xByLevel = new Map()
    for (const level of levels) {
      xByLevel.set(level, clamp(Math.round(cursorX), 12, 900 - widths.get(level) - 12))
      cursorX += widths.get(level) + columnGap
    }

    const leafHeight = Math.max(54, ...leaves.map((item) => sizes.get(item.id).height))
    const leafGap = leaves.length > 1
      ? Math.max(56, Math.min(82, (600 - 48 - 32 - leafHeight) / (leaves.length - 1)))
      : 0
    const leafSlots = new Map(leaves.map((item, index) => [item.id, index]))
    const centers = new Map()
    const centerFor = (item, stack = new Set()) => {
      if (centers.has(item.id)) return centers.get(item.id)
      const size = sizes.get(item.id)
      if (stack.has(item.id)) return 56 + size.height / 2
      stack.add(item.id)
      const slot = leafSlots.get(item.id)
      if (slot !== undefined) {
        const center = 56 + slot * leafGap + size.height / 2
        centers.set(item.id, center)
        stack.delete(item.id)
        return center
      }
      const kids = (children.get(item.id) || []).filter((child) => !stack.has(child.id))
      if (!kids.length) {
        const center = 56 + size.height / 2
        centers.set(item.id, center)
        stack.delete(item.id)
        return center
      }
      const points = kids.map((child) => centerFor(child, stack))
      const center = (points[0] + points[points.length - 1]) / 2
      centers.set(item.id, center)
      stack.delete(item.id)
      return center
    }
    for (const item of items) centerFor(item)
    for (const item of items) {
      const size = sizes.get(item.id)
      item.x = xByLevel.get(levelMap.get(item.id))
      item.y = Math.max(12, Math.round(centers.get(item.id) - size.height / 2))
    }
  }

  function layout(doc) {
    if (!doc) return
    if (doc.type === 'quadrant') {
      for (const item of doc.items) {
        if (item.kind === 'point') {
          clampQuadrantPosition(doc, item)
          continue
        }
        const position = quadrantItemPosition(item)
        if (position) Object.assign(item, position)
      }
      return
    }
    const sizes = new Map(doc.items.map((item) => [item.id, layoutItemSize(doc, item)]))
    if (doc.type === 'sequence') {
      layoutSequence(doc, sizes)
      return
    }
    if (doc.type === 'mindmap') {
      layoutMindmap(doc, sizes)
      return
    }
    if (doc.relations.length) {
      layoutRelationGraph(doc, sizes)
      return
    }
    layoutGrid(doc, sizes)
  }

  function snapshot(doc) {
    if (!doc) return null
    return {
      nodes: doc.items.map((item) => ({
        id: item.id,
        type: item.kind,
        label: item.label,
        x: item.x,
        y: item.y,
      })),
      edges: doc.relations.map((relation) => ({
        id: relation.id,
        from: relation.from,
        to: relation.to,
        label: relation.label,
        ...(relation.visual ? { visual: true, arrow: relation.fields.arrow || '-->' } : {}),
        ...(Number(relation.fields.bend) ? { bend: Number(relation.fields.bend) } : {}),
      })),
    }
  }

  function applyEdgeBends(doc, edges) {
    if (!doc || !Array.isArray(edges)) return 0
    let applied = 0
    for (const edge of edges) {
      if (!edge || !Number.isFinite(Number(edge.bend)) || !Number(edge.bend)) continue
      const relation = doc.relations.find((entry) => (edge.id && entry.id === edge.id)
        || (!edge.id && entry.from === edge.from && entry.to === edge.to && !entry.derived))
      if (!relation || relation.fields.bend !== undefined) continue
      relation.fields.bend = clamp(Number(edge.bend), -240, 240)
      applied += 1
    }
    return applied
  }

  function applyVisualRelations(doc, edges) {
    if (!doc || !Array.isArray(edges) || relationKindFor(doc) !== 'visual') return 0
    const items = new Set(doc.items.map((item) => item.id))
    const restoredIds = new Set()
    let added = 0
    for (const edge of edges) {
      if (!edge || !edge.visual) continue
      const from = String(edge.from ?? '')
      const to = String(edge.to ?? '')
      const id = String(edge.id ?? '')
      if (!items.has(from) || !items.has(to) || from === to) continue
      if (id && restoredIds.has(id)) continue
      if (id && doc.relations.some((relation) => relation.id === id)) continue
      restoredIds.add(id)
      addRelationObject(doc, {
        id: id || nextRelationId(doc, 'visRel'),
        kind: 'visual',
        from,
        to,
        label: cleanLabel(edge.label),
        visual: true,
        fields: { arrow: VISUAL_ARROWS.includes(edge.arrow) ? edge.arrow : '-->' },
      })
      const created = doc.relations[doc.relations.length - 1]
      if (Number.isFinite(Number(edge.bend)) && Number(edge.bend)) {
        created.fields.bend = clamp(Number(edge.bend), -240, 240)
      }
      added += 1
    }
    return added
  }

  function applyPositions(doc, graph) {
    if (!doc || !graph || !Array.isArray(graph.nodes)) return 0
    let applied = 0
    const byId = new Map(graph.nodes.map((node) => [String(node.id), node]))
    const byLabel = new Map(graph.nodes.map((node) => [cleanLabel(node.label), node]))
    for (const item of doc.items) {
      const saved = byId.get(item.id) || byLabel.get(item.label)
      if (!saved) continue
      const x = Number(saved.x)
      const y = Number(saved.y)
      if (Number.isFinite(x)) item.x = clamp(x, 0, 900)
      if (Number.isFinite(y)) item.y = clamp(y, 0, 600)
      applied += 1
    }
    return applied
  }

  function pieChartData(doc) {
    if (!doc || doc.type !== 'pie') return null
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const slices = doc.items
      .filter((item) => item.kind === 'slice')
      .map((item) => ({
        id: item.id,
        label: cleanLabel(item.fields?.label ?? item.label) || item.id,
        value: Math.max(0, Number(item.fields?.value) || 0),
      }))
    const total = slices.reduce((sum, slice) => sum + slice.value, 0)
    for (const slice of slices) {
      slice.fraction = total > 0 ? slice.value / total : 0
    }
    const showData = doc.entries.some(
      (entry) => !entry.deleted && /^pie\b.*\bshowData\b/i.test(entry.raw.trim()),
    )
    return {
      titleId: titleItem?.id || '',
      title: cleanLabel(titleItem?.fields?.text || titleItem?.label || ''),
      showData,
      slices,
      total,
    }
  }

  function parseGanttDateMs(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/.exec(String(value ?? '').trim())
    if (!match) return NaN
    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const hour = Number(match[4] || 0)
    const minute = Number(match[5] || 0)
    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return NaN
    return Date.UTC(year, month - 1, day, hour, minute)
  }

  function ganttDurationMs(value) {
    const match = /^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|M)$/.exec(String(value ?? '').trim())
    if (!match) return NaN
    const amount = Number(match[1])
    const units = {
      ms: 1,
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
      w: 7 * 24 * 60 * 60 * 1000,
      M: 30 * 24 * 60 * 60 * 1000,
    }
    return amount * units[match[2]]
  }

  function ganttDateLabel(ms) {
    const date = new Date(ms)
    const pad = (value) => String(value).padStart(2, '0')
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
  }

  function ganttTaskSpec(meta, fallbackIndex) {
    const tokens = String(meta || '')
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean)
    const flags = { done: false, active: false, crit: false, milestone: false }
    let afterRefs = []
    let startRaw = ''
    let durationRaw = ''
    let taskKey = ''
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index]
      const lower = token.toLowerCase()
      if (lower in flags) {
        flags[lower] = true
        continue
      }
      if (lower.startsWith('after')) {
        afterRefs = token.replace(/^after\s+/i, '').trim().split(/\s+/).filter(Boolean)
        while (index + 1 < tokens.length) {
          const next = tokens[index + 1]
          const nextLower = next.toLowerCase()
          if (nextLower in flags || Number.isFinite(ganttDurationMs(next)) || Number.isFinite(parseGanttDateMs(next))) break
          afterRefs.push(next)
          index += 1
        }
        continue
      }
      if (Number.isFinite(ganttDurationMs(token))) {
        if (!durationRaw) durationRaw = token
        continue
      }
      if (Number.isFinite(parseGanttDateMs(token))) {
        if (!startRaw) startRaw = token
        continue
      }
      if (!taskKey) taskKey = token
    }
    return {
      ...flags,
      afterRefs,
      startRaw,
      durationMs: flags.milestone
        ? 0
        : (Number.isFinite(ganttDurationMs(durationRaw)) ? ganttDurationMs(durationRaw) : ganttDurationMs('1d')),
      taskKey: taskKey || `task${fallbackIndex}`,
    }
  }

  function ganttChartData(doc) {
    if (!doc || doc.type !== 'gantt') return null
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const dateFormatLine = doc.entries.find(
      (entry) => !entry.deleted && /^\s*dateFormat\s+/i.test(entry.raw),
    )
    const dateFormat = dateFormatLine ? dateFormatLine.raw.trim().replace(/^dateFormat\s+/i, '') : 'YYYY-MM-DD'
    const sections = doc.items.filter((item) => item.kind === 'section')
    const tasks = doc.items.filter((item) => item.kind === 'task')
    const dayMs = 24 * 60 * 60 * 1000
    const fallbackBase = Date.UTC(2026, 0, 1)
    const firstExplicit = tasks
      .map((task) => parseGanttDateMs(ganttTaskSpec(task.fields?.meta, 0).startRaw))
      .find((ms) => Number.isFinite(ms))
    let cursorMs = Number.isFinite(firstExplicit) ? firstExplicit : fallbackBase
    const endByKey = new Map()
    const scheduled = new Map()
    tasks.forEach((task, index) => {
      const spec = ganttTaskSpec(task.fields?.meta, index + 1)
      let startMs = cursorMs
      if (spec.afterRefs.length) {
        const refs = spec.afterRefs.map((ref) => endByKey.get(ref)).filter(Number.isFinite)
        if (refs.length) startMs = Math.max(...refs)
      } else {
        const explicit = parseGanttDateMs(spec.startRaw)
        if (Number.isFinite(explicit)) startMs = explicit
      }
      const endMs = spec.milestone ? startMs : startMs + Math.max(spec.durationMs, 60 * 60 * 1000)
      cursorMs = Math.max(cursorMs, endMs)
      endByKey.set(spec.taskKey, endMs)
      endByKey.set(task.id, endMs)
      scheduled.set(task.id, { ...spec, startMs, endMs })
    })

    const rows = []
    const knownSectionIds = new Set(sections.map((section) => section.id))
    const looseTasks = tasks.filter((task) => !knownSectionIds.has(task.fields?.sectionId))
    const orderedSections = [...sections]
    if (!sections.length || looseTasks.length) orderedSections.push({ id: '', label: '', kind: 'virtual' })
    for (const section of orderedSections) {
      const sectionTasks = tasks.filter((task) =>
        section.id ? task.fields?.sectionId === section.id : !knownSectionIds.has(task.fields?.sectionId),
      )
      if (section.id) rows.push({ type: 'section', id: section.id, label: cleanLabel(section.fields?.label || section.label) })
      for (const task of sectionTasks) {
        const info = scheduled.get(task.id)
        rows.push({
          type: 'task',
          id: task.id,
          label: cleanLabel(task.fields?.label || task.label),
          sectionId: section.id || '',
          meta: task.fields?.meta || '',
          done: info.done,
          active: info.active,
          crit: info.crit,
          milestone: info.milestone,
          startMs: info.startMs,
          endMs: info.endMs,
          startText: ganttDateLabel(info.startMs),
          endText: ganttDateLabel(info.endMs),
        })
      }
    }
    const taskRows = rows.filter((row) => row.type === 'task')
    let minTime = taskRows.length ? Math.min(...taskRows.map((row) => row.startMs)) : fallbackBase
    let maxTime = taskRows.length ? Math.max(...taskRows.map((row) => row.endMs)) : fallbackBase + 7 * dayMs
    if (maxTime - minTime < dayMs) maxTime = minTime + dayMs
    const padding = (maxTime - minTime) * 0.04
    minTime -= padding
    maxTime += padding
    const span = maxTime - minTime
    const rawStep = span / 6
    const steps = [
      60 * 60 * 1000,
      6 * 60 * 60 * 1000,
      dayMs,
      2 * dayMs,
      7 * dayMs,
      14 * dayMs,
      30 * dayMs,
      90 * dayMs,
      180 * dayMs,
      365 * dayMs,
    ]
    const step = steps.find((candidate) => candidate >= rawStep) || 365 * dayMs
    const ticks = []
    const firstTick = Math.ceil(minTime / step) * step
    for (let ms = firstTick; ms <= maxTime && ticks.length < 12; ms += step) {
      ticks.push({
        ms,
        label: span < 3 * dayMs
          ? `${ganttDateLabel(ms).slice(5)} ${new Date(ms).toISOString().slice(11, 16)}`
          : ganttDateLabel(ms),
      })
    }
    return {
      titleId: titleItem?.id || '',
      title: cleanLabel(titleItem?.fields?.text || titleItem?.label || ''),
      dateFormat,
      rows,
      minTime,
      maxTime,
      ticks,
    }
  }

  function timelineChartData(doc) {
    if (!doc || doc.type !== 'timeline') return null
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const periods = doc.items
      .filter((item) => item.kind === 'period')
      .map((item) => ({
        id: item.id,
        label: cleanLabel(item.fields?.label || item.label) || item.id,
        events: String(item.fields?.events || '')
          .split('\n')
          .map((event) => cleanLabel(event))
          .filter(Boolean),
      }))
    return {
      titleId: titleItem?.id || '',
      title: cleanLabel(titleItem?.fields?.text || titleItem?.label || ''),
      periods,
    }
  }

  function journeyChartData(doc) {
    if (!doc || doc.type !== 'journey') return null
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const sectionItems = doc.items.filter((item) => item.kind === 'section')
    const sectionById = new Map(sectionItems.map((item) => [item.id, item]))
    const tasks = doc.items.filter((item) => item.kind === 'task')
    const bands = []
    const bandForKey = new Map()
    const getBand = (sectionId, fallbackLabel) => {
      const key = sectionId || `__loose__${fallbackLabel || ''}`
      if (bandForKey.has(key)) return bandForKey.get(key)
      const item = sectionById.get(sectionId)
      const band = {
        id: item?.id || '',
        label: cleanLabel(item?.fields?.label || item?.label || fallbackLabel || '—'),
        tasks: [],
      }
      bandForKey.set(key, band)
      bands.push(band)
      return band
    }
    for (const item of sectionItems) getBand(item.id, '')
    for (const task of tasks) {
      getBand(task.fields?.sectionId || '', '').tasks.push({
        id: task.id,
        label: cleanLabel(task.fields?.label || task.label) || task.id,
        score: clamp(Number(task.fields?.score) || 0, 0, 5),
        actors: String(task.fields?.actors || '').trim(),
      })
    }
    const left = 108
    const width = 756
    const totalWeight = bands.reduce((sum, band) => sum + Math.max(1, band.tasks.length), 0) || 1
    let cursorX = left
    for (const band of bands) {
      const bandWidth = (Math.max(1, band.tasks.length) / totalWeight) * width
      band.x0 = cursorX
      band.x1 = cursorX + bandWidth
      const count = band.tasks.length
      band.tasks.forEach((task, index) => {
        task.x = count ? band.x0 + ((index + 0.5) / count) * bandWidth : (band.x0 + band.x1) / 2
      })
      cursorX += bandWidth
    }
    return {
      titleId: titleItem?.id || '',
      title: cleanLabel(titleItem?.fields?.text || titleItem?.label || ''),
      bands,
      tasks: bands.flatMap((band) => band.tasks),
    }
  }

  function gitGraphData(doc) {
    if (!doc || doc.type !== 'git') return null
    const laneNames = []
    const ensureLane = (name) => {
      const clean = cleanLabel(name)
      if (clean && !laneNames.includes(clean)) laneNames.push(clean)
      return clean
    }
    let current = 'main'
    for (const item of doc.items) {
      if (item.kind === 'commit') {
        ensureLane(current)
      } else if (item.kind === 'branch') {
        ensureLane(item.fields?.name)
      } else if (item.kind === 'checkout') {
        current = ensureLane(item.fields?.name) || current
      } else if (item.kind === 'merge') {
        ensureLane(current)
        ensureLane(item.fields?.name)
      }
    }
    if (!laneNames.length) laneNames.push('main')
    const laneIndex = new Map(laneNames.map((name, index) => [name, index]))
    const laneGap = laneNames.length > 1 ? Math.min(118, 360 / (laneNames.length - 1)) : 0
    const laneY = (lane) => 128 + (laneIndex.get(lane) || 0) * laneGap
    const count = Math.max(1, doc.items.length)
    const gapX = Math.min(118, 756 / count)
    const originX = count === 1 ? 450 : 450 - ((count - 1) * gapX) / 2
    const nodes = new Map()
    const nodeList = []
    let currentBranch = 'main'
    doc.items.forEach((item, index) => {
      if (item.kind === 'checkout') currentBranch = cleanLabel(item.fields?.name) || currentBranch
      const lane = item.kind === 'branch' || item.kind === 'checkout'
        ? cleanLabel(item.fields?.name) || currentBranch
        : currentBranch
      const resolvedLane = laneIndex.has(lane) ? lane : laneNames[0]
      const x = originX + index * gapX
      const y = laneY(resolvedLane)
      const options = String(item.fields?.options || '')
      const tag = /\btag\s*:\s*"([^"]*)"/.exec(options)?.[1] || ''
      const node = {
        id: item.id,
        kind: item.kind,
        label: cleanLabel(item.label || item.fields?.name || item.id),
        lane: resolvedLane,
        laneIndex: laneIndex.get(resolvedLane) || 0,
        x,
        y,
        tag,
      }
      nodes.set(item.id, node)
      nodeList.push(node)
    })
    const links = []
    for (const relation of doc.relations) {
      if (!relation.derived) continue
      const from = nodes.get(relation.from)
      const to = nodes.get(relation.to)
      if (from && to && (from.kind === 'commit' || from.kind === 'merge') && (to.kind === 'commit' || to.kind === 'merge')) {
        links.push({ from: from.id, to: to.id, laneIndex: to.laneIndex, kind: relation.kind })
      }
    }
    return {
      lanes: laneNames.map((name, index) => ({ name, index, y: laneY(name) })),
      nodes: nodeList,
      links,
    }
  }

  function sequenceChartData(doc) {
    if (!doc || doc.type !== 'sequence') return null
    const participants = doc.items.filter((item) => ['participant', 'actor'].includes(item.kind))
    const notes = new Map(doc.items.filter((item) => item.kind === 'note').map((item) => [item.id, item]))
    const messages = new Map(
      doc.relations.filter((relation) => relation.kind === 'message').map((relation) => [relation.id, relation]),
    )
    const flow = []
    const seen = new Set()
    const pushMessage = (relation) => {
      flow.push({
        type: 'message',
        id: relation.id,
        from: relation.from,
        to: relation.to,
        label: relation.label || '',
        arrow: relation.fields?.arrow || '->>',
        activation: relation.fields?.activation || '',
      })
    }
    for (const entry of doc.entries) {
      if (entry.deleted) continue
      for (const relationId of entry.relationIds || []) {
        if (seen.has(relationId) || !messages.has(relationId)) continue
        seen.add(relationId)
        pushMessage(messages.get(relationId))
      }
      for (const itemId of entry.itemIds || []) {
        if (seen.has(itemId) || !notes.has(itemId)) continue
        seen.add(itemId)
        const note = notes.get(itemId)
        flow.push({
          type: 'note',
          id: note.id,
          position: note.fields?.position || 'over',
          targets: note.fields?.targets || '',
          text: note.fields?.text || note.label || '',
        })
      }
    }
    for (const [id, relation] of messages) {
      if (!seen.has(id)) pushMessage(relation)
    }
    return { participants, flow }
  }

  const PARSERS = {
    flowchart: parseFlowchart,
    sequence: parseSequence,
    class: parseClass,
    er: parseEr,
    state: parseState,
    mindmap: parseMindmap,
    gantt: parseGantt,
    pie: parsePie,
    git: parseGit,
    timeline: parseTimeline,
    journey: parseJourney,
    quadrant: parseQuadrant,
    xychart: parseXychart,
  }

  function parse(source) {
    const type = detectType(source)
    const parser = PARSERS[type]
    return parser ? parser(source) : null
  }

  root.MermaidBuilder = {
    parse,
    serialize,
    detectType,
    palette,
    visualArrows: VISUAL_ARROWS,
    quadrantStage: QUADRANT_STAGE,
    addItem,
    updateItem,
    itemById,
    relationById,
    addRelation,
    updateRelation,
    removeItem,
    removeRelation,
    fieldsForItem,
    fieldsForRelation,
    itemDetails,
    xychartData,
    pieChartData,
    ganttChartData,
    timelineChartData,
    journeyChartData,
    gitGraphData,
    sequenceChartData,
    formatXychartValues,
    formatXyNumber,
    canConnectFrom,
    relationKindFor,
    layout,
    freePosition,
    snapshot,
    applyPositions,
    applyVisualRelations,
    applyEdgeBends,
  }
})(typeof window !== 'undefined' ? window : globalThis)
