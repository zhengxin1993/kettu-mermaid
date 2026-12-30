// @ts-check
/// <reference types="@kettuai/plugin-api" />

const KEYS = {
  library: 'library',
  active: 'active',
  diagram: 'diagram:',
  workspace: 'workspace',
  fileName: 'fileName',
}

const MAX_DIAGRAMS = 100
const MAX_TITLE = 120
const MAX_SOURCE = 300_000
const MAX_ANNOTATIONS = 100
const MAX_ANNOTATION_TEXT = 500
const MAX_ANNOTATION_REPLIES = 50
const MAX_ANNOTATION_TARGETS = 24
const MAX_GRAPH_NODES = 200
const MAX_GRAPH_EDGES = 400
const MAX_GRAPH_LABEL = 120
const DEFAULT_FILE_NAME = 'diagram.mmd'
const WORKSPACE_META_PREFIX = '%% kettu-mermaid-meta '
const WORKSPACE_EXTENSIONS = new Set(['.mmd', '.mermaid'])
const REVIEW_LINE_RE = /^\s*%%\s*@review\b(.*)$/i
const REPLY_LINE_RE = /^\s*%%\s*@reply\b(.*)$/i
const EVOLVE_DIR_NAME = '.evolve'
const PROPOSAL_META_FILE = 'proposal.yml'
const LIFECYCLE_RECORD_FILE = '.lifecycle.json'
const PROPOSAL_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const PROPOSAL_STRATEGIES = new Set(['localize', 'model-shift', 'refine-and-shift'])
const PROPOSAL_VERDICTS = new Set(['pending', 'keep', 'cut', 'discuss'])
const MAX_PROPOSALS = 30
const MAX_PROPOSAL_FILES = 200

const NODE_TYPES = new Set([
  'start',
  'end',
  'process',
  'rounded',
  'stadium',
  'decision',
  'input',
  'database',
  'circle',
  'subroutine',
  'hexagon',
  'participant',
  'actor',
  'note',
  'class',
  'entity',
  'state',
  'terminal',
  'mindNode',
  'title',
  'section',
  'task',
  'slice',
  'commit',
  'branch',
  'checkout',
  'merge',
  'period',
  'xaxis',
  'yaxis',
  'quadrant',
  'point',
  'bar',
  'line',
])
const NOTE_COLORS = new Set(['yellow', 'blue', 'green', 'pink', 'purple', 'cyan', 'red'])
const NOTE_KINDS = new Set([
  'proposal',
  'impl',
  'question',
  'design',
  'commonality',
  'accidental',
  'drift',
])
const NOTE_STATUSES = new Set(['open', 'resolved'])
/** @type {Record<string, string>} */
const KIND_COLORS = {
  proposal: 'green',
  impl: 'cyan',
  question: 'blue',
  design: 'yellow',
  commonality: 'purple',
  accidental: 'pink',
  drift: 'red',
}
/** @type {Record<string, string>} */
const KIND_ALIASES = {
  proposal: 'proposal', intent: 'proposal', rationale: 'proposal', tradeoff: 'proposal',
  decision: 'proposal', change: 'proposal', 'design-intent': 'proposal',
  impl: 'impl', todo: 'impl', 'pending-impl': 'impl', implement: 'impl',
  'code-todo': 'impl', handoff: 'impl',
  drift: 'drift', mismatch: 'drift', bug: 'drift', 'code-drift': 'drift',
  blocker: 'drift', 'impl-blocker': 'drift',
  commonality: 'commonality', duplicate: 'commonality', duplication: 'commonality',
  reuse: 'commonality', abstract: 'commonality',
  accidental: 'accidental', bloat: 'accidental', overdesign: 'accidental',
  'over-abstraction': 'accidental', shallow: 'accidental', wrapper: 'accidental',
  shuffling: 'accidental', 'complexity-shift': 'accidental',
  question: 'question', note: 'question', ask: 'question',
  design: 'design', warning: 'design', suggestion: 'design',
}
const COLOR_KINDS = {
  yellow: 'design',
  blue: 'question',
  green: 'proposal',
  pink: 'accidental',
  purple: 'commonality',
  cyan: 'impl',
  red: 'drift',
}

const STARTER_SOURCE = `flowchart LR
  A["提出想法"] --> B{"选择图表"}
  B -->|流程| C["流程图"]
  B -->|时序| D["时序图"]
  C --> E["实时预览"]
  D --> E`

/** @type {Record<'en' | 'zh-CN', Record<string, string>>} */
const TEXT = {
  en: {
    starterTitle: 'Welcome to Mermaid',
    untitled: 'Untitled diagram',
    fileTitle: 'Mermaid file',
    codeTitle: 'Mermaid code block',
    fileNote: 'This is a read-only file preview. Import it to make an editable copy in Mermaid Studio; the original file is not changed.',
    codeNote: 'This is a read-only Mermaid code block. Import it to continue editing in Mermaid Studio.',
    noDiagrams: 'No diagrams yet',
    noDiagramsNote: 'Create one from a template, or open a .mmd/.mermaid file to edit it.',
    fallbackNote: 'This client shows the diagram source instead of the custom page.',
    fallbackStudioNote: 'Open Mermaid from the side panel on desktop or web to edit and preview diagrams.',
    cutNote: 'The file is long; only the beginning is shown here.',
    missing: 'That diagram no longer exists.',
    badMessage: 'The page sent an unknown request.',
    tooMany: 'The library already has 100 diagrams.',
    tooLong: 'The Mermaid source is too long to save.',
    badId: 'The diagram id is invalid.',
    workspaceMissing: 'Choose a workspace first.',
    workspaceNotFound: 'That workspace is no longer available.',
    badFileName: 'Enter a .mmd or .mermaid file name inside the workspace.',
    fileNotFound: 'That file does not exist in the workspace yet.',
    badProposalId: 'Enter a valid proposal id (letters, digits, dot, underscore or hyphen).',
    badMutation: 'The review mutation is invalid.',
    proposalMissing: 'That evolution proposal no longer exists.',
    proposalExists: 'An evolution proposal with this id already exists.',
    proposalTooMany: 'Too many evolution proposals in this workspace.',
    proposalConflict: 'This proposal target already exists; choose another id or path.',
  },
  'zh-CN': {
    starterTitle: '欢迎使用 Mermaid',
    untitled: '未命名图表',
    fileTitle: 'Mermaid 文件',
    codeTitle: 'Mermaid 代码块',
    fileNote: '这是只读文件预览。导入后会在 Mermaid 绘图中创建可编辑副本，不会修改原文件。',
    codeNote: '这是只读的 Mermaid 代码块。导入后可以继续在 Mermaid 绘图中编辑。',
    noDiagrams: '还没有图表',
    noDiagramsNote: '可以新建，或选择一个模板；也可以选中 .mmd/.mermaid 文件直接编辑。',
    fallbackNote: '当前客户端只能显示 Mermaid 源码，无法显示自定义页面。',
    fallbackStudioNote: '请在桌面端或网页端从右侧面板的插件标签打开 Mermaid 绘图，以编辑和预览图表。',
    cutNote: '文件较长，这里只显示了开头部分。',
    missing: '这张图表已经不存在了。',
    badMessage: '页面发送了未知请求。',
    tooMany: '绘图库最多保存 100 张图表。',
    tooLong: 'Mermaid 源码太长，无法保存。',
    badId: '图表 id 无效。',
    workspaceMissing: '请先选择工作区。',
    workspaceNotFound: '这个工作区已经不可用了。',
    badFileName: '请输入工作区内的 .mmd 或 .mermaid 文件名。',
    fileNotFound: '工作区里还没有这个文件。',
    badProposalId: '演进方案 id 只能包含字母、数字、点、下划线或连字符。',
    badMutation: '批注变更请求无效。',
    proposalMissing: '这个演进方案已不存在。',
    proposalExists: '已存在同名的演进方案。',
    proposalTooMany: '这个工作区的演进方案太多了。',
    proposalConflict: '这个方案路径已存在，请换一个 id 或文件路径。',
  },
}

/** @param {string} locale */
function words(locale) {
  const table = locale === 'zh-CN' ? TEXT['zh-CN'] : TEXT.en
  return (/** @type {string} */ key, /** @type {Record<string, string | number>} */ values = {}) =>
    String(table[key] ?? TEXT.en[key] ?? key).replace(/\{(\w+)\}/g, (_all, name) => String(values[name] ?? ''))
}

/** @param {unknown} error */
const reason = (error) => String(/** @type {any} */ (error)?.message ?? error)

/** @param {unknown} value */
function cleanId(value) {
  const id = String(value ?? '').trim()
  return /^[a-f0-9]{8,64}$/i.test(id) ? id : null
}

/** @param {unknown} value @param {string} fallback */
function cleanTitle(value, fallback) {
  const title = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE)
  return title || fallback
}

/** @param {unknown} value @param {ReturnType<typeof words>} say */
function sourceOf(value, say) {
  const source = typeof value === 'string' ? value : ''
  if (source.length > MAX_SOURCE) throw new Error(say('tooLong'))
  return source
}

/** @param {unknown} value @param {number} min @param {number} max */
function clampNumber(value, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return min
  return Math.min(max, Math.max(min, number))
}

/** @param {unknown} value */
function cleanNodeId(value) {
  const id = String(value ?? '').trim()
  return /^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(id) ? id : null
}

/** @param {unknown} value */
function cleanAnnotationTarget(value) {
  const raw = String(value ?? '').trim().replace(/^@+/, '')
  if (!raw || raw.toLowerCase() === 'diagram') return null
  return /^[#A-Za-z0-9_.:-]{1,64}$/.test(raw) ? raw : null
}

/** @param {unknown} value @param {string} fallback */
function cleanAnnotationAuthor(value, fallback) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 40) || fallback
}

