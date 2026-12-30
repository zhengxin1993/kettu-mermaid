import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'
import { loadPlugin } from '@kettuai/plugin-api/testing'

const root = path.resolve(import.meta.dirname, '..')

const message = (plugin, payload, extra = {}) =>
  plugin.emit('ui.message', {
    view: 'studio',
    frame: 'frame-1',
    locale: 'zh-CN',
    params: {},
    message: payload,
    ...extra,
  })

const answer = (plugin) => plugin.posted.findLast((entry) => entry.frame === 'frame-1')?.message

const workspaceOptions = {
  workspace: {
    projects: [
      {
        projectKey: 'project-1',
        projectName: 'Person',
        projectPath: '/home/you/person',
        missing: false,
        pinned: true,
        archived: false,
        lastActivityAt: 100,
      },
      {
        projectKey: 'project-missing',
        projectName: 'Missing',
        projectPath: null,
        missing: true,
        pinned: false,
        archived: false,
        lastActivityAt: 200,
      },
      {
        projectKey: 'project-archived',
        projectName: 'Archived',
        projectPath: null,
        missing: false,
        pinned: false,
        archived: true,
        lastActivityAt: 300,
      },
    ],
  },
  files: {
    projects: {
      'project-1': {
        'docs/existing.mmd': 'flowchart LR\n  Old --> File',
        'docs/architecture.mmd': 'flowchart LR\n  API --> Worker\n  Worker --> DB\n%% kettu-mermaid-meta {"graph":{"nodes":[{"id":"API","type":"process","label":"API","x":60,"y":60}],"edges":[]},"annotations":[{"id":"n1","text":"入口","x":0.2,"y":0.3,"color":"green"}]}',
      },
    },
  },
}

test('opens Mermaid Studio with a starter diagram', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' })
  const data = answer(plugin)
  assert.equal(data.type, 'library')
  assert.equal(data.items.length, 1)
  assert.equal(data.activeId, data.activeDiagram.id)
  assert.match(data.activeDiagram.source, /^flowchart/)
  assert.equal(data.activeDiagram.title, '欢迎使用 Mermaid')
  assert.equal(data.activeDiagram.graph, null)
  assert.deepEqual(data.activeDiagram.annotations, [])
})

test('saves a diagram and updates its library entry', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' })
  const id = answer(plugin).activeDiagram.id

  await message(plugin, {
    type: 'save',
    id,
    title: '发布流程',
    source: 'sequenceDiagram\n  A->>B: hello',
    revision: 3,
  })

  const saved = answer(plugin)
  assert.deepEqual(saved, {
    type: 'saved',
    id,
    revision: 3,
    updatedAt: saved.updatedAt,
  })
  assert.equal(plugin.storage.get(`diagram:${id}`).title, '发布流程')
  assert.equal(plugin.storage.get('library')[0].title, '发布流程')
})

test('saves builder nodes and diagram annotations', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' })
  const id = answer(plugin).activeDiagram.id

  await message(plugin, {
    type: 'save',
    id,
    title: '审核流程',
    source: 'flowchart LR\n  A(["开始"]) --> B["审核"]',
    graph: {
      nodes: [
        { id: 'A', type: 'start', label: '开始', x: 80, y: 60 },
        { id: 'B', type: 'process', label: '审核', x: 360, y: 60 },
      ],
      edges: [
        { id: 'edge-1', from: 'A', to: 'B', label: '提交' },
      ],
    },
    annotations: [
      { id: 'note-1', text: '这里需要人工复核', x: 0.25, y: 0.75, color: 'blue' },
    ],
    revision: 1,
  })

  const stored = plugin.storage.get(`diagram:${id}`)
  assert.equal(stored.graph.nodes.length, 2)
  assert.equal(stored.graph.edges[0].label, '提交')
  assert.equal(stored.annotations.length, 1)
  assert.equal(stored.annotations[0].id, 'note-1')
  assert.equal(stored.annotations[0].text, '这里需要人工复核')
  assert.equal(stored.annotations[0].color, 'blue')
  assert.equal(stored.annotations[0].kind, 'question')
  assert.equal(stored.annotations[0].status, 'open')
  assert.deepEqual(stored.annotations[0].targets, [])
  assert.deepEqual(stored.annotations[0].replies, [])

  await message(plugin, { type: 'load', id })
  const loaded = answer(plugin).diagram
  assert.equal(loaded.graph.nodes[1].label, '审核')
  assert.equal(loaded.annotations[0].color, 'blue')
})

