(function (root) {
  'use strict'

  const REVIEW_LINE_RE = /^\s*%%\s*@review\b(.*)$/i
  const REPLY_LINE_RE = /^\s*%%\s*@reply\b(.*)$/i
  const ANNOTATION_KINDS = ['proposal', 'impl', 'question', 'design', 'commonality', 'accidental', 'drift']
  const KIND_COLORS = {
    proposal: 'green',
    impl: 'cyan',
    question: 'blue',
    design: 'yellow',
    commonality: 'purple',
    accidental: 'pink',
    drift: 'red',
  }
  const STATUS_VALUES = ['open', 'resolved']
  const STRATEGIES = ['localize', 'model-shift', 'refine-and-shift']
  const VERDICTS = ['pending', 'keep', 'cut', 'discuss']
  const PROPOSAL_STATES = ['draft', 'approved', 'converging', 'archived', 'discarded']
  const PROPOSAL_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
  const MAX_SELECTION_ITEMS = 12
  const MAX_ANNOTATION_TEXT = 1000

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

  function normalizeKind(raw) {
    return KIND_ALIASES[String(raw ?? '').trim().toLowerCase()] || 'design'
  }

  function normalizeStatus(raw) {
    const value = String(raw ?? '').trim().toLowerCase()
    return value === 'resolved' || value === 'done' || value === 'closed' ? 'resolved' : 'open'
  }

  function sanitizeToken(raw) {
    return String(raw ?? '').replace(/[\r\n\t|]/g, ' ').replace(/\s+/g, ' ').trim()
  }

  function sanitizeMessage(raw) {
    return String(raw ?? '').replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_ANNOTATION_TEXT)
  }

  function sanitizeAuthor(raw) {
    return String(raw ?? 'human').trim().replace(/[\s|=,\r\n\t\x00-\x1f]/g, '').slice(0, 64) || 'human'
  }

  function sanitizeId(raw) {
    const cleaned = String(raw ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
    return cleaned || null
  }

  function sanitizeTargets(rawTargets) {
    const seen = new Set()
    const cleaned = []
    for (const item of rawTargets || []) {
      const token = String(item ?? '').trim().replace(/^@+/, '').replace(/[\r\n|,]/g, '').trim()
      if (!token) continue
      if (token.toLowerCase() === 'diagram') return ['diagram']
      if (!seen.has(token)) {
        seen.add(token)
        cleaned.push(token)
      }
    }
    return cleaned.length ? cleaned : ['diagram']
  }

  function colorForKind(kind) {
    return KIND_COLORS[normalizeKind(kind)] || 'yellow'
  }

  function isAnnotationCommentLine(line) {
    return REVIEW_LINE_RE.test(line) || REPLY_LINE_RE.test(line)
  }

  function parseMetaTokens(body) {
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

  function parseAnnotationLine(line, lineNumber) {
    const match = REVIEW_LINE_RE.exec(line)
    if (!match) return null
    const body = String(match[1] ?? '').trim()
    if (!body) return null
    const { fields, bare, message } = parseMetaTokens(body)
    const rawTargets = fields.get('targets') ?? fields.get('target')
      ?? fields.get('nodes') ?? fields.get('node')
      ?? bare.find((token) => token.startsWith('@')) ?? 'diagram'
    return {
      id: sanitizeId(fields.get('id')) || `line-${lineNumber}`,
      author: sanitizeAuthor(fields.get('author') ?? 'ai'),
      kind: normalizeKind(fields.get('kind') ?? fields.get('type')),
      status: normalizeStatus(fields.get('status')),
      targets: sanitizeTargets(rawTargets.split(',')),
      message: sanitizeMessage(message || bare.filter((token) => !token.startsWith('@')).join(' ')),
      replies: [],
      line: lineNumber,
    }
  }

  function parseReplyLine(line, lineNumber) {
    const match = REPLY_LINE_RE.exec(line)
    if (!match) return null
    const body = String(match[1] ?? '').trim()
    if (!body) return null
    const { fields, bare, message } = parseMetaTokens(body)
    const to = sanitizeId(fields.get('to') ?? fields.get('id') ?? fields.get('parent') ?? bare[0])
    const text = sanitizeMessage(message || bare.slice(1).join(' '))
    if (!to || !text) return null
    return { to, author: sanitizeAuthor(fields.get('author') ?? 'human'), message: text, line: lineNumber }
  }

  function expandTargetTokens(rawTargets) {
    const out = []
    const seen = new Set()
    for (const raw of rawTargets || []) {
      const clean = String(raw ?? '').trim().replace(/^@+/, '')
      if (!clean) continue
      const range = /^(?:#|step:?)\s*(\d+)\s*(?:-|\.\.|~)\s*#?(\d+)$/i.exec(clean)
      if (range) {
        const start = Math.min(Number(range[1]), Number(range[2]))
        const end = Math.max(Number(range[1]), Number(range[2]))
        for (let step = start; step <= end && step - start < 100; step += 1) {
          const token = `#${step}`
          if (!seen.has(token)) {
            seen.add(token)
            out.push(token)
          }
        }
      } else if (!seen.has(clean)) {
        seen.add(clean)
        out.push(clean)
      }
    }
    return out
  }

  function parseAnnotations(source) {
    const lines = String(source ?? '').split(/\r?\n/)
    const byId = new Map()
    const annotations = []
    for (let index = 0; index < lines.length; index += 1) {
      const parsed = parseAnnotationLine(lines[index], index + 1)
      if (parsed) {
        const entry = { ...parsed, replies: [] }
        byId.set(entry.id, entry)
        annotations.push(entry)
        continue
      }
      const reply = parseReplyLine(lines[index], index + 1)
      if (reply && byId.has(reply.to)) {
        byId.get(reply.to).replies.push({ author: reply.author, message: reply.message, line: reply.line })
      }
    }
    return annotations
  }

  function fromReviewLines(source) {
    return parseAnnotations(source).map((ann, index) => ({
      id: ann.id,
      text: ann.message,
      x: 0.12 + ((index * 0.17) % 0.72),
      y: 0.12 + ((index * 0.23) % 0.68),
      color: colorForKind(ann.kind),
      kind: ann.kind,
      status: ann.status,
      targets: expandTargetTokens(ann.targets),
      author: ann.author,
      replies: ann.replies.map((reply, replyIndex) => ({
        id: `${ann.id}-reply-${replyIndex + 1}`,
        author: reply.author,
        text: reply.message,
        createdAt: 0,
      })),
      createdAt: 0,
      updatedAt: 0,
      line: ann.line,
    }))
  }

  function stripAnnotationLines(source) {
    const text = String(source ?? '')
    if (!text.includes('@review') && !text.includes('@reply')) return text.replace(/[ \t]*(\r?\n)*$/, '')
    const kept = text.split(/\r?\n/).filter((line) => !isAnnotationCommentLine(line))
    let end = kept.length
    while (end > 0 && !kept[end - 1].trim()) end -= 1
    return kept.slice(0, end).join('\n')
  }

  function countOpenAnnotations(source) {
    return parseAnnotations(source).filter((ann) => ann.status === 'open').length
  }

  function formatAnnotationLine(annotation) {
    const id = sanitizeId(annotation.id) || 'r1'
    const author = sanitizeAuthor(annotation.author ?? 'human')
    const kind = normalizeKind(annotation.kind)
    const status = normalizeStatus(annotation.status)
    const targets = sanitizeTargets(annotation.targets).join(',')
    return `%% @review id=${id} author=${author} kind=${kind} status=${status} targets=${targets} | ${sanitizeToken(annotation.message ?? annotation.text)}`
  }

  function formatReplyLine(reply) {
    return `%% @reply to=${sanitizeId(reply.to) || 'r1'} author=${sanitizeAuthor(reply.author ?? 'human')} | ${sanitizeToken(reply.message ?? reply.text)}`
  }

  function detectEol(source) {
    return String(source ?? '').includes('\r\n') ? '\r\n' : '\n'
  }

  function nextAnnotationId(annotations, preferred) {
    const used = new Set(annotations.map((ann) => ann.id))
    const cleanPreferred = sanitizeId(preferred)
    if (cleanPreferred && !used.has(cleanPreferred)) return cleanPreferred
    let max = 0
    for (const ann of annotations) {
      const match = /^r(\d+)$/i.exec(ann.id)
      if (match) max = Math.max(max, Number(match[1]))
    }
    let candidate = max + 1
    while (used.has(`r${candidate}`)) candidate += 1
    return `r${candidate}`
  }

  function cleanTrailingLines(lines, eol) {
    let end = lines.length
    while (end > 0 && !lines[end - 1].trim()) end -= 1
    const kept = lines.slice(0, end)
    return kept.length ? `${kept.join(eol)}${eol}` : ''
  }

  function appendAnnotation(source, input) {
    const message = sanitizeMessage(input.message ?? input.text)
    if (!message) return { source, annotation: null, changed: false }
    const existing = parseAnnotations(source)
    const id = nextAnnotationId(existing, input.id)
    const eol = detectEol(source)
    const trimmed = String(source ?? '').replace(/[ \t]*(\r?\n)*$/, '')
    const lastLine = trimmed.split(/\r?\n/).at(-1) ?? ''
    const hasTrailer = existing.length > 0 && isAnnotationCommentLine(lastLine)
    const line = formatAnnotationLine({
      id,
      author: input.author ?? 'human',
      kind: input.kind,
      status: 'open',
      targets: input.targets,
      message,
    })
    const updated = !trimmed ? `${line}${eol}`
      : hasTrailer ? `${trimmed}${eol}${line}${eol}`
        : `${trimmed}${eol}${eol}${line}${eol}`
    return { source: updated, annotation: { id, line }, changed: true }
  }

  function appendReply(source, annotationId, input) {
    const message = sanitizeMessage(input.message ?? input.text)
    if (!message) return { source, found: false, changed: false }
    const eol = detectEol(source)
    const raw = String(source ?? '').split(/\r?\n/)
    const hadNewline = /\r?\n$/.test(String(source ?? ''))
    const lines = hadNewline && raw.at(-1) === '' ? raw.slice(0, -1) : raw
    let reviewIndex = -1
    let insertAfter = -1
    for (let index = 0; index < lines.length; index += 1) {
      const ann = parseAnnotationLine(lines[index], index + 1)
      if (ann && ann.id === annotationId) {
        reviewIndex = index
        insertAfter = index
        continue
      }
      if (reviewIndex >= 0) {
        const reply = parseReplyLine(lines[index], index + 1)
        if (reply && reply.to === annotationId) insertAfter = index
      }
    }
    if (reviewIndex < 0) return { source, found: false, changed: false }
    lines.splice(insertAfter + 1, 0, formatReplyLine({ to: annotationId, author: input.author, message }))
    return { source: `${lines.join(eol)}${eol}`, found: true, changed: true }
  }

  function setAnnotationStatus(source, annotationId, status) {
    const eol = detectEol(source)
    const lines = String(source ?? '').split(/\r?\n/)
    let found = false
    for (let index = 0; index < lines.length; index += 1) {
      const parsed = parseAnnotationLine(lines[index], index + 1)
      if (parsed && parsed.id === annotationId) {
        lines[index] = formatAnnotationLine({ ...parsed, status: normalizeStatus(status) })
        found = true
        break
      }
    }
    return { source: found ? lines.join(eol) : source, found, changed: found }
  }

  function deleteAnnotation(source, annotationId) {
    const eol = detectEol(source)
    const kept = []
    let found = false
    for (const line of String(source ?? '').split(/\r?\n/)) {
      const parsed = parseAnnotationLine(line, 1)
      if (parsed && parsed.id === annotationId) {
        found = true
        continue
      }
      const reply = parseReplyLine(line, 1)
      if (reply && reply.to === annotationId) continue
      kept.push(line)
    }
    return { source: found ? cleanTrailingLines(kept, eol) : source, found, changed: found }
  }

  function clearResolvedAnnotations(source) {
    const resolved = new Set(parseAnnotations(source).filter((ann) => ann.status === 'resolved').map((ann) => ann.id))
    if (!resolved.size) return { source, removedCount: 0, changed: false }
    const eol = detectEol(source)
    const kept = []
    for (const line of String(source ?? '').split(/\r?\n/)) {
      const parsed = parseAnnotationLine(line, 1)
      if (parsed && resolved.has(parsed.id)) continue
      const reply = parseReplyLine(line, 1)
      if (reply && resolved.has(reply.to)) continue
      kept.push(line)
    }
    return { source: cleanTrailingLines(kept, eol), removedCount: resolved.size, changed: true }
  }

  function applyReviewMutation(source, mutation) {
    if (mutation.operation === 'add') return appendAnnotation(source, mutation.input)
    if (mutation.operation === 'reply') return appendReply(source, mutation.annotationId, mutation.input)
    if (mutation.operation === 'set-status') return setAnnotationStatus(source, mutation.annotationId, mutation.status)
    if (mutation.operation === 'delete') return deleteAnnotation(source, mutation.annotationId)
    if (mutation.operation === 'clear-resolved') return clearResolvedAnnotations(source)
    return { source, changed: false }
  }

  function selectionItemKey(item) {
    return item.kind === 'node' ? `node:${item.diagramPath}:${item.nodeId}` : `diagram:${item.diagramPath}`
  }

  function createSelectionContext() {
    let items = []
    const listeners = new Set()
    function notify() {
      for (const listener of Array.from(listeners)) listener(items)
    }
    function set(next) {
      items = next
      notify()
      return { items, limited: false, changed: true }
    }
    function toggle(item) {
      if (!item.diagramPath || (item.kind === 'node' && !item.nodeId)) {
        return { items, limited: false, changed: false }
      }
      const key = selectionItemKey(item)
      const index = items.findIndex((entry) => selectionItemKey(entry) === key)
      if (index >= 0) return set([...items.slice(0, index), ...items.slice(index + 1)])
      if (items.length >= MAX_SELECTION_ITEMS) return { items, limited: true, changed: false }
      return set([...items, item])
    }
    return {
      subscribe(listener) {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      getSnapshot: () => items,
      set(items) {
        const next = []
        const seen = new Set()
        for (const item of Array.isArray(items) ? items : []) {
          if (!item || !item.diagramPath) continue
          if (item.kind === 'node' && !item.nodeId) continue
          const key = selectionItemKey(item)
          if (seen.has(key)) continue
          seen.add(key)
          next.push(item)
          if (next.length >= MAX_SELECTION_ITEMS) break
        }
        return set(next)
      },
      toggleNode: (diagramPath, nodeId) => toggle({ kind: 'node', diagramPath, nodeId }),
      toggleWholeDiagram: (diagramPath) => toggle({ kind: 'diagram', diagramPath }),
      remove(key) {
        const index = items.findIndex((entry) => selectionItemKey(entry) === key)
        return index < 0 ? { items, limited: false, changed: false }
          : set([...items.slice(0, index), ...items.slice(index + 1)])
      },
      clear() {
        return items.length ? set([]) : { items, limited: false, changed: false }
      },
      grouped() {
        const groups = new Map()
        for (const item of items) {
          let group = groups.get(item.diagramPath)
          if (!group) {
            group = { diagramPath: item.diagramPath, nodes: [], whole: false }
            groups.set(item.diagramPath, group)
          }
          if (item.kind === 'node') {
            if (!group.nodes.includes(item.nodeId)) group.nodes.push(item.nodeId)
          } else group.whole = true
        }
        return Array.from(groups.values())
      },
      targetsForDiagram(diagramPath) {
        return items.filter((item) => item.kind === 'node' && item.diagramPath === diagramPath)
          .map((item) => item.nodeId)
      },
      isWholeDiagramSelected(diagramPath) {
        return items.some((item) => item.kind === 'diagram' && item.diagramPath === diagramPath)
      },
    }
  }

  function normalizeProposalId(raw) {
    const clean = String(raw ?? '').trim()
    if (!PROPOSAL_ID_RE.test(clean) || clean === '.' || clean === '..') return null
    return clean
  }

  function stringList(raw) {
    if (!Array.isArray(raw)) return []
    return Array.from(new Set(raw.map((item) => String(item ?? '').trim()).filter(Boolean))).slice(0, 200)
  }

  function parseEdgeDecisions(raw) {
    if (!Array.isArray(raw)) return []
    const seen = new Set()
    const out = []
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue
      const id = String(item.id ?? '').trim()
      const rule = String(item.rule ?? '').trim()
      const cost = String(item.cost ?? '').trim()
      if (!id || !rule || !cost || seen.has(id)) continue
      seen.add(id)
      out.push({
        id,
        diagram: String(item.diagram ?? '').trim(),
        targets: stringList(item.targets),
        rule,
        cost,
        verdict: VERDICTS.includes(item.verdict) ? item.verdict : 'pending',
      })
    }
    return out
  }

  function defaultProposalMetadata(id) {
    return {
      id,
      title: id,
      status: 'draft',
      strategy: 'model-shift',
      scope: [],
      summary: '',
      complexity: { eliminatedAccidental: [], localizedEssential: [], newAbstractions: [] },
      edgeDecisions: [],
      deletedDiagrams: [],
      files: [],
    }
  }

  function parseProposalMetadata(id, raw) {
    const fallback = defaultProposalMetadata(id)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback
    const complexity = raw.complexity && typeof raw.complexity === 'object' ? raw.complexity : {}
    return {
      id,
      title: String(raw.title ?? '').trim() || fallback.title,
      status: raw.status === 'approved' ? 'approved' : 'draft',
      strategy: STRATEGIES.includes(raw.strategy) ? raw.strategy : fallback.strategy,
      scope: stringList(raw.scope),
      summary: String(raw.summary ?? '').trim(),
      complexity: {
        eliminatedAccidental: stringList(complexity.eliminatedAccidental),
        localizedEssential: stringList(complexity.localizedEssential),
        newAbstractions: stringList(complexity.newAbstractions),
      },
      edgeDecisions: parseEdgeDecisions(raw.edgeDecisions),
      deletedDiagrams: stringList(raw.deletedDiagrams),
      files: stringList(raw.files),
    }
  }

  function diffDiagramLines(base, candidate) {
    const baseLines = String(base ?? '').split(/\r?\n/)
    const nextLines = String(candidate ?? '').split(/\r?\n/)
    const baseSet = new Set(baseLines.map((line) => line.trim()))
    const nextSet = new Set(nextLines.map((line) => line.trim()))
    const added = nextLines.filter((line) => line.trim() && !baseSet.has(line.trim()))
    const removed = baseLines.filter((line) => line.trim() && !nextSet.has(line.trim()))
    return { added, removed }
  }

  function buildProposalSummary(id, metadata, baseSource, candidateSource) {
    const parsed = parseProposalMetadata(id, metadata)
    const diff = diffDiagramLines(baseSource, candidateSource)
    const openAnnotations = countOpenAnnotations(candidateSource)
    return {
      ...parsed,
      openAnnotations,
      addedLines: diff.added.length,
      removedLines: diff.removed.length,
      addedNodes: diff.added.length,
      removedNodes: diff.removed.length,
    }
  }

  function isHumanAuthor(author) {
    const lower = String(author ?? '').trim().toLowerCase()
    return lower === 'human' || lower === 'user'
  }

  function collectHumanAnnotations(annotations) {
    return annotations.filter((ann) => ann.status === 'open'
      && (isHumanAuthor(ann.author) || (ann.replies || []).some((reply) => isHumanAuthor(reply.author))))
  }

  function formatAnnotationBullet(ann) {
    const targets = expandTargetTokens(ann.targets).join(',') || 'diagram'
    const lines = [`- [${ann.kind}] @${targets}: ${ann.message ?? ann.text}`]
    for (const reply of ann.replies || []) {
      if (isHumanAuthor(reply.author)) lines.push(`  - 人工回复：${reply.message ?? reply.text}`)
    }
    return lines.join('\n')
  }

  const LEVER_DESCRIPTIONS = {
    localize: '仅收拢边界（不动产品语义与现有需求，只压制架构偶发复杂度并深模块隔离核心本质）',
    'question-edge': '允许质询边缘需求 E_edge（可识别高代价低收益的边缘规则/历史包袱，算清架构代价账单交我裁决）',
    paradigm: '允许范式跃迁（放开手脚重塑底层真相源、状态模型或模块划分，同时标出可精炼的高代价边缘需求）',
  }

  const VERDICT_LABELS = {
    keep: '保留（按 E_core 深模块封装）',
    cut: '砍掉 / 简化语义',
    discuss: '待讨论',
    pending: '暂未拍板',
  }

  function buildEvolveLaunchPrompt(options) {
    const scopes = options.scopes?.length ? options.scopes : ['.']
    const lines = [
      '请使用 arch-evolve Skill 对以下架构作用域执行归零架构演进：',
      `- 作用域：${scopes.map((scope) => scope === '.' ? '整个工作区' : scope).join(', ')}`,
      `- 演进杠杆：${LEVER_DESCRIPTIONS[options.lever] || LEVER_DESCRIPTIONS['question-edge']}`,
    ]
    if (options.intuition?.trim()) lines.push(`- 直觉焦点：${options.intuition.trim()}`)
    const human = collectHumanAnnotations(options.annotations || [])
    if (human.length) {
      lines.push(`- 图上人工焦点批注（${options.diagramPath || '当前图'}）：`)
      for (const ann of human) lines.push(`  ${formatAnnotationBullet(ann).replace(/\n/g, '\n  ')}`)
    }
    lines.push('请完成源码因果取证后，将复杂度 X 光以 %% @review 标在现状图上，并将理想演进方案写入 .evolve/<proposal-id>/（含 proposal.yml）供我在右侧 Mermaid 演进面板直接切换对比；会话中仅输出极简导览并等待我拍板。')
    return lines.join('\n')
  }

  function buildProposalFeedbackPrompt(options) {
    const proposal = options.proposal
    const lines = [
      `我已在演进面板中完成了对演进方案「${proposal.title}」（id: ${proposal.id}）的批示，请据此迭代更新 .evolve/${proposal.id}/：`,
    ]
    if (proposal.edgeDecisions?.length) {
      lines.push('- E_edge 边缘需求裁决：')
      for (const edge of proposal.edgeDecisions) {
        const loc = edge.diagram ? ` [${edge.diagram} @${edge.targets.join(',')}]` : ''
        lines.push(`  - (${edge.id})${loc} ${edge.rule} → ${VERDICT_LABELS[edge.verdict] || edge.verdict}`)
      }
    }
    const human = collectHumanAnnotations(options.annotations || [])
    if (human.length) {
      lines.push(`- 方案图上的新批注（${options.diagramPath || '当前图'}）：`)
      for (const ann of human) lines.push(`  ${formatAnnotationBullet(ann).replace(/\n/g, '\n  ')}`)
    }
    lines.push('更新完成后在演进面板刷新，并在会话中用几句话说明变动点。')
    return lines.join('\n')
  }

  function buildDiagramNotesFeedbackPrompt(options) {
    const human = collectHumanAnnotations(options.annotations || [])
    const header = options.proposalId
      ? `我在演进方案「${options.proposalId}」的 ${options.diagramPath} 上更新了以下批注与回复，请查看并据此继续演进：`
      : `我在 ${options.diagramPath} 上更新了以下图上批注与回复，请查看并处理：`
    return [header, ...human.map(formatAnnotationBullet)].join('\n')
  }

  function buildApproveHandoffPrompt(result) {
    const lines = [
      `我已在 Mermaid 演进面板批准演进方案「${result.title}」（id: ${result.proposalId}）作为本次演进目标 M*（status: approved）。`,
      `正式工作区图谱（现状 M）与图上全部 %% @review 批注/回复均已原样保留，未做直接覆盖；.evolve/${result.proposalId}/ 中的候选也保留作为目标参照。`,
    ]
    const targets = [...(result.modifiedDiagrams || []), ...(result.addedDiagrams || [])]
    if (targets.length) lines.push(`- 待演化收敛图谱（${targets.length} 张）：${targets.join(', ')}`)
    if (result.deletedDiagrams?.length) lines.push(`- 代码移除后待蒸发旧图：${result.deletedDiagrams.join(', ')}`)
    const decided = (result.edgeDecisions || []).filter((edge) => edge.verdict !== 'pending')
    if (decided.length) {
      lines.push('- 已拍板边缘约束（E_edge）：')
      for (const edge of decided) lines.push(`  - [${edge.id}] ${VERDICT_LABELS[edge.verdict] || edge.verdict}：${edge.rule}`)
    }
    lines.push('请按 arch-evolve Phase 4 + arch-modeling 执行「双图对照渐进演化」：1) 切勿预先用目标图覆盖正式工作区图谱，始终保持正式图谱诚实反映当前代码；2) 结合正式图谱上的全部 %% @review 证据与 .evolve/ 中的目标 M*，按垂直切片一小步一小步重构代码并跑通测试；3) 每落完一个切片，同步推进正式图谱，并把该切片解决的 %% @review 批注逐条标为 status=resolved；4) 全部切片收敛且阶段 2 图-码终审确认无 kind=drift / kind=accidental 后，通知我归档清空 .evolve/。')
    return lines.join('\n')
  }

  function parseYamlScalar(raw) {
    const text = String(raw ?? '').trim()
    if (!text || text === 'null' || text === '~') return ''
    const quoted = /^(['"])(.*)\1$/.exec(text)
    if (quoted) {
      return quoted[1] === '"'
        ? quoted[2].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\')
        : quoted[2].replace(/''/g, "'")
    }
    return text
  }

  function quoteYaml(value) {
    const text = String(value ?? '')
    if (!text || /[\r\n:#\[\]{}&*!|>'"%@`]|^\s|\s$/.test(text)) {
      return JSON.stringify(text)
    }
    return text
  }

  function parseProposalYaml(raw) {
    const lines = String(raw ?? '').replace(/\r\n/g, '\n').split('\n')
    const root = {}
    const stack = [{ indent: -1, value: root }]
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]
      if (!line.trim() || /^\s*#/.test(line)) continue
      const indent = line.match(/^ */)[0].length
      const body = line.slice(indent)
      while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop()
      const parent = stack[stack.length - 1].value
      const listItem = /^-\s+(.*)$/.exec(body)
      if (listItem) {
        if (!Array.isArray(parent)) continue
        const rest = listItem[1].trim()
        const inline = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(rest)
        if (inline) {
          const obj = {}
          obj[inline[1]] = parseYamlScalar(inline[2])
          parent.push(obj)
          stack.push({ indent, value: obj })
        } else {
          parent.push(parseYamlScalar(rest))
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
        const container = /^\s*-\s/.test(nextLine) && nextLine.match(/^ */)[0].length > indent ? [] : {}
        parent[key] = container
        stack.push({ indent, value: container })
      } else {
        parent[key] = parseYamlScalar(value)
      }
    }
    const listOfMap = (value) => Array.isArray(value)
      ? value.filter((item) => item && typeof item === 'object')
      : []
    const listOfString = (value) => Array.isArray(value)
      ? value.filter((item) => typeof item === 'string' || typeof item === 'number').map((item) => String(item).trim()).filter(Boolean)
      : []
    const complexity = root.complexity && typeof root.complexity === 'object' ? root.complexity : {}
    return parseProposalMetadata(String(root.id ?? ''), {
      title: root.title,
      status: root.status,
      strategy: root.strategy,
      scope: listOfString(root.scope),
      summary: root.summary,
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

  function formatProposalYaml(metadata) {
    const meta = parseProposalMetadata(metadata?.id ?? '', metadata)
    const lines = [
      `title: ${quoteYaml(meta.title)}`,
      `status: ${meta.status}`,
      `strategy: ${meta.strategy}`,
      'scope:',
      ...meta.scope.map((item) => `  - ${quoteYaml(item)}`),
      `summary: ${quoteYaml(meta.summary)}`,
      'complexity:',
      '  eliminatedAccidental:',
      ...meta.complexity.eliminatedAccidental.map((item) => `    - ${quoteYaml(item)}`),
      '  localizedEssential:',
      ...meta.complexity.localizedEssential.map((item) => `    - ${quoteYaml(item)}`),
      '  newAbstractions:',
      ...meta.complexity.newAbstractions.map((item) => `    - ${quoteYaml(item)}`),
      'edgeDecisions:',
    ]
    if (meta.edgeDecisions.length === 0) lines.push('  []')
    for (const edge of meta.edgeDecisions) {
      lines.push(`  - id: ${quoteYaml(edge.id)}`)
      lines.push(`    diagram: ${quoteYaml(edge.diagram)}`)
      lines.push('    targets:')
      for (const target of edge.targets) lines.push(`      - ${quoteYaml(target)}`)
      lines.push(`    rule: ${quoteYaml(edge.rule)}`)
      lines.push(`    cost: ${quoteYaml(edge.cost)}`)
      lines.push(`    verdict: ${edge.verdict}`)
    }
    lines.push('deletedDiagrams:')
    if (meta.deletedDiagrams.length === 0) lines.push('  []')
    else for (const item of meta.deletedDiagrams) lines.push(`  - ${quoteYaml(item)}`)
    return `${lines.join('\n')}\n`
  }

  function remainingDiffCount(summary) {
    return (summary?.modifiedDiagrams?.length ?? 0)
      + (summary?.addedDiagrams?.length ?? 0)
      + (summary?.deletedDiagrams?.length ?? 0)
  }

  function proposalChangedDiagrams(summary) {
    const all = [
      ...(summary?.modifiedDiagrams ?? []),
      ...(summary?.addedDiagrams ?? []),
      ...(summary?.deletedDiagrams ?? []),
    ]
    const unique = [...new Set(all)]
    const priority = (path) => {
      const lower = String(path).toLowerCase()
      const file = lower.slice(lower.lastIndexOf('/') + 1)
      if (file === 'context.mmd') return 0
      if (file === 'domain.mmd') return 1
      if (file.startsWith('class') || file === 'dto.mmd') return 2
      if (file.startsWith('flow')) return 3
      if (file.startsWith('seq')) return 4
      return 5
    }
    return unique.sort((a, b) => (priority(a) - priority(b)) || a.localeCompare(b))
  }

  function candidateLensPlan(proposal, selectedPath) {
    if (!proposal) return { onlyChanged: false, targetPath: null, notice: null }
    const changed = proposalChangedDiagrams(proposal)
    if (changed.length === 0) return { onlyChanged: false, targetPath: null, notice: 'no-changes' }
    if (selectedPath && changed.includes(selectedPath)) {
      return { onlyChanged: true, targetPath: null, notice: null }
    }
    return { onlyChanged: true, targetPath: changed[0], notice: 'jumped' }
  }

  function convergenceFingerprint(summary) {
    return JSON.stringify({
      modified: summary?.modifiedDiagrams ?? [],
      added: summary?.addedDiagrams ?? [],
      deleted: summary?.deletedDiagrams ?? [],
      addedNodes: summary?.addedNodes ?? 0,
      removedNodes: summary?.removedNodes ?? 0,
      openAnnotations: summary?.openAnnotations ?? 0,
    })
  }

  function proposalEndAction(proposal) {
    if (!proposal || proposal.status !== 'approved') return 'discard'
    return remainingDiffCount(proposal) === 0 ? 'archive' : 'discard'
  }

  function parseLifecycleRecord(raw) {
    try {
      const parsed = raw && typeof raw === 'object' ? raw : JSON.parse(String(raw ?? ''))
      if (!parsed || typeof parsed !== 'object') return null
      if (parsed.phase !== 'approved' && parsed.phase !== 'converging') return null
      return {
        phase: parsed.phase,
        ...(typeof parsed.approvedFingerprint === 'string'
          ? { approvedFingerprint: parsed.approvedFingerprint }
          : {}),
      }
    } catch {
      return null
    }
  }

  function lifecycleStateOf(metadata, record, fingerprint) {
    const status = metadata?.status === 'approved' ? 'approved' : 'draft'
    if (status === 'draft') return 'draft'
    if (record?.phase === 'converging') return 'converging'
    if (record?.approvedFingerprint && fingerprint && record.approvedFingerprint !== fingerprint) {
      return 'converging'
    }
    return 'approved'
  }

  root.KettuReview = {
    ANNOTATION_KINDS,
    KIND_COLORS,
    STATUS_VALUES,
    STRATEGIES,
    VERDICTS,
    PROPOSAL_STATES,
    MAX_SELECTION_ITEMS,
    normalizeKind,
    normalizeStatus,
    colorForKind,
    isAnnotationCommentLine,
    parseAnnotationLine,
    parseReplyLine,
    parseAnnotations,
    fromReviewLines,
    expandTargetTokens,
    stripAnnotationLines,
    countOpenAnnotations,
    formatAnnotationLine,
    formatReplyLine,
    appendAnnotation,
    appendReply,
    setAnnotationStatus,
    deleteAnnotation,
    clearResolvedAnnotations,
    applyReviewMutation,
    createSelectionContext,
    normalizeProposalId,
    defaultProposalMetadata,
    parseProposalMetadata,
    parseEdgeDecisions,
    diffDiagramLines,
    buildProposalSummary,
    collectHumanAnnotations,
    buildEvolveLaunchPrompt,
    buildProposalFeedbackPrompt,
    buildDiagramNotesFeedbackPrompt,
    buildApproveHandoffPrompt,
    parseProposalYaml,
    formatProposalYaml,
    remainingDiffCount,
    proposalChangedDiagrams,
    candidateLensPlan,
    convergenceFingerprint,
    proposalEndAction,
    parseLifecycleRecord,
    lifecycleStateOf,
  }
})(typeof window !== 'undefined' ? window : globalThis)