/** @param {unknown} value @param {number} fallback */
function cleanTimestamp(value, fallback) {
  const timestamp = Number(value)
  return Number.isFinite(timestamp) && timestamp > 0 ? timestamp : fallback
}

/** @param {unknown} value */
function cleanAnnotations(value) {
  if (!Array.isArray(value)) return []
  /** @type {{
   * id: string,
   * text: string,
   * x: number,
   * y: number,
   * color: string,
   * kind: string,
   * status: string,
   * targets: string[],
   * author: string,
   * replies: { id: string, author: string, text: string, createdAt: number }[],
   * createdAt: number,
   * updatedAt: number
   * }[]} */
  const annotations = []
  const seen = new Set()
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = /** @type {any} */ (item)
    const text = String(raw.text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_ANNOTATION_TEXT)
    if (!text) continue
    let id = String(raw.id ?? '').trim().slice(0, 64) || `note-${annotations.length + 1}`
    while (seen.has(id)) id = `${id.slice(0, 58)}-${annotations.length + 1}`
    seen.add(id)
    const rawColor = String(raw.color ?? '')
    const rawKind = String(raw.kind ?? '')
    const kind = NOTE_KINDS.has(rawKind)
      ? rawKind
      : COLOR_KINDS[/** @type {keyof typeof COLOR_KINDS} */ (rawColor)] ?? 'design'
    const color = NOTE_COLORS.has(rawColor)
      ? rawColor
      : KIND_COLORS[/** @type {keyof typeof KIND_COLORS} */ (kind)] ?? 'yellow'
    /** @type {string[]} */
    const targets = []
    /** @type {Set<string>} */
    const targetSeen = new Set()
    if (Array.isArray(raw.targets)) {
      for (const target of raw.targets) {
        const cleanedTarget = cleanAnnotationTarget(target)
        if (!cleanedTarget || targetSeen.has(cleanedTarget)) continue
        targetSeen.add(cleanedTarget)
        targets.push(cleanedTarget)
        if (targets.length >= MAX_ANNOTATION_TARGETS) break
      }
    }
    /** @type {{ id: string, author: string, text: string, createdAt: number }[]} */
    const replies = []
    /** @type {Set<string>} */
    const replySeen = new Set()
    if (Array.isArray(raw.replies)) {
      for (const reply of raw.replies) {
        if (!reply || typeof reply !== 'object') continue
        const replyRaw = /** @type {any} */ (reply)
        const replyText = String(replyRaw.text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_ANNOTATION_TEXT)
        if (!replyText) continue
        /** @type {string} */
        let replyId = String(replyRaw.id ?? '').trim().slice(0, 64) || `reply-${replies.length + 1}`
        while (replySeen.has(replyId)) replyId = `${replyId.slice(0, 56)}-${replies.length + 1}`
        replySeen.add(replyId)
        replies.push({
          id: replyId,
          author: cleanAnnotationAuthor(replyRaw.author, 'human'),
          text: replyText,
          createdAt: cleanTimestamp(replyRaw.createdAt, Date.now()),
        })
        if (replies.length >= MAX_ANNOTATION_REPLIES) break
      }
    }
    const rawStatus = String(raw.status ?? 'open')
    const createdAt = cleanTimestamp(raw.createdAt, Date.now())
    annotations.push({
      id,
      text,
      x: clampNumber(raw.x, 0, 1),
      y: clampNumber(raw.y, 0, 1),
      color,
      kind,
      status: NOTE_STATUSES.has(rawStatus) ? rawStatus : 'open',
      targets,
      author: cleanAnnotationAuthor(raw.author, 'human'),
      replies,
      createdAt,
      updatedAt: cleanTimestamp(raw.updatedAt, createdAt),
    })
    if (annotations.length >= MAX_ANNOTATIONS) break
  }
  return annotations
}

/** @param {unknown} value */
function cleanGraph(value) {
  if (!value || typeof value !== 'object') return null
  const raw = /** @type {any} */ (value)
  const sourceNodes = Array.isArray(raw.nodes) ? raw.nodes : []
  const sourceEdges = Array.isArray(raw.edges) ? raw.edges : []
  /** @type {{ id: string, type: string, label: string, x: number, y: number }[]} */
  const nodes = []
  const nodeIds = new Set()
  for (const item of sourceNodes) {
    if (!item || typeof item !== 'object') continue
    const node = /** @type {any} */ (item)
    const id = cleanNodeId(node.id)
    if (!id || nodeIds.has(id)) continue
    nodeIds.add(id)
    const type = String(node.type ?? 'process')
    nodes.push({
      id,
      type: NODE_TYPES.has(type) ? type : 'process',
      label: String(node.label ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_GRAPH_LABEL) || id,
      x: clampNumber(node.x, 0, 900),
      y: clampNumber(node.y, 0, 600),
    })
    if (nodes.length >= MAX_GRAPH_NODES) break
  }
  /** @type {{ id: string, from: string, to: string, label: string, visual?: boolean, arrow?: string, bend?: number }[]} */
  const edges = []
  const edgeIds = new Set()
  for (const item of sourceEdges) {
    if (!item || typeof item !== 'object') continue
    const edge = /** @type {any} */ (item)
    const from = cleanNodeId(edge.from)
    const to = cleanNodeId(edge.to)
    if (!from || !to || from === to || !nodeIds.has(from) || !nodeIds.has(to)) continue
    let id = String(edge.id ?? '').trim().slice(0, 64) || `edge-${edges.length + 1}`
    while (edgeIds.has(id)) id = `${id.slice(0, 58)}-${edges.length + 1}`
    edgeIds.add(id)
    edges.push({
      id,
      from,
      to,
      label: String(edge.label ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_GRAPH_LABEL),
      ...(edge.visual === true ? { visual: true } : {}),
      ...(typeof edge.arrow === 'string' && ['-->', '---', '-.->', '==>'].includes(edge.arrow) ? { arrow: edge.arrow } : {}),
      ...(Number.isFinite(Number(edge.bend)) && Number(edge.bend) ? { bend: Math.max(-240, Math.min(240, Number(edge.bend))) } : {}),
    })
    if (edges.length >= MAX_GRAPH_EDGES) break
  }
  if (nodes.length === 0 && edges.length === 0) return null
  return { nodes, edges }
}

async function readLibrary() {
  const raw = await kettu.call('storage.get', KEYS.library)
  /** @type {any[]} */
  const list = Array.isArray(raw) ? raw : []
  /** @type {{ id: string, title: string, updatedAt: number }[]} */
  const items = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const id = cleanId(item.id)
    if (!id) continue
    items.push({
      id,
      title: cleanTitle(item.title, 'Untitled'),
      updatedAt: Number(item.updatedAt) || 0,
    })
  }
  return items.slice(0, MAX_DIAGRAMS)
}

/** @param {{ id: string, title: string, updatedAt: number }[]} items */
async function writeLibrary(items) {
  await kettu.call('storage.set', KEYS.library, items.slice(0, MAX_DIAGRAMS))
}

/** @param {string} id */
async function readDiagram(id) {
  const raw = await kettu.call('storage.get', KEYS.diagram + id)
  if (!raw || typeof raw !== 'object') return null
  const data = /** @type {any} */ (raw)
  return {
    id: cleanId(data.id) ?? id,
    title: cleanTitle(data.title, 'Untitled'),
    source: typeof data.source === 'string' ? data.source : '',
    graph: cleanGraph(data.graph),
    annotations: cleanAnnotations(data.annotations),
    updatedAt: Number(data.updatedAt) || 0,
  }
}

/** @param {{ id: string, title: string, source: string, graph?: any, annotations?: any[], updatedAt: number }} diagram */
async function writeDiagram(diagram) {
  await kettu.call('storage.set', KEYS.diagram + diagram.id, diagram)
}

/** @param {unknown} value */
function cleanWorkspacePath(value) {
  let path = String(value ?? '').trim().replace(/\\/g, '/')
  path = path.replace(/^\.\/+/, '').replace(/\/+/g, '/')
  if (!path || path.endsWith('/') || path.startsWith('/') || /^[A-Za-z]:/.test(path)) return null
  const parts = path.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..')) return null
  const name = parts[parts.length - 1]
  const dot = name.lastIndexOf('.')
  if (dot <= 0) {
    path += '.mmd'
  } else if (!WORKSPACE_EXTENSIONS.has(name.slice(dot).toLowerCase())) {
    return null
  }
  if (path.length > 240) return null
  return { path, fileName: path.split('/').pop() ?? path }
}

/**
 * Canonical review protocol from arch-model:
 *   %% @review id=r1 author=human kind=design status=open targets=A,B | message
 *   %% @reply to=r1 author=ai:architect | reply
 * Only these comment lines are touched by review mutations; the diagram body stays intact.
 */
/** @param {unknown} raw */
function sanitizeReviewToken(raw) {
  return String(raw ?? '').replace(/[\r\n\t|]/g, ' ').replace(/\s+/g, ' ').trim()
}

/** @param {string} raw */
function parseReviewFields(raw) {
  const body = String(raw ?? '').trim()
  const pipe = body.indexOf('|')
  const meta = pipe >= 0 ? body.slice(0, pipe).trim() : body
  const message = pipe >= 0 ? body.slice(pipe + 1).trim() : ''
  const fields = new Map()
  const bare = []
  for (const token of meta.split(/\s+/).filter(Boolean)) {
    const eq = token.indexOf('=')
    if (eq > 0) fields.set(token.slice(0, eq).trim().toLowerCase(), token.slice(eq + 1).trim())
    else bare.push(token)
  }
  return { fields, bare, message }
}