test('cleans invalid builder data and annotation values', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' })
  const id = answer(plugin).activeDiagram.id

  await message(plugin, {
    type: 'save',
    id,
    title: '清洗测试',
    source: 'flowchart LR\n  A --> B',
    graph: {
      nodes: [
        { id: 'A', type: 'unknown', label: '  ', x: -20, y: 900 },
        { id: 'bad id', type: 'process', label: '忽略', x: 0, y: 0 },
        { id: 'B', type: 'decision', label: '判断', x: 200, y: 100 },
      ],
      edges: [
        { id: 'edge-1', from: 'A', to: 'B', label: ' 是 ' },
        { id: 'edge-2', from: 'A', to: 'missing', label: '无效' },
      ],
    },
    annotations: [
      { id: 'n1', text: '  有效批注  ', x: 2, y: -1, color: 'orange' },
      { id: 'n2', text: '   ', x: 0.5, y: 0.5, color: 'blue' },
    ],
    revision: 1,
  })

  const stored = plugin.storage.get(`diagram:${id}`)
  assert.equal(stored.graph.nodes.length, 2)
  assert.deepEqual(stored.graph.nodes[0], {
    id: 'A',
    type: 'process',
    label: 'A',
    x: 0,
    y: 600,
  })
  assert.equal(stored.graph.edges.length, 1)
  assert.equal(stored.graph.edges[0].label, '是')
  assert.equal(stored.annotations.length, 1)
  assert.equal(stored.annotations[0].id, 'n1')
  assert.equal(stored.annotations[0].text, '有效批注')
  assert.equal(stored.annotations[0].x, 1)
  assert.equal(stored.annotations[0].y, 0)
  assert.equal(stored.annotations[0].color, 'yellow')
  assert.equal(stored.annotations[0].kind, 'design')
  assert.equal(stored.annotations[0].status, 'open')
})

test('opens a .mmd file in the project for preview and editing', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, { type: 'open' }, {
    subject: {
      slot: 'file.preview',
      id: 'mermaid-file',
      file: {
        name: 'architecture.mmd',
        path: 'docs/architecture.mmd',
        size: 42,
        text: 'flowchart LR\n  API --> Worker\n  Worker --> DB\n%% kettu-mermaid-meta {"graph":{"nodes":[{"id":"API","type":"process","label":"API","x":60,"y":60}],"edges":[]},"annotations":[{"id":"n1","text":"入口","x":0.2,"y":0.3,"color":"green"}]}',
        at: { project: 'project-1', path: 'docs/architecture.mmd' },
      },
    },
  })

  const opened = answer(plugin)
  assert.equal(opened.type, 'workspaceOpened')
  assert.equal(opened.workspace, 'project-1')
  assert.equal(opened.path, 'docs/architecture.mmd')
  assert.equal(opened.title, 'architecture')
  assert.match(opened.source, /API --> Worker/)
  assert.doesNotMatch(opened.source, /kettu-mermaid-meta/)
  assert.equal(opened.graph.nodes[0].label, 'API')
  assert.equal(opened.annotations[0].text, '入口')
})

