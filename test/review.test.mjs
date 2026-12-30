import assert from 'node:assert/strict'
import test from 'node:test'
import '../sh.kettu/ui/review.js'

const Review = globalThis.KettuReview

const BASE = `flowchart LR
  API --> Worker
  Worker --> DB`

test('parses canonical @review and @reply lines with target ranges', () => {
  const source = `${BASE}

%% @review id=r1 author=human kind=design status=open targets=Worker,#1-#3 | Worker owns persistence
%% @reply to=r1 author=ai:architect | Move it behind a repository port
%% @review id=r2 author=ai kind=impl status=resolved targets=diagram | Add a migration`

  const parsed = Review.parseAnnotations(source)
  assert.equal(parsed.length, 2)
  assert.equal(parsed[0].id, 'r1')
  assert.equal(parsed[0].author, 'human')
  assert.deepEqual(parsed[0].targets, ['Worker', '#1-#3'])
  assert.equal(parsed[0].replies.length, 1)
  assert.equal(parsed[0].replies[0].author, 'ai:architect')
  assert.equal(parsed[1].status, 'resolved')

  const notes = Review.fromReviewLines(source)
  assert.deepEqual(notes[0].targets, ['Worker', '#1', '#2', '#3'])
  assert.equal(notes[0].replies[0].author, 'ai:architect')
  assert.equal(Review.stripAnnotationLines(source), BASE)
  assert.equal(Review.countOpenAnnotations(source), 1)
})

test('review mutations only touch annotation lines and never rewrite the diagram body', () => {
  const added = Review.applyReviewMutation(BASE, {
    operation: 'add',
    input: { author: 'human', kind: 'question', targets: ['Worker'], message: 'Need a port?' },
  })
  assert.equal(added.changed, true)
  assert.match(added.source, /^flowchart LR\n  API --> Worker\n  Worker --> DB\n\n%% @review id=r1 author=human kind=question status=open targets=Worker \| Need a port\?/)

  const replied = Review.applyReviewMutation(added.source, {
    operation: 'reply',
    annotationId: 'r1',
    input: { author: 'ai:architect', message: 'Yes, extract it' },
  })
  assert.match(replied.source, /%% @reply to=r1 author=ai:architect \| Yes, extract it/)

  const resolved = Review.applyReviewMutation(replied.source, {
    operation: 'set-status',
    annotationId: 'r1',
    status: 'resolved',
  })
  assert.equal(Review.countOpenAnnotations(resolved.source), 0)
  assert.equal(Review.stripAnnotationLines(resolved.source), BASE)

  const cleared = Review.applyReviewMutation(resolved.source, { operation: 'clear-resolved' })
  assert.equal(cleared.changed, true)
  assert.doesNotMatch(cleared.source, /@review|@reply/)
  assert.equal(Review.stripAnnotationLines(cleared.source), BASE)
})

test('selection context keys follow arch-model and cap at 12 targets', () => {
  const selection = Review.createSelectionContext()
  selection.set([
    { kind: 'node', diagramPath: 'docs/a.mmd', nodeId: 'API' },
    { kind: 'diagram', diagramPath: 'docs/b.mmd' },
  ])
  assert.deepEqual(selection.targetsForDiagram('docs/a.mmd'), ['API'])
  assert.equal(selection.isWholeDiagramSelected('docs/b.mmd'), true)
  assert.deepEqual(selection.grouped(), [
    { diagramPath: 'docs/a.mmd', nodes: ['API'], whole: false },
    { diagramPath: 'docs/b.mmd', nodes: [], whole: true },
  ])

  selection.clear()
  for (let index = 0; index < Review.MAX_SELECTION_ITEMS; index += 1) {
    assert.equal(selection.toggleNode('docs/a.mmd', `N${index}`).limited, false)
  }
  assert.equal(selection.toggleNode('docs/a.mmd', 'overflow').limited, true)
  assert.equal(selection.getSnapshot().length, Review.MAX_SELECTION_ITEMS)
})

test('proposal.yml round-trips the complexity ledger and E_edge decisions', () => {
  const metadata = Review.defaultProposalMetadata('p1')
  metadata.title = 'Collapse persistence boundary'
  metadata.status = 'draft'
  metadata.strategy = 'refine-and-shift'
  metadata.scope = ['.arch/domain.mmd']
  metadata.summary = 'Move persistence behind a port'
  metadata.complexity = {
    eliminatedAccidental: ['Worker persistence coupling'],
    localizedEssential: ['Transaction boundary'],
    newAbstractions: [],
  }
  metadata.edgeDecisions = [{
    id: 'E_edge-1',
    diagram: 'docs/flow.mmd',
    targets: ['Worker', 'DB'],
    rule: 'Batch job keeps direct SQL',
    cost: 'One extra adapter must be deleted later',
    verdict: 'discuss',
  }]
  metadata.deletedDiagrams = ['docs/legacy.mmd']

  const yaml = Review.formatProposalYaml(metadata)
  const parsed = Review.parseProposalYaml(yaml)
  assert.equal(parsed.title, 'Collapse persistence boundary')
  assert.equal(parsed.strategy, 'refine-and-shift')
  assert.deepEqual(parsed.complexity.eliminatedAccidental, ['Worker persistence coupling'])
  assert.deepEqual(parsed.complexity.localizedEssential, ['Transaction boundary'])
  assert.deepEqual(parsed.complexity.newAbstractions, [])
  assert.equal(parsed.edgeDecisions.length, 1)
  assert.deepEqual(parsed.edgeDecisions[0].targets, ['Worker', 'DB'])
  assert.equal(parsed.edgeDecisions[0].verdict, 'discuss')
  assert.deepEqual(parsed.deletedDiagrams, ['docs/legacy.mmd'])
})