/** @param {string} line @param {number} lineNumber */
function parseReviewLine(line, lineNumber) {
  const match = REVIEW_LINE_RE.exec(line)
  if (!match || !String(match[1] ?? '').trim()) return null
  const { fields, bare, message } = parseReviewFields(match[1])
  const rawTargets = fields.get('targets') ?? fields.get('target') ?? fields.get('nodes')
    ?? fields.get('node') ?? bare.find((token) => token.startsWith('@')) ?? 'diagram'
  const targets = []
  const seen = new Set()
  let wholeDiagram = false
  for (const item of rawTargets.split(',')) {
    const clean = String(item ?? '').trim().replace(/^@+/, '').replace(/[\r\n|]/g, '').trim()
    if (!clean || seen.has(clean)) continue
    if (clean.toLowerCase() === 'diagram') {
      wholeDiagram = true
      break
    }
    seen.add(clean)
    targets.push(clean)
    if (targets.length >= MAX_ANNOTATION_TARGETS) break
  }
  const kindRaw = String(fields.get('kind') ?? fields.get('type') ?? 'design').trim().toLowerCase()
  const statusRaw = String(fields.get('status') ?? 'open').trim().toLowerCase()
  const id = String(fields.get('id') ?? `line-${lineNumber}`).trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
  return {
    id: id || `line-${lineNumber}`,
    author: cleanAnnotationAuthor(fields.get('author') ?? 'ai', 'ai'),
    kind: KIND_ALIASES[kindRaw] ?? 'design',
    status: statusRaw === 'resolved' || statusRaw === 'done' || statusRaw === 'closed' ? 'resolved' : 'open',
    targets: wholeDiagram || targets.length === 0 ? ['diagram'] : targets,
    text: sanitizeReviewToken(message || bare.filter((token) => !token.startsWith('@')).join(' ')).slice(0, MAX_ANNOTATION_TEXT),
    line: lineNumber,
  }
}

/** @param {string} line */
function parseReplyLine(line) {
  const match = REPLY_LINE_RE.exec(line)
  if (!match || !String(match[1] ?? '').trim()) return null
  const { fields, bare, message } = parseReviewFields(match[1])
  const to = String(fields.get('to') ?? fields.get('id') ?? fields.get('parent') ?? bare[0] ?? '')
    .trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
  const text = sanitizeReviewToken(message || bare.slice(1).join(' ')).slice(0, MAX_ANNOTATION_TEXT)
  if (!to || !text) return null
  return { to, author: cleanAnnotationAuthor(fields.get('author') ?? 'human', 'human'), text }
}

/** @param {any} note */
function formatReviewLine(note) {
  const id = String(note.id ?? 'r1').trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'r1'
  const author = cleanAnnotationAuthor(note.author, 'human').replace(/[\s|=,]/g, '') || 'human'
  const kind = KIND_ALIASES[String(note.kind ?? 'design').trim().toLowerCase()] ?? 'design'
  const status = String(note.status ?? 'open') === 'resolved' ? 'resolved' : 'open'
  const targets = (Array.isArray(note.targets) && note.targets.length ? note.targets : ['diagram'])
    .map((/** @type {unknown} */ target) => String(target).trim().replace(/^@+/, '').replace(/[\r\n|,]/g, ''))
    .filter(Boolean).slice(0, MAX_ANNOTATION_TARGETS)
  return `%% @review id=${id} author=${author} kind=${kind} status=${status} targets=${(targets.length ? targets : ['diagram']).join(',')} | ${sanitizeReviewToken(note.text)}`
}

