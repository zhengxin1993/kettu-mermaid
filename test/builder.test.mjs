import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

await import('../sh.kettu/ui/builder.js')

const root = path.resolve(import.meta.dirname, '..')
const builder = globalThis.MermaidBuilder

function loadTemplates() {
  const app = fs.readFileSync(path.join(root, 'sh.kettu', 'ui', 'app.js'), 'utf8')
  const marker = 'const TEMPLATES = '
  const start = app.indexOf(marker)
  const end = app.indexOf('\n\n  const BUILDER_STAGE_WIDTH', start)
  assert.ok(start >= 0 && end > start, 'template table should exist in app.js')
  return Function(`return (${app.slice(start + marker.length, end)})`)()
}

const templates = loadTemplates()
const byId = new Map(templates.map((template) => [template.id, template]))

test('all templates parse and serialize without changing source', () => {
  assert.equal(templates.length, 13)
  for (const template of templates) {
    const doc = builder.parse(template.source)
    assert.ok(doc, `${template.id} should parse`)
    assert.equal(builder.serialize(doc), template.source, `${template.id} should round-trip`)
    assert.ok(builder.palette(doc.type).length > 0, `${template.id} should expose builder items`)
    assert.ok(doc.items.length > 0, `${template.id} should expose editable items`)
    for (const item of doc.items) {
      assert.ok(builder.fieldsForItem(doc, item).length > 0, `${template.id}/${item.id} should have fields`)
    }
    for (const relation of doc.relations.filter((entry) => !entry.derived)) {
      assert.ok(
        builder.fieldsForRelation(doc, relation).length > 0,
        `${template.id}/${relation.id} should have relation fields`,
      )
    }
  }
})

test('editing one flowchart node preserves comments, styling, subgraphs and metadata', () => {
  const source = `flowchart LR
  %% Keep this comment
  A["Old label"]
  subgraph GROUP [Group title]
    B["Keep me"]
  end
  classDef hot fill:#f00,color:#fff
  class A hot
  style B stroke-width:2px
  linkStyle 0 stroke:#0f0
  click B "https://example.com" "Open"
  A -->|old edge| B
%% kettu-mermaid-meta {"graph":{"nodes":[{"id":"A","x":80,"y":60}]}}`
  const doc = builder.parse(source)
  const item = doc.items.find((entry) => entry.fields.name === 'A')
  builder.updateItem(doc, item.id, { label: 'New label', fields: { label: 'New label' } })
  const output = builder.serialize(doc)

  assert.notEqual(output, source)
  assert.match(output, /A\["New label"\]/)
  for (const line of [
    '  %% Keep this comment',
    '  subgraph GROUP [Group title]',
    '    B["Keep me"]',
    '  classDef hot fill:#f00,color:#fff',
    '  class A hot',
    '  style B stroke-width:2px',
    '  linkStyle 0 stroke:#0f0',
    '  click B "https://example.com" "Open"',
    '  A -->|old edge| B',
    '%% kettu-mermaid-meta {"graph":{"nodes":[{"id":"A","x":80,"y":60}]}}',
  ]) {
    assert.ok(output.includes(line), `${line} should remain unchanged`)
  }
})

test('flowchart add and remove only touches inserted source entries', () => {
  const source = byId.get('flowchart').source
  const doc = builder.parse(source)
  const first = doc.items.find((entry) => entry.fields.name === 'A')
  const added = builder.addItem(doc, 'hexagon', { label: 'New node', x: 520, y: 420 })
  const relation = builder.addRelation(doc, 'flow', {
    from: first.id,
    to: added.id,
    label: 'new edge',
    arrow: '-.->',
  })
  const expanded = builder.serialize(doc)
  assert.ok(expanded.startsWith(source))
  assert.match(expanded, /N1\{\{"New node"\}\}/)
  assert.match(expanded, /A\["提出想法"\] -\.->\|new edge\| N1/)

  assert.equal(builder.removeRelation(doc, relation.id), true)
  assert.equal(builder.removeItem(doc, added.id), true)
  assert.equal(builder.serialize(doc), source)
})

test('all item and supported relation palette entries can add structured source', () => {
  for (const template of templates) {
    const baseDoc = builder.parse(template.source)
    for (const entry of builder.palette(baseDoc.type).filter((item) => item.role === 'item')) {
      const doc = builder.parse(template.source)
      const item = builder.addItem(doc, entry.kind, { label: `Added ${entry.kind}` })
      assert.ok(item, `${template.id}/${entry.kind} should add`)
      if (!entry.singleton) {
        assert.notEqual(builder.serialize(doc), template.source, `${template.id}/${entry.kind} should change source`)
      }
    }
    for (const entry of builder.palette(baseDoc.type).filter((item) => item.role === 'relation')) {
      const doc = builder.parse(template.source)
      const connectable = doc.items.filter((item) => builder.canConnectFrom(doc, item))
      const options = {
        label: 'Added relation',
        from: connectable[0]?.id,
        to: connectable[1]?.id,
      }
      const relation = builder.addRelation(doc, entry.kind, options)
      assert.ok(relation, `${template.id}/${entry.kind} should add`)
      if (relation.visual) {
        assert.equal(builder.serialize(doc), template.source, `${template.id}/${entry.kind} should keep source intact`)
      } else {
        assert.notEqual(builder.serialize(doc), template.source, `${template.id}/${entry.kind} should change source`)
      }
    }
  }
})