test('shows a .mmd file without a named project as a read-only document', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' }, {
    subject: {
      slot: 'file.preview',
      id: 'mermaid-file',
      file: {
        name: 'architecture.mmd',
        path: 'docs/architecture.mmd',
        size: 42,
        text: 'flowchart LR\n  API --> Worker\n  Worker --> DB\n%% kettu-mermaid-meta {"graph":{"nodes":[{"id":"API","type":"process","label":"API","x":60,"y":60}],"edges":[]},"annotations":[{"id":"n1","text":"入口","x":0.2,"y":0.3,"color":"green"}]}',
      },
    },
  })

  const document = answer(plugin)
  assert.equal(document.type, 'document')
  assert.equal(document.origin, 'file')
  assert.equal(document.title, 'architecture.mmd')
  assert.match(document.source, /API --> Worker/)
  assert.doesNotMatch(document.source, /kettu-mermaid-meta/)
  assert.equal(document.graph.nodes[0].label, 'API')
  assert.equal(document.annotations[0].text, '入口')
  assert.match(document.note, /只读/)
})

test('shows a Mermaid code block as a read-only document', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' }, {
    subject: {
      slot: 'code.fence',
      id: 'mermaid-code',
      code: {
        language: 'mermaid',
        text: 'sequenceDiagram\n  Alice->>Bob: Hi',
      },
    },
  })

  const document = answer(plugin)
  assert.equal(document.type, 'document')
  assert.equal(document.origin, 'code')
  assert.equal(document.title, 'Mermaid 代码块')
  assert.match(document.source, /Alice->>Bob/)
})

test('imports a preview as a new editable diagram', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, {
    type: 'import',
    title: '架构图',
    source: 'flowchart LR\n  A --> B',
  })

  const imported = answer(plugin)
  assert.equal(imported.type, 'imported')
  assert.equal(imported.diagram.title, '架构图')
  assert.equal(imported.items.length, 1)
  assert.equal(plugin.storage.get(`diagram:${imported.diagram.id}`).source, 'flowchart LR\n  A --> B')
})

test('deleting the last diagram leaves a fresh starter', async () => {
  const plugin = loadPlugin(root)
  await message(plugin, { type: 'open' })
  const first = answer(plugin)
  await message(plugin, { type: 'delete', id: first.activeDiagram.id })

  const deleted = answer(plugin)
  assert.equal(deleted.type, 'deleted')
  assert.equal(deleted.items.length, 1)
  assert.notEqual(deleted.activeId, first.activeDiagram.id)
  assert.match(deleted.activeDiagram.source, /^flowchart/)
})

test('the fallback page shows Mermaid source', async () => {
  const plugin = loadPlugin(root)
  const view = await plugin.hook('view.data', {
    view: 'plain',
    params: {},
    locale: 'zh-CN',
  })
  assert.equal(view.blocks[0].type, 'heading')
  assert.equal(view.blocks.at(-1).type, 'code')
  assert.equal(view.blocks.at(-1).language, 'mermaid')
})

test('open lists usable workspaces and remembers the selected one', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, { type: 'open' })
  const data = answer(plugin)

  assert.equal(data.type, 'library')
  assert.deepEqual(data.workspace.projects, [{ key: 'project-1', name: 'Person' }])
  assert.equal(data.workspace.selected, 'project-1')
  assert.equal(data.workspace.fileName, 'diagram.mmd')

  await message(plugin, {
    type: 'setWorkspace',
    workspace: 'project-1',
    fileName: 'diagrams/release.mmd',
  })
  assert.equal(answer(plugin).type, 'workspaceSet')
  assert.equal(plugin.storage.get('workspace'), 'project-1')
  assert.equal(plugin.storage.get('fileName'), 'diagrams/release.mmd')
})

test('saves a diagram into the chosen workspace with a custom file name', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, { type: 'open' })
  const id = answer(plugin).activeDiagram.id

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'diagrams/release',
    source: 'flowchart LR\n  A["开始"] --> B["发布"]',
    graph: {
      nodes: [
        { id: 'A', type: 'start', label: '开始', x: 60, y: 60 },
        { id: 'B', type: 'process', label: '发布', x: 320, y: 60 },
      ],
      edges: [{ id: 'edge-1', from: 'A', to: 'B', label: '' }],
    },
    annotations: [
      { id: 'note-1', text: '上线前检查', x: 0.4, y: 0.5, color: 'green' },
    ],
  })

  const saved = answer(plugin)
  assert.equal(saved.type, 'workspaceSaved')
  assert.equal(saved.workspace, 'project-1')
  assert.equal(saved.projectName, 'Person')
  assert.equal(saved.path, 'diagrams/release.mmd')
  assert.equal(saved.fileName, 'diagrams/release.mmd')

  const text = plugin.files.text({ project: 'project-1', path: 'diagrams/release.mmd' })
  assert.match(text, /flowchart LR/)
  assert.match(text, /%% kettu-mermaid-meta /)
  assert.match(text, /上线前检查/)
  assert.equal(plugin.storage.get('workspace'), 'project-1')
  assert.equal(plugin.storage.get('fileName'), 'diagrams/release.mmd')
  assert.ok(id)
})