/** @param {any} reply */
function formatReplyLine(reply) {
  const to = String(reply.to ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'r1'
  const author = cleanAnnotationAuthor(reply.author, 'human').replace(/[\s|=,]/g, '') || 'human'
  return `%% @reply to=${to} author=${author} | ${sanitizeReviewToken(reply.text)}`
}

/** @param {string} source */
function isReviewCommentLine(source) {
  return REVIEW_LINE_RE.test(source) || REPLY_LINE_RE.test(source)
}

/** @param {string} source */
function countOpenReviewLines(source) {
  if (!String(source ?? '').includes('@review')) return 0
  return String(source).split(/\r?\n/).reduce((total, line, index) => {
    const parsed = parseReviewLine(line, index + 1)
    return total + (parsed && parsed.status === 'open' ? 1 : 0)
  }, 0)
}

/** @param {string} source */
function stripReviewLines(source) {
  const text = String(source ?? '')
  if (!text.includes('@review') && !text.includes('@reply')) return text.replace(/[ \t]*(\r?\n)*$/, '')
  const kept = text.split(/\r?\n/).filter((line) => !isReviewCommentLine(line))
  let end = kept.length
  while (end > 0 && !kept[end - 1].trim()) end -= 1
  return kept.slice(0, end).join('\n')
}

/** @param {string} source @param {any} mutation */
function applyReviewMutationToSource(source, mutation) {
  const eol = String(source ?? '').includes('\r\n') ? '\r\n' : '\n'
  const raw = String(source ?? '')
  if (!mutation || typeof mutation !== 'object') return { source: raw, changed: false }
  if (mutation.operation === 'add') {
    const input = mutation.input && typeof mutation.input === 'object' ? mutation.input : {}
    const text = sanitizeReviewToken(input.text ?? input.message).slice(0, MAX_ANNOTATION_TEXT)
    if (!text) return { source: raw, changed: false }
    const lines = raw.replace(/[ \t]*(\r?\n)*$/, '')
    const existing = lines.split(/\r?\n/)
      .map((line, index) => parseReviewLine(line, index + 1))
      .filter((item) => item !== null)
    const used = new Set(existing.map((item) => item.id))
    let max = 0
    for (const item of existing) {
      const match = /^r(\d+)$/i.exec(item.id)
      if (match) max = Math.max(max, Number(match[1]))
    }
    let candidate = String(input.id ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
    if (!candidate || used.has(candidate)) {
      candidate = `r${max + 1}`
      while (used.has(candidate)) candidate = `r${Number(candidate.slice(1)) + 1}`
    }
    const line = formatReviewLine({ ...input, id: candidate, status: 'open', text })
    const base = lines || ''
    const atEnd = existing.length > 0 && isReviewCommentLine(base.split(/\r?\n/).at(-1) ?? '')
    return {
      source: !base ? `${line}${eol}` : atEnd ? `${base}${eol}${line}${eol}` : `${base}${eol}${eol}${line}${eol}`,
      changed: true,
    }
  }
  if (mutation.operation === 'reply') {
    const input = mutation.input && typeof mutation.input === 'object' ? mutation.input : {}
    const text = sanitizeReviewToken(input.text ?? input.message).slice(0, MAX_ANNOTATION_TEXT)
    const id = String(mutation.annotationId ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
    if (!text || !id) return { source: raw, changed: false }
    const hadNewline = /\r?\n$/.test(raw)
    const split = raw.split(/\r?\n/)
    const lines = hadNewline && split.at(-1) === '' ? split.slice(0, -1) : split
    let found = -1
    let insertAfter = -1
    for (let index = 0; index < lines.length; index += 1) {
      const ann = parseReviewLine(lines[index], index + 1)
      if (ann && ann.id === id) {
        found = index
        insertAfter = index
        continue
      }
      if (found >= 0) {
        const reply = parseReplyLine(lines[index])
        if (reply && reply.to === id) insertAfter = index
      }
    }
    if (found < 0) return { source: raw, changed: false }
    lines.splice(insertAfter + 1, 0, formatReplyLine({ to: id, author: input.author ?? 'human', text }))
    return { source: `${lines.join(eol)}${eol}`, changed: true }
  }
  if (mutation.operation === 'set-status') {
    const id = String(mutation.annotationId ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
    const status = String(mutation.status ?? 'open') === 'resolved' ? 'resolved' : 'open'
    const lines = raw.split(/\r?\n/)
    let found = false
    for (let index = 0; index < lines.length; index += 1) {
      const parsed = parseReviewLine(lines[index], index + 1)
      if (parsed && parsed.id === id) {
        lines[index] = formatReviewLine({ ...parsed, status })
        found = true
        break
      }
    }
    return { source: found ? lines.join(eol) : raw, changed: found }
  }
  if (mutation.operation === 'delete' || mutation.operation === 'clear-resolved') {
    const id = mutation.operation === 'delete'
      ? String(mutation.annotationId ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
      : ''
    const resolved = new Set(raw.split(/\r?\n/)
      .map((line, index) => parseReviewLine(line, index + 1))
      .map((item) => item && item.status === 'resolved' ? item.id : null)
      .filter((id) => id !== null))
    const kept = []
    let found = false
    for (const line of raw.split(/\r?\n/)) {
      const ann = parseReviewLine(line, 1)
      if (ann && (mutation.operation === 'delete' ? ann.id === id : resolved.has(ann.id))) {
        found = true
        continue
      }
      const reply = parseReplyLine(line)
      if (reply && (mutation.operation === 'delete' ? reply.to === id : resolved.has(reply.to))) continue
      kept.push(line)
    }
    if (!found) return { source: raw, changed: false }
    let end = kept.length
    while (end > 0 && !kept[end - 1].trim()) end -= 1
    const result = kept.slice(0, end)
    return { source: result.length ? `${result.join(eol)}${eol}` : '', changed: true }
  }
  return { source: raw, changed: false }
}

/** @param {string} source @param {Record<string, unknown>} notePos */
function annotationsFromReviewLines(source, notePos = {}) {
  const byId = new Map()
  /** @type {any[]} */
  const list = []
  const lines = String(source ?? '').split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    const parsed = parseReviewLine(lines[index], index + 1)
    if (!parsed) continue
    if (byId.has(parsed.id)) continue
    const pos = notePos[parsed.id]
    const note = {
      id: parsed.id,
      text: parsed.text,
      x: clampNumber(Array.isArray(pos) ? pos[0] : 0.12 + ((list.length * 0.17) % 0.72), 0, 1),
      y: clampNumber(Array.isArray(pos) ? pos[1] : 0.12 + ((list.length * 0.23) % 0.68), 0, 1),
      color: KIND_COLORS[parsed.kind] ?? 'yellow',
      kind: parsed.kind,
      status: parsed.status,
      targets: parsed.targets,
      author: parsed.author,
      replies: [],
      createdAt: 0,
      updatedAt: 0,
    }
    byId.set(note.id, note)
    list.push(note)
    continue
  }
  for (let index = 0; index < lines.length; index += 1) {
    const reply = parseReplyLine(lines[index])
    if (!reply || !byId.has(reply.to)) continue
    byId.get(reply.to).replies.push({
      id: `${reply.to}-reply-${byId.get(reply.to).replies.length + 1}`,
      author: reply.author,
      text: reply.text,
      createdAt: 0,
    })
  }
  return list
}

/** @param {string} base @param {string} candidate */
function bodyLineDiff(base, candidate) {
  const left = stripReviewLines(base).split(/\r?\n/)
  const right = stripReviewLines(candidate).split(/\r?\n/)
  const leftSet = new Set(left.map((line) => line.trim()))
  const rightSet = new Set(right.map((line) => line.trim()))
  return {
    added: right.filter((line) => line.trim() && !leftSet.has(line.trim())).length,
    removed: left.filter((line) => line.trim() && !rightSet.has(line.trim())).length,
  }
}

/**
 * @param {string} source
 * @param {ReturnType<typeof cleanGraph>} graph
 * @param {ReturnType<typeof cleanAnnotations>} annotations
 */
function withWorkspaceMeta(source, graph, annotations) {
  const lines = String(source ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !line.startsWith(WORKSPACE_META_PREFIX))
  let cleaned = lines.join('\n').replace(/[ \t]*(\r?\n)*$/, '')
  if (!lines.some((line) => REVIEW_LINE_RE.test(line)) && annotations.length > 0) {
    const legacy = annotations.map((note) => {
      const line = formatReviewLine({ ...note, status: note.status === 'resolved' ? 'resolved' : 'open' })
      const replies = (Array.isArray(note.replies) ? note.replies : [])
        .map((reply) => formatReplyLine({ to: note.id, author: reply.author ?? 'human', text: reply.text }))
      return [line, ...replies].join('\n')
    })
    cleaned = cleaned ? `${cleaned}\n\n${legacy.join('\n')}\n` : `${legacy.join('\n')}\n`
  }
  /** @type {Record<string, unknown>} */
  const meta = {}
  if (graph && (graph.nodes.length > 0 || graph.edges.length > 0)) meta.graph = graph
  /** @type {Record<string, number[]>} */
  const notePos = {}
  for (const note of annotations) {
    if (note?.id && Number.isFinite(Number(note.x)) && Number.isFinite(Number(note.y))) {
      notePos[note.id] = [Math.round(Number(note.x) * 1000) / 1000, Math.round(Number(note.y) * 1000) / 1000]
    }
  }
  if (Object.keys(notePos).length > 0) meta.notePos = notePos
  if (Object.keys(meta).length === 0) return cleaned
  return `${cleaned}\n${WORKSPACE_META_PREFIX}${JSON.stringify(meta)}\n`
}

/** @param {unknown} value */
function splitWorkspaceMeta(value) {
  const lines = String(value ?? '').replace(/\r\n/g, '\n').split('\n')
  /** @type {ReturnType<typeof cleanGraph>} */
  let graph = null
  /** @type {ReturnType<typeof cleanAnnotations>} */
  let legacyAnnotations = []
  /** @type {Record<string, number[]>} */
  let notePos = {}
  const kept = []
  for (const line of lines) {
    if (!line.startsWith(WORKSPACE_META_PREFIX)) {
      kept.push(line)
      continue
    }
    try {
      const meta = JSON.parse(line.slice(WORKSPACE_META_PREFIX.length).trim())
      if (meta && typeof meta === 'object') {
        graph = cleanGraph(meta.graph) ?? graph
        if (Array.isArray(meta.annotations)) legacyAnnotations = cleanAnnotations(meta.annotations)
        if (meta.notePos && typeof meta.notePos === 'object' && !Array.isArray(meta.notePos)) {
          /** @type {Record<string, number[]>} */
          const positions = {}
          for (const [id, pos] of Object.entries(meta.notePos)) {
            if (Array.isArray(pos) && pos.length >= 2) {
              positions[id] = [clampNumber(pos[0], 0, 1), clampNumber(pos[1], 0, 1)]
            }
          }
          notePos = positions
        }
      }
    } catch {
      // Ignore metadata that another editor left malformed.
    }
  }
  const source = kept.join('\n').replace(/[ \t]*(\r?\n)*$/, '')
  const reviewAnnotations = annotationsFromReviewLines(source, notePos)
  const reviewIds = new Set(reviewAnnotations.map((note) => note.id))
  const annotations = [...reviewAnnotations, ...legacyAnnotations.filter((note) => !reviewIds.has(note.id))]
  return { source, graph, annotations, notePos }
}

/** @param {unknown} value */
function cleanProposalId(value) {
  const id = String(value ?? '').trim()
  return PROPOSAL_ID_RE.test(id) && id !== '.' && id !== '..' ? id : null
}

/** @param {unknown} value */
function cleanProposalPath(value) {
  let path = String(value ?? '').trim().replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/\/+/g, '/')
  if (!path || path.startsWith('/') || path.endsWith('/') || path.length > 240) return null
  if (path.split('/').some((part) => !part || part === '.' || part === '..')) return null
  if (path === PROPOSAL_META_FILE || path === LIFECYCLE_RECORD_FILE) return null
  const parts = path.split('/')
  if (parts[0] === EVOLVE_DIR_NAME || parts.some((part) => part === '.git' || part === 'node_modules')) return null
  const name = parts.at(-1) ?? ''
  const dot = name.lastIndexOf('.')
  if (dot <= 0) path += '.mmd'
  else if (!WORKSPACE_EXTENSIONS.has(name.slice(dot).toLowerCase())) return null
  return path
}

/** @param {string} id */
function proposalDir(id) {
  return `${EVOLVE_DIR_NAME}/${id}`
}

/** @param {string} id */
function proposalYamlPath(id) {
  return `${proposalDir(id)}/${PROPOSAL_META_FILE}`
}

/** @param {string} id */
function proposalLifecyclePath(id) {
  return `${proposalDir(id)}/${LIFECYCLE_RECORD_FILE}`
}

/** @param {unknown} value */
function quoteYaml(value) {
  const text = String(value ?? '')
  if (!text || /[\r\n:#\[\]{}&*!|>'"%@`]|^\s|\s$/.test(text)) return JSON.stringify(text)
  return text
}

/** @param {unknown} value */
function unquoteYaml(value) {
  const text = String(value ?? '').trim()
  if (!text || text === 'null' || text === '~') return ''
  const quoted = /^(['"])(.*)\1$/.exec(text)
  if (quoted) {
    return quoted[1] === '"'
      ? quoted[2].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      : quoted[2].replace(/''/g, "'")
  }
  return text
}

/** @param {unknown} value */
function cleanProposalStringList(value) {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.map((item) => String(item ?? '').trim()).filter(Boolean))).slice(0, 200)
}

/** @param {unknown} value */
function cleanEdgeDecisions(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const out = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = /** @type {any} */ (item)
    const id = String(raw.id ?? '').trim().slice(0, 80)
    const rule = String(raw.rule ?? '').trim().slice(0, 1000)
    const cost = String(raw.cost ?? '').trim().slice(0, 1000)
    const diagram = cleanProposalPath(raw.diagram)
    if (!id || !rule || !cost || !diagram || seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      diagram,
      targets: cleanProposalStringList(raw.targets).slice(0, 24),
      rule,
      cost,
      verdict: PROPOSAL_VERDICTS.has(raw.verdict) ? raw.verdict : 'pending',
    })
    if (out.length >= 100) break
  }
  return out
}

/** @param {string} id @param {any} raw */
function cleanProposalMetadata(id, raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const complexity = source.complexity && typeof source.complexity === 'object' ? source.complexity : {}
  return {
    id,
    title: String(source.title ?? '').trim().slice(0, MAX_TITLE) || id,
    status: source.status === 'approved' ? 'approved' : 'draft',
    strategy: PROPOSAL_STRATEGIES.has(source.strategy) ? source.strategy : 'model-shift',
    scope: cleanProposalStringList(source.scope),
    summary: String(source.summary ?? '').trim().slice(0, 2000),
    complexity: {
      eliminatedAccidental: cleanProposalStringList(complexity.eliminatedAccidental),
      localizedEssential: cleanProposalStringList(complexity.localizedEssential),
      newAbstractions: cleanProposalStringList(complexity.newAbstractions),
    },
    edgeDecisions: cleanEdgeDecisions(source.edgeDecisions),
    deletedDiagrams: cleanProposalStringList(source.deletedDiagrams)
      .map((item) => cleanProposalPath(item)).filter((item) => item !== null),
    files: cleanProposalStringList(source.files)
      .map((item) => cleanProposalPath(item)).filter((item) => item !== null),
  }
}

/** @param {string} raw */
function parseProposalYaml(raw) {
  const lines = String(raw ?? '').replace(/\r\n/g, '\n').split('\n')
  /** @type {Record<string, any>} */
  const root = {}
  /** @type {{ indent: number, value: any }[]} */
  const stack = [{ indent: -1, value: root }]
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (!line || !line.trim() || /^\s*#/.test(line)) continue
    const indent = (line.match(/^ */) ?? [''])[0].length
    const body = line.slice(indent)
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop()
    const parent = stack[stack.length - 1].value
    const listItem = /^-\s+(.*)$/.exec(body)
    if (listItem) {
      if (!Array.isArray(parent)) continue
      const rest = listItem[1].trim()
      const inline = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(rest)
      if (inline) {
        /** @type {Record<string, any>} */
        const obj = {}
        obj[inline[1]] = unquoteYaml(inline[2])
        parent.push(obj)
        stack.push({ indent, value: obj })
      } else {
        parent.push(unquoteYaml(rest))
      }
      continue
    }
    const pair = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(body)
    if (!pair || Array.isArray(parent)) continue
    const key = pair[1]
    const value = pair[2].trim()
    if (value === '' || value === '|' || value === '>') {
      const nextLine = lines.slice(index + 1)
        .find((candidate) => candidate.trim() && !/^\s*#/.test(candidate)) ?? ''
      const container = /^\s*-\s/.test(nextLine) && (nextLine.match(/^ */) ?? [''])[0].length > indent ? [] : {}
      parent[key] = container
      stack.push({ indent, value: container })
    } else {
      parent[key] = unquoteYaml(value)
    }
  }
  /** @param {unknown} value */
  const listOfMap = (value) => Array.isArray(value)
    ? value.filter((item) => item && typeof item === 'object')
    : []
  /** @param {unknown} value */
  const listOfString = (value) => Array.isArray(value)
    ? value.filter((item) => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim()).filter(Boolean)
    : []
  const complexity = root.complexity && typeof root.complexity === 'object' ? root.complexity : {}
  return cleanProposalMetadata('', {
    ...root,
    scope: listOfString(root.scope),
    complexity: {
      eliminatedAccidental: listOfString(complexity.eliminatedAccidental),
      localizedEssential: listOfString(complexity.localizedEssential),
      newAbstractions: listOfString(complexity.newAbstractions),
    },
    edgeDecisions: listOfMap(root.edgeDecisions).map((item) => ({
      ...item,
      targets: listOfString(item.targets),
    })),
    deletedDiagrams: listOfString(root.deletedDiagrams),
    files: listOfString(root.files),
  })
}

/** @param {any} metadata */
function formatProposalYaml(metadata) {
  const meta = cleanProposalMetadata(metadata?.id ?? '', metadata)
  const lines = [
    `title: ${quoteYaml(meta.title)}`,
    `status: ${meta.status}`,
    `strategy: ${meta.strategy}`,
    'scope:',
    ...(meta.scope.length ? meta.scope.map((item) => `  - ${quoteYaml(item)}`) : ['  []']),
    `summary: ${quoteYaml(meta.summary)}`,
    'complexity:',
    '  eliminatedAccidental:',
    ...(meta.complexity.eliminatedAccidental.length
      ? meta.complexity.eliminatedAccidental.map((item) => `    - ${quoteYaml(item)}`)
      : ['    []']),
    '  localizedEssential:',
    ...(meta.complexity.localizedEssential.length
      ? meta.complexity.localizedEssential.map((item) => `    - ${quoteYaml(item)}`)
      : ['    []']),
    '  newAbstractions:',
    ...(meta.complexity.newAbstractions.length
      ? meta.complexity.newAbstractions.map((item) => `    - ${quoteYaml(item)}`)
      : ['    []']),
    'edgeDecisions:',
  ]
  if (meta.edgeDecisions.length === 0) lines.push('  []')
  for (const edge of meta.edgeDecisions) {
    lines.push(`  - id: ${quoteYaml(edge.id)}`)
    lines.push(`    diagram: ${quoteYaml(edge.diagram)}`)
    lines.push('    targets:')
    lines.push(...(edge.targets.length
      ? edge.targets.map((target) => `      - ${quoteYaml(target)}`)
      : ['      []']))
    lines.push(`    rule: ${quoteYaml(edge.rule)}`)
    lines.push(`    cost: ${quoteYaml(edge.cost)}`)
    lines.push(`    verdict: ${edge.verdict}`)
  }
  lines.push('deletedDiagrams:')
  lines.push(...(meta.deletedDiagrams.length
    ? meta.deletedDiagrams.map((item) => `  - ${quoteYaml(item)}`)
    : ['  []']))
  return `${lines.join('\n')}\n`
}

/** @param {string} project @param {string} path */
async function readProjectFile(project, path) {
  const info = await kettu.call('files.stat', { project, path })
  if (!info || info.kind !== 'file') return null
  let offset = 0
  let version = ''
  let text = ''
  for (let guard = 0; guard < 10; guard += 1) {
    const part = await kettu.call('files.read', { project, path, offset, length: 200_000 })
    if (!version) version = part.version
    if (typeof part.text !== 'string') return null
    text += part.text
    if (text.length > MAX_SOURCE) return null
    if (part.nextOffset === null || part.nextOffset === undefined) break
    offset = part.nextOffset
  }
  return { text, version }
}

/** @param {string} project @param {string} path */
async function listProjectPaths(project, path = '') {
  /** @type {string[]} */
  const out = []
  /** @type {string | null} */
  let cursor = null
  for (let guard = 0; guard < 20; guard += 1) {
    /** @type {any} */
    const result = await kettu.call('files.list', {
      project,
      ...(path ? { path } : {}),
      recursive: true,
      limit: 2000,
      ...(cursor ? { cursor } : {}),
    })
    for (const entry of Array.isArray(result?.entries) ? result.entries : []) {
      if (entry?.kind === 'file' && typeof entry.path === 'string') out.push(entry.path)
    }
    cursor = typeof result?.nextCursor === 'string' ? result.nextCursor : null
    if (!cursor) break
  }
  return out
}

/** @param {string} project */
async function listFormalDiagramPaths(project) {
  const paths = await listProjectPaths(project)
  return paths
    .filter((path) => {
      if (!WORKSPACE_EXTENSIONS.has(path.slice(path.lastIndexOf('.')).toLowerCase())) return false
      if (path.startsWith(`${EVOLVE_DIR_NAME}/`) || path.startsWith('.git/')) return false
      return !path.split('/').some((part) => part === 'node_modules' || part === EVOLVE_DIR_NAME)
    })
    .sort((a, b) => a.localeCompare(b))
    .slice(0, MAX_PROPOSAL_FILES)
}

/**
 * Sparse candidate overlay + convergence summary, mirroring arch-model's ProposalOverlay.
 * Formal diagrams stay untouched; candidates live under `.evolve/<id>/` with workspace-relative paths.
 */
/**
 * @param {string} project
 * @param {string} id
 * @param {string[]} formals
 */
async function inspectProposal(project, id, formals) {
  const metaFile = await readProjectFile(project, proposalYamlPath(id))
  if (!metaFile) return null
  const metadata = cleanProposalMetadata(id, parseProposalYaml(metaFile.text))
  const candidatePaths = (await listProjectPaths(project, proposalDir(id)))
    .filter((path) => {
      const rel = path.slice(proposalDir(id).length + 1)
      return rel && rel !== PROPOSAL_META_FILE && rel !== LIFECYCLE_RECORD_FILE
        && WORKSPACE_EXTENSIONS.has(rel.slice(rel.lastIndexOf('.')).toLowerCase())
    })
    .map((path) => path.slice(proposalDir(id).length + 1))
    .slice(0, MAX_PROPOSAL_FILES)
  const candidateSet = new Set(candidatePaths)
  const formalSet = new Set(formals)
  const deletedSet = new Set(metadata.deletedDiagrams.filter((path) => path && formalSet.has(path) && !candidateSet.has(path)))

  const modifiedDiagrams = []
  const addedDiagrams = []
  let addedNodes = 0
  let removedNodes = 0
  let openAnnotations = 0

  for (const rel of candidateSet) {
    const candidate = await readProjectFile(project, `${proposalDir(id)}/${rel}`)
    if (!candidate) continue
    openAnnotations += countOpenReviewLines(candidate.text)
    const formal = formalSet.has(rel) ? await readProjectFile(project, rel) : null
    const diff = bodyLineDiff(formal?.text ?? '', candidate.text)
    if (!formal || stripReviewLines(formal.text).trimEnd() !== stripReviewLines(candidate.text).trimEnd()) {
      if (formalSet.has(rel)) {
        modifiedDiagrams.push(rel)
        removedNodes += diff.removed
      } else {
        addedDiagrams.push(rel)
      }
      addedNodes += diff.added
    }
  }
  for (const rel of formals) {
    if (candidateSet.has(rel)) continue
    const formal = await readProjectFile(project, rel)
    if (formal) openAnnotations += countOpenReviewLines(formal.text)
    if (deletedSet.has(rel)) {
      const diff = bodyLineDiff(formal?.text ?? '', '')
      removedNodes += diff.removed
    }
  }
  modifiedDiagrams.sort((a, b) => a.localeCompare(b))
  addedDiagrams.sort((a, b) => a.localeCompare(b))
  const deletedDiagrams = Array.from(deletedSet).filter((path) => Boolean(path)).sort((a, b) => a.localeCompare(b))
  const lifecycleFile = await readProjectFile(project, proposalLifecyclePath(id))
  let lifecycle = null
  try {
    const parsed = JSON.parse(String(lifecycleFile?.text ?? ''))
    if (parsed && (parsed.phase === 'approved' || parsed.phase === 'converging')) lifecycle = parsed
  } catch {
    lifecycle = null
  }
  const summary = {
    ...metadata,
    modifiedDiagrams,
    addedDiagrams,
    deletedDiagrams,
    openAnnotations,
    addedNodes,
    removedNodes,
    lifecycle,
  }
  const fingerprint = JSON.stringify({
    modified: modifiedDiagrams,
    added: addedDiagrams,
    deleted: deletedDiagrams,
    addedNodes,
    removedNodes,
    openAnnotations,
  })
  return { summary, fingerprint, candidatePaths }
}

/** @param {string} project */
async function listProposals(project) {
  const formals = await listFormalDiagramPaths(project)
  /** @type {string[]} */
  let ids = []
  try {
    const result = await kettu.call('files.list', { project, path: EVOLVE_DIR_NAME })
    ids = (Array.isArray(result?.entries) ? result.entries : [])
      .map((entry) => cleanProposalId(String(entry?.path ?? '').split('/').pop() ?? ''))
      .filter((id) => Boolean(id))
      .map((id) => String(id))
      .sort((a, b) => a.localeCompare(b))
      .slice(0, MAX_PROPOSALS)
  } catch {
    return { currentFiles: formals, proposals: [] }
  }
  /** @type {any[]} */
  const proposals = []
  for (const id of ids) {
    const inspected = await inspectProposal(project, id, formals)
    if (inspected) proposals.push(inspected.summary)
  }
  return { currentFiles: formals, proposals }
}

async function workspaceState() {
  let projects = []
  try {
    const result = await kettu.call('workspace.projects')
    const list = Array.isArray(result?.projects) ? result.projects : []
    projects = list
      .filter((project) => project && project.projectKey && !project.missing && !project.archived)
      .map((project) => ({
        key: String(project.projectKey),
        name: cleanTitle(project.projectName, String(project.projectKey)),
      }))
  } catch (error) {
    return {
      projects: [],
      selected: null,
      fileName: DEFAULT_FILE_NAME,
      error: reason(error).slice(0, 200),
    }
  }
  const savedWorkspace = String((await kettu.call('storage.get', KEYS.workspace)) ?? '')
  const savedFileName = String((await kettu.call('storage.get', KEYS.fileName)) ?? '').trim()
  return {
    projects,
    selected: projects.some((item) => item.key === savedWorkspace)
      ? savedWorkspace
      : projects[0]?.key ?? null,
    fileName: savedFileName || DEFAULT_FILE_NAME,
    error: '',
  }
}

/** @param {string} workspaceKey */
async function findWorkspace(workspaceKey) {
  if (!workspaceKey) return null
  const result = await kettu.call('workspace.projects')
  const list = Array.isArray(result?.projects) ? result.projects : []
  const project = list.find(
    (item) => item && item.projectKey === workspaceKey && !item.missing && !item.archived,
  )
  if (!project) return null
  return {
    key: String(project.projectKey),
    name: cleanTitle(project.projectName, String(project.projectKey)),
  }
}

/** @param {string} locale */
async function makeStarter(locale) {
  const id = await kettu.call('random.bytes', 8)
  const diagram = {
    id,
    title: words(locale)('starterTitle'),
    source: STARTER_SOURCE,
    graph: null,
    annotations: [],
    updatedAt: Date.now(),
  }
  await writeDiagram(diagram)
  return diagram
}

/** @param {string} locale */
async function ensureLibrary(locale) {
  let library = await readLibrary()
  if (library.length === 0) {
    const starter = await makeStarter(locale)
    library = [{ id: starter.id, title: starter.title, updatedAt: starter.updatedAt }]
    await writeLibrary(library)
    await kettu.call('storage.set', KEYS.active, starter.id)
  }
  return library
}

/** @param {string} locale */
async function libraryState(locale) {
  const library = await ensureLibrary(locale)
  let activeId = String((await kettu.call('storage.get', KEYS.active)) ?? '')
  if (!library.some((item) => item.id === activeId)) {
    activeId = library[0]?.id ?? ''
    await kettu.call('storage.set', KEYS.active, activeId)
  }
  let activeDiagram = activeId ? await readDiagram(activeId) : null
  if (!activeDiagram && activeId) {
    const item = library.find((one) => one.id === activeId) ?? library[0]
    activeDiagram = {
      id: item.id,
      title: item.title,
      source: STARTER_SOURCE,
      graph: null,
      annotations: [],
      updatedAt: item.updatedAt,
    }
    await writeDiagram(activeDiagram)
  }
  return {
    type: 'library',
    items: library,
    activeId,
    activeDiagram,
    workspace: await workspaceState(),
  }
}

/** @param {import('@kettuai/plugin-api').ViewSubject | undefined} subject @param {string} locale */
function documentFromSubject(subject, locale) {
  if (!subject) return null
  const say = words(locale)
  if (subject.file) {
    const parsed = splitWorkspaceMeta(typeof subject.file.text === 'string' ? subject.file.text : '')
    return {
      type: 'document',
      title: cleanTitle(subject.file.name, say('fileTitle')),
      source: parsed.source,
      graph: parsed.graph,
      annotations: parsed.annotations,
      origin: 'file',
      cut: Boolean(subject.file.cut),
      slot: subject.slot,
      note: say('fileNote'),
    }
  }
  if (subject.code) {
    return {
      type: 'document',
      title: say('codeTitle'),
      source: subject.code.text,
      graph: null,
      annotations: [],
      origin: 'code',
      cut: false,
      slot: subject.slot,
      note: say('codeNote'),
    }
  }
  return null
}

/**
 * Opens a .mmd/.mermaid file that Kettu already knows the project of, so the page can edit and
 * save it in place. Returns null when the file is one the plugin cannot name a project for.
 *
 * @param {import('@kettuai/plugin-api').ViewSubject | undefined} subject
 */
async function openSubjectFile(subject) {
  const file = subject?.file
  const at = file?.at
  if (!file || !at || !('project' in at) || typeof at.project !== 'string' || typeof at.path !== 'string') return null
  const cleaned = cleanWorkspacePath(at.path)
  if (!cleaned) return null
  let offset = 0
  let version = ''
  let text = ''
  for (let guard = 0; guard < 10; guard += 1) {
    const part = await kettu.call('files.read', {
      project: at.project,
      path: cleaned.path,
      offset,
      length: 200_000,
    })
    if (!version) version = part.version
    if (typeof part.text !== 'string') throw new Error('files.read returned no text')
    text += part.text
    if (text.length > MAX_SOURCE) return null
    if (part.nextOffset === null || part.nextOffset === undefined) break
    offset = part.nextOffset
  }
  const parsed = splitWorkspaceMeta(text)
  const base = cleaned.path.split('/').pop() ?? cleaned.path
  const title = base.replace(/\.(mmd|mermaid)$/i, '')
  return {
    type: 'workspaceOpened',
    workspace: at.project,
    projectName: '',
    path: cleaned.path,
    fileName: cleaned.path,
    title,
    source: parsed.source,
    graph: parsed.graph,
    annotations: parsed.annotations,
    version,
    workspaceState: await workspaceState(),
  }
}

/** @param {string} locale @param {any} message @param {string} type */
async function createFromMessage(locale, message, type) {
  const say = words(locale)
  const library = await readLibrary()
  if (library.length >= MAX_DIAGRAMS) throw new Error(say('tooMany'))
  const source = sourceOf(message.source ?? STARTER_SOURCE, say)
  const title = cleanTitle(message.title, say('untitled'))
  const graph = cleanGraph(message.graph)
  const annotations = cleanAnnotations(message.annotations)
  const id = await kettu.call('random.bytes', 8)
  const updatedAt = Date.now()
  const diagram = { id, title, source, graph, annotations, updatedAt }
  await writeDiagram(diagram)
  library.unshift({ id, title, updatedAt })
  await writeLibrary(library)
  await kettu.call('storage.set', KEYS.active, id)
  return { type, diagram, items: library, activeId: id }
}

/**
 * @param {import('@kettuai/plugin-api').UiMessage} event
 * @param {unknown} message
 */
async function handleMessage(event, message) {
  const { frame, subject, locale } = event
  const say = words(locale)
  const send = (/** @type {unknown} */ payload) => kettu.call('ui.postMessage', payload, { frame })
  if (!message || typeof message !== 'object') return
  const msg = /** @type {any} */ (message)

  switch (msg.type) {
    case 'open': {
      const opened = await openSubjectFile(subject)
      if (opened) return void (await send(opened))
      const document = documentFromSubject(subject, locale)
      if (document) return void (await send(document))
      return void (await send(await libraryState(locale)))
    }
    case 'setWorkspace': {
      const workspace = typeof msg.workspace === 'string' ? msg.workspace.trim().slice(0, 200) : ''
      const fileName = typeof msg.fileName === 'string' ? msg.fileName.trim().slice(0, 240) : ''
      await kettu.call('storage.set', KEYS.workspace, workspace)
      await kettu.call('storage.set', KEYS.fileName, fileName || DEFAULT_FILE_NAME)
      return void (await send({
        type: 'workspaceSet',
        workspace,
        fileName: fileName || DEFAULT_FILE_NAME,
      }))
    }
    case 'workspace':
      return void (await send({ type: 'workspace', workspace: await workspaceState() }))
    case 'saveWorkspace': {
      const workspaceKey = typeof msg.workspace === 'string' ? msg.workspace.trim() : ''
      const project = await findWorkspace(workspaceKey)
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const cleaned = cleanWorkspacePath(msg.fileName)
      if (!cleaned) return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      const source = sourceOf(msg.source, say)
      const graph = cleanGraph(msg.graph)
      const annotations = cleanAnnotations(msg.annotations)
      const text = withWorkspaceMeta(source, graph, annotations)
      if (text.length > MAX_SOURCE + 200_000) {
        return void (await send({ type: 'workspaceError', text: say('tooLong') }))
      }
      const info = await kettu.call('files.stat', { project: project.key, path: cleaned.path })
      if (info && info.kind !== 'file') {
        return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      }
      if (info && msg.overwrite !== true) {
        return void (await send({
          type: 'workspaceConflict',
          workspace: project.key,
          projectName: project.name,
          path: cleaned.path,
          fileName: cleaned.path,
        }))
      }
      let written
      if (info) {
        const current = await kettu.call('files.read', {
          project: project.key,
          path: cleaned.path,
          length: 4,
        })
        written = await kettu.call('files.write', {
          project: project.key,
          path: cleaned.path,
          text,
          mode: 'replace',
          version: current.version,
        })
      } else {
        written = await kettu.call('files.write', {
          project: project.key,
          path: cleaned.path,
          text,
          mode: 'create',
        })
      }
      await kettu.call('storage.set', KEYS.workspace, project.key)
      await kettu.call('storage.set', KEYS.fileName, cleaned.path)
      return void (await send({
        type: 'workspaceSaved',
        workspace: project.key,
        projectName: project.name,
        path: written.path,
        fileName: cleaned.path,
        size: written.size,
        version: written.version,
      }))
    }
    case 'openWorkspaceFile': {
      const workspaceKey = typeof msg.workspace === 'string' ? msg.workspace.trim() : ''
      const project = await findWorkspace(workspaceKey)
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const cleaned = cleanWorkspacePath(msg.fileName)
      if (!cleaned) return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      const info = await kettu.call('files.stat', { project: project.key, path: cleaned.path })
      if (!info) return void (await send({ type: 'workspaceError', text: say('fileNotFound') }))
      if (info.kind !== 'file') {
        return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      }
      let offset = 0
      let version = ''
      let text = ''
      for (let guard = 0; guard < 10; guard += 1) {
        const part = await kettu.call('files.read', {
          project: project.key,
          path: cleaned.path,
          offset,
          length: 200_000,
        })
        if (!version) version = part.version
        if (typeof part.text !== 'string') throw new Error('files.read returned no text')
        text += part.text
        if (text.length > MAX_SOURCE) {
          return void (await send({ type: 'workspaceError', text: say('tooLong') }))
        }
        if (part.nextOffset === null || part.nextOffset === undefined) break
        offset = part.nextOffset
      }
      const parsed = splitWorkspaceMeta(text)
      const base = cleaned.path.split('/').pop() ?? cleaned.path
      const title = base.replace(/\.(mmd|mermaid)$/i, '') || say('untitled')
      await kettu.call('storage.set', KEYS.workspace, project.key)
      await kettu.call('storage.set', KEYS.fileName, cleaned.path)
      return void (await send({
        type: 'workspaceOpened',
        workspace: project.key,
        projectName: project.name,
        path: cleaned.path,
        fileName: cleaned.path,
        title,
        source: parsed.source,
        graph: parsed.graph,
        annotations: parsed.annotations,
        version,
        workspaceState: await workspaceState(),
      }))
    }
    case 'list':
      return void (await send(await libraryState(locale)))
    case 'reviewMutation': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const cleaned = cleanWorkspacePath(msg.fileName)
      if (!cleaned) return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      if (!msg.mutation || !['add', 'reply', 'set-status', 'delete', 'clear-resolved'].includes(msg.mutation.operation)) {
        return void (await send({ type: 'workspaceError', text: say('badMutation') }))
      }
      const proposalId = msg.proposalId ? cleanProposalId(msg.proposalId) : null
      if (msg.proposalId && !proposalId) {
        return void (await send({ type: 'workspaceError', text: say('badProposalId') }))
      }
      if (proposalId) {
        const metadata = await readProjectFile(project.key, proposalYamlPath(proposalId))
        if (!metadata) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      }
      const candidatePath = proposalId ? `${proposalDir(proposalId)}/${cleaned.path}` : cleaned.path
      const candidate = proposalId ? await readProjectFile(project.key, candidatePath) : null
      const current = candidate ?? await readProjectFile(project.key, cleaned.path)
      if (!current) return void (await send({ type: 'workspaceError', text: say('fileNotFound') }))
      const parsed = splitWorkspaceMeta(current.text)
      const applied = applyReviewMutationToSource(parsed.source, msg.mutation)
      if (!applied.changed) {
        return void (await send({
          type: 'reviewApplied',
          workspace: project.key,
          path: cleaned.path,
          proposalId,
          source: parsed.source,
          graph: parsed.graph,
          annotations: annotationsFromReviewLines(parsed.source, parsed.notePos),
          notePos: parsed.notePos,
          version: current.version,
          changed: false,
        }))
      }
      const notePos = msg.notePos && typeof msg.notePos === 'object' ? { ...parsed.notePos, ...msg.notePos } : parsed.notePos
      const nextAnnotations = annotationsFromReviewLines(applied.source, notePos)
      const text = withWorkspaceMeta(applied.source, parsed.graph, nextAnnotations)
      const targetExists = proposalId ? Boolean(candidate) : true
      const written = await kettu.call('files.write', {
        project: project.key,
        path: candidatePath,
        text,
        mode: targetExists ? 'replace' : 'create',
        ...(targetExists ? { version: current.version } : {}),
      })
      return void (await send({
        type: 'reviewApplied',
        workspace: project.key,
        path: cleaned.path,
        proposalId,
        source: applied.source,
        graph: parsed.graph,
        annotations: nextAnnotations,
        notePos,
        version: written.version,
        changed: true,
      }))
    }
    case 'proposals': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const result = await listProposals(project.key)
      return void (await send({ type: 'proposals', workspace: project.key, ...result }))
    }
    case 'proposalCreate': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      if (!id) return void (await send({ type: 'workspaceError', text: say('badProposalId') }))
      const existing = await readProjectFile(project.key, proposalYamlPath(id))
      if (existing) return void (await send({ type: 'workspaceError', text: say('proposalExists') }))
      const list = await listProposals(project.key)
      if (list.proposals.length >= MAX_PROPOSALS) {
        return void (await send({ type: 'workspaceError', text: say('proposalTooMany') }))
      }
      const metadata = cleanProposalMetadata(id, {
        ...(msg.metadata && typeof msg.metadata === 'object' ? msg.metadata : {}),
        title: msg.title ?? msg.metadata?.title,
        strategy: msg.strategy ?? msg.metadata?.strategy,
        scope: msg.scope ?? msg.metadata?.scope,
        summary: msg.summary ?? msg.metadata?.summary,
        status: 'draft',
      })
      const firstPath = cleanProposalPath(msg.path)
      const source = typeof msg.source === 'string' ? msg.source : ''
      if (firstPath && source) {
        const graph = cleanGraph(msg.graph)
        const annotations = cleanAnnotations(msg.annotations)
        const text = withWorkspaceMeta(sourceOf(source, say), graph, annotations)
        const target = `${proposalDir(id)}/${firstPath}`
        const conflict = await kettu.call('files.stat', { project: project.key, path: target })
        if (!conflict) {
          await kettu.call('files.write', { project: project.key, path: target, text, mode: 'create' })
          metadata.files = [firstPath]
        }
      }
      await kettu.call('files.write', {
        project: project.key,
        path: proposalYamlPath(id),
        text: formatProposalYaml(metadata),
        mode: 'create',
      })
      const refreshed = await listProposals(project.key)
      const proposal = refreshed.proposals.find((item) => item.id === id)
      return void (await send({ type: 'proposalSaved', workspace: project.key, proposal, ...refreshed }))
    }
    case 'proposalMetadata': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      if (!id) return void (await send({ type: 'workspaceError', text: say('badProposalId') }))
      const current = await readProjectFile(project.key, proposalYamlPath(id))
      if (!current) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const previous = cleanProposalMetadata(id, parseProposalYaml(current.text))
      const next = cleanProposalMetadata(id, {
        ...previous,
        ...(msg.metadata && typeof msg.metadata === 'object' ? msg.metadata : {}),
        id,
        status: msg.metadata?.status === 'approved' ? 'approved' : 'draft',
      })
      await kettu.call('files.write', {
        project: project.key,
        path: proposalYamlPath(id),
        text: formatProposalYaml(next),
        mode: 'replace',
        version: current.version,
      })
      const refreshed = await listProposals(project.key)
      return void (await send({
        type: 'proposalSaved',
        workspace: project.key,
        proposal: refreshed.proposals.find((item) => item.id === id),
        ...refreshed,
      }))
    }
    case 'proposalRead': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      const rel = cleanProposalPath(msg.path)
      if (!id || !rel) return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      const formals = await listFormalDiagramPaths(project.key)
      const inspected = await inspectProposal(project.key, id, formals)
      if (!inspected) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const candidate = await readProjectFile(project.key, `${proposalDir(id)}/${rel}`)
      const formal = await readProjectFile(project.key, rel)
      const chosen = candidate ?? formal
      if (!chosen) return void (await send({ type: 'workspaceError', text: say('fileNotFound') }))
      const parsed = splitWorkspaceMeta(chosen.text)
      const status = candidate
        ? (!formal || stripReviewLines(formal.text).trimEnd() !== stripReviewLines(candidate.text).trimEnd()
          ? (formal ? 'modified' : 'added') : 'unchanged')
        : (inspected.summary.deletedDiagrams.includes(rel) ? 'deleted' : 'unchanged')
      const diff = candidate && formal ? bodyLineDiff(formal.text, candidate.text) : { added: 0, removed: 0 }
      return void (await send({
        type: 'proposalDiagram',
        workspace: project.key,
        proposalId: id,
        path: rel,
        selected: candidate ? 'candidate' : 'formal',
        proposalStatus: status,
        mermaid: parsed.source,
        graph: parsed.graph,
        annotations: parsed.annotations,
        notePos: parsed.notePos,
        diff,
        summary: inspected.summary,
      }))
    }
    case 'proposalWrite': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      const rel = cleanProposalPath(msg.path)
      if (!id || !rel) return void (await send({ type: 'workspaceError', text: say('badFileName') }))
      const meta = await readProjectFile(project.key, proposalYamlPath(id))
      if (!meta) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const mermaid = sourceOf(msg.mermaid ?? msg.source, say)
      const graph = cleanGraph(msg.graph)
      const annotations = cleanAnnotations(msg.annotations)
      const text = withWorkspaceMeta(mermaid, graph, annotations)
      const target = `${proposalDir(id)}/${rel}`
      const before = await readProjectFile(project.key, target)
      await kettu.call('files.write', {
        project: project.key,
        path: target,
        text,
        mode: 'replace',
        ...(before ? { version: before.version } : {}),
      })
      const formals = await listFormalDiagramPaths(project.key)
      const inspected = await inspectProposal(project.key, id, formals)
      return void (await send({
        type: 'proposalSaved',
        workspace: project.key,
        proposal: inspected?.summary ?? null,
        currentFiles: formals,
        proposals: (await listProposals(project.key)).proposals,
      }))
    }
    case 'proposalVerdict': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      if (!id) return void (await send({ type: 'workspaceError', text: say('badProposalId') }))
      const current = await readProjectFile(project.key, proposalYamlPath(id))
      if (!current) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const metadata = cleanProposalMetadata(id, parseProposalYaml(current.text))
      if (metadata.status !== 'draft') return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const edgeId = String(msg.edgeId ?? '').trim()
      const verdict = String(msg.verdict ?? '').trim()
      if (!edgeId || !PROPOSAL_VERDICTS.has(verdict)) {
        return void (await send({ type: 'workspaceError', text: say('badMutation') }))
      }
      const edge = metadata.edgeDecisions.find((item) => item.id === edgeId)
      if (!edge) return void (await send({ type: 'workspaceError', text: say('badMutation') }))
      edge.verdict = verdict
      await kettu.call('files.write', {
        project: project.key,
        path: proposalYamlPath(id),
        text: formatProposalYaml(metadata),
        mode: 'replace',
        version: current.version,
      })
      const refreshed = await listProposals(project.key)
      return void (await send({
        type: 'proposalSaved',
        workspace: project.key,
        proposal: refreshed.proposals.find((item) => item.id === id),
        ...refreshed,
      }))
    }
    case 'proposalStatus': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      if (!id) return void (await send({ type: 'workspaceError', text: say('badProposalId') }))
      const current = await readProjectFile(project.key, proposalYamlPath(id))
      if (!current) return void (await send({ type: 'workspaceError', text: say('proposalMissing') }))
      const metadata = cleanProposalMetadata(id, parseProposalYaml(current.text))
      const status = msg.status === 'approved' ? 'approved' : 'draft'
      metadata.status = status
      await kettu.call('files.write', {
        project: project.key,
        path: proposalYamlPath(id),
        text: formatProposalYaml(metadata),
        mode: 'replace',
        version: current.version,
      })
      if (status === 'approved') {
        const refreshed = await listProposals(project.key)
        const active = refreshed.proposals.find((item) => item.id === id)
        await kettu.call('files.write', {
          project: project.key,
          path: proposalLifecyclePath(id),
          text: JSON.stringify({
            phase: 'approved',
            approvedFingerprint: JSON.stringify({
              modified: active?.modifiedDiagrams ?? [],
              added: active?.addedDiagrams ?? [],
              deleted: active?.deletedDiagrams ?? [],
              addedNodes: active?.addedNodes ?? 0,
              removedNodes: active?.removedNodes ?? 0,
              openAnnotations: active?.openAnnotations ?? 0,
            }),
          }),
          mode: 'replace',
        })
        const siblings = refreshed.proposals.filter((item) => item.id !== id)
        for (const sibling of siblings) {
          await kettu.call('files.delete', { project: project.key, path: proposalDir(sibling.id) })
        }
      } else {
        await kettu.call('files.delete', { project: project.key, path: proposalLifecyclePath(id) })
      }
      const refreshed = await listProposals(project.key)
      return void (await send({
        type: 'proposalSaved',
        workspace: project.key,
        proposal: refreshed.proposals.find((item) => item.id === id),
        ...refreshed,
      }))
    }
    case 'proposalEnd': {
      const project = await findWorkspace(typeof msg.workspace === 'string' ? msg.workspace.trim() : '')
      if (!project) return void (await send({ type: 'workspaceError', text: say('workspaceNotFound') }))
      const id = cleanProposalId(msg.proposalId)
      await kettu.call('files.delete', {
        project: project.key,
        path: id ? proposalDir(id) : EVOLVE_DIR_NAME,
      })
      const refreshed = await listProposals(project.key)
      return void (await send({ type: 'proposals', workspace: project.key, ...refreshed }))
    }
    case 'load': {
      const id = cleanId(msg.id)
      if (!id) return void (await send({ type: 'error', text: say('badId') }))
      const diagram = await readDiagram(id)
      if (!diagram) return void (await send({ type: 'error', text: say('missing') }))
      await kettu.call('storage.set', KEYS.active, id)
      return void (await send({ type: 'diagram', diagram }))
    }
    case 'save': {
      const id = cleanId(msg.id)
      if (!id) return void (await send({ type: 'error', text: say('badId') }))
      const source = sourceOf(msg.source, say)
      const title = cleanTitle(msg.title, say('untitled'))
      const graph = cleanGraph(msg.graph)
      const annotations = cleanAnnotations(msg.annotations)
      const library = await readLibrary()
      const index = library.findIndex((item) => item.id === id)
      if (index < 0) return void (await send({ type: 'error', text: say('missing') }))
      const updatedAt = Date.now()
      const diagram = { id, title, source, graph, annotations, updatedAt }
      await writeDiagram(diagram)
      library[index] = { id, title, updatedAt }
      await writeLibrary(library)
      await kettu.call('storage.set', KEYS.active, id)
      return void (await send({
        type: 'saved',
        id,
        revision: Number(msg.revision) || 0,
        updatedAt,
      }))
    }
    case 'create': {
      const created = await createFromMessage(locale, msg, 'created')
      await send(created)
      await kettu.call('ui.postMessage', {
        type: 'library-changed',
        items: created.items,
        activeId: created.activeId,
      }, { view: 'studio' }).catch(() => {})
      return
    }
    case 'import': {
      const imported = await createFromMessage(locale, msg, 'imported')
      await send(imported)
      await kettu.call('ui.postMessage', {
        type: 'library-changed',
        items: imported.items,
        activeId: imported.activeId,
      }, { view: 'studio' }).catch(() => {})
      return
    }
    case 'delete': {
      const id = cleanId(msg.id)
      if (!id) return void (await send({ type: 'error', text: say('badId') }))
      const previousActive = String((await kettu.call('storage.get', KEYS.active)) ?? '')
      let library = (await readLibrary()).filter((item) => item.id !== id)
      await kettu.call('storage.delete', KEYS.diagram + id)
      let activeId = previousActive
      /** @type {{ id: string, title: string, source: string, updatedAt: number } | null} */
      let activeDiagram = null
      if (library.length === 0) {
        const starter = await makeStarter(locale)
        library = [{ id: starter.id, title: starter.title, updatedAt: starter.updatedAt }]
        activeId = starter.id
        activeDiagram = starter
      } else {
        if (!library.some((item) => item.id === activeId)) activeId = library[0].id
        activeDiagram = await readDiagram(activeId)
      }
      await writeLibrary(library)
      await kettu.call('storage.set', KEYS.active, activeId)
      await send({ type: 'deleted', id, items: library, activeId, activeDiagram })
      await kettu.call('ui.postMessage', {
        type: 'library-changed',
        items: library,
        activeId,
      }, { view: 'studio' }).catch(() => {})
      return
    }
    default:
      return void (await send({ type: 'error', text: say('badMessage') }))
  }
}