test('class diagrams expose attributes, methods and stereotypes on cards and in edit fields', () => {
  const doc = builder.parse(byId.get('class').source)
  const diagram = doc.items.find((item) => item.fields.name === 'Diagram')
  const details = builder.itemDetails(doc, diagram)
  assert.deepEqual(details.map((entry) => entry.kind), [
    'attribute',
    'attribute',
    'method',
  ])
  assert.ok(details.some((entry) => entry.text === '+String title'))
  assert.ok(details.some((entry) => entry.text === '+render() SVG'))

  const fields = builder.fieldsForItem(doc, diagram)
  assert.deepEqual(fields.map((entry) => entry.key), ['name', 'stereotype', 'attributes', 'methods'])

  builder.updateItem(doc, diagram.id, {
    fields: {
      stereotype: 'interface',
      attributes: '+String name\n+int revision',
      methods: '+render() SVG',
    },
  })
  const output = builder.serialize(doc)
  assert.match(output, /class Diagram \{\n    <<interface>>\n    \+String name\n    \+int revision\n    \+render\(\) SVG\n  \}/)

  const added = builder.addItem(doc, 'attribute', {
    targetId: diagram.id,
    label: '+String owner',
  })
  assert.equal(added.id, diagram.id)
  assert.match(builder.serialize(doc), /\+String owner/)
})

test('all diagram types expose their structural components in the palette', () => {
  const expected = {
    flowchart: ['process', 'doubleCircle', 'asymmetric', 'trapezoid', 'trapezoidAlt', 'inputAlt'],
    sequence: ['participant', 'actor', 'note', 'message'],
    class: ['class', 'interface', 'abstract', 'enumeration', 'attribute', 'method', 'association'],
    er: ['entity', 'attribute', 'relationship'],
    state: ['state', 'choice', 'fork', 'join', 'transition'],
    mindmap: ['node', 'rounded', 'circle', 'process', 'hexagon'],
    gantt: ['title', 'section', 'task', 'milestone'],
    pie: ['title', 'slice'],
    git: ['commit', 'branch', 'checkout', 'merge'],
    timeline: ['title', 'period'],
    journey: ['title', 'section', 'task'],
    quadrant: ['title', 'xaxis', 'yaxis', 'quadrant1', 'quadrant2', 'quadrant3', 'quadrant4', 'point'],
    xychart: ['title', 'xaxis', 'yaxis', 'bar', 'line'],
  }
  for (const [type, kinds] of Object.entries(expected)) {
    const available = new Set(builder.palette(type).map((entry) => entry.kind))
    for (const kind of kinds) assert.ok(available.has(kind), `${type} should expose ${kind}`)
  }
})

test('class cards and other diagram cards retain their component details', () => {
  const expectations = {
    class: ['+String title', '+render() SVG'],
    er: ['string id PK', 'datetime updatedAt'],
    sequence: ['U', 'K'],
    gantt: ['done, des1, 2026-01-01, 2d'],
    pie: ['42'],
    git: ['id: "init"'],
    timeline: ['基础编辑器', '本地绘图库'],
    journey: ['5/5', '用户'],
    quadrant: ['[0.35, 0.35]'],
    xychart: ['[3, 5, 4, 7, 6]'],
  }
  for (const [id, expected] of Object.entries(expectations)) {
    const doc = builder.parse(byId.get(id).source)
    const texts = doc.items.flatMap((item) => builder.itemDetails(doc, item).map((entry) => entry.text))
    for (const text of expected) assert.ok(texts.includes(text), `${id} should expose detail ${text}`)
  }
})

test('new flowchart shapes and typed state components round-trip through source', () => {
  for (const kind of ['doubleCircle', 'asymmetric', 'trapezoid', 'trapezoidAlt', 'inputAlt']) {
    const doc = builder.parse(byId.get('flowchart').source)
    const added = builder.addItem(doc, kind, { label: `Shape ${kind}` })
    assert.ok(added)
    const reparsed = builder.parse(builder.serialize(doc))
    const found = reparsed.items.find((item) => item.label === `Shape ${kind}`)
    assert.equal(found?.kind, kind, `${kind} should survive round-trip`)
  }
  {
    const doc = builder.parse(byId.get('state').source)
    const choice = builder.addItem(doc, 'choice', { label: 'Choose' })
    assert.ok(choice)
    assert.match(builder.serialize(doc), /state Choice1 <<choice>>/)
    const reparsed = builder.parse(builder.serialize(doc))
    assert.ok(reparsed.items.some((item) => item.fields.stereotype === 'choice'))
  }
})

test('flowchart input and trapezoid variants quote labels with punctuation', () => {
  for (const kind of ['input', 'asymmetric', 'trapezoid', 'trapezoidAlt', 'inputAlt']) {
    const doc = builder.parse('flowchart LR')
    const added = builder.addItem(doc, kind, { label: 'Value (alt)' })
    assert.ok(added)
    const output = builder.serialize(doc)
    assert.match(output, /"Value \(alt\)"/, `${kind} should quote its label`)
    const reparsed = builder.parse(output)
    assert.equal(reparsed.items[0]?.kind, kind, `${kind} should survive round-trip`)
  }
})