test('asks before overwriting an existing workspace file', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  const original = plugin.files.text({ project: 'project-1', path: 'docs/existing.mmd' })

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/existing.mmd',
    source: 'flowchart LR\n  New --> File',
  })
  const conflict = answer(plugin)
  assert.equal(conflict.type, 'workspaceConflict')
  assert.equal(conflict.workspace, 'project-1')
  assert.equal(conflict.path, 'docs/existing.mmd')
  assert.equal(plugin.files.text({ project: 'project-1', path: 'docs/existing.mmd' }), original)

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/existing.mmd',
    source: 'flowchart LR\n  New --> File',
    overwrite: true,
  })
  const saved = answer(plugin)
  assert.equal(saved.type, 'workspaceSaved')
  assert.equal(plugin.files.text({ project: 'project-1', path: 'docs/existing.mmd' }), 'flowchart LR\n  New --> File')
})

test('opens a workspace file and restores builder graph and annotations', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, { type: 'open' })

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/roundtrip.mmd',
    source: 'flowchart LR\n  A["开始"] --> B["完成"]',
    graph: {
      nodes: [
        { id: 'A', type: 'start', label: '开始', x: 60, y: 60 },
        { id: 'B', type: 'end', label: '完成', x: 320, y: 60 },
      ],
      edges: [{ id: 'edge-1', from: 'A', to: 'B', label: '' }],
    },
    annotations: [
      { id: 'note-1', text: '保留批注', x: 0.3, y: 0.6, color: 'blue' },
    ],
  })

  await message(plugin, {
    type: 'openWorkspaceFile',
    workspace: 'project-1',
    fileName: 'docs/roundtrip.mmd',
  })
  const opened = answer(plugin)
  assert.equal(opened.type, 'workspaceOpened')
  assert.equal(opened.path, 'docs/roundtrip.mmd')
  assert.equal(opened.title, 'roundtrip')
  assert.equal(
    opened.source,
    'flowchart LR\n  A["开始"] --> B["完成"]\n\n%% @review id=note-1 author=human kind=question status=open targets=diagram | 保留批注',
  )
  assert.equal(opened.graph.nodes.length, 2)
  assert.equal(opened.graph.edges[0].to, 'B')
  assert.equal(opened.annotations.length, 1)
  assert.equal(opened.annotations[0].id, 'note-1')
  assert.equal(opened.annotations[0].text, '保留批注')
  assert.equal(opened.annotations[0].kind, 'question')
  assert.equal(opened.annotations[0].status, 'open')
})

test('preserves overlay connections in workspace metadata', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, { type: 'open' })
  const source = 'pie showData\n  "甲" : 40\n  "乙" : 60'
  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/overlay.mmd',
    source,
    graph: {
      nodes: [
        { id: 'pieSlice1', type: 'slice', label: '甲', x: 70, y: 70 },
        { id: 'pieSlice2', type: 'slice', label: '乙', x: 280, y: 70 },
      ],
      edges: [{ id: 'visRel1', from: 'pieSlice1', to: 'pieSlice2', label: '对比', visual: true, arrow: '-.->', bend: -60 }],
    },
    annotations: [],
  })
  const stored = plugin.files.text({ project: 'project-1', path: 'docs/overlay.mmd' })
  assert.equal(stored.startsWith(`${source}\n%% kettu-mermaid-meta `), true)
  await message(plugin, {
    type: 'openWorkspaceFile',
    workspace: 'project-1',
    fileName: 'docs/overlay.mmd',
  })
  const opened = answer(plugin)
  assert.equal(opened.source, source)
  assert.deepEqual(opened.graph.edges, [
    { id: 'visRel1', from: 'pieSlice1', to: 'pieSlice2', label: '对比', visual: true, arrow: '-.->', bend: -60 },
  ])
})