let messageQueue = Promise.resolve()

kettu.on('ui.message', (event) => {
  if (event.view !== 'studio') return
  const run = messageQueue
    .then(() => handleMessage(event, event.message))
    .catch(async (error) => {
      console.error('Mermaid message failed:', error)
      await kettu.call('ui.postMessage', {
        type: 'error',
        text: reason(error).slice(0, 280),
      }, { frame: event.frame }).catch(() => {})
    })
  messageQueue = run.catch(() => {})
  return run
})

kettu.on('view.data', async ({ view, subject, locale }) => {
  if (view !== 'plain') return
  const say = words(locale)
  const document = documentFromSubject(subject, locale)
  /** @type {import('@kettuai/plugin-api').PageBlock[]} */
  const blocks = []
  if (document) {
    blocks.push({
      type: 'heading',
      text: document.title,
      icon: 'chart',
      description: say('fallbackNote'),
    })
    if (document.cut) blocks.push({ type: 'notice', tone: 'warning', text: say('cutNote') })
    blocks.push({
      type: 'code',
      language: 'mermaid',
      code: document.source.slice(0, 50_000),
      title: document.title,
    })
    return { blocks }
  }
  const state = await libraryState(locale)
  if (!state.activeDiagram) {
    return {
      blocks: [{
        type: 'empty',
        title: say('noDiagrams'),
        description: say('noDiagramsNote'),
      }],
    }
  }
  blocks.push({
    type: 'heading',
    text: state.activeDiagram.title,
    icon: 'chart',
    description: say('fallbackStudioNote'),
  })
  blocks.push({
    type: 'code',
    language: 'mermaid',
    code: state.activeDiagram.source.slice(0, 50_000),
    title: state.activeDiagram.title,
  })
  return { blocks }
})