test('singleton chart components select existing items without duplicating them', () => {
  for (const id of ['gantt', 'pie', 'timeline', 'journey', 'quadrant', 'xychart']) {
    const template = byId.get(id)
    const doc = builder.parse(template.source)
    const before = doc.items.length
    for (const entry of builder.palette(id).filter((item) => item.singleton)) {
      assert.ok(builder.addItem(doc, entry.kind, { label: `Another ${entry.kind}` }))
    }
    assert.equal(doc.items.length, before, `${id} singleton palette entries must not duplicate items`)
  }
  {
    const doc = builder.parse(byId.get('gantt').source)
    const milestone = builder.addItem(doc, 'milestone', { label: '发布' })
    assert.ok(milestone)
    assert.match(builder.serialize(doc), /发布 : milestone, m1, 2026-01-01, 0d/)
  }
})

test('adding a connection never creates entities without explicit endpoints', () => {
  for (const template of templates) {
    const doc = builder.parse(template.source)
    const count = doc.items.length
    assert.equal(builder.addRelation(doc, builder.relationKindFor(doc), { label: 'Missing endpoints' }), null)
    assert.equal(builder.addRelation(doc, builder.relationKindFor(doc), { from: doc.items[0]?.id }), null)
    assert.equal(doc.items.length, count, `${template.id} should not add entities`)
    assert.equal(builder.serialize(doc), template.source)
    const creating = builder.fieldsForRelation(doc, null, true)
    const from = creating.find((item) => item.key === 'from')
    const to = creating.find((item) => item.key === 'to')
    assert.ok(from && to, `${template.id} should require entity selection`)
    assert.equal(from.value, '')
    assert.equal(to.value, '')
    const arrowIndex = creating.findIndex((item) => item.key === 'arrow')
    if (arrowIndex >= 0) {
      assert.ok(creating.indexOf(from) > arrowIndex && creating.indexOf(to) > arrowIndex,
        `${template.id} should place entity selectors below the arrow`)
    }
  }
})

test('every diagram type supports connecting items without breaking source', () => {
  assert.equal(templates.length, 13)
  for (const template of templates) {
    const doc = builder.parse(template.source)
    assert.ok(doc, `${template.id} should parse`)
    const connectable = doc.items.filter((item) => builder.canConnectFrom(doc, item))
    assert.ok(connectable.length >= 2, `${template.id} should have connectable items`)
    assert.ok(
      builder.palette(doc.type).some((entry) => entry.role === 'relation'),
      `${template.id} should expose a connection control`,
    )
    const from = connectable[0]
    const to = connectable[1]
    const relation = builder.addRelation(doc, builder.relationKindFor(doc), { from: from.id, to: to.id, label: 'Link' })
    assert.ok(relation, `${template.id} should add a connection`)
    if (relation.visual) {
      assert.equal(builder.serialize(doc), template.source, `${template.id} visual connection must not change source`)
      const snapshot = builder.snapshot(doc)
      assert.ok(snapshot.edges.some((edge) => edge.visual && edge.from === from.id && edge.to === to.id))
      const restored = builder.parse(template.source)
      assert.equal(builder.applyVisualRelations(restored, snapshot.edges), 1)
      assert.ok(builder.relationById(restored, restored.relations.find((entry) => entry.visual)?.id))
      assert.equal(builder.serialize(restored), template.source)
      assert.equal(builder.removeRelation(restored, restored.relations.find((entry) => entry.visual).id), true)
      assert.equal(builder.serialize(restored), template.source)
      assert.equal(builder.removeItem(doc, from.id), true)
      assert.equal(doc.relations.some((entry) => entry.id === relation.id), false)
    } else {
      assert.notEqual(builder.serialize(doc), template.source, `${template.id} native connection should change source`)
    }
  }
})

test('overlay connections fan out, persist bend and allow re-linking', () => {
  const source = byId.get('pie').source
  const doc = builder.parse(source)
  const first = doc.items[1].id
  const second = doc.items[2].id
  const third = doc.items[3].id
  const one = builder.addRelation(doc, 'visual', { from: first, to: second })
  const two = builder.addRelation(doc, 'visual', { from: first, to: second })
  assert.notEqual(one.fields.bend, two.fields.bend, 'parallel connections should not overlap')
  const three = builder.addRelation(doc, 'visual', { from: second, to: third })
  assert.notEqual(three.fields.bend, one.fields.bend, 'connections in the same row should not overlap')
  builder.updateRelation(doc, two.id, { fields: { bend: -96 } })
  const snapshot = builder.snapshot(doc)
  assert.equal(snapshot.edges.find((edge) => edge.id === two.id).bend, -96)
  assert.equal(builder.serialize(doc), source)
  const restored = builder.parse(source)
  assert.equal(builder.applyVisualRelations(restored, snapshot.edges), 3)
  assert.equal(builder.applyEdgeBends(restored, snapshot.edges), 0)
  assert.equal(restored.relations.find((entry) => entry.from === first && entry.to === second && entry.fields.bend === -96)?.id, two.id)
  assert.equal(builder.updateRelation(restored, two.id, { to: third }).to, third)
  assert.equal(builder.serialize(restored), source)
})