test('round-trips semantic annotations with node targets and threaded replies', async () => {
  const plugin = loadPlugin(root, workspaceOptions)

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/review.mmd',
    source: 'flowchart LR\n  API --> Worker\n  Worker --> DB',
    annotations: [
      {
        id: 'review-1',
        text: 'Worker should not own persistence',
        x: 0.4,
        y: 0.5,
        kind: 'design',
        status: 'open',
        targets: ['Worker', '@DB', 'bad target', 'Worker'],
        author: 'human',
        replies: [
          { id: 'r1', text: 'Move this behind a repository port', author: 'ai:architect', createdAt: 100 },
          { text: '   ', author: 'human' },
          { id: 'r2', text: 'Agreed, resolve after extraction', author: 'human', createdAt: 200 },
        ],
      },
    ],
  })

  assert.equal(answer(plugin).type, 'workspaceSaved')
  const text = plugin.files.text({ project: 'project-1', path: 'docs/review.mmd' })
  assert.match(text, /%% kettu-mermaid-meta /)

  await message(plugin, {
    type: 'openWorkspaceFile',
    workspace: 'project-1',
    fileName: 'docs/review.mmd',
  })
  const opened = answer(plugin)
  assert.equal(opened.type, 'workspaceOpened')
  assert.equal(opened.annotations[0].kind, 'design')
  assert.deepEqual(opened.annotations[0].targets, ['Worker', 'DB'])
  assert.equal(opened.annotations[0].replies.length, 2)
  assert.equal(opened.annotations[0].replies[0].author, 'ai:architect')
  assert.equal(opened.annotations[0].replies[1].text, 'Agreed, resolve after extraction')
})

test('rejects unsafe or unsupported workspace file names', async () => {
  const plugin = loadPlugin(root, workspaceOptions)

  for (const fileName of ['../escape.mmd', '/absolute.mmd', 'notes.txt', 'docs/']) {
    await message(plugin, {
      type: 'saveWorkspace',
      workspace: 'project-1',
      fileName,
      source: 'flowchart LR\n  A --> B',
    })
    const result = answer(plugin)
    assert.equal(result.type, 'workspaceError', fileName)
  }
})

test('reports a missing workspace file when opening', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  await message(plugin, {
    type: 'openWorkspaceFile',
    workspace: 'project-1',
    fileName: 'docs/missing.mmd',
  })
  const result = answer(plugin)
  assert.equal(result.type, 'workspaceError')
  assert.match(result.text, /还没有这个文件/)
})