test('prompt builders carry human annotations, edge verdicts and handoff steps', () => {
  const annotations = Review.fromReviewLines(`${BASE}

%% @review id=r1 author=human kind=proposal status=open targets=Worker | Split the port
%% @reply to=r1 author=ai:architect | Proposed a repository interface
%% @reply to=r1 author=human | Keep the existing batch job for now`)
  const launch = Review.buildEvolveLaunchPrompt({
    scopes: ['.arch/domain'],
    lever: 'paradigm',
    intuition: 'stop paying the adapter tax',
    annotations,
    diagramPath: 'docs/flow.mmd',
  })
  assert.match(launch, /作用域：\.arch\/domain/)
  assert.match(launch, /图上人工焦点批注（docs\/flow\.mmd）/)
  assert.match(launch, /人工回复：Keep the existing batch job for now/)

  const proposal = {
    id: 'p1',
    title: 'Split port',
    status: 'approved',
    modifiedDiagrams: ['docs/flow.mmd'],
    addedDiagrams: [],
    deletedDiagrams: ['docs/legacy.mmd'],
    edgeDecisions: [{
      id: 'E_edge-1',
      diagram: 'docs/flow.mmd',
      targets: ['Worker'],
      rule: 'Keep direct SQL in batch',
      cost: 'Temporary adapter',
      verdict: 'cut',
    }],
  }
  const feedback = Review.buildProposalFeedbackPrompt({
    proposal,
    annotations,
    diagramPath: 'docs/flow.mmd',
  })
  assert.match(feedback, /E_edge 边缘需求裁决/)
  assert.match(feedback, /砍掉 \/ 简化语义/)

  const handoff = Review.buildApproveHandoffPrompt({ ...proposal, proposalId: 'p1' })
  assert.match(handoff, /status: approved/)
  assert.match(handoff, /\.evolve\/p1\//)
  assert.doesNotMatch(handoff, /\.arch\/\.evolve\//)
  assert.match(handoff, /待演化收敛图谱（1 张）：docs\/flow\.mmd/)
  assert.match(handoff, /待蒸发旧图：docs\/legacy\.mmd/)
  assert.match(handoff, /双图对照渐进演化/)
})

test('lifecycle helpers classify convergence and end actions', () => {
  const meta = { ...Review.defaultProposalMetadata('p1'), status: 'approved' }
  const summary = {
    modifiedDiagrams: ['a.mmd'],
    addedDiagrams: [],
    deletedDiagrams: [],
    addedNodes: 1,
    removedNodes: 0,
    openAnnotations: 1,
  }
  const baseline = Review.convergenceFingerprint(summary)
  assert.equal(Review.lifecycleStateOf(meta, { phase: 'approved', approvedFingerprint: baseline }, baseline), 'approved')
  assert.equal(
    Review.lifecycleStateOf(meta, { phase: 'approved', approvedFingerprint: baseline }, Review.convergenceFingerprint({ ...summary, addedNodes: 2 })),
    'converging',
  )
  assert.equal(Review.proposalEndAction({ ...summary, status: 'approved' }), 'discard')
  assert.equal(
    Review.proposalEndAction({ modifiedDiagrams: [], addedDiagrams: [], deletedDiagrams: [], status: 'approved' }),
    'archive',
  )
  assert.deepEqual(Review.candidateLensPlan(null, 'a.mmd'), { onlyChanged: false, targetPath: null, notice: null })
  assert.deepEqual(Review.candidateLensPlan(summary, 'b.mmd'), { onlyChanged: true, targetPath: 'a.mmd', notice: 'jumped' })
  assert.deepEqual(Review.candidateLensPlan(summary, 'a.mmd'), { onlyChanged: true, targetPath: null, notice: null })

  const lifecycle = { phase: 'approved', approvedFingerprint: baseline }
  assert.deepEqual(Review.parseLifecycleRecord(JSON.stringify(lifecycle)), lifecycle)
  assert.deepEqual(Review.parseLifecycleRecord(lifecycle), lifecycle)
  assert.equal(Review.parseLifecycleRecord('not json'), null)
})