test('sequence, class, ER and state relation fields serialize back to their syntax', () => {
  {
    const doc = builder.parse(byId.get('sequence').source)
    const relation = doc.relations.find((entry) => entry.id === 'msg1')
    builder.updateRelation(doc, relation.id, {
      label: 'Changed message',
      fields: { arrow: '-->>', activation: '+' },
    })
    assert.match(builder.serialize(doc), /U-->>\+K: Changed message/)
  }
  {
    const doc = builder.parse(byId.get('sequence').source)
    const participant = doc.items.find((entry) => entry.fields.name === 'U')
    builder.updateItem(doc, participant.id, { fields: { name: 'User' } })
    const output = builder.serialize(doc)
    assert.match(output, /participant User as 用户/)
    assert.match(output, /User->>K: 打开 Mermaid 绘图/)
    assert.match(output, /K-->>User: 展示图表/)
  }
  {
    const doc = builder.parse(byId.get('class').source)
    const relation = doc.relations.find((entry) => entry.id === 'classRel1')
    builder.updateRelation(doc, relation.id, {
      label: 'uses',
      fields: { arrow: '..>', fromCardinality: '1', toCardinality: '*' },
    })
    assert.match(builder.serialize(doc), /Editor "1" \.\.> "\*" Diagram : uses/)
  }
  {
    const doc = builder.parse(byId.get('er').source)
    const relation = doc.relations.find((entry) => entry.id === 'erRel1')
    builder.updateRelation(doc, relation.id, {
      label: 'contains',
      fields: { leftCardinality: '}|', line: '..', rightCardinality: 'o{' },
    })
    assert.match(builder.serialize(doc), /DIAGRAM }\|\.\.o\{ VERSION : contains/)
  }
  {
    const doc = builder.parse(byId.get('state').source)
    const relation = doc.relations.find((entry) => entry.id === 'stateRel2')
    builder.updateRelation(doc, relation.id, { label: 'changed' })
    assert.match(builder.serialize(doc), /Editing --> Rendering: changed/)
  }
})

test('mindmap adds children and removes subtrees without rewriting earlier lines', () => {
  const source = byId.get('mindmap').source
  const doc = builder.parse(source)
  const parent = doc.items.find((entry) => entry.label === '绘制')
  const added = builder.addItem(doc, 'node', { label: '新分支', parentId: parent.id })
  const expanded = builder.serialize(doc)
  assert.match(expanded, /    新分支/)
  assert.ok(doc.relations.some((relation) => relation.from === parent.id && relation.to === added.id && relation.derived))

  assert.equal(builder.removeItem(doc, added.id), true)
  assert.equal(builder.serialize(doc), source)
})

test('gantt, git and quadrant additions retain valid ordering and coordinates', () => {
  {
    const doc = builder.parse(byId.get('gantt').source)
    const section = builder.addItem(doc, 'section', { label: '发布' })
    const task = builder.addItem(doc, 'task', { label: '打包', sectionId: section.id, meta: 'build, 2026-02-01, 1d' })
    const output = builder.serialize(doc)
    assert.ok(output.includes('  section 发布'))
    assert.ok(output.includes('  打包 : build, 2026-02-01, 1d'))
    assert.ok(output.indexOf('section 发布') < output.indexOf('打包 : build'))
    assert.ok(task)
  }
  {
    const doc = builder.parse(byId.get('git').source)
    const commit = builder.addItem(doc, 'commit', { label: 'ship', options: 'tag: "v1"' })
    const output = builder.serialize(doc)
    assert.match(output, /commit id: "ship", tag: "v1"/)
    assert.ok(doc.relations.some((relation) => relation.to === commit.id && relation.derived))
  }
  {
    const doc = builder.parse(byId.get('quadrant').source)
    const point = doc.items.find((entry) => entry.kind === 'point')
    builder.updateItem(doc, point.id, { fields: { x: 0.125, y: 0.9 } })
    assert.match(builder.serialize(doc), /流程图: \[0\.13, 0\.90\]/)
  }
})

test('quadrant points and axes serialize to Mermaid-valid boundary syntax', () => {
  const doc = builder.parse(byId.get('quadrant').source)
  const xaxis = doc.items.find((entry) => entry.kind === 'xaxis')
  builder.updateItem(doc, xaxis.id, { fields: { value: '简单' } })
  assert.match(builder.serialize(doc), /x-axis 简单 --> 简单/)

  const point = doc.items.find((entry) => entry.kind === 'point')
  builder.updateItem(doc, point.id, { fields: { x: 0.94, y: 1 } })
  const output = builder.serialize(doc)
  assert.match(output, /流程图: \[0\.94, 1\]/)
  assert.doesNotMatch(output, /1\.00/)
  assert.ok(builder.itemDetails(doc, point).some((detail) => detail.text === '[0.94, 1]'))

  builder.updateItem(doc, point.id, { fields: { x: 0.999, y: 0.999 } })
  assert.match(builder.serialize(doc), /流程图: \[1, 1\]/)

  const added = builder.addItem(doc, 'point', { label: '边界点' })
  assert.ok(added)
  assert.equal(added.fields.x, 0.5)
  assert.equal(added.fields.y, 0.5)
  assert.match(builder.serialize(doc), /边界点: \[0\.50, 0\.50\]/)
})