test('reviewMutation writes canonical @review and @reply lines without changing the diagram body', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  const body = 'flowchart LR\n  API --> Worker\n  Worker --> DB'

  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/live-review.mmd',
    source: body,
  })

  await message(plugin, {
    type: 'reviewMutation',
    workspace: 'project-1',
    fileName: 'docs/live-review.mmd',
    mutation: {
      operation: 'add',
      input: {
        id: 'r1',
        author: 'human',
        kind: 'design',
        targets: ['Worker'],
        text: 'Worker should not own persistence',
      },
    },
    notePos: { r1: [0.4, 0.5] },
  })
  let applied = answer(plugin)
  assert.equal(applied.type, 'reviewApplied')
  assert.equal(applied.changed, true)
  assert.match(applied.source, /%% @review id=r1 author=human kind=design status=open targets=Worker \| Worker should not own persistence/)
  assert.equal(applied.annotations[0].id, 'r1')
  assert.deepEqual(applied.annotations[0].targets, ['Worker'])
  assert.equal(applied.annotations[0].x, 0.4)

  await message(plugin, {
    type: 'reviewMutation',
    workspace: 'project-1',
    fileName: 'docs/live-review.mmd',
    mutation: {
      operation: 'reply',
      annotationId: 'r1',
      input: { author: 'ai:architect', message: 'Extract a repository port' },
    },
  })
  applied = answer(plugin)
  assert.match(applied.source, /%% @reply to=r1 author=ai:architect \| Extract a repository port/)
  assert.equal(applied.annotations[0].replies.length, 1)

  await message(plugin, {
    type: 'reviewMutation',
    workspace: 'project-1',
    fileName: 'docs/live-review.mmd',
    mutation: { operation: 'set-status', annotationId: 'r1', status: 'resolved' },
  })
  applied = answer(plugin)
  assert.equal(applied.annotations[0].status, 'resolved')

  const text = plugin.files.text({ project: 'project-1', path: 'docs/live-review.mmd' })
  assert.match(text, /^flowchart LR\n  API --> Worker\n  Worker --> DB\n/)
  assert.match(text, /status=resolved/)
  assert.match(text, /%% kettu-mermaid-meta /)

  await message(plugin, {
    type: 'reviewMutation',
    workspace: 'project-1',
    fileName: 'docs/live-review.mmd',
    mutation: { operation: 'delete', annotationId: 'missing' },
  })
  applied = answer(plugin)
  assert.equal(applied.changed, false)
})