test('quadrant layout places labels, axes and points around four visible cells', () => {
  const doc = builder.parse(byId.get('quadrant').source)
  builder.layout(doc)
  const title = doc.items.find((entry) => entry.kind === 'title')
  const xaxis = doc.items.find((entry) => entry.kind === 'xaxis')
  const yaxis = doc.items.find((entry) => entry.kind === 'yaxis')
  const quadrants = doc.items.filter((entry) => entry.kind === 'quadrant')
  const point = doc.items.find((entry) => entry.kind === 'point')

  assert.deepEqual([title.x, title.y], [386, 6])
  assert.deepEqual([xaxis.x, xaxis.y], [386, 548])
  assert.deepEqual([yaxis.x, yaxis.y], [12, 270])
  assert.deepEqual(
    [quadrants.find((entry) => entry.fields.index === 1).x, quadrants.find((entry) => entry.fields.index === 1).y],
    [608, 76],
  )
  assert.deepEqual(
    [quadrants.find((entry) => entry.fields.index === 2).x, quadrants.find((entry) => entry.fields.index === 2).y],
    [144, 76],
  )
  assert.deepEqual(
    [quadrants.find((entry) => entry.fields.index === 3).x, quadrants.find((entry) => entry.fields.index === 3).y],
    [144, 492],
  )
  assert.deepEqual(
    [quadrants.find((entry) => entry.fields.index === 4).x, quadrants.find((entry) => entry.fields.index === 4).y],
    [608, 492],
  )

  const stage = builder.quadrantStage
  assert.ok(Math.abs(point.x + stage.pointWidth / 2 - (stage.left + point.fields.x * stage.width)) < 1e-9)
  assert.ok(Math.abs(point.y + stage.pointHeight / 2 - (stage.top + (1 - point.fields.y) * stage.height)) < 1e-9)
})

function layoutBox(doc, item) {
  if (doc.type === 'quadrant') {
    if (item.kind === 'title') return { width: 128, height: 38 }
    if (item.kind === 'xaxis') return { width: 128, height: 38 }
    if (item.kind === 'yaxis') return { width: 92, height: 38 }
    if (item.kind === 'quadrant') return { width: 104, height: 34 }
    if (item.kind === 'point') return { width: 96, height: 68 }
  }
  const details = builder.itemDetails(doc, item).length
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
  return { width, height }
}

test('freePosition places newly added component cards inside the stage without overlap', () => {
  const additions = {
    flowchart: 'process',
    sequence: 'participant',
    class: 'class',
    er: 'entity',
    state: 'state',
    gantt: 'task',
    pie: 'slice',
    mindmap: 'node',
    git: 'commit',
    timeline: 'period',
    journey: 'task',
  }
  for (const [id, kind] of Object.entries(additions)) {
    const doc = builder.parse(byId.get(id).source)
    builder.layout(doc)
    const knownIds = new Set(doc.items.map((item) => item.id))
    const added = builder.addItem(doc, kind, { label: `Added ${kind}` })
    assert.ok(added, `${id}/${kind} should be added`)
    for (const item of doc.items.filter((entry) => !knownIds.has(entry.id))) {
      Object.assign(item, builder.freePosition(doc, item))
    }
    const boxes = doc.items.map((item) => ({ item, ...layoutBox(doc, item) }))
    for (const box of boxes) {
      assert.ok(box.item.x >= 0, `${id}/${box.item.id} should start inside the stage`)
      assert.ok(box.item.y >= 0, `${id}/${box.item.id} should start inside the stage`)
      assert.ok(box.item.x + box.width <= 900, `${id}/${box.item.id} should fit horizontally`)
      assert.ok(box.item.y + box.height <= 600, `${id}/${box.item.id} should fit vertically`)
    }
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        const a = boxes[left]
        const b = boxes[right]
        const overlapX = Math.min(a.item.x + a.width, b.item.x + b.width) - Math.max(a.item.x, b.item.x)
        const overlapY = Math.min(a.item.y + a.height, b.item.y + b.height) - Math.max(a.item.y, b.item.y)
        assert.ok(
          overlapX <= 1 || overlapY <= 1,
          `${id}: ${a.item.label} and ${b.item.label} should not overlap`,
        )
      }
    }
  }
})

test('all template layouts keep cards inside the stage without overlapping', () => {
  for (const template of templates) {
    const doc = builder.parse(template.source)
    builder.layout(doc)
    const boxes = doc.items.map((item) => ({ item, ...layoutBox(doc, item) }))
    for (const box of boxes) {
      assert.ok(Number.isFinite(box.item.x), `${template.id}/${box.item.id} should have a finite x`)
      assert.ok(Number.isFinite(box.item.y), `${template.id}/${box.item.id} should have a finite y`)
      assert.ok(box.item.x >= 0, `${template.id}/${box.item.id} should start inside the stage`)
      assert.ok(box.item.y >= 0, `${template.id}/${box.item.id} should start inside the stage`)
      assert.ok(
        box.item.x + box.width <= 900,
        `${template.id}/${box.item.id} should stay inside the horizontal stage`,
      )
      assert.ok(
        box.item.y + box.height <= 600,
        `${template.id}/${box.item.id} should stay inside the vertical stage`,
      )
    }
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        const a = boxes[left]
        const b = boxes[right]
        const overlapX = Math.min(a.item.x + a.width, b.item.x + b.width) - Math.max(a.item.x, b.item.x)
        const overlapY = Math.min(a.item.y + a.height, b.item.y + b.height) - Math.max(a.item.y, b.item.y)
        assert.ok(
          overlapX <= 1 || overlapY <= 1,
          `${template.id}: ${a.item.label} and ${b.item.label} should not overlap`,
        )
      }
    }
  }
})

test('cyclic graphs and mindmaps receive distinct readable positions', () => {
  const sequence = builder.parse(byId.get('sequence').source)
  builder.layout(sequence)
  const participants = sequence.items.filter((item) => item.kind === 'participant')
  assert.equal(new Set(participants.map((item) => item.x)).size, participants.length)
  assert.equal(new Set(participants.map((item) => item.y)).size, 1)

  const state = builder.parse(byId.get('state').source)
  builder.layout(state)
  assert.ok(new Set(state.items.map((item) => `${item.x},${item.y}`)).size >= 5)

  const mindmap = builder.parse(byId.get('mindmap').source)
  builder.layout(mindmap)
  const root = mindmap.items.find((item) => !item.fields.parentId)
  const branches = mindmap.items.filter((item) => item.fields.parentId === root.id)
  const leaves = mindmap.items.filter((item) => !branches.some((branch) => branch.id === item.id) && item.id !== root.id)
  assert.ok(branches.every((item) => item.x > root.x))
  assert.ok(leaves.every((item) => item.x > Math.max(...branches.map((branch) => branch.x))))
  assert.equal(new Set(leaves.map((item) => item.y)).size, leaves.length)
})

test('sequence notes stay below the participant row after layout', () => {
  const doc = builder.parse(byId.get('sequence').source)
  const note = builder.addItem(doc, 'note', { label: '新增备注' })
  builder.layout(doc)
  const participants = doc.items.filter((item) => ['participant', 'actor'].includes(item.kind))
  assert.equal(new Set(participants.map((item) => item.y)).size, 1)
  assert.ok(note.y > Math.max(...participants.map((item) => item.y + layoutBox(doc, item).height)))
  for (const participant of participants) {
    const participantBox = layoutBox(doc, participant)
    const noteBox = layoutBox(doc, note)
    const overlapX = Math.min(participant.x + participantBox.width, note.x + noteBox.width)
      - Math.max(participant.x, note.x)
    const overlapY = Math.min(participant.y + participantBox.height, note.y + noteBox.height)
      - Math.max(participant.y, note.y)
    assert.ok(overlapX <= 1 || overlapY <= 1)
  }
})

test('sequence notes target an existing participant by default', () => {
  const doc = builder.parse(byId.get('sequence').source)
  const note = builder.addItem(doc, 'note', { label: '备注' })
  assert.equal(note.fields.targets, 'U')
  const output = builder.serialize(doc)
  assert.match(output, /Note over U: 备注/)
  assert.doesNotMatch(output, /Note over A:/)
})

test('renaming a sequence participant updates note targets', () => {
  const source = `sequenceDiagram
  participant U as 用户
  participant K as Kettu
  U->>K: hello
  Note over U,K: 备注`
  const doc = builder.parse(source)
  const participant = doc.items.find((entry) => entry.fields.name === 'U')
  builder.updateItem(doc, participant.id, { fields: { name: 'User' } })
  const output = builder.serialize(doc)
  assert.match(output, /Note over User, K: 备注/)
  assert.doesNotMatch(output, /Note over U\b/)
})

test('XY chart edits and additions emit quoted titles, valid axes and matching series lengths', () => {
  const doc = builder.parse(byId.get('xychart').source)
  const title = doc.items.find((entry) => entry.kind === 'title')
  assert.equal(title.label, '每周绘图次数')
  builder.updateItem(doc, title.id, { fields: { value: '新趋势' } })
  assert.match(builder.serialize(doc), /title "新趋势"/)

  const added = builder.addItem(doc, 'bar', { label: '新增柱' })
  assert.ok(added)
  assert.match(builder.serialize(doc), /bar \[1, 2, 3, 4, 5\]/)

  const xaxis = doc.items.find((entry) => entry.kind === 'xaxis')
  builder.updateItem(doc, xaxis.id, { fields: { value: 'A, B' } })
  assert.match(builder.serialize(doc), /x-axis \["A", "B"\]/)

  const yaxis = doc.items.find((entry) => entry.kind === 'yaxis')
  builder.updateItem(doc, yaxis.id, { fields: { value: '数量 0 --> 10' } })
  assert.match(builder.serialize(doc), /y-axis "数量" 0 --> 10/)

  const addedAfterEdit = builder.addItem(doc, 'line', { label: '新增线' })
  assert.ok(addedAfterEdit)
  assert.match(builder.serialize(doc), /line \[1, 2\]/)
})