test('evolution proposals use copy-on-write candidates and a lifecycle ledger', async () => {
  const plugin = loadPlugin(root, workspaceOptions)
  const formal = 'flowchart LR\n  API --> Worker\n  Worker --> DB'
  await message(plugin, {
    type: 'saveWorkspace',
    workspace: 'project-1',
    fileName: 'docs/flow.mmd',
    source: formal,
  })

  await message(plugin, {
    type: 'proposalCreate',
    workspace: 'project-1',
    proposalId: 'p1',
    title: 'Collapse persistence boundary',
    strategy: 'refine-and-shift',
    summary: 'Move persistence behind a port',
    path: 'docs/flow.mmd',
    source: `${formal}\n  Worker --> Port\n  Port --> DB`,
  })
  let created = answer(plugin)
  assert.equal(created.type, 'proposalSaved')
  assert.equal(created.proposal.id, 'p1')
  assert.equal(created.proposal.status, 'draft')
  assert.deepEqual(created.proposal.modifiedDiagrams, ['docs/flow.mmd'])
  assert.equal(created.proposal.addedNodes, 2)
  assert.equal(plugin.files.text({ project: 'project-1', path: 'docs/flow.mmd' }), formal)
  assert.match(
    plugin.files.text({ project: 'project-1', path: '.evolve/p1/docs/flow.mmd' }),
    /Worker --> Port/,
  )
  const yaml = plugin.files.text({ project: 'project-1', path: '.evolve/p1/proposal.yml' })
  assert.match(yaml, /title: Collapse persistence boundary/)
  assert.match(yaml, /status: draft/)

  await message(plugin, {
    type: 'proposalMetadata',
    workspace: 'project-1',
    proposalId: 'p1',
    metadata: {
      title: 'Collapse persistence boundary',
      status: 'draft',
      strategy: 'refine-and-shift',
      scope: ['.arch/domain.mmd'],
      summary: 'Move persistence behind a port',
      complexity: {
        eliminatedAccidental: ['Worker persistence coupling'],
        localizedEssential: ['Transaction boundary'],
        newAbstractions: [],
      },
      edgeDecisions: [{
        id: 'E_edge-1',
        diagram: 'docs/flow.mmd',
        targets: ['Worker', 'DB'],
        rule: 'Batch job keeps direct SQL',
        cost: 'Temporary adapter',
        verdict: 'pending',
      }],
    },
  })
  let saved = answer(plugin)
  assert.equal(saved.proposal.edgeDecisions[0].verdict, 'pending')
  assert.deepEqual(saved.proposal.complexity.localizedEssential, ['Transaction boundary'])

  await message(plugin, {
    type: 'proposalVerdict',
    workspace: 'project-1',
    proposalId: 'p1',
    edgeId: 'E_edge-1',
    verdict: 'cut',
  })
  saved = answer(plugin)
  assert.equal(saved.proposal.edgeDecisions[0].verdict, 'cut')

  await message(plugin, {
    type: 'proposalRead',
    workspace: 'project-1',
    proposalId: 'p1',
    path: 'docs/flow.mmd',
  })
  const read = answer(plugin)
  assert.equal(read.type, 'proposalDiagram')
  assert.equal(read.selected, 'candidate')
  assert.equal(read.proposalStatus, 'modified')
  assert.match(read.mermaid, /Worker --> Port/)

  await message(plugin, {
    type: 'proposalWrite',
    workspace: 'project-1',
    proposalId: 'p1',
    path: 'docs/flow.mmd',
    mermaid: `${formal}\n  Worker --> Port\n  Port --> DB\n  Port --> Audit`,
    graph: {
      nodes: [{ id: 'Worker', type: 'process', label: 'Worker', x: 10, y: 20 }],
      edges: [],
    },
  })
  const written = answer(plugin)
  assert.equal(written.type, 'proposalSaved')
  assert.equal(written.proposal.addedNodes, 4)
  assert.equal(plugin.files.text({ project: 'project-1', path: 'docs/flow.mmd' }), formal)
  assert.match(
    plugin.files.text({ project: 'project-1', path: '.evolve/p1/docs/flow.mmd' }),
    /"id":"Worker"/,
  )

  await message(plugin, {
    type: 'proposalRead',
    workspace: 'project-1',
    proposalId: 'p1',
    path: 'docs/flow.mmd',
  })
  const reread = answer(plugin)
  assert.equal(reread.graph.nodes[0].id, 'Worker')

  await message(plugin, {
    type: 'reviewMutation',
    workspace: 'project-1',
    proposalId: 'p1',
    fileName: 'docs/flow.mmd',
    mutation: {
      operation: 'add',
      input: {
        id: 'c1',
        author: 'human',
        kind: 'question',
        targets: ['Worker'],
        text: 'Keep the port boundary shallow',
      },
    },
  })
  const reviewed = answer(plugin)
  assert.equal(reviewed.type, 'reviewApplied')
  assert.equal(reviewed.proposalId, 'p1')
  assert.match(
    plugin.files.text({ project: 'project-1', path: '.evolve/p1/docs/flow.mmd' }),
    /%% @review id=c1 author=human kind=question/,
  )
  assert.doesNotMatch(
    plugin.files.text({ project: 'project-1', path: 'docs/flow.mmd' }),
    /id=c1/,
  )

  await message(plugin, {
    type: 'proposalCreate',
    workspace: 'project-1',
    proposalId: 'p2',
    title: 'Sibling proposal',
    path: 'docs/flow.mmd',
    source: formal,
  })
  assert.equal(answer(plugin).type, 'proposalSaved')

  await message(plugin, {
    type: 'proposalStatus',
    workspace: 'project-1',
    proposalId: 'p1',
    status: 'approved',
  })
  const approved = answer(plugin)
  assert.equal(approved.proposal.status, 'approved')
  assert.equal(approved.proposals.length, 1)
  assert.equal(approved.proposals[0].id, 'p1')
  const lifecycle = JSON.parse(
    plugin.files.text({ project: 'project-1', path: '.evolve/p1/.lifecycle.json' }),
  )
  assert.equal(lifecycle.phase, 'approved')
  assert.equal(typeof lifecycle.approvedFingerprint, 'string')

  await message(plugin, {
    type: 'proposalVerdict',
    workspace: 'project-1',
    proposalId: 'p1',
    edgeId: 'E_edge-1',
    verdict: 'keep',
  })
  assert.equal(answer(plugin).type, 'workspaceError')

  await message(plugin, { type: 'proposalEnd', workspace: 'project-1', proposalId: 'p1' })
  const ended = answer(plugin)
  assert.equal(ended.type, 'proposals')
  assert.equal(ended.proposals.length, 0)
})