test('XY chart canvas model exposes title, axes, categories and both series kinds', () => {
  const doc = builder.parse(byId.get('xychart').source)
  const data = builder.xychartData(doc)

  assert.ok(data)
  assert.equal(data.title, '每周绘图次数')
  assert.equal(data.xTitle, '')
  assert.equal(data.yTitle, '次数')
  assert.deepEqual(data.xLabels, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
  assert.equal(data.yMin, 0)
  assert.equal(data.yMax, 10)
  assert.deepEqual(
    data.series.map((entry) => [entry.kind, entry.values]),
    [
      ['bar', [3, 5, 4, 7, 6]],
      ['line', [2, 4, 5, 6, 7]],
    ],
  )
})

test('XY chart canvas model derives numeric X labels and a safe automatic Y range', () => {
  const doc = builder.parse(`xychart-beta
  x-axis 0 --> 30
  bar [2, -3, 4.5]`)
  const data = builder.xychartData(doc)

  assert.deepEqual(data.xLabels, ['0', '15', '30'])
  assert.equal(data.yMin, -5)
  assert.equal(data.yMax, 5)
  assert.equal(builder.formatXychartValues([3.14159, 4, -1.2]), '[3.14, 4, -1.2]')
  assert.equal(builder.formatXyNumber(-0.001), '0')
})

test('git checkout and merge actions use existing or automatically created branches', () => {
  {
    const doc = builder.parse(byId.get('git').source)
    assert.ok(builder.addItem(doc, 'checkout', {}))
    assert.ok(builder.addItem(doc, 'merge', {}))
    const output = builder.serialize(doc)
    assert.match(output, /checkout feature\/mermaid/)
    assert.match(output, /merge main/)
    assert.doesNotMatch(output, /checkout1|merge1/)
  }
  {
    const doc = builder.parse('gitGraph\n  commit id: "init"')
    assert.ok(builder.addItem(doc, 'checkout', {}))
    assert.ok(builder.addItem(doc, 'merge', {}))
    const output = builder.serialize(doc)
    assert.ok(output.indexOf('branch branch1') < output.indexOf('checkout branch1'))
    assert.match(output, /merge main/)
    assert.doesNotMatch(output, /branch2|merge branch1/)
  }
})

test('pie, timeline, journey and xychart field edits keep the rest of the source', () => {
  {
    const doc = builder.parse(byId.get('pie').source)
    const slice = doc.items.find((entry) => entry.kind === 'slice')
    builder.updateItem(doc, slice.id, { fields: { label: '新名称', value: 9 } })
    assert.match(builder.serialize(doc), /"新名称" : 9/)
  }
  {
    const doc = builder.parse(byId.get('timeline').source)
    const period = doc.items.find((entry) => entry.kind === 'period')
    builder.updateItem(doc, period.id, { fields: { label: '2026 Q4', events: '发布\n复盘' } })
    assert.match(builder.serialize(doc), /2026 Q4 : 发布\n           : 复盘/)
  }
  {
    const doc = builder.parse(byId.get('journey').source)
    const task = doc.items.find((entry) => entry.kind === 'task')
    builder.updateItem(doc, task.id, { fields: { label: '新步骤', score: 2, actors: '团队' } })
    assert.match(builder.serialize(doc), /新步骤: 2: 团队/)
  }
  {
    const doc = builder.parse(byId.get('xychart').source)
    const series = doc.items.find((entry) => entry.kind === 'bar')
    builder.updateItem(doc, series.id, { fields: { value: '[8, 9, 10]' } })
    assert.match(builder.serialize(doc), /bar \[8, 9, 10\]/)
  }
})

test('graphic view exposes unified editing controls without a separate builder tab', () => {
  const html = fs.readFileSync(path.join(root, 'sh.kettu', 'ui', 'index.html'), 'utf8')
  for (const id of [
    'canvas-mode-edit',
    'canvas-mode-render',
    'builder-palette',
    'builder-edit-selection',
    'builder-undo',
    'builder-redo',
    'builder-auto-layout',
    'builder-annotate',
    'builder-zoom-out',
    'builder-zoom-in',
    'builder-fit',
    'builder-delete-selection',
    'builder-annotation-layer',
    'builder-quadrant-layer',
    'builder-xy-layer',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `${id} should exist`)
  }
  assert.ok(!html.includes('id="builder-button"'), 'the separate builder tab should be removed')
  assert.ok(html.indexOf('id="builder-panel"') > html.indexOf('id="preview-pane"'))
})

test('pie canvas model computes slice fractions and showData flag', () => {
  const doc = builder.parse(`pie showData
  title 分布
  "甲" : 30
  "乙" : 70
  "空" : 0`)
  const data = builder.pieChartData(doc)
  assert.equal(data.title, '分布')
  assert.equal(data.showData, true)
  assert.equal(data.total, 100)
  assert.deepEqual(data.slices.map((slice) => slice.fraction), [0.3, 0.7, 0])

  const empty = builder.pieChartData(builder.parse('pie\n  "零" : 0'))
  assert.equal(empty.total, 0)
  assert.equal(empty.slices[0].fraction, 0)
})

test('gantt canvas model schedules explicit dates, after chains and milestones on a bounded axis', () => {
  const doc = builder.parse(`gantt
  title 排期
  dateFormat YYYY-MM-DD
  section 设计
  方案 :done, a1, 2026-03-01, 2d
  section 开发
  实现 :active, a2, after a1, 3d
  上线 :milestone, m1, after a2, 0d`)
  const data = builder.ganttChartData(doc)
  const tasks = data.rows.filter((row) => row.type === 'task')
  assert.deepEqual(data.rows.filter((row) => row.type === 'section').map((row) => row.label), ['设计', '开发'])
  assert.deepEqual(tasks.map((row) => [row.startText, row.endText, row.done, row.active, row.milestone]), [
    ['2026-03-01', '2026-03-03', true, false, false],
    ['2026-03-03', '2026-03-06', false, true, false],
    ['2026-03-06', '2026-03-06', false, false, true],
  ])
  assert.ok(data.minTime < tasks[0].startMs)
  assert.ok(data.maxTime > tasks[2].endMs)
  assert.ok(data.ticks.length >= 2)
  assert.ok(data.ticks.every((tick) => tick.ms >= data.minTime && tick.ms <= data.maxTime))
})

test('timeline and journey canvas models preserve grouping and give non-overlapping bands', () => {
  const timeline = builder.timelineChartData(builder.parse(byId.get('timeline').source))
  assert.ok(timeline.title)
  assert.equal(timeline.periods.length, 3)
  assert.deepEqual(timeline.periods[0].events, ['基础编辑器', '本地绘图库'])

  const journey = builder.journeyChartData(builder.parse(byId.get('journey').source))
  assert.equal(journey.bands.length, 3)
  assert.ok(journey.bands[0].x0 === 108)
  assert.ok(Math.abs(journey.bands[journey.bands.length - 1].x1 - 864) < 1e-6)
  for (let index = 1; index < journey.bands.length; index += 1) {
    assert.ok(journey.bands[index].x0 >= journey.bands[index - 1].x1 - 1e-6)
  }
  for (const band of journey.bands) {
    for (const task of band.tasks) {
      assert.ok(task.x > band.x0 && task.x < band.x1)
      assert.ok(task.score >= 0 && task.score <= 5)
    }
  }

  const loose = builder.journeyChartData(builder.parse('journey\n  未分组: 3: 甲\n  section 空阶段\n  section 工作\n  已分组: 4: 乙'))
  assert.ok(loose.bands.some((band) => band.label === '空阶段'))
  assert.ok(loose.bands.some((band) => band.tasks.some((task) => task.label === '未分组')))
})

test('git canvas model assigns branch lanes and links only commit-like nodes', () => {
  const data = builder.gitGraphData(builder.parse(byId.get('git').source))
  assert.ok(data.lanes.some((lane) => lane.name === 'main'))
  assert.ok(data.lanes.some((lane) => lane.name === 'feature/mermaid'))
  const byIdMap = new Map(data.nodes.map((node) => [node.id, node]))
  for (const link of data.links) {
    assert.ok(byIdMap.has(link.from) && byIdMap.has(link.to))
    assert.ok(['commit', 'merge'].includes(byIdMap.get(link.from).kind))
    assert.ok(['commit', 'merge'].includes(byIdMap.get(link.to).kind))
    assert.ok(byIdMap.get(link.to).x > byIdMap.get(link.from).x)
  }
})

test('sequence canvas model orders messages and notes by source and follows relation edits', () => {
  const doc = builder.parse(`sequenceDiagram
  participant A as 甲
  participant B as 乙
  A->>B: 第一问
  Note over A,B: 提示
  B-->>A: 回复`)
  const data = builder.sequenceChartData(doc)
  assert.equal(data.participants.length, 2)
  assert.deepEqual(data.flow.map((entry) => entry.type), ['message', 'note', 'message'])
  assert.equal(data.flow[0].label, '第一问')
  assert.equal(data.flow[2].arrow, '-->>')

  const noteItem = doc.items.find((item) => item.kind === 'note')
  builder.removeItem(doc, noteItem.id)
  const afterRemove = builder.sequenceChartData(doc)
  assert.deepEqual(afterRemove.flow.map((entry) => entry.type), ['message', 'message'])

  const participants = afterRemove.participants
  builder.addRelation(doc, 'message', { from: participants[0].id, to: participants[1].id, label: '追加消息', arrow: '->>' })
  const afterAdd = builder.sequenceChartData(doc)
  assert.equal(afterAdd.flow.at(-1).label, '追加消息')
})

test('SVG dedicated canvas types are wired through the shared SVG canvas layer', () => {
  const app = fs.readFileSync(path.join(root, 'sh.kettu', 'ui', 'app.js'), 'utf8')
  const css = fs.readFileSync(path.join(root, 'sh.kettu', 'ui', 'style.css'), 'utf8')
  const marker = 'const BUILDER_SVG_CANVAS_TYPES = new Set(['
  const start = app.indexOf(marker)
  const end = app.indexOf('])', start)
  assert.ok(start >= 0 && end > start)
  const types = Function(`return [${app.slice(start + marker.length, end)}]`)()
  assert.deepEqual(
    [...types].sort(),
    ['gantt', 'git', 'journey', 'pie', 'quadrant', 'sequence', 'timeline', 'xychart'].sort(),
  )
  assert.ok(app.includes('renderBuilderSvgCanvas(doc)'))
  assert.ok(css.includes('.builder-stage.is-svg-canvas .builder-nodes'))
  assert.ok(css.includes('.builder-stage.is-svg-canvas .builder-edges'))
})
