(() => {
  'use strict'

  const page = window.kettu
  const mermaid = window.mermaid
  const builderModel = window.MermaidBuilder
  const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id))

  /** @type {Record<'en' | 'zh-CN', Record<string, string>>} */
  const TEXT = {
    en: {
      workspace: 'Workspace',
      workspaceNoProjects: 'No workspace available',
      fileName: 'File name',
      fileNamePlaceholder: 'diagrams/flow.mmd',
      openFile: 'Open',
      saveToWorkspace: 'Save to workspace',
      saveProposal: 'Save candidate',
      workspaceSaving: 'Saving…',
      workspaceOpening: 'Opening…',
      workspaceNotSaved: 'Not saved to a workspace yet',
      workspaceUnsaved: 'Unsaved changes',
      workspaceSaved: 'Saved to {workspace} · {path}',
      workspaceError: 'Workspace operation failed',
      overwriteTitle: 'Overwrite this file?',
      overwriteText: '{workspace} / {path} already exists. Replace it with the current diagram?',
      overwriteConfirm: 'Overwrite file',
      unsavedNavTitle: 'Save before opening another diagram?',
      unsavedNavText:
        'The current file has unsaved changes. Save them before opening {target}?',
      saveAndContinue: 'Save and continue',
      openedWorkspace: 'Opened {path}',
      savedWorkspace: 'Saved to {path}',
      workspaceMissing: 'Choose a workspace first.',
      badFileName: 'Enter a .mmd or .mermaid file name inside the workspace.',
      fileNotFound: 'That file does not exist in the workspace yet.',
      new: 'New',
      templates: 'Templates',
      search: 'Search',
      searchPlaceholder: 'Search diagrams',
      titleAria: 'Diagram title',
      source: 'Mermaid source',
      shortcutHint: '⌘/Ctrl + Enter to render',
      sourceAria: 'Mermaid source',
      preview: 'Preview',
      viewModeAria: 'View mode',
      viewVisual: 'Diagram',
      viewSource: 'Source',
      viewDiff: 'Diff',
      showVisualDiff: 'Visual diff',
      copySource: 'Copy source',
      copied: 'Copied',
      diffAdded: 'Added',
      diffModified: 'Modified',
      diffSame: 'No changes',
      diffSummary: '+{added} / −{removed} lines',
      diffEmpty: 'No changes against the baseline.',
      setBaseline: 'Set baseline',
      baselineSet: 'Baseline updated',
      selectedTargets: 'Selected nodes',
      clearSelection: 'Clear',
      annotateSelection: 'Add note',
      removedNodes: 'Removed nodes',
      navHistoryAria: 'Diagram history',
      navBack: 'Back',
      navForward: 'Forward',
      linkMissing: 'The linked diagram does not exist in this workspace.',
      linkTitle: 'Open linked diagram: {href}',
      zoomAria: 'Canvas zoom',
      canvasHint: 'Drag to pan · ⌘/Ctrl + wheel to zoom',
      zoomOut: 'Zoom out',
      zoomReset: 'Reset zoom',
      zoomIn: 'Zoom in',
      fit: 'Fit canvas',
      import: 'Import and edit',
      showSource: 'Show source',
      hideSource: 'Hide source',
      builder: 'Visual builder',
      builderActive: 'Back to source',
      builderTitle: 'Diagram canvas',
      canvasMode: 'Canvas mode',
      canvasEdit: 'Edit canvas',
      canvasRender: 'Rendered preview',
      builderEditSelection: 'Edit selected',
      builderHint: 'Add cards, drag to arrange, drag a port to another object to connect, and drag a line or its handle to curve it. Double-click to edit. Unchanged Mermaid source is kept as written; diagrams without native links store connections as an overlay.',
      builderConnect: 'Drag to connect',
      builderUnsupported: 'This Mermaid diagram type is not supported by the visual builder yet.',
      builderEmpty: 'Drag or click an item above to add it to the canvas.',
      builderXyCanvas: 'Editable XY chart canvas',
      builderXyHint: 'Drag a bar or line point up and down to change its value. Click to select; double-click to edit a title, axis, or series. Add series from the palette above.',
      builderChartEmpty: 'Add items from the palette above to draw this chart.',
      builderPieHint: 'Slices and legend follow values. Click a slice or legend row to select; double-click to edit its label or value.',
      builderGanttHint: 'Bars are scheduled from dates and after-dependencies. Click a task or section to select; double-click to edit dates and settings.',
      builderJourneyHint: 'Drag a score bubble up or down to change its score. Click a bubble or section band to select; double-click to edit details.',
      builderTimelineHint: 'Events stack along the timeline by period. Click a period to select; double-click to edit its label and events.',
      builderQuadrantHint: 'Drag points anywhere on the quadrant plane to update coordinates. Click labels or points to select; double-click to edit.',
      builderGitHint: 'Commits and merges sit on branch lanes in source order. Click a commit or branch marker to select; double-click to edit.',
      builderSequenceHint: 'Messages and notes follow source order on participant lifelines. Click a message or note to select; double-click to edit.',
      builderXyEmpty: 'Add a bar or line series from the palette above to plot data.',
      builderXyBar: 'Bars',
      builderXyLine: 'Line',
      builderPalette: 'Add',
      builderUndo: 'Undo',
      builderRedo: 'Redo',
      builderAutoLayout: 'Arrange',
      builderZoom: 'Builder zoom',
      builderType: 'Diagram type',
      builderNoFields: 'This object has no editable fields.',
      builderDerivedRelation: 'This connection is derived from the diagram structure and cannot be edited directly.',
      builderVisualRelation: 'This chart type has no native Mermaid link syntax; this connection is saved as a non-destructive overlay without changing the source.',
      builderDelete: 'Delete selected',
      builderNodeStart: 'Start / End',
      builderNodeProcess: 'Process',
      builderNodeDecision: 'Decision',
      builderNodeInput: 'Input / Output',
      builderNodeDatabase: 'Database',
      builderNodeTitle: 'Edit node',
      builderEdgeTitle: 'Edit connection',
      builderNewRelation: 'Add connection',
      builderSelectEntities: 'Choose the start and end entities to connect.',
      builderNeedEntities: 'Add at least two entities before connecting them.',
      builderNodeLabel: 'Node text',
      builderEdgeLabel: 'Connection label',
      builderLabelHint: 'Leave the connection label empty for no text.',
      builderDeleteNode: 'Delete node',
      builderDeleteEdge: 'Delete connection',
      builderTooMany: 'The builder supports up to 200 nodes.',
      annotations: 'Notes',
      annotationsActive: 'Done',
      annotationHint: 'Click anywhere on the diagram to add a note',
      annotationPanelTitle: 'Diagram notes',
      annotationPanelCount: '{count} notes',
      annotationPanelEmpty: 'No notes yet. Add one and click a spot on the diagram.',
      addAnnotation: 'Add note',
      annotationKind: 'Note type',
      annotationWholeDiagram: 'whole diagram',
      annotationTargetsPreview: 'Targets: {targets}',
      annotationNoTargets: 'whole diagram',
      kindProposal: 'Design note',
      kindImpl: 'To implement',
      kindQuestion: 'Decision needed',
      kindDesign: 'Design issue',
      kindCommonality: 'Commonality gap',
      kindAccidental: 'Accidental complexity',
      kindDrift: 'Drift / blocker',
      composerTargetsHint: 'Click nodes to select targets, or click empty canvas for the whole diagram.',
      reply: 'Reply',
      replyPlaceholder: 'Reply to this note…',
      edit: 'Edit',
      resolve: 'Resolve',
      reopen: 'Reopen',
      resolved: 'Resolved',
      openNote: 'Unresolved',
      annotationFilterAria: 'Annotation filter',
      filterOpen: 'Unresolved',
      filterAll: 'All',
      copySummary: 'Copy summary',
      clearResolved: 'Clear resolved',
      copySummaryDone: 'Annotation summary copied',
      selectionLimit: 'At most {count} targets can be selected',
      discussion: 'Discuss',
      evolution: 'Evolve',
      reviewIdentity: 'Author',
      copyNotesPrompt: 'Copy note feedback prompt',
      copyLaunchPrompt: 'Copy launch prompt',
      copyProposalPrompt: 'Copy proposal feedback prompt',
      copyHandoffPrompt: 'Copy approval handoff prompt',
      promptCopied: 'Prompt copied — paste it into a Kettu session',
      discussionHint: '{count} human-focused open notes · {selected} selected nodes',
      proposalScope: 'Scope',
      evolveIntuition: 'Intuition',
      evolveIntuitionPlaceholder: 'Where should the architecture simplify?',
      leverLocalize: 'Localize only',
      leverQuestionEdge: 'Question E_edge',
      leverParadigm: 'Paradigm shift',
      createProposal: 'Create candidate',
      proposalIdPlaceholder: 'proposal-id',
      proposalTitlePlaceholder: 'Proposal title',
      proposalCurrent: 'Current',
      proposalApprove: 'Approve',
      proposalApproveConfirm: 'Approve and discard sibling proposals?',
      proposalApproveYes: 'Confirm approve',
      proposalArchive: 'Archive',
      proposalDiscard: 'Discard',
      proposalDiscardOne: 'Discard this one',
      proposalDiscardAll: 'Discard all',
      proposalDiscardConfirm: 'Discard this candidate proposal?',
      proposalEndConfirm: 'End evolution for this proposal?',
      proposalEndEvolution: 'End evolution',
      proposalStateDraft: 'Draft',
      proposalStateApproved: 'Approved',
      proposalStateConverging: 'Converging',
      proposalStateConverged: 'Converged',
      proposalStrategyLocalize: 'Localize',
      proposalStrategyRefine: 'Refine and shift',
      proposalStrategyModelShift: 'Model shift',
      proposalAutoJump: 'Jumped to {path}',
      proposalNoChanges: 'No changed diagrams to show yet',
      proposalLocate: 'Locate',
      proposalLedgerEliminated: 'Accidental removed',
      proposalLedgerLocalized: 'Essential localized',
      proposalLedgerNew: 'New abstractions',
      proposalLedgerZero: 'Zero new tax',
      proposalEdgeTitle: 'E_edge decisions',
      proposalEdgeCost: 'Cost',
      verdictKeep: 'Keep',
      verdictCut: 'Cut',
      verdictDiscuss: 'Discuss',
      verdictPending: 'Pending',
      proposalNoChange: 'No evolution proposals yet — create one or copy a launch prompt.',
      proposalChangedFiles: 'Changed diagrams',
      proposalStatusLabel: 'Status',
      authorHuman: 'Human',
      authorAI: 'AI',
      repliesCount: '{count} replies',
      annotationTitle: 'Edit note',
      annotationNewTitle: 'Add note',
      annotationDialogHint: 'Notes are saved with this diagram.',
      annotationText: 'Note',
      annotationColor: 'Color',
      annotationPlaceholder: 'Write a note about this part of the diagram…',
      annotationEmpty: 'Write something before saving.',
      annotationAria: 'Diagram note',
      colorYellow: 'Yellow',
      colorBlue: 'Blue',
      colorGreen: 'Green',
      colorPink: 'Pink',
      colorPurple: 'Purple',
      templateTitle: 'New from a template',
      templateHint: 'Pick a diagram type, then keep editing it.',
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      deleteTitle: 'Delete this diagram?',
      deleteText: 'The diagram is removed from the local Mermaid library. This cannot be undone.',
      confirmDelete: 'Delete diagram',
      themeAuto: 'Auto theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      loading: 'Loading Mermaid Studio…',
      emptySource: 'Switch to Source and write Mermaid to draw a diagram.',
      renderError: 'Mermaid could not draw this diagram:',
      saved: 'Draft saved',
      saving: 'Saving draft…',
      unsaved: 'Draft unsaved',
      readOnly: 'Read-only preview',
      imported: 'Imported into Mermaid Studio',
      created: 'New diagram created',
      deleted: 'Diagram deleted',
      error: 'Something went wrong',
      typeEmpty: 'Empty',
      typeInvalid: 'Invalid source',
      untitled: 'Untitled diagram',
      noResults: 'No matching diagrams',
      noResultsNote: 'Try another search.',
    },
    'zh-CN': {
      workspace: '工作区',
      workspaceNoProjects: '没有可用工作区',
      fileName: '文件名',
      fileNamePlaceholder: 'diagrams/流程.mmd',
      openFile: '打开',
      saveToWorkspace: '保存到工作区',
      saveProposal: '保存候选',
      workspaceSaving: '保存中…',
      workspaceOpening: '正在打开…',
      workspaceNotSaved: '尚未保存到工作区',
      workspaceUnsaved: '有未保存的更改',
      workspaceSaved: '已保存到 {workspace} · {path}',
      workspaceError: '工作区操作失败',
      overwriteTitle: '覆盖已有文件？',
      overwriteText: '{workspace} / {path} 已存在，是否用当前图表覆盖？',
      overwriteConfirm: '覆盖文件',
      unsavedNavTitle: '切换图表前保存当前修改？',
      unsavedNavText: '当前文件有未保存的更改。是否先保存，再打开 {target}？',
      saveAndContinue: '保存并继续',
      openedWorkspace: '已打开 {path}',
      savedWorkspace: '已保存到 {path}',
      workspaceMissing: '请先选择工作区。',
      badFileName: '请输入工作区内的 .mmd 或 .mermaid 文件名。',
      fileNotFound: '工作区里还没有这个文件。',
      new: '新建',
      templates: '模板',
      search: '搜索',
      searchPlaceholder: '搜索图表',
      titleAria: '图表标题',
      source: 'Mermaid 源码',
      shortcutHint: '⌘/Ctrl + Enter 立即渲染',
      sourceAria: 'Mermaid 源码',
      preview: '预览',
      viewModeAria: '视图模式',
      viewVisual: '图形',
      viewSource: '源码',
      viewDiff: '对比',
      showVisualDiff: '显示差异',
      copySource: '复制源码',
      copied: '已复制',
      diffAdded: '新增',
      diffModified: '已修改',
      diffSame: '无变化',
      diffSummary: '+{added} / −{removed} 行',
      diffEmpty: '与基线相比没有变化。',
      setBaseline: '设为基线',
      baselineSet: '基线已更新',
      selectedTargets: '已选节点',
      clearSelection: '清除',
      annotateSelection: '添加批注',
      removedNodes: '已删除节点',
      navHistoryAria: '图表历史',
      navBack: '后退',
      navForward: '前进',
      linkMissing: '当前工作区中不存在链接指向的图表。',
      linkTitle: '打开链接图表：{href}',
      zoomAria: '画布缩放',
      canvasHint: '拖动平移 · ⌘/Ctrl + 滚轮缩放',
      zoomOut: '缩小',
      zoomReset: '重置缩放',
      zoomIn: '放大',
      fit: '适合画布',
      import: '导入并编辑',
      showSource: '查看源码',
      hideSource: '隐藏源码',
      builder: '图形化拖拽',
      builderActive: '返回源码',
      builderTitle: '图形画布',
      canvasMode: '画布模式',
      canvasEdit: '编辑画布',
      canvasRender: '渲染预览',
      builderEditSelection: '编辑所选',
      builderHint: '添加卡片、拖动排版；拖右侧圆点到另一对象连线，拖动连线或圆点手柄调整弧度，双击编辑。未修改的 Mermaid 源码会原样保留；无原生连线的图以覆盖层保存连线。',
      builderConnect: '拖动圆点连线',
      builderUnsupported: '当前 Mermaid 图表类型暂不支持图形化编辑。',
      builderEmpty: '从上方拖入或点击对象，添加到画布。',
      builderXyCanvas: '可编辑 XY 图表画布',
      builderXyHint: '拖动柱顶或折线点上下调整数值；单击选择，双击编辑标题、坐标轴或序列；从上方添加柱状或折线序列。',
      builderChartEmpty: '从上方组件面板添加图元来绘制这张图表。',
      builderPieHint: '扇区和图例按数值比例绘制；单击扇区或图例行选择，双击编辑名称或数值。',
      builderGanttHint: '任务条按日期和 after 依赖自动排期；单击任务条或分组选择，双击编辑日期与任务设置。',
      builderJourneyHint: '上下拖动评分圆点即可调整分值；单击圆点或阶段条选择，双击编辑步骤详情。',
      builderTimelineHint: '事件按时间段沿时间轴排列；单击时间段选择，双击编辑时间段名称和事件列表。',
      builderQuadrantHint: '直接在象限平面上拖动数据点更新坐标；单击标签或点选择，双击编辑文字和坐标。',
      builderGitHint: '提交与合并按源码顺序落在对应分支泳道上；单击提交或分支标记选择，双击编辑。',
      builderSequenceHint: '消息与备注按源码顺序分布在生命线之间；单击消息线或备注选择，双击编辑内容与箭头。',
      builderXyEmpty: '从上方添加柱状序列或折线序列来绘制数据。',
      builderXyBar: '柱状',
      builderXyLine: '折线',
      builderPalette: '添加',
      builderUndo: '撤销',
      builderRedo: '重做',
      builderAutoLayout: '自动整理',
      builderZoom: '编辑器缩放',
      builderType: '图表类型',
      builderNoFields: '这个对象没有可编辑字段。',
      builderDerivedRelation: '此连接由图表结构自动推导，不能直接编辑。',
      builderVisualRelation: '这类图没有 Mermaid 原生连线语法，此连线以非破坏性覆盖层保存，不改变源码。',
      builderDelete: '删除所选',
      builderNodeStart: '开始 / 结束',
      builderNodeProcess: '流程',
      builderNodeDecision: '判断',
      builderNodeInput: '输入 / 输出',
      builderNodeDatabase: '数据库',
      builderNodeTitle: '编辑节点',
      builderEdgeTitle: '编辑连线',
      builderNewRelation: '新增连线',
      builderSelectEntities: '请先选择连线的起点实体和终点实体。',
      builderNeedEntities: '至少需要两个实体才能新增连线。',
      builderNodeLabel: '节点文字',
      builderEdgeLabel: '连线文字',
      builderLabelHint: '连线文字留空表示不显示文字。',
      builderDeleteNode: '删除节点',
      builderDeleteEdge: '删除连线',
      builderTooMany: '拖拽生成最多支持 200 个节点。',
      annotations: '批注',
      annotationsActive: '完成',
      annotationHint: '点击图中任意位置添加批注',
      annotationPanelTitle: '图表批注',
      annotationPanelCount: '{count} 条',
      annotationPanelEmpty: '还没有批注。添加后，在图上点击需要说明的位置。',
      addAnnotation: '添加批注',
      annotationKind: '批注类型',
      annotationWholeDiagram: '整张图',
      annotationTargetsPreview: '目标：{targets}',
      annotationNoTargets: '整张图',
      kindProposal: '设计说明',
      kindImpl: '待落码',
      kindQuestion: '待拍板',
      kindDesign: '设计缺陷',
      kindCommonality: '共性未抽象',
      kindAccidental: '偶发 / 搬家',
      kindDrift: '偏差 / 卡点',
      composerTargetsHint: '点击节点可多选目标；点击画布空白处则为整张图添加批注。',
      reply: '回复',
      replyPlaceholder: '回复这条批注…',
      edit: '编辑',
      resolve: '已解决',
      reopen: '重新打开',
      resolved: '已解决',
      openNote: '未解决',
      annotationFilterAria: '批注筛选',
      filterOpen: '未解决',
      filterAll: '全部',
      copySummary: '复制摘要',
      clearResolved: '清除已解决',
      copySummaryDone: '批注摘要已复制',
      selectionLimit: '最多只能选择 {count} 个目标',
      discussion: '讨论',
      evolution: '演进',
      reviewIdentity: '身份',
      copyNotesPrompt: '复制批注反馈提示',
      copyLaunchPrompt: '复制演进启动提示',
      copyProposalPrompt: '复制方案反馈提示',
      copyHandoffPrompt: '复制批准交接提示',
      promptCopied: '提示已复制，可粘贴到 Kettu 会话中',
      discussionHint: '{count} 条人工焦点批注 · 已选 {selected} 个节点',
      proposalScope: '作用域',
      evolveIntuition: '直觉焦点',
      evolveIntuitionPlaceholder: '希望在哪里收敛架构复杂度？',
      leverLocalize: '仅收拢边界',
      leverQuestionEdge: '质询边缘需求',
      leverParadigm: '允许范式跃迁',
      createProposal: '创建候选方案',
      proposalIdPlaceholder: '方案 id',
      proposalTitlePlaceholder: '方案标题',
      proposalCurrent: '当前',
      proposalApprove: '批准',
      proposalApproveConfirm: '批准并清理其他候选方案？',
      proposalApproveYes: '确认批准',
      proposalArchive: '归档',
      proposalDiscard: '放弃',
      proposalDiscardOne: '仅放弃此方案',
      proposalDiscardAll: '放弃全部',
      proposalDiscardConfirm: '放弃这个候选方案？',
      proposalEndConfirm: '结束该方案的演进？',
      proposalEndEvolution: '结束演进',
      proposalStateDraft: '草稿',
      proposalStateApproved: '已批准',
      proposalStateConverging: '收敛中',
      proposalStateConverged: '已收敛',
      proposalStrategyLocalize: '收拢边界',
      proposalStrategyRefine: '精炼并跃迁',
      proposalStrategyModelShift: '模型跃迁',
      proposalAutoJump: '已跳到 {path}',
      proposalNoChanges: '这个方案还没有变更图谱',
      proposalLocate: '定位',
      proposalLedgerEliminated: '消除偶发复杂度',
      proposalLedgerLocalized: '收拢本质复杂度',
      proposalLedgerNew: '新增抽象',
      proposalLedgerZero: '零新增抽象税',
      proposalEdgeTitle: 'E_edge 边缘需求裁决',
      proposalEdgeCost: '代价',
      verdictKeep: '保留',
      verdictCut: '砍掉',
      verdictDiscuss: '待讨论',
      verdictPending: '暂未拍板',
      proposalNoChange: '还没有演进方案；可以新建候选，或复制启动提示到会话中。',
      proposalChangedFiles: '变更图谱',
      proposalStatusLabel: '状态',
      authorHuman: '人工',
      authorAI: 'AI',
      repliesCount: '{count} 条回复',
      annotationTitle: '编辑批注',
      annotationNewTitle: '添加批注',
      annotationDialogHint: '批注会随这张图表一起保存。',
      annotationText: '批注内容',
      annotationColor: '颜色',
      annotationPlaceholder: '写下关于这张图这一处的说明…',
      annotationEmpty: '请先填写批注内容。',
      annotationAria: '图表批注',
      colorYellow: '黄色',
      colorBlue: '蓝色',
      colorGreen: '绿色',
      colorPink: '粉色',
      colorPurple: '紫色',
      templateTitle: '从模板新建',
      templateHint: '选择一种图表类型，创建后可继续编辑。',
      close: '关闭',
      cancel: '取消',
      save: '保存',
      delete: '删除',
      deleteTitle: '删除这张图表？',
      deleteText: '图表会从本地 Mermaid 绘图库中移除，无法撤销。',
      confirmDelete: '删除图表',
      themeAuto: '自动主题',
      themeLight: '浅色',
      themeDark: '深色',
      loading: '正在加载 Mermaid 绘图…',
      emptySource: '切换到源码视图并输入 Mermaid，即可绘制图表。',
      renderError: 'Mermaid 无法绘制这张图表：',
      saved: '草稿已保存',
      saving: '草稿保存中…',
      unsaved: '草稿未保存',
      readOnly: '只读预览',
      imported: '已导入 Mermaid 绘图',
      created: '已新建图表',
      deleted: '已删除图表',
      error: '操作失败',
      typeEmpty: '空白',
      typeInvalid: '源码有误',
      untitled: '未命名图表',
      noResults: '没有匹配的图表',
      noResultsNote: '换一个关键词试试。',
    },
  }

  const TEMPLATES = [
    {
      id: 'flowchart',
      title: { en: 'Flowchart', 'zh-CN': '流程图' },
      source: `flowchart LR
  A["提出想法"] --> B{"需要什么图？"}
  B -->|流程| C["流程图"]
  B -->|时序| D["时序图"]
  C --> E["实时预览"]
  D --> E`,
    },
    {
      id: 'sequence',
      title: { en: 'Sequence', 'zh-CN': '时序图' },
      source: `sequenceDiagram
  autonumber
  participant U as 用户
  participant K as Kettu
  participant P as Mermaid 插件
  U->>K: 打开 Mermaid 绘图
  K->>P: 加载自定义视图
  P-->>K: 返回 SVG 预览
  K-->>U: 展示图表`,
    },
    {
      id: 'class',
      title: { en: 'Class diagram', 'zh-CN': '类图' },
      source: `classDiagram
  class Diagram {
    +String title
    +String source
    +render() SVG
  }
  class Editor {
    +edit(source)
    +save()
  }
  class Preview {
    +zoom(percent)
    +fit()
  }
  Editor --> Diagram
  Diagram --> Preview`,
    },
    {
      id: 'er',
      title: { en: 'ER diagram', 'zh-CN': 'ER 图' },
      source: `erDiagram
  DIAGRAM ||--o{ VERSION : has
  DIAGRAM {
    string id PK
    string title
    string source
  }
  VERSION {
    string id PK
    datetime updatedAt
  }`,
    },
    {
      id: 'state',
      title: { en: 'State diagram', 'zh-CN': '状态图' },
      source: `stateDiagram-v2
  [*] --> Editing
  Editing --> Rendering: 输入源码
  Rendering --> Preview: 成功
  Rendering --> Error: 语法错误
  Error --> Editing: 修正
  Preview --> Saved: 自动保存
  Saved --> [*]`,
    },
    {
      id: 'gantt',
      title: { en: 'Gantt chart', 'zh-CN': '甘特图' },
      source: `gantt
  title Mermaid 插件开发计划
  dateFormat  YYYY-MM-DD
  section 设计
  视图与交互       :done,    des1, 2026-01-01, 2d
  模板与主题       :active,  des2, after des1, 2d
  section 实现
  编辑与预览       :         dev1, after des2, 3d
  文件与代码块预览 :         dev2, after dev1, 2d
  section 验证
  测试与安装       :         test1, after dev2, 2d`,
    },
    {
      id: 'pie',
      title: { en: 'Pie chart', 'zh-CN': '饼图' },
      source: `pie showData
  title 图表类型使用分布
  "流程图" : 42
  "时序图" : 28
  "类图" : 14
  "其他" : 16`,
    },
    {
      id: 'mindmap',
      title: { en: 'Mindmap', 'zh-CN': '思维导图' },
      source: `mindmap
  root((Mermaid))
    绘制
      流程图
      时序图
      类图
    查看
      文件预览
      代码块
    体验
      实时预览
      缩放适配
      本地保存`,
    },
    {
      id: 'git',
      title: { en: 'Git graph', 'zh-CN': 'Git 图' },
      source: `gitGraph
  commit id: "init"
  branch feature/mermaid
  checkout feature/mermaid
  commit id: "editor"
  commit id: "preview"
  checkout main
  merge feature/mermaid
  commit id: "release"`,
    },
    {
      id: 'timeline',
      title: { en: 'Timeline', 'zh-CN': '时间线' },
      source: `timeline
  title Mermaid 插件路线
  2026 Q1 : 基础编辑器
           : 本地绘图库
  2026 Q2 : 文件预览
           : 代码块查看
  2026 Q3 : 导出与分享`,
    },
    {
      id: 'journey',
      title: { en: 'User journey', 'zh-CN': '用户旅程' },
      source: `journey
  title 画一张 Mermaid 图
  section 开始
    打开绘图页: 5: 用户
    选择模板: 4: 用户
  section 编辑
    修改源码: 4: 用户
    查看预览: 5: 用户
  section 保存
    自动保存: 5: 用户, Kettu`,
    },
    {
      id: 'quadrant',
      title: { en: 'Quadrant chart', 'zh-CN': '象限图' },
      source: `quadrantChart
  title 图表类型选择
  x-axis 简单 --> 复杂
  y-axis 静态 --> 动态
  quadrant-1 动态复杂
  quadrant-2 静态复杂
  quadrant-3 静态简单
  quadrant-4 动态简单
  流程图: [0.35, 0.35]
  时序图: [0.7, 0.8]
  饼图: [0.3, 0.2]
  状态图: [0.75, 0.65]`,
    },
    {
      id: 'xychart',
      title: { en: 'XY chart', 'zh-CN': 'XY 图表' },
      source: `xychart-beta
  title "每周绘图次数"
  x-axis [Mon, Tue, Wed, Thu, Fri]
  y-axis "次数" 0 --> 10
  bar [3, 5, 4, 7, 6]
  line [2, 4, 5, 6, 7]`,
    },
  ]

  const BUILDER_STAGE_WIDTH = 900
  const BUILDER_STAGE_HEIGHT = 600
  const BUILDER_HISTORY_LIMIT = 80
  const BUILDER_XY_PLOT = { left: 92, top: 104, width: 768, height: 400 }
  const BUILDER_SVG_CANVAS_TYPES = new Set([
    'xychart',
    'quadrant',
    'pie',
    'gantt',
    'journey',
    'timeline',
    'git',
    'sequence',
  ])
  const BUILDER_QUADRANT_CELL_COLORS = ['#5b8def', '#3fa76f', '#d39a35', '#a06bd0']
  const BUILDER_XY_COLORS = {
    light: ['#2f6fed', '#0f9f6e', '#c46a0b', '#7c4ddb', '#d13b75', '#007f9c'],
    dark: ['#78a9ff', '#4fd18b', '#ffb454', '#b9a0ff', '#ff82a8', '#54d4ee'],
  }

  let locale = page?.locale === 'zh-CN' ? 'zh-CN' : 'en'
  let builderSequence = 0

  function t(key, values = {}) {
    const table = TEXT[locale] ?? TEXT.en
    return String(table[key] ?? TEXT.en[key] ?? key).replace(/\{(\w+)\}/g, (_all, name) => String(values[name] ?? ''))
  }

  const Review = globalThis.KettuReview
  const ANNOTATION_KINDS = Review.ANNOTATION_KINDS
  const KIND_COLORS = Review.KIND_COLORS
  const COLOR_KINDS = {
    yellow: 'design',
    blue: 'question',
    green: 'proposal',
    pink: 'accidental',
    purple: 'commonality',
    cyan: 'impl',
    red: 'drift',
  }
  const KIND_LABEL_KEYS = {
    proposal: 'kindProposal',
    impl: 'kindImpl',
    question: 'kindQuestion',
    design: 'kindDesign',
    commonality: 'kindCommonality',
    accidental: 'kindAccidental',
    drift: 'kindDrift',
  }

  const state = {
    mode: 'studio',
    library: [],
    activeId: null,
    diagram: null,
    document: null,
    graph: null,
    builderActive: false,
    canvasMode: 'edit',
    builderDoc: null,
    builderZoom: 1,
    builderUndo: [],
    builderRedo: [],
    viewMode: 'visual',
    panDrag: null,
    selectedTargets: [],
    targetIndex: new Map(),
    activeAnnotationId: null,
    annotationFilter: 'open',
    replyDraft: '',
    baselineSource: '',
    showDiffOverlay: true,
    diff: null,
    draftKind: 'design',
    draftPosition: null,
    selectedNodeId: null,
    selectedEdgeId: null,
    builderDrag: null,
    builderConnect: null,
    builderEdgeDrag: null,
    builderXyDrag: null,
    builderXyClickBlocked: false,
    builderEdit: null,
    annotations: [],
    annotationMode: false,
    annotationPanelOpen: false,
    composerOpen: false,
    annotationEditKind: 'design',
    editingAnnotationId: null,
    annotationOriginal: null,
    annotationIsNew: false,
    selectionContext: Review.createSelectionContext(),
    reviewAuthor: 'human',
    discussionOpen: false,
    evolutionOpen: false,
    proposals: [],
    currentFiles: [],
    activeProposalId: null,
    proposalLever: 'question-edge',
    evolveScopes: [],
    evolveIntuition: '',
    decisionExpanded: false,
    approveConfirming: false,
    discardConfirming: false,
    proposalBusy: false,
    proposalCreating: false,
    proposalSourcePath: '',
    proposalStatus: 'unchanged',
    pendingProposalReload: '',
    dirty: false,
    saving: false,
    saveTimer: null,
    revision: 0,
    zoom: 1,
    naturalWidth: 0,
    naturalHeight: 0,
    renderToken: 0,
    renderTimer: null,
    diffTimer: null,
    themePreference: 'auto',
    shouldFit: true,
    search: '',
    toastTimer: null,
    workspaceProjects: [],
    workspaceKey: null,
    fileName: 'diagram.mmd',
    workspaceOpenPath: '',
    workspaceSavedPath: '',
    workspaceError: '',
    workspaceDirty: false,
    workspaceContentDirty: false,
    workspaceBusy: null,
    workspaceTimer: null,
    navHistory: [],
    navIndex: -1,
    pendingNavigation: null,
  }

  const els = {
    app: $('app'),
    split: $('split'),
    title: /** @type {HTMLInputElement} */ ($('title')),
    source: /** @type {HTMLTextAreaElement} */ ($('source')),
    lineNumbers: $('line-numbers'),
    workspaceSelect: /** @type {HTMLSelectElement} */ ($('workspace-select')),
    fileNameInput: /** @type {HTMLInputElement} */ ($('file-name')),
    openWorkspaceFile: /** @type {HTMLButtonElement} */ ($('open-workspace-file')),
    saveWorkspaceButton: /** @type {HTMLButtonElement} */ ($('save-workspace-button')),
    workspaceStatus: $('workspace-status'),
    navBack: /** @type {HTMLButtonElement} */ ($('nav-back')),
    navForward: /** @type {HTMLButtonElement} */ ($('nav-forward')),
    newButton: /** @type {HTMLButtonElement} */ ($('new-button')),
    templateButton: /** @type {HTMLButtonElement} */ ($('template-button')),
    templateDialog: /** @type {HTMLDialogElement} */ ($('template-dialog')),
    templateGrid: $('template-grid'),
    templateClose: /** @type {HTMLButtonElement} */ ($('template-close')),
    viewVisual: /** @type {HTMLButtonElement} */ ($('view-visual')),
    viewSource: /** @type {HTMLButtonElement} */ ($('view-source')),
    viewDiff: /** @type {HTMLButtonElement} */ ($('view-diff')),
    diffDot: $('diff-dot'),
    diffOverlayButton: /** @type {HTMLButtonElement} */ ($('diff-overlay-button')),
    copySourceButton: /** @type {HTMLButtonElement} */ ($('copy-source-button')),
    annotationButton: /** @type {HTMLButtonElement} */ ($('annotation-button')),
    annotationButtonLabel: $('annotation-button-label'),
    annotationCount: $('annotation-count'),
    discussionButton: /** @type {HTMLButtonElement} */ ($('discussion-button')),
    evolutionButton: /** @type {HTMLButtonElement} */ ($('evolution-button')),
    annotationHint: $('annotation-hint'),
    annotationPanel: $('annotation-panel'),
    annotationPanelCount: $('annotation-panel-count'),
    annotationList: $('annotation-list'),
    annotationAdd: /** @type {HTMLButtonElement} */ ($('annotation-add')),
    annotationPanelClose: /** @type {HTMLButtonElement} */ ($('annotation-panel-close')),
    discussionDrawer: $('discussion-drawer'),
    discussionPath: $('discussion-path'),
    discussionTargets: $('discussion-targets'),
    discussionSummary: $('discussion-summary'),
    discussionClose: /** @type {HTMLButtonElement} */ ($('discussion-close')),
    discussionCopyNotes: /** @type {HTMLButtonElement} */ ($('discussion-copy-notes')),
    discussionCopyLaunch: /** @type {HTMLButtonElement} */ ($('discussion-copy-launch')),
    discussionCopyFeedback: /** @type {HTMLButtonElement} */ ($('discussion-copy-feedback')),
    discussionCopyHandoff: /** @type {HTMLButtonElement} */ ($('discussion-copy-handoff')),
    discussionCopySummary: /** @type {HTMLButtonElement} */ ($('discussion-copy-summary')),
    reviewAuthorSelect: /** @type {HTMLSelectElement} */ ($('review-author-select')),
    evolutionDrawer: $('evolution-drawer'),
    evolutionStatus: $('evolution-status'),
    evolutionClose: /** @type {HTMLButtonElement} */ ($('evolution-close')),
    evolutionIntuition: /** @type {HTMLInputElement} */ ($('evolution-intuition')),
    evolutionLever: /** @type {HTMLSelectElement} */ ($('evolution-lever')),
    evolutionLaunch: /** @type {HTMLButtonElement} */ ($('evolution-launch')),
    evolutionScopes: $('evolution-scopes'),
    evolutionLensBar: $('evolution-lens-bar'),
    evolutionCreate: $('evolution-create'),
    evolutionNewId: /** @type {HTMLInputElement} */ ($('evolution-new-id')),
    evolutionNewTitle: /** @type {HTMLInputElement} */ ($('evolution-new-title')),
    evolutionCreateButton: /** @type {HTMLButtonElement} */ ($('evolution-create-button')),
    evolutionActions: $('evolution-actions'),
    evolutionDecision: $('evolution-decision'),
    annotationFilterOpen: /** @type {HTMLButtonElement} */ ($('annotation-filter-open')),
    annotationFilterAll: /** @type {HTMLButtonElement} */ ($('annotation-filter-all')),
    annotationCopySummary: /** @type {HTMLButtonElement} */ ($('annotation-copy-summary')),
    annotationClearResolved: /** @type {HTMLButtonElement} */ ($('annotation-clear-resolved')),
    selectionBar: $('selection-bar'),
    selectionChips: $('selection-chips'),
    selectionClear: /** @type {HTMLButtonElement} */ ($('selection-clear')),
    selectionAnnotate: /** @type {HTMLButtonElement} */ ($('selection-annotate')),
    visualDiffStrip: $('visual-diff-strip'),
    removedNodeChips: $('removed-node-chips'),
    diffLayer: $('diff-layer'),
    diffView: $('diff-view'),
    diffStatusBadge: $('diff-status-badge'),
    diffSummary: $('diff-summary'),
    diffLines: $('diff-lines'),
    diffSetBaseline: /** @type {HTMLButtonElement} */ ($('diff-set-baseline')),
    annotationComposer: $('annotation-composer'),
    composerTargetLabel: $('composer-target-label'),
    composerTargetChips: $('composer-target-chips'),
    composerKinds: $('composer-kinds'),
    composerInput: /** @type {HTMLInputElement} */ ($('composer-input')),
    composerSave: /** @type {HTMLButtonElement} */ ($('composer-save')),
    composerCancel: /** @type {HTMLButtonElement} */ ($('composer-cancel')),
    annotationPopover: $('annotation-popover'),
    annotationPopoverMeta: $('annotation-popover-meta'),
    annotationPopoverMessage: $('annotation-popover-message'),
    annotationPopoverReplies: $('annotation-popover-replies'),
    annotationPopoverClose: /** @type {HTMLButtonElement} */ ($('annotation-popover-close')),
    annotationReplyInput: /** @type {HTMLInputElement} */ ($('annotation-reply-input')),
    annotationReplySend: /** @type {HTMLButtonElement} */ ($('annotation-reply-send')),
    annotationPopoverEdit: /** @type {HTMLButtonElement} */ ($('annotation-popover-edit')),
    annotationPopoverResolve: /** @type {HTMLButtonElement} */ ($('annotation-popover-resolve')),
    annotationPopoverDelete: /** @type {HTMLButtonElement} */ ($('annotation-popover-delete')),
    editorPaneTitle: $('editor-pane-title'),
    editorPaneHint: $('editor-pane-hint'),
    editorWrap: $('editor-wrap'),
    previewPane: $('preview-pane'),
    previewHint: $('preview-hint'),
    canvasModeEdit: /** @type {HTMLButtonElement} */ ($('canvas-mode-edit')),
    canvasModeRender: /** @type {HTMLButtonElement} */ ($('canvas-mode-render')),
    builderPanel: $('builder-panel'),
    builderTypeBadge: $('builder-type-badge'),
    builderPalette: $('builder-palette'),
    builderCanvas: $('builder-canvas'),
    builderStage: $('builder-stage'),
    builderQuadrantLayer: $('builder-quadrant-layer'),
    builderXYLayer: /** @type {SVGSVGElement} */ ($('builder-xy-layer')),
    builderEdges: /** @type {SVGSVGElement} */ ($('builder-edges')),
    builderNodes: $('builder-nodes'),
    builderAnnotationLayer: $('builder-annotation-layer'),
    builderEditSelection: /** @type {HTMLButtonElement} */ ($('builder-edit-selection')),
    builderUndo: /** @type {HTMLButtonElement} */ ($('builder-undo')),
    builderRedo: /** @type {HTMLButtonElement} */ ($('builder-redo')),
    builderAutoLayout: /** @type {HTMLButtonElement} */ ($('builder-auto-layout')),
    builderZoomOut: /** @type {HTMLButtonElement} */ ($('builder-zoom-out')),
    builderZoomValue: $('builder-zoom-value'),
    builderZoomIn: /** @type {HTMLButtonElement} */ ($('builder-zoom-in')),
    builderFit: /** @type {HTMLButtonElement} */ ($('builder-fit')),
    builderAnnotate: /** @type {HTMLButtonElement} */ ($('builder-annotate')),
    builderDeleteSelection: /** @type {HTMLButtonElement} */ ($('builder-delete-selection')),
    builderDialog: /** @type {HTMLDialogElement} */ ($('builder-dialog')),
    builderDialogTitle: $('builder-dialog-title'),
    builderDialogHint: $('builder-dialog-hint'),
    builderDialogFields: $('builder-dialog-fields'),
    builderDialogDelete: /** @type {HTMLButtonElement} */ ($('builder-dialog-delete')),
    builderDialogCancel: /** @type {HTMLButtonElement} */ ($('builder-dialog-cancel')),
    builderDialogSave: /** @type {HTMLButtonElement} */ ($('builder-dialog-save')),
    annotationDialog: /** @type {HTMLDialogElement} */ ($('annotation-dialog')),
    annotationDialogTitle: $('annotation-dialog-title'),
    annotationDialogHint: $('annotation-dialog-hint'),
    annotationInput: /** @type {HTMLTextAreaElement} */ ($('annotation-input')),
    annotationKindOptions: $('annotation-kind-options'),
    annotationTargetsPreview: $('annotation-targets-preview'),
    annotationDelete: /** @type {HTMLButtonElement} */ ($('annotation-delete')),
    annotationCancel: /** @type {HTMLButtonElement} */ ($('annotation-cancel')),
    annotationSave: /** @type {HTMLButtonElement} */ ($('annotation-save')),
    confirmDialog: /** @type {HTMLDialogElement} */ ($('confirm-dialog')),
    confirmTitle: $('confirm-title'),
    confirmText: $('confirm-text'),
    confirmCancel: /** @type {HTMLButtonElement} */ ($('confirm-cancel')),
    confirmDelete: /** @type {HTMLButtonElement} */ ($('confirm-delete')),
    importButton: /** @type {HTMLButtonElement} */ ($('import-button')),
    themeButton: /** @type {HTMLButtonElement} */ ($('theme-button')),
    typeBadge: $('type-badge'),
    saveState: $('save-state'),
    documentNote: $('document-note'),
    previewScroll: $('preview-scroll'),
    previewStage: $('preview-stage'),
    previewFrame: $('preview-frame'),
    preview: $('preview'),
    annotationLayer: $('annotation-layer'),
    previewError: $('preview-error'),
    zoomControls: document.querySelector('.zoom-controls'),
    zoomOut: /** @type {HTMLButtonElement} */ ($('zoom-out')),
    zoomReset: /** @type {HTMLButtonElement} */ ($('zoom-reset')),
    zoomIn: /** @type {HTMLButtonElement} */ ($('zoom-in')),
    fitButton: /** @type {HTMLButtonElement} */ ($('fit-button')),
    toast: $('toast'),
  }

  let pendingDelete = null
  let pendingWorkspaceSave = null
  let pendingNavigationConfirmation = false

  function annotationKindOf(note) {
    const kind = String(note?.kind ?? '')
    if (ANNOTATION_KINDS.includes(kind)) return kind
    return COLOR_KINDS[String(note?.color ?? '')] ?? 'design'
  }

  function currentDiagramPath() {
    return state.workspaceOpenPath || state.fileName || 'draft'
  }

  function syncSelectionForCurrentDiagram() {
    const path = currentDiagramPath()
    state.selectedTargets = state.selectionContext.targetsForDiagram(path)
  }

  function setSelectedTargets(targets) {
    const unique = [...new Set((targets || []).filter(Boolean))].slice(0, Review.MAX_SELECTION_ITEMS)
    const path = currentDiagramPath()
    const others = state.selectionContext.getSnapshot()
      .filter((item) => item.diagramPath !== path)
    state.selectionContext.set([
      ...unique.map((nodeId) => ({ kind: 'node', diagramPath: path, nodeId })),
      ...others,
    ])
    syncSelectionForCurrentDiagram()
  }

  function applyReviewSource(source, extra = {}) {
    if (state.mode !== 'studio' || !state.diagram) return []
    const previous = new Map(state.annotations.map((note) => [note.id, note]))
    const rawTargets = new Map(Review.parseAnnotations(source).map((ann) => [ann.id, ann.targets]))
    const now = Date.now()
    const next = Review.fromReviewLines(source).map((note, index) => {
      const old = previous.get(note.id)
      const pos = typeof extra.positionFor === 'function' ? extra.positionFor(note, index) : null
      return {
        ...note,
        targets: rawTargets.get(note.id) ?? note.targets,
        x: pos?.x ?? old?.x ?? note.x,
        y: pos?.y ?? old?.y ?? note.y,
        createdAt: old?.createdAt ?? 0,
        updatedAt: old?.updatedAt ?? now,
        replies: note.replies.map((reply, replyIndex) => ({
          ...reply,
          createdAt: old?.replies?.[replyIndex]?.createdAt ?? 0,
        })),
      }
    })
    state.diagram.source = source
    els.source.value = source
    state.annotations = next
    state.diagram.annotations = next
    if (state.builderDoc && builderModel) {
      const parsed = builderModel.parse(source)
      if (parsed) {
        builderModel.layout(parsed)
        if (state.graph?.nodes?.length) builderModel.applyPositions(parsed, state.graph)
        if (state.graph?.edges?.length) builderModel.applyVisualRelations(parsed, state.graph.edges)
        if (state.graph?.edges?.length) builderModel.applyEdgeBends(parsed, state.graph.edges)
        state.builderDoc = parsed
        state.graph = builderModel.snapshot(parsed)
      }
      renderBuilder()
    }
    updateLineNumbers()
    updateTypeBadge()
    markChanged()
    renderAnnotations()
    renderVisualDiff()
    return next
  }

  function commitReviewMutation(mutation, extra = {}) {
    if (state.mode !== 'studio' || !state.diagram) return false
    const result = Review.applyReviewMutation(state.diagram.source, mutation)
    if (!result.changed && !extra.force) return false
    const persistToWorkspace =
      Boolean(state.workspaceKey)
      && Boolean(state.workspaceOpenPath)
      && !state.workspaceContentDirty
      && !state.workspaceBusy
    applyReviewSource(result.source, extra)
    if (persistToWorkspace) {
      const notePos = {}
      for (const note of state.annotations) {
        if (note?.id && Number.isFinite(Number(note.x)) && Number.isFinite(Number(note.y))) {
          notePos[note.id] = [Number(note.x), Number(note.y)]
        }
      }
      state.workspaceBusy = 'review'
      updateWorkspaceStatus()
      send({
        type: 'reviewMutation',
        workspace: state.workspaceKey,
        fileName: state.workspaceOpenPath,
        proposalId: state.activeProposalId && state.proposalSourcePath ? state.activeProposalId : null,
        mutation,
        notePos,
      })
    }
    return true
  }

  function kindLabel(kind) {
    return t(KIND_LABEL_KEYS[kind] ?? KIND_LABEL_KEYS.design)
  }

  function normalizeAnnotation(note, index) {
    const raw = note && typeof note === 'object' ? note : {}
    const kind = annotationKindOf(raw)
    const text = String(raw.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 500)
    const targets = Array.isArray(raw.targets)
      ? [...new Set(raw.targets.map((item) => String(item ?? '').trim()).filter(Boolean))].slice(0, 24)
      : []
    const replies = Array.isArray(raw.replies)
      ? raw.replies
          .filter((reply) => reply && typeof reply === 'object' && String(reply.text ?? '').trim())
          .slice(0, 50)
          .map((reply, replyIndex) => ({
            id: String(reply.id || `reply-${index + 1}-${replyIndex + 1}`),
            author: String(reply.author || 'human').slice(0, 40),
            text: String(reply.text).replace(/\s+/g, ' ').trim().slice(0, 500),
            createdAt: Number(reply.createdAt) || Date.now(),
          }))
      : []
    return {
      id: String(raw.id || `note-${index + 1}`),
      text,
      x: clamp(Number(raw.x), 0, 1),
      y: clamp(Number(raw.y), 0, 1),
      color: KIND_COLORS[kind],
      kind,
      status: raw.status === 'resolved' ? 'resolved' : 'open',
      targets,
      author: String(raw.author || 'human').slice(0, 40),
      replies,
      createdAt: Number(raw.createdAt) || Date.now(),
      updatedAt: Number(raw.updatedAt) || Number(raw.createdAt) || Date.now(),
    }
  }

  function renderKindPills(container, selectedKind, onSelect) {
    if (!container) return
    container.replaceChildren()
    for (const kind of ANNOTATION_KINDS) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'kind-pill'
      button.dataset.kind = kind
      button.textContent = kindLabel(kind)
      button.setAttribute('aria-pressed', String(kind === selectedKind))
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        onSelect(kind)
      })
      container.append(button)
    }
  }

  function renderAnnotationKindOptions() {
    renderKindPills(els.annotationKindOptions, state.annotationEditKind, (kind) => {
      state.annotationEditKind = kind
      renderAnnotationKindOptions()
    })
  }

  function renderComposerKinds() {
    renderKindPills(els.composerKinds, state.draftKind, (kind) => {
      state.draftKind = kind
      renderComposerKinds()
    })
  }

  function authorLabel(author) {
    const lower = String(author || '').toLowerCase()
    if (!lower || lower === 'human' || lower === 'user') return t('authorHuman')
    if (lower === 'ai') return t('authorAI')
    if (lower.startsWith('ai:')) return `${t('authorAI')} · ${author.slice(3).trim()}`
    return author
  }

  function annotationTargetsText(note) {
    if (!note?.targets?.length) return t('annotationNoTargets')
    return note.targets.map((target) => `@${target}`).join(' ')
  }

  function expandTargetTokens(rawTargets) {
    const expanded = []
    const seen = new Set()
    const push = (token) => {
      if (!token || seen.has(token)) return
      seen.add(token)
      expanded.push(token)
    }
    for (const raw of rawTargets ?? []) {
      const clean = String(raw ?? '').trim().replace(/^@+/, '')
      if (!clean) continue
      const range = /^(?:#|step:?)\s*(\d+)\s*(?:-|\.\.|~)\s*#?(\d+)$/i.exec(clean)
      if (range) {
        const first = Number(range[1])
        const last = Number(range[2])
        if (Number.isInteger(first) && Number.isInteger(last) && first > 0 && last > 0) {
          const start = Math.min(first, last)
          const end = Math.min(Math.max(first, last), start + 199)
          for (let step = start; step <= end; step += 1) push(`#${step}`)
          continue
        }
      }
      push(clean)
    }
    return expanded
  }

  function applyLocale() {
    document.documentElement.lang = locale
    for (const node of document.querySelectorAll('[data-i18n]')) {
      node.textContent = t(node.getAttribute('data-i18n'))
    }
    for (const node of document.querySelectorAll('[data-i18n-placeholder]')) {
      node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')))
    }
    for (const node of document.querySelectorAll('[data-i18n-title]')) {
      node.setAttribute('title', t(node.getAttribute('data-i18n-title')))
    }
    for (const node of document.querySelectorAll('[data-i18n-aria-label]')) {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria-label')))
    }
    updateThemeButton()
    renderBuilderPalette()
    renderAnnotationKindOptions()
    renderComposerKinds()
    updateViewModeUI()
    updateAnnotationButton()
    renderAnnotations()
    updateSelectionBar()
    renderDiffView()
    renderAnnotationPopover()
    updateSaveState()
    renderWorkspace()
    updateWorkspaceStatus()
    updateNavHistoryButtons()
  }

  function updateThemeButton() {
    els.themeButton.textContent =
      state.themePreference === 'auto'
        ? t('themeAuto')
        : state.themePreference === 'dark'
          ? t('themeDark')
          : t('themeLight')
    const mode = effectiveMode()
    document.documentElement.dataset.theme = mode
    els.app.dataset.theme = mode
    els.app.dataset.themeOverride = state.themePreference === 'auto' ? '' : mode
  }

  function updateSaveState() {
    if (state.mode === 'document') {
      els.saveState.textContent = t('readOnly')
      return
    }
    if (!state.diagram) {
      els.saveState.textContent = ''
      return
    }
    els.saveState.textContent = state.saving ? t('saving') : state.dirty ? t('unsaved') : t('saved')
  }

  function workspaceName() {
    return state.workspaceProjects.find((item) => item.key === state.workspaceKey)?.name ?? ''
  }

  function updateWorkspaceStatus() {
    if (!els.workspaceStatus) return
    let text = ''
    let tone = ''
    if (!state.workspaceKey) {
      text = t('workspaceNoProjects')
    } else if (
      state.workspaceBusy === 'save'
      || state.workspaceBusy === 'proposal-save'
      || state.workspaceBusy === 'review'
    ) {
      text = t('workspaceSaving')
    } else if (state.workspaceBusy === 'open') {
      text = t('workspaceOpening')
    } else if (state.workspaceError) {
      text = state.workspaceError
      tone = 'danger'
    } else if (state.workspaceDirty) {
      text = t('workspaceUnsaved')
      tone = 'warn'
    } else if (state.workspaceSavedPath) {
      text = t('workspaceSaved', {
        workspace: workspaceName() || state.workspaceKey || '',
        path: state.workspaceSavedPath,
      })
      tone = 'ok'
    } else {
      text = t('workspaceNotSaved')
    }
    els.workspaceStatus.textContent = text
    els.workspaceStatus.dataset.tone = tone
    const unavailable = !state.workspaceKey || Boolean(state.workspaceBusy)
    els.saveWorkspaceButton.disabled = unavailable
    els.openWorkspaceFile.disabled = unavailable
    els.saveWorkspaceButton.textContent =
      state.workspaceBusy === 'save' || state.workspaceBusy === 'proposal-save'
        ? t('workspaceSaving')
        : state.activeProposalId && state.proposalSourcePath
          ? t('saveProposal')
          : t('saveToWorkspace')
  }

  function updateNavHistoryButtons() {
    if (!els.navBack || !els.navForward) return
    els.navBack.disabled = state.navIndex <= 0
    els.navForward.disabled = state.navIndex < 0 || state.navIndex >= state.navHistory.length - 1
  }

  function resolveWorkspaceLink(rawHref, currentPath) {
    const raw = String(rawHref ?? '').trim()
    if (!raw || raw.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('//')) return null
    let decoded = raw
    try {
      decoded = decodeURIComponent(raw)
    } catch {}
    const clean = decoded.split(/[?#]/)[0].replace(/\\/g, '/')
    const relative = clean.startsWith('./') || clean.startsWith('../')
    const parts = relative ? String(currentPath ?? '').split('/').slice(0, -1) : []
    const linkPath = clean.startsWith('/') ? clean.slice(1) : clean
    for (const part of linkPath.split('/')) {
      if (!part || part === '.') continue
      if (part === '..') {
        if (!parts.length) return null
        parts.pop()
      } else {
        parts.push(part)
      }
    }
    if (!parts.length) return null
    const file = parts[parts.length - 1]
    if (!/\.(mmd|mermaid)$/i.test(file)) parts[parts.length - 1] = `${file}.mmd`
    return parts.join('/')
  }

  function navigateWorkspaceLink(rawHref) {
    if (state.mode !== 'studio' || !state.workspaceKey) return
    const href = String(rawHref ?? '').trim()
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) {
      window.open(href, '_blank', 'noopener,noreferrer')
      return
    }
    const path = resolveWorkspaceLink(href, state.workspaceOpenPath)
    if (!path) {
      showToast(t('linkMissing'), 'danger')
      return
    }
    requestWorkspaceNavigation({ workspace: state.workspaceKey, path, push: true })
  }

  function navigateHistory(delta) {
    const nextIndex = state.navIndex + delta
    const target = state.navHistory[nextIndex]
    if (!target || state.workspaceBusy) return
    requestWorkspaceNavigation({
      workspace: target.workspace,
      path: target.path,
      push: false,
      targetIndex: nextIndex,
    })
  }

  function performWorkspaceNavigation(request) {
    state.pendingNavigation = request
    state.workspaceBusy = 'open'
    updateWorkspaceStatus()
    if (request.proposalId) {
      send({
        type: 'proposalRead',
        workspace: request.workspace,
        proposalId: request.proposalId,
        path: request.path,
      })
    } else {
      state.activeProposalId = null
      state.proposalSourcePath = ''
      send({ type: 'openWorkspaceFile', workspace: request.workspace, fileName: request.path })
    }
  }

  function requestWorkspaceNavigation(request) {
    if (state.workspaceBusy) return
    if (!state.workspaceContentDirty || state.mode !== 'studio' || !state.workspaceKey) {
      performWorkspaceNavigation(request)
      return
    }
    pendingNavigationConfirmation = true
    state.pendingNavigation = request
    els.confirmTitle.textContent = t('unsavedNavTitle')
    els.confirmText.textContent = t('unsavedNavText', { target: request.path })
    els.confirmDelete.textContent = t('saveAndContinue')
    showModal(els.confirmDialog)
  }

  function renderWorkspace() {
    if (!els.workspaceSelect) return
    els.workspaceSelect.replaceChildren()
    if (state.workspaceProjects.length === 0) {
      const option = document.createElement('option')
      option.value = ''
      option.textContent = t('workspaceNoProjects')
      els.workspaceSelect.append(option)
      els.workspaceSelect.disabled = true
      state.workspaceKey = null
    } else {
      els.workspaceSelect.disabled = false
      for (const project of state.workspaceProjects) {
        const option = document.createElement('option')
        option.value = project.key
        option.textContent = project.name
        els.workspaceSelect.append(option)
      }
      if (!state.workspaceProjects.some((item) => item.key === state.workspaceKey)) {
        state.workspaceKey = state.workspaceProjects[0]?.key ?? null
      }
      els.workspaceSelect.value = state.workspaceKey ?? ''
    }
    if (document.activeElement !== els.fileNameInput) {
      els.fileNameInput.value = state.fileName
    }
    updateWorkspaceStatus()
  }

  function applyWorkspace(workspace) {
    if (!workspace || typeof workspace !== 'object') return
    state.workspaceProjects = Array.isArray(workspace.projects) ? workspace.projects : []
    state.workspaceKey = workspace.selected || state.workspaceProjects[0]?.key || null
    if (typeof workspace.fileName === 'string' && workspace.fileName.trim()) {
      state.fileName = workspace.fileName.trim()
    }
    renderWorkspace()
    els.fileNameInput.value = state.fileName
    updateWorkspaceStatus()
  }

  function persistWorkspace() {
    clearTimeout(state.workspaceTimer)
    send({ type: 'setWorkspace', workspace: state.workspaceKey ?? '', fileName: state.fileName })
  }

  function saveToWorkspace(overwrite = false, explicitFileName = '') {
    if (state.mode !== 'studio' || !state.diagram || !state.workspaceKey) {
      showToast(t('workspaceMissing'), 'danger')
      return
    }
    if (state.workspaceBusy) return
    const fileName = explicitFileName || els.fileNameInput.value.trim() || state.fileName
    if (!fileName) {
      showToast(t('badFileName'), 'danger')
      els.fileNameInput.focus()
      return
    }
    state.fileName = fileName
    if (state.activeProposalId && state.proposalSourcePath) {
      if (state.workspaceBusy || !state.diagram) return
      state.workspaceBusy = 'proposal-save'
      state.workspaceError = ''
      updateWorkspaceStatus()
      send({
        type: 'proposalWrite',
        workspace: state.workspaceKey,
        proposalId: state.activeProposalId,
        path: state.proposalSourcePath,
        mermaid: state.diagram.source,
        graph: state.graph,
        annotations: state.annotations,
      })
      return
    }
    const shouldOverwrite =
      overwrite || (Boolean(state.workspaceOpenPath) && fileName === state.workspaceOpenPath)
    state.workspaceBusy = 'save'
    state.workspaceError = ''
    updateWorkspaceStatus()
    persistWorkspace()
    send({
      type: 'saveWorkspace',
      workspace: state.workspaceKey,
      fileName,
      source: state.diagram.source,
      graph: state.graph,
      annotations: state.annotations,
      overwrite: shouldOverwrite,
    })
  }

  function openWorkspaceFile() {
    if (state.mode !== 'studio' || !state.workspaceKey) {
      showToast(t('workspaceMissing'), 'danger')
      return
    }
    if (state.workspaceBusy) return
    const fileName = els.fileNameInput.value.trim() || state.fileName
    if (!fileName) {
      showToast(t('badFileName'), 'danger')
      els.fileNameInput.focus()
      return
    }
    state.fileName = fileName
    state.workspaceError = ''
    persistWorkspace()
    requestWorkspaceNavigation({
      workspace: state.workspaceKey,
      path: fileName,
      push: false,
    })
  }

  function askOverwrite(message) {
    pendingDelete = null
    pendingWorkspaceSave = message
    els.confirmTitle.textContent = t('overwriteTitle')
    els.confirmText.textContent = t('overwriteText', {
      workspace: message.projectName || workspaceName() || message.workspace || '',
      path: message.path || state.fileName,
    })
    els.confirmDelete.textContent = t('overwriteConfirm')
    showModal(els.confirmDialog)
  }

  function updateDocumentMeta() {
    const documentMode = state.mode === 'document'
    if (documentMode) {
      state.builderActive = false
      state.canvasMode = 'render'
      state.annotationMode = false
      state.composerOpen = false
      state.selectionContext.clear()
      state.selectedTargets = []
      state.activeAnnotationId = null
      state.graph = null
      state.builderDoc = null
      state.builderUndo = []
      state.builderRedo = []
      state.annotations = []
      state.selectedNodeId = null
      state.selectedEdgeId = null
      state.builderDrag = null
      state.builderConnect = null
      state.builderXyDrag = null
      state.builderXyClickBlocked = false
      state.builderEdit = null
      state.editingAnnotationId = null
      closeTransientDialogs()
    }
    els.title.readOnly = documentMode
    els.source.readOnly = documentMode
    els.importButton.hidden = !documentMode
    els.viewDiff.hidden = documentMode
    els.annotationButton.hidden = documentMode
    els.app.classList.toggle('document-mode', documentMode)
    els.split.classList.toggle('document-mode', documentMode)
    if (documentMode && state.viewMode === 'diff') state.viewMode = 'source'
    updateViewModeUI()
    updateAnnotationButton()
    updateDocumentNote()
    updateSaveState()
    updateWorkspaceStatus()
  }

  function resolvedViewMode() {
    if (state.mode === 'document') return state.viewMode === 'source' ? 'source' : 'visual'
    if (state.viewMode === 'builder') return 'visual'
    return ['visual', 'source', 'diff'].includes(state.viewMode) ? state.viewMode : 'visual'
  }

  function updateViewModeUI() {
    const view = resolvedViewMode()
    const documentMode = state.mode === 'document'
    if (documentMode) state.canvasMode = 'render'
    const supported = builderSupported()
    if (view === 'visual' && state.canvasMode === 'edit' && !supported) state.canvasMode = 'render'
    const active = !documentMode && view === 'visual' && state.canvasMode === 'edit' && supported
    state.viewMode = view
    state.builderActive = active
    els.split.dataset.view = view
    els.split.classList.toggle('builder-active', active)
    els.split.classList.toggle('show-source', documentMode && view === 'source')
    els.viewVisual.setAttribute('aria-pressed', String(view === 'visual'))
    els.viewSource.setAttribute('aria-pressed', String(view === 'source'))
    els.viewDiff.setAttribute('aria-pressed', String(view === 'diff'))
    const showCanvasSwitch = !documentMode && view === 'visual'
    els.canvasModeEdit.hidden = !showCanvasSwitch
    els.canvasModeRender.hidden = !showCanvasSwitch
    els.canvasModeEdit.disabled = !supported
    els.canvasModeEdit.setAttribute('aria-pressed', String(active))
    els.canvasModeRender.setAttribute('aria-pressed', String(showCanvasSwitch && !active))
    els.zoomControls.hidden = view !== 'visual'
    els.zoomReset.textContent = `${Math.round((active ? state.builderZoom : state.zoom) * 100)}%`
    els.diffOverlayButton.hidden =
      documentMode || view !== 'visual' || active || !state.diff || !state.diff.changed
    els.diffOverlayButton.setAttribute('aria-pressed', String(state.showDiffOverlay))
    els.diffDot.hidden = !state.diff?.changed
    els.editorPaneTitle.textContent = t('source')
    els.editorPaneHint.textContent = t('shortcutHint')
    els.editorWrap.hidden = false
    els.builderPanel.hidden = !active
    els.previewScroll.hidden = !(view === 'visual' && !active)
    els.previewPane.classList.toggle('canvas-edit', active)
    els.previewPane.classList.toggle('canvas-render', view === 'visual' && !active)
    els.previewHint.textContent = active ? t('builderHint') : t('canvasHint')
    updateBuilderControls()
    els.app.classList.toggle('builder-active', active)
    els.app.classList.toggle('diff-mode', view === 'diff')
    updateAnnotationButton()
    updateAnnotationComposer()
    updateAnnotationPanelVisibility()
    updateSelectionBar()
    renderVisualDiff()
    renderDiffView()
  }

  function updateBuilderUI() {
    updateViewModeUI()
  }

  function updateAnnotationButton() {
    const documentMode = state.mode === 'document'
    const count = state.annotations.filter((note) => note.status !== 'resolved').length
    els.annotationButton.hidden = documentMode
    els.annotationButtonLabel.textContent = state.annotationMode ? t('annotationsActive') : t('annotations')
    els.annotationCount.textContent = String(count)
    els.annotationCount.hidden = count === 0
    els.annotationButton.setAttribute('aria-pressed', String(state.annotationMode))
    els.builderAnnotate.setAttribute('aria-pressed', String(state.annotationMode))
    renderDiscussion()
    els.annotationHint.hidden = true
    els.annotationHint.textContent = t('annotationHint')
    els.previewScroll.classList.toggle('annotation-mode', state.annotationMode)
    els.builderCanvas.classList.toggle('annotation-mode', state.annotationMode && state.builderActive)
    els.app.classList.toggle('annotation-mode', state.annotationMode)
    updateAnnotationPanelVisibility()
  }

  function updateAnnotationPanelVisibility() {
    const openCount = state.annotations.filter((note) => note.status !== 'resolved').length
    const resolvedCount = state.annotations.length - openCount
    const visible =
      state.mode === 'studio' &&
      resolvedViewMode() === 'visual' &&
      state.annotationPanelOpen &&
      (state.annotations.length > 0 || state.annotationMode)
    els.annotationPanel.hidden = !visible
    els.annotationPanelCount.textContent = `${openCount} ${t('openNote')}${
      resolvedCount ? ` · ${resolvedCount} ${t('resolved')}` : ''
    }`
  }

  function closeTransientDialogs() {
    if (els.builderDialog.open) els.builderDialog.close()
    if (els.annotationDialog.open) els.annotationDialog.close()
  }

  function updateDocumentNote() {
    if (state.mode !== 'document' || !state.document) {
      els.documentNote.hidden = true
      els.documentNote.textContent = ''
      return
    }
    const notes = [state.document.note]
    if (state.document.cut) notes.push(t('cutNote'))
    els.documentNote.textContent = notes.filter(Boolean).join(' ')
    els.documentNote.hidden = false
  }

  function currentSource() {
    return state.mode === 'studio' ? state.diagram?.source ?? '' : state.document?.source ?? ''
  }

  function effectiveMode() {
    if (state.themePreference === 'auto') return page?.theme?.mode === 'dark' ? 'dark' : 'light'
    return state.themePreference
  }

  function cssToken(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    return value || fallback
  }

  function themeVariables(mode) {
    const dark = mode === 'dark'
    const auto = state.themePreference === 'auto'
    const surface = auto
      ? cssToken('--bg-surface', dark ? '#12161d' : '#ffffff')
      : dark ? '#12161d' : '#ffffff'
    const text = auto
      ? cssToken('--text-primary', dark ? '#f3f6fb' : '#18202c')
      : dark ? '#f3f6fb' : '#18202c'
    const textSecondary = auto
      ? cssToken('--text-secondary', dark ? '#c9d2df' : '#4a5568')
      : dark ? '#c9d2df' : '#4a5568'
    const border = auto
      ? cssToken('--border-default', dark ? '#4a5568' : '#c4ccd8')
      : dark ? '#4a5568' : '#c4ccd8'
    const strong = auto
      ? cssToken('--border-strong', dark ? '#8090a8' : '#7c8899')
      : dark ? '#8090a8' : '#7c8899'
    const accent = auto
      ? cssToken('--primary-from', dark ? '#78a9ff' : '#2f6fed')
      : dark ? '#78a9ff' : '#2f6fed'
    const primaryColor = dark ? '#273247' : '#edf4ff'
    const secondaryColor = dark ? '#1d2634' : '#f4f7fb'
    const tertiaryColor = dark ? '#2e2a20' : '#fff7df'
    const noteBackground = dark ? '#3b3218' : '#fff3bf'
    const noteText = dark ? '#ffe8a3' : '#3b2f00'
    const noteBorder = dark ? '#b28b2c' : '#c99a1f'
    const grid = dark ? '#3d4a5d' : '#dfe6f0'
    const pieColors = [
      '#2f6fed', '#2f8f57', '#b95232', '#7c4ddb',
      '#8a6508', '#0278b5', '#b52463', '#4d7c0f',
      '#b45309', '#0f766e', '#7e22ce', '#b91c1c',
    ]
    const scaleColors = dark
      ? [
          '#2b4a7d', '#2d5a45', '#5a3a2b', '#4b3266',
          '#2b5666', '#5c4a1f', '#5a2b45', '#3f4a7a',
          '#3a5c56', '#573a2a', '#4d3a68', '#294f5f',
        ]
      : [
          '#e8f1ff', '#e6f6ec', '#fff3d9', '#f3e8ff',
          '#e4f7fb', '#fff0e6', '#fde8f2', '#eef0ff',
          '#e8f8f5', '#fff5e0', '#f2eaff', '#e6f4fa',
        ]
    const variables = {
      darkMode: dark,
      background: surface,
      mainBkg: primaryColor,
      primaryColor,
      primaryTextColor: text,
      primaryBorderColor: strong,
      secondaryColor,
      secondaryTextColor: text,
      secondaryBorderColor: border,
      tertiaryColor,
      tertiaryTextColor: text,
      tertiaryBorderColor: border,
      textColor: text,
      nodeBorder: strong,
      nodeTextColor: text,
      lineColor: textSecondary,
      edgeLabelBackground: surface,
      clusterBkg: dark ? '#171e29' : '#f3f6fb',
      clusterBorder: strong,
      titleColor: text,
      actorBkg: primaryColor,
      actorBorder: strong,
      actorTextColor: text,
      actorLineColor: textSecondary,
      signalColor: textSecondary,
      signalTextColor: text,
      sequenceNumberColor: surface,
      labelBoxBkgColor: secondaryColor,
      labelBoxBorderColor: border,
      labelTextColor: text,
      loopTextColor: text,
      noteBkgColor: noteBackground,
      noteTextColor: noteText,
      noteBorderColor: noteBorder,
      activationBkgColor: dark ? '#31425e' : '#dbe8ff',
      activationBorderColor: strong,
      sectionBkgColor: secondaryColor,
      altSectionBkgColor: dark ? '#151b25' : '#ffffff',
      sectionBkgColor2: secondaryColor,
      excludeBkgColor: dark ? '#262c36' : '#eef0f3',
      taskBkgColor: primaryColor,
      taskBorderColor: strong,
      taskTextColor: text,
      critTextColor: text,
      taskTextOutsideColor: text,
      taskTextLightColor: dark ? '#f3f6fb' : '#ffffff',
      taskTextDarkColor: '#111827',
      taskTextClickableColor: accent,
      activeTaskBkgColor: dark ? '#324b73' : '#cfe2ff',
      activeTaskBorderColor: accent,
      doneTaskBkgColor: dark ? '#244032' : '#d8f2e1',
      doneTaskBorderColor: dark ? '#66c28d' : '#2f8f57',
      critBkgColor: dark ? '#4d252a' : '#ffe1e1',
      critBorderColor: dark ? '#ff8b8b' : '#c62828',
      todayLineColor: dark ? '#ffb454' : '#d97706',
      vertLineColor: strong,
      gridColor: grid,
      pieTitleTextColor: text,
      pieSectionTextColor: '#ffffff',
      pieLegendTextColor: text,
      pieStrokeColor: surface,
      pieOuterStrokeColor: border,
      pieOpacity: '0.96',
      cScale: scaleColors,
      cScaleLabel: scaleColors.map(() => text),
      commitLabelColor: text,
      commitLabelBackground: surface,
      commitLabelFontSize: '12px',
      tagLabelColor: '#ffffff',
      tagLabelBackground: accent,
      tagLabelBorder: accent,
      tagLabelFontSize: '12px',
      quadrant1Fill: dark ? '#182b46' : '#e8f1ff',
      quadrant2Fill: dark ? '#193227' : '#e6f6ec',
      quadrant3Fill: dark ? '#352b1c' : '#fff3d9',
      quadrant4Fill: dark ? '#2e203b' : '#f3e8ff',
      quadrant1TextFill: text,
      quadrant2TextFill: text,
      quadrant3TextFill: text,
      quadrant4TextFill: text,
      quadrantPointFill: accent,
      quadrantPointTextFill: dark ? '#0b1320' : '#ffffff',
      quadrantXAxisTextFill: textSecondary,
      quadrantYAxisTextFill: textSecondary,
      quadrantInternalBorderStrokeFill: border,
      quadrantExternalBorderStrokeFill: strong,
      quadrantTitleFill: text,
      xyChart: {
        backgroundColor: surface,
        titleColor: text,
        xAxisLabelColor: textSecondary,
        xAxisTitleColor: text,
        xAxisTickColor: border,
        xAxisLineColor: strong,
        yAxisLabelColor: textSecondary,
        yAxisTitleColor: text,
        yAxisTickColor: border,
        yAxisLineColor: strong,
        plotColorPalette: pieColors.slice(0, 5).join(','),
      },
      fontFamily: cssToken('--font-sans', 'system-ui, sans-serif'),
      fontSize: '14px',
    }
    for (let index = 0; index < pieColors.length; index += 1) {
      variables[`pie${index + 1}`] = pieColors[index]
      variables[`git${index}`] = pieColors[index % 8]
      variables[`gitBranchLabel${index}`] = '#ffffff'
      variables[`cScale${index}`] = scaleColors[index]
      variables[`cScaleLabel${index}`] = text
    }
    return variables
  }

  function mermaidConfig() {
    const mode = effectiveMode()
    return {
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: 'base',
      themeVariables: themeVariables(mode),
      fontFamily: cssToken('--font-sans', 'system-ui, sans-serif'),
      flowchart: { htmlLabels: false, curve: 'basis' },
      sequence: { useMaxWidth: false },
      gantt: { useMaxWidth: false },
      class: { htmlLabels: false },
      state: { useMaxWidth: false },
      er: { useMaxWidth: false },
      journey: { useMaxWidth: false },
      timeline: { useMaxWidth: false },
      mindmap: { useMaxWidth: false },
      gitGraph: { useMaxWidth: false },
      pie: { useMaxWidth: false },
    }
  }

  function setPreviewMessage(text) {
    els.preview.replaceChildren()
    const message = document.createElement('div')
    message.className = 'preview-message'
    message.textContent = text
    els.preview.append(message)
    state.naturalWidth = 0
    state.naturalHeight = 0
    renderAnnotations()
  }

  function hideError() {
    els.previewError.hidden = true
    els.previewError.textContent = ''
  }

  function showError(error) {
    const message = error && typeof error === 'object' && 'message' in error ? String(error.message) : String(error)
    els.previewError.textContent = `${t('renderError')}\n${message}`
    els.previewError.hidden = false
  }

  function setTypeBadge(text) {
    els.typeBadge.textContent = text
  }

  function formatDiagramType(type) {
    const names = {
      'flowchart-v2': 'Flowchart',
      flowchart: 'Flowchart',
      sequence: 'Sequence',
      classDiagram: 'Class',
      class: 'Class',
      er: 'ER',
      stateDiagram: 'State',
      state: 'State',
      gantt: 'Gantt',
      pie: 'Pie',
      mindmap: 'Mindmap',
      gitGraph: 'Git Graph',
      timeline: 'Timeline',
      journey: 'Journey',
      quadrantChart: 'Quadrant',
      xychart: 'XY Chart',
      architecture: 'Architecture',
      block: 'Block',
      sankey: 'Sankey',
      packet: 'Packet',
      radar: 'Radar',
      treemap: 'Treemap',
      venn: 'Venn',
      requirement: 'Requirement',
      c4: 'C4',
    }
    const name = names[type] ?? type.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    if (locale !== 'zh-CN') return name
    return ({
      Flowchart: '流程图',
      Sequence: '时序图',
      Class: '类图',
      ER: 'ER 图',
      State: '状态图',
      Gantt: '甘特图',
      Pie: '饼图',
      Mindmap: '思维导图',
      'Git Graph': 'Git 图',
      Timeline: '时间线',
      Journey: '用户旅程',
      Quadrant: '象限图',
      'XY Chart': 'XY 图表',
      Architecture: '架构图',
      Block: '块图',
      Sankey: '桑基图',
      Packet: '数据包图',
      Radar: '雷达图',
      Treemap: '矩形树图',
      Venn: '维恩图',
      Requirement: '需求图',
      C4: 'C4 图',
    })[name] ?? name
  }

  async function updateTypeBadge() {
    const source = currentSource()
    if (!source.trim()) {
      setTypeBadge(t('typeEmpty'))
      return
    }
    if (!mermaid || typeof mermaid.detectType !== 'function') {
      setTypeBadge('Mermaid')
      return
    }
    try {
      mermaid.initialize(mermaidConfig())
      const type = await mermaid.detectType(source)
      setTypeBadge(formatDiagramType(String(type)))
    } catch {
      setTypeBadge(t('typeInvalid'))
    }
  }

  function applyZoom() {
    const svg = els.preview.querySelector('svg')
    if (!svg || !state.naturalWidth || !state.naturalHeight) return
    svg.style.maxWidth = 'none'
    svg.style.width = `${Math.max(1, state.naturalWidth * state.zoom)}px`
    svg.style.height = `${Math.max(1, state.naturalHeight * state.zoom)}px`
    if (!state.builderActive) els.zoomReset.textContent = `${Math.round(state.zoom * 100)}%`
  }

  function setZoom(value, clientX = null, clientY = null) {
    const nextZoom = Math.min(4, Math.max(0.25, value))
    if (Math.abs(nextZoom - state.zoom) < 0.001) return
    const scroll = els.previewScroll
    const rect = scroll.getBoundingClientRect()
    const focalX = clientX == null ? rect.width / 2 : clientX - rect.left
    const focalY = clientY == null ? rect.height / 2 : clientY - rect.top
    const contentX = scroll.scrollLeft + focalX
    const contentY = scroll.scrollTop + focalY
    const ratio = nextZoom / state.zoom
    state.zoom = nextZoom
    applyZoom()
    scroll.scrollLeft = Math.max(0, contentX * ratio - focalX)
    scroll.scrollTop = Math.max(0, contentY * ratio - focalY)
  }

  function fitToWindow() {
    if (!state.naturalWidth || !state.naturalHeight) return
    const width = Math.max(120, els.previewScroll.clientWidth - 56)
    const height = Math.max(120, els.previewScroll.clientHeight - 56)
    const scale = Math.min(width / state.naturalWidth, height / state.naturalHeight, 1.5)
    setZoom(Math.max(0.25, scale))
  }

  function sourceLines(source) {
    const text = String(source ?? '').replace(/\r\n/g, '\n')
    return text ? text.split('\n') : []
  }

  function lineDiff(beforeSource, afterSource) {
    const before = sourceLines(beforeSource)
    const after = sourceLines(afterSource)
    const rows = []
    const row = (type, text, oldLine = null, newLine = null) => ({ type, text, oldLine, newLine })
    if (before.length * after.length > 300_000) {
      let prefix = 0
      while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix += 1
      let suffix = 0
      while (
        suffix < before.length - prefix &&
        suffix < after.length - prefix &&
        before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
      ) {
        suffix += 1
      }
      for (let index = 0; index < prefix; index += 1) {
        rows.push(row('same', before[index], index + 1, index + 1))
      }
      for (let index = prefix; index < before.length - suffix; index += 1) {
        rows.push(row('del', before[index], index + 1, null))
      }
      for (let index = prefix; index < after.length - suffix; index += 1) {
        rows.push(row('add', after[index], null, index + 1))
      }
      for (let index = 0; index < suffix; index += 1) {
        const oldIndex = before.length - suffix + index
        const newIndex = after.length - suffix + index
        rows.push(row('same', before[oldIndex], oldIndex + 1, newIndex + 1))
      }
      return rows
    }
    const width = after.length + 1
    const table = Array.from({ length: before.length + 1 }, () => new Uint32Array(width))
    for (let oldIndex = before.length - 1; oldIndex >= 0; oldIndex -= 1) {
      for (let newIndex = after.length - 1; newIndex >= 0; newIndex -= 1) {
        table[oldIndex][newIndex] =
          before[oldIndex] === after[newIndex]
            ? table[oldIndex + 1][newIndex + 1] + 1
            : Math.max(table[oldIndex + 1][newIndex], table[oldIndex][newIndex + 1])
      }
    }
    let oldIndex = 0
    let newIndex = 0
    while (oldIndex < before.length && newIndex < after.length) {
      if (before[oldIndex] === after[newIndex]) {
        rows.push(row('same', before[oldIndex], oldIndex + 1, newIndex + 1))
        oldIndex += 1
        newIndex += 1
      } else if (table[oldIndex + 1][newIndex] >= table[oldIndex][newIndex + 1]) {
        rows.push(row('del', before[oldIndex], oldIndex + 1, null))
        oldIndex += 1
      } else {
        rows.push(row('add', after[newIndex], null, newIndex + 1))
        newIndex += 1
      }
    }
    while (oldIndex < before.length) {
      rows.push(row('del', before[oldIndex], oldIndex + 1, null))
      oldIndex += 1
    }
    while (newIndex < after.length) {
      rows.push(row('add', after[newIndex], null, newIndex + 1))
      newIndex += 1
    }
    return rows
  }

  function graphNodeSignature(node, graph) {
    const outgoing = graph.edges
      .filter((edge) => edge.from === node.id)
      .map((edge) => `${edge.to}:${edge.label}`)
      .sort()
      .join(',')
    return `${node.type}|${node.label}|${outgoing}`
  }

  function graphNodeDiff(beforeSource, afterSource) {
    const beforeDoc = builderModel?.parse(beforeSource)
    const afterDoc = builderModel?.parse(afterSource)
    const beforeGraph = beforeDoc ? builderModel.snapshot(beforeDoc) : null
    const afterGraph = afterDoc ? builderModel.snapshot(afterDoc) : null
    const current = new Map()
    const removed = []
    if (!beforeGraph || !afterGraph || beforeDoc.type !== afterDoc.type) return { current, removed }
    const beforeMap = new Map(beforeGraph.nodes.map((node) => [node.id, node]))
    const afterMap = new Map(afterGraph.nodes.map((node) => [node.id, node]))
    for (const node of afterGraph.nodes) {
      const previous = beforeMap.get(node.id)
      if (!previous) current.set(node.id, 'added')
      else if (graphNodeSignature(previous, beforeGraph) !== graphNodeSignature(node, afterGraph)) {
        current.set(node.id, 'modified')
      }
    }
    for (const node of beforeGraph.nodes) {
      if (!afterMap.has(node.id)) removed.push({ id: node.id, label: node.label })
    }
    return { current, removed }
  }

  function computeDiffState(beforeSource, afterSource) {
    const before = String(beforeSource ?? '')
    const after = String(afterSource ?? '')
    const lines = lineDiff(before, after)
    const added = lines.filter((line) => line.type === 'add').length
    const removed = lines.filter((line) => line.type === 'del').length
    const nodes = graphNodeDiff(before, after)
    const changed = before !== after
    return {
      changed,
      status: !changed ? 'unchanged' : before.trim() ? 'modified' : 'added',
      added,
      removed,
      lines,
      currentNodeStates: nodes.current,
      removedNodes: nodes.removed,
    }
  }

  function refreshDiffState() {
    state.diff = computeDiffState(state.baselineSource, currentSource())
    els.diffDot.hidden = !state.diff.changed
    els.diffOverlayButton.hidden =
      state.mode === 'document' ||
      resolvedViewMode() !== 'visual' ||
      !state.diff.changed
    els.diffOverlayButton.setAttribute('aria-pressed', String(state.showDiffOverlay))
    renderDiffView()
    renderVisualDiff()
  }

  function scheduleDiffRefresh() {
    clearTimeout(state.diffTimer)
    state.diffTimer = setTimeout(refreshDiffState, 120)
  }

  function renderDiffView() {
    if (!els.diffView) return
    const visible = resolvedViewMode() === 'diff'
    els.diffView.hidden = !visible
    if (!visible) return
    const diff = state.diff ?? computeDiffState(state.baselineSource, currentSource())
    state.diff = diff
    els.diffStatusBadge.textContent =
      diff.status === 'added' ? t('diffAdded') : diff.status === 'modified' ? t('diffModified') : t('diffSame')
    els.diffStatusBadge.dataset.status = diff.status
    els.diffSummary.textContent = diff.changed
      ? t('diffSummary', { added: diff.added, removed: diff.removed })
      : t('diffEmpty')
    els.diffSetBaseline.disabled = !diff.changed
    els.diffLines.replaceChildren()
    if (!diff.changed) {
      const empty = document.createElement('p')
      empty.className = 'diff-empty'
      empty.textContent = t('diffEmpty')
      els.diffLines.append(empty)
      return
    }
    for (const line of diff.lines) {
      const row = document.createElement('div')
      row.className = `diff-line${line.type === 'add' ? ' diff-line-add' : line.type === 'del' ? ' diff-line-del' : ''}`
      const oldNumber = document.createElement('span')
      oldNumber.className = 'diff-line-number'
      oldNumber.textContent = line.oldLine == null ? '' : String(line.oldLine)
      const newNumber = document.createElement('span')
      newNumber.className = 'diff-line-number'
      newNumber.textContent = line.newLine == null ? '' : String(line.newLine)
      const sign = document.createElement('span')
      sign.className = 'diff-line-sign'
      sign.textContent = line.type === 'add' ? '+' : line.type === 'del' ? '−' : ' '
      const text = document.createElement('span')
      text.className = 'diff-line-text'
      text.textContent = line.text
      row.append(oldNumber, newNumber, sign, text)
      els.diffLines.append(row)
    }
  }

  function renderVisualDiff() {
    if (!els.diffLayer || !els.visualDiffStrip) return
    const visible =
      state.mode === 'studio' &&
      resolvedViewMode() === 'visual' &&
      !state.builderActive &&
      !state.annotationMode &&
      state.showDiffOverlay &&
      Boolean(state.diff?.changed)
    els.diffLayer.hidden = !visible
    els.diffLayer.replaceChildren()
    const removed = visible ? state.diff.removedNodes ?? [] : []
    els.visualDiffStrip.hidden = !visible || removed.length === 0
    els.removedNodeChips.replaceChildren()
    for (const node of removed) {
      const chip = document.createElement('span')
      chip.className = 'removed-node-chip'
      chip.textContent = `−${node.id}`
      chip.title = node.label
      els.removedNodeChips.append(chip)
    }
    if (!visible || !els.preview.querySelector('svg')) return
    for (const [nodeId, status] of state.diff.currentNodeStates ?? []) {
      const box = targetBoxForToken(nodeId)
      if (!box) continue
      const region = document.createElement('div')
      region.className = `diff-box diff-${status}`
      region.style.left = `${box.left * 100}%`
      region.style.top = `${box.top * 100}%`
      region.style.width = `${box.width * 100}%`
      region.style.height = `${box.height * 100}%`
      const badge = document.createElement('span')
      badge.className = 'diff-box-badge'
      badge.textContent = status === 'added' ? '+' : '~'
      badge.title = status === 'added' ? t('diffAdded') : t('diffModified')
      region.append(badge)
      els.diffLayer.append(region)
    }
  }

  async function renderNow() {
    if (state.mode === 'studio' && state.builderActive) {
      refreshDiffState()
      return
    }
    const source = currentSource()
    if (!mermaid) {
      setPreviewMessage(t('renderError'))
      showError('Mermaid library did not load.')
      return
    }
    if (!source.trim()) {
      setPreviewMessage(t('emptySource'))
      hideError()
      setTypeBadge(t('typeEmpty'))
      state.targetIndex = new Map()
      refreshDiffState()
      return
    }

    const token = ++state.renderToken
    const id = `mermaid-preview-${token}`
    try {
      mermaid.initialize(mermaidConfig())
      const result = await mermaid.render(id, source)
      if (token !== state.renderToken) return
      if (!result || !result.svg) throw new Error('Mermaid returned no SVG')
      els.preview.innerHTML = result.svg
      const svg = els.preview.querySelector('svg')
      if (!svg) throw new Error('Mermaid returned no SVG element')
      svg.style.maxWidth = 'none'
      svg.style.display = 'block'
      svg.style.height = 'auto'

      let width = 0
      let height = 0
      const viewBox = svg.getAttribute('viewBox')
      if (viewBox) {
        const parts = viewBox.trim().split(/[\s,]+/).map(Number)
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          width = parts[2]
          height = parts[3]
        }
      }
      if (!width || !height) {
        const box = svg.getBoundingClientRect()
        width = box.width || 800
        height = box.height || 600
      }
      state.naturalWidth = width
      state.naturalHeight = height
      stampMermaidTargets(svg)
      state.selectedTargets = state.selectedTargets.filter((target) => state.targetIndex.has(target))
      for (const link of svg.querySelectorAll('a')) {
        const href =
          link.getAttribute('href') ||
          link.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ||
          link.getAttribute('xlink:href') ||
          ''
        if (!href || href.startsWith('#')) continue
        link.setAttribute('data-mermaid-nav-href', href)
        link.classList.add('mermaid-navigable')
      }
      hideError()
      applyZoom()
      refreshDiffState()
      updateSelectionBar()
      updateAnnotationComposer()
      renderAnnotations()
      if (state.shouldFit) {
        state.shouldFit = false
        requestAnimationFrame(() => {
          fitToWindow()
          renderAnnotations()
          renderVisualDiff()
        })
      }
      updateTypeBadge()
    } catch (error) {
      if (token !== state.renderToken) return
      showError(error)
      setTypeBadge(t('typeInvalid'))
      state.targetIndex = new Map()
      renderAnnotations()
    } finally {
      const stray = document.getElementById(id)
      if (stray && !els.preview.contains(stray)) stray.remove()
    }
  }

  function scheduleRender(delay = 180) {
    clearTimeout(state.renderTimer)
    state.renderTimer = setTimeout(() => {
      renderNow()
    }, delay)
  }

  function updateLineNumbers() {
    const source = els.source.value
    const count = Math.min(5000, Math.max(1, source.split('\n').length))
    const numbers = []
    for (let index = 1; index <= count; index += 1) numbers.push(String(index))
    els.lineNumbers.textContent = numbers.join('\n')
    els.lineNumbers.scrollTop = els.source.scrollTop
  }

  function send(message) {
    try {
      page.postMessage(message)
    } catch (error) {
      showToast(String(error?.message ?? error), 'danger')
    }
  }

  function markChanged() {
    if (state.mode !== 'studio' || !state.diagram) return
    state.dirty = true
    if (state.workspaceKey) {
      state.workspaceDirty = true
      state.workspaceContentDirty = true
    }
    state.workspaceSavedPath = ''
    state.workspaceError = ''
    updateSaveState()
    updateWorkspaceStatus()
    scheduleDiffRefresh()
    clearTimeout(state.saveTimer)
    state.saveTimer = setTimeout(saveNow, 500)
  }

  function saveNow() {
    if (state.mode !== 'studio' || !state.diagram) return
    clearTimeout(state.saveTimer)
    const revision = ++state.revision
    state.saving = true
    state.diagram.annotations = state.annotations
    updateSaveState()
    send({
      type: 'save',
      id: state.diagram.id,
      title: state.diagram.title,
      source: state.diagram.source,
      graph: state.graph,
      annotations: state.annotations,
      revision,
    })
  }

  function showToast(text, tone = 'neutral') {
    clearTimeout(state.toastTimer)
    els.toast.textContent = text
    els.toast.dataset.tone = tone
    els.toast.hidden = false
    state.toastTimer = setTimeout(() => {
      els.toast.hidden = true
    }, 3200)
  }

  function formatTime(timestamp) {
    if (!timestamp) return ''
    try {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(timestamp))
    } catch {
      return new Date(timestamp).toLocaleString()
    }
  }

  function renderLibrary() {
    if (!els.diagramList) return
    const query = state.search.trim().toLowerCase()
    const items = state.library.filter((item) => !query || item.title.toLowerCase().includes(query))
    els.diagramList.replaceChildren()
    if (items.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'library-empty'
      empty.textContent = query ? `${t('noResults')} · ${t('noResultsNote')}` : t('noDiagrams')
      els.diagramList.append(empty)
      return
    }
    for (const item of items) {
      const row = document.createElement('div')
      row.className = 'diagram-row'
      row.setAttribute('role', 'listitem')
      if (item.id === state.activeId) row.classList.add('active')

      const open = document.createElement('button')
      open.type = 'button'
      open.className = 'diagram-open'
      open.title = item.title
      open.onclick = () => openDiagram(item.id)

      const name = document.createElement('span')
      name.className = 'diagram-name'
      name.textContent = item.title
      const time = document.createElement('span')
      time.className = 'diagram-time'
      time.textContent = formatTime(item.updatedAt)
      open.append(name, time)

      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'diagram-delete'
      remove.textContent = '×'
      remove.title = t('delete')
      remove.setAttribute('aria-label', `${t('delete')} ${item.title}`)
      remove.onclick = (event) => {
        event.stopPropagation()
        askDelete(item)
      }

      row.append(open, remove)
      els.diagramList.append(row)
    }
  }

  function openDiagram(id) {
    if (state.mode !== 'studio' || !id || id === state.diagram?.id) return
    if (state.dirty) saveNow()
    state.activeId = id
    renderLibrary()
    send({ type: 'load', id })
  }

  function blankSource() {
    return locale === 'zh-CN'
      ? 'flowchart LR\n  A["开始"] --> B["结束"]'
      : 'flowchart LR\n  A["Start"] --> B["End"]'
  }

  function createDiagram(template) {
    const title = template ? template.title[locale] ?? template.title.en : t('untitled')
    const source = template ? template.source : blankSource()
    send({ type: 'create', title, source })
  }

  function importDocument() {
    if (!state.document) return
    els.importButton.disabled = true
    send({
      type: 'import',
      title: state.document.title,
      source: state.document.source,
      graph: state.document.graph ?? null,
      annotations: state.document.annotations ?? [],
    })
  }

  function showModal(dialog) {
    if (dialog.open) return
    dialog.returnValue = ''
    dialog.showModal()
  }

  function askDelete(item) {
    pendingWorkspaceSave = null
    pendingDelete = item
    els.confirmTitle.textContent = t('deleteTitle')
    els.confirmText.textContent = `${item.title}\n\n${t('deleteText')}`
    els.confirmDelete.textContent = t('confirmDelete')
    showModal(els.confirmDialog)
  }

  function renderTemplateGrid() {
    els.templateGrid.replaceChildren()
    for (const template of TEMPLATES) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'template-card'

      const name = document.createElement('span')
      name.className = 'template-name'
      name.textContent = template.title[locale] ?? template.title.en
      const type = document.createElement('span')
      type.className = 'template-type'
      type.textContent = template.id

      button.append(name, type)
      button.onclick = () => {
        els.templateDialog.close('create')
        createDiagram(template)
      }
      els.templateGrid.append(button)
    }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
  }

  function nextNodeId() {
    const used = new Set((state.graph?.nodes ?? []).map((node) => node.id))
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      if (!used.has(letter)) return letter
    }
    for (let index = 1; index < 10_000; index += 1) {
      const id = `N${index}`
      if (!used.has(id)) return id
    }
    return `N${Date.now().toString(36)}`
  }

  function nextEdgeId() {
    builderSequence += 1
    return `edge-${Date.now().toString(36)}-${builderSequence}`
  }

  function nextAnnotationId() {
    builderSequence += 1
    return `note-${Date.now().toString(36)}-${builderSequence}`
  }

  function nodeLabelKey(type) {
    return BUILDER_NODE_KINDS.find((kind) => kind.type === type)?.labelKey ?? 'builderNodeProcess'
  }

  function decodeMermaidLabel(value) {
    return String(value ?? '')
      .replace(/#quot;/g, '"')
      .replace(/#39;/g, "'")
      .replace(/#124;/g, '|')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/^["']|["']$/g, '')
      .trim()
  }

  function mermaidLabel(value) {
    return String(value ?? '')
      .replace(/\r?\n/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/"/g, "'")
      .replace(/\|/g, '/')
      .trim()
  }

  function parseNodeToken(token) {
    const text = String(token ?? '').trim()
    const match = text.match(
      /^([A-Za-z][A-Za-z0-9_]*)\s*(\(\["[\s\S]*?"\]\)|\(\[[\s\S]*?\]\)|\[\("[\s\S]*?"\)\]|\[\/"[\s\S]*?"\/\]|\[\/[\s\S]*?\/\]|\{"[\s\S]*?"\}|\{[\s\S]*?\}|\["[\s\S]*?"\]|\[[\s\S]*?\]|\([\s\S]*?\))?/,
    )
    if (!match) return null
    const id = match[1]
    const shape = match[2] ?? ''
    if (!shape) return { id, type: 'process', label: id, hasShape: false, length: match[0].length }

    let type = 'process'
    let raw = shape.slice(1, -1)
    if (shape.startsWith('([')) {
      type = 'start'
      raw = shape.slice(2, -2)
    } else if (shape.startsWith('[("')) {
      type = 'database'
      raw = shape.slice(3, -3)
    } else if (shape.startsWith('[/')) {
      type = 'input'
      raw = shape.startsWith('[/"') ? shape.slice(3, -3) : shape.slice(2, -2)
    } else if (shape.startsWith('{')) {
      type = 'decision'
    }
    return {
      id,
      type,
      label: decodeMermaidLabel(raw) || id,
      hasShape: true,
      length: match[0].length,
    }
  }

  function parseFlowchart(source) {
    const lines = String(source ?? '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length === 0 || !/^(flowchart|graph)\b/i.test(lines[0])) return null

    const nodeMap = new Map()
    const edges = []
    const addNode = (parsed) => {
      if (!parsed) return
      const existing = nodeMap.get(parsed.id)
      if (!existing) {
        nodeMap.set(parsed.id, { id: parsed.id, type: parsed.type, label: parsed.label, x: 0, y: 0 })
      } else if (parsed.hasShape) {
        existing.type = parsed.type
        existing.label = parsed.label
      }
    }
    const addEdge = (from, to, label) => {
      if (!from || !to || from === to) return
      const text = decodeMermaidLabel(label)
      if (edges.some((edge) => edge.from === from && edge.to === to && edge.label === text)) return
      edges.push({ id: `edge-${edges.length + 1}`, from, to, label: text })
    }

    for (const line of lines.slice(1)) {
      if (line.startsWith('%%')) continue
      if (/^(subgraph|end|classDef|class|style|linkStyle|click|direction|accTitle|accDescr)\b/i.test(line)) continue
      const edge = line.match(/^(.+?)\s*(-->|---|-.->|==>)(?:\|([^|]*)\|)?\s*(.+)$/)
      if (edge) {
        const left = parseNodeToken(edge[1])
        if (!left) continue
        addNode(left)
        let current = left.id
        let remainder = edge[4].trim()
        let label = edge[3] ?? ''
        for (let guard = 0; remainder && guard < 100; guard += 1) {
          const right = parseNodeToken(remainder)
          if (!right) break
          addNode(right)
          addEdge(current, right.id, label)
          current = right.id
          remainder = remainder.slice(right.length).trim()
          if (!remainder) break
          const next = remainder.match(/^(-->|---|-.->|==>)(?:\|([^|]*)\|)?\s*(.+)$/)
          if (!next) break
          label = next[2] ?? ''
          remainder = next[3].trim()
        }
        continue
      }
      const node = parseNodeToken(line)
      if (node?.hasShape) addNode(node)
    }

    if (nodeMap.size === 0) return null
    const nodes = [...nodeMap.values()]
    nodes.forEach((node, index) => {
      node.x = 60 + (index % 3) * 260
      node.y = 50 + Math.floor(index / 3) * 130
    })
    return { nodes, edges }
  }

  function graphNodeDefinition(node) {
    const label = mermaidLabel(node.label) || node.id
    switch (node.type) {
      case 'start':
      case 'end':
        return `${node.id}(["${label}"])`
      case 'decision':
        return `${node.id}{"${label}"}`
      case 'input':
        return `${node.id}[/"${label}"/]`
      case 'database':
        return `${node.id}[("${label}")]`
      default:
        return `${node.id}["${label}"]`
    }
  }

  function graphToSource(graph) {
    const lines = ['flowchart LR']
    for (const node of graph.nodes) lines.push(`  ${graphNodeDefinition(node)}`)
    for (const edge of graph.edges) {
      const label = mermaidLabel(edge.label)
      lines.push(`  ${edge.from} ${label ? `-->|${label}|` : '-->'} ${edge.to}`)
    }
    return lines.join('\n')
  }

  function nextBuilderPosition() {
    const nodes = state.graph?.nodes ?? []
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 5; column += 1) {
        const x = 60 + column * 170
        const y = 50 + row * 110
        if (!nodes.some((node) => Math.abs(node.x - x) < 110 && Math.abs(node.y - y) < 60)) {
          return { x, y }
        }
      }
    }
    const offset = nodes.length * 35
    return { x: 50 + (offset % 700), y: 40 + (offset % 460) }
  }

  function renderBuilderPaletteLegacy() {
    if (!els.builderPalette) return
    els.builderPalette.replaceChildren()
    for (const kind of BUILDER_NODE_KINDS) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'builder-palette-item'
      button.draggable = true
      button.dataset.nodeType = kind.type

      const shape = document.createElement('span')
      shape.className = `palette-shape shape-${kind.type}`
      shape.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.textContent = t(kind.labelKey)
      button.append(shape, label)

      button.addEventListener('dragstart', (event) => {
        event.dataTransfer?.setData('text/plain', `mermaid-node:${kind.type}`)
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy'
      })
      button.addEventListener('click', () => {
        const position = nextBuilderPosition()
        addBuilderNode(kind.type, position.x, position.y)
      })
      els.builderPalette.append(button)
    }
  }

  function addBuilderNode(type, x, y) {
    if (state.mode !== 'studio' || !state.diagram) return
    if (!state.graph) state.graph = { nodes: [], edges: [] }
    if (state.graph.nodes.length >= 200) {
      showToast(t('builderTooMany'), 'danger')
      return
    }
    const id = nextNodeId()
    const kind = BUILDER_NODE_KINDS.some((item) => item.type === type) ? type : 'process'
    state.graph.nodes.push({
      id,
      type: kind,
      label: t(nodeLabelKey(kind)),
      x: clamp(Number.isFinite(x) ? x : 60, 20, BUILDER_STAGE_WIDTH - 150),
      y: clamp(Number.isFinite(y) ? y : 50, 20, BUILDER_STAGE_HEIGHT - 80),
    })
    state.selectedNodeId = id
    state.selectedEdgeId = null
    syncBuilderSource()
    renderBuilder()
  }

  function syncBuilderSourceLegacy() {
    if (state.mode !== 'studio' || !state.diagram || !state.graph) return
    const source = state.graph.nodes.length ? graphToSource(state.graph) : ''
    state.diagram.source = source
    els.source.value = source
    updateLineNumbers()
    markChanged()
    scheduleRender()
  }

  function setViewModeLegacy(nextMode) {
    if (!['visual', 'source', 'diff', 'builder'].includes(nextMode)) return
    if (state.mode === 'document' && (nextMode === 'builder' || nextMode === 'diff')) return
    if (nextMode === 'builder' && state.mode === 'studio' && !state.graph) {
      const parsed = parseFlowchart(state.diagram?.source ?? '')
      if (parsed) {
        state.graph = parsed
      } else {
        state.graph = { nodes: [], edges: [] }
        if ((state.diagram?.source ?? '').trim()) showToast(t('builderUnsupported'))
      }
    }
    if (nextMode !== 'visual') {
      state.annotationMode = false
      state.composerOpen = false
      setSelectedTargets([])
      state.activeAnnotationId = null
    }
    state.viewMode = nextMode
    state.builderActive = nextMode === 'builder'
    state.selectedNodeId = null
    state.selectedEdgeId = null
    state.builderDrag = null
    state.builderConnect = null
    state.builderXyDrag = null
    state.builderXyClickBlocked = false
    if (nextMode !== 'builder') {
      state.builderEdit = null
      if (els.builderDialog.open) els.builderDialog.close()
    }
    updateViewModeUI()
    updateAnnotationButton()
    if (nextMode === 'builder') renderBuilder()
    else if (nextMode === 'source') updateLineNumbers()
    if (nextMode === 'visual') renderAnnotations()
    if (nextMode === 'diff') refreshDiffState()
  }

  function setBuilderActive(active) {
    setViewMode(active ? 'builder' : 'source')
  }

  function updateBuilderSelectionLegacy() {
    for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
      element.classList.toggle('selected', element.dataset.id === state.selectedNodeId)
    }
    for (const element of els.builderEdges.querySelectorAll('.builder-edge-line')) {
      element.classList.toggle('selected', element.dataset.edgeId === state.selectedEdgeId)
    }
    els.builderDeleteSelection.disabled = !(state.selectedNodeId || state.selectedEdgeId)
  }

  function renderBuilderEdgesLegacy() {
    if (!els.builderEdges) return
    const namespace = 'http://www.w3.org/2000/svg'
    els.builderEdges.replaceChildren()
    const defs = document.createElementNS(namespace, 'defs')
    const marker = document.createElementNS(namespace, 'marker')
    marker.setAttribute('id', 'builder-arrow')
    marker.setAttribute('viewBox', '0 0 10 10')
    marker.setAttribute('refX', '9')
    marker.setAttribute('refY', '5')
    marker.setAttribute('markerWidth', '7')
    marker.setAttribute('markerHeight', '7')
    marker.setAttribute('orient', 'auto-start-reverse')
    const arrow = document.createElementNS(namespace, 'path')
    arrow.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z')
    arrow.setAttribute('class', 'builder-arrow')
    marker.append(arrow)
    defs.append(marker)
    els.builderEdges.append(defs)

    const graph = state.graph ?? { nodes: [], edges: [] }
    const elements = new Map()
    for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
      if (element.dataset.id) elements.set(element.dataset.id, element)
    }
    const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]))

    for (const edge of graph.edges) {
      const fromNode = nodeMap.get(edge.from)
      const toNode = nodeMap.get(edge.to)
      const fromElement = elements.get(edge.from)
      const toElement = elements.get(edge.to)
      if (!fromNode || !toNode || !fromElement || !toElement) continue
      const fromWidth = fromElement.offsetWidth || 132
      const fromHeight = fromElement.offsetHeight || 54
      const toWidth = toElement.offsetWidth || 132
      const toHeight = toElement.offsetHeight || 54
      const forward = toNode.x >= fromNode.x
      const startX = forward ? fromNode.x + fromWidth : fromNode.x
      const startY = fromNode.y + fromHeight / 2
      const endX = forward ? toNode.x : toNode.x + toWidth
      const endY = toNode.y + toHeight / 2
      const bend = Math.max(48, Math.abs(endX - startX) * 0.45)
      const pathData = `M ${startX} ${startY} C ${startX + (forward ? bend : -bend)} ${startY}, ${endX - (forward ? bend : -bend)} ${endY}, ${endX} ${endY}`

      const hit = document.createElementNS(namespace, 'path')
      hit.setAttribute('d', pathData)
      hit.setAttribute('class', 'builder-edge-hit')
      hit.addEventListener('click', (event) => {
        event.stopPropagation()
        state.selectedEdgeId = edge.id
        state.selectedNodeId = null
        updateBuilderSelection()
      })
      hit.addEventListener('dblclick', (event) => {
        event.stopPropagation()
        openBuilderDialog('edge', edge.id)
      })
      els.builderEdges.append(hit)

      const line = document.createElementNS(namespace, 'path')
      line.setAttribute('d', pathData)
      line.setAttribute('marker-end', 'url(#builder-arrow)')
      line.setAttribute('data-edge-id', edge.id)
      line.setAttribute('class', `builder-edge-line${edge.id === state.selectedEdgeId ? ' selected' : ''}`)
      els.builderEdges.append(line)

      if (edge.label) {
        const text = document.createElementNS(namespace, 'text')
        text.setAttribute('x', String((startX + endX) / 2))
        text.setAttribute('y', String((startY + endY) / 2 - 8))
        text.setAttribute('class', 'builder-edge-label')
        text.textContent = edge.label
        els.builderEdges.append(text)
      }
    }

    if (state.builderConnect) {
      const fromNode = nodeMap.get(state.builderConnect.from)
      const fromElement = elements.get(state.builderConnect.from)
      if (fromNode && fromElement) {
        const startX = fromNode.x + (fromElement.offsetWidth || 132)
        const startY = fromNode.y + (fromElement.offsetHeight || 54) / 2
        const temp = document.createElementNS(namespace, 'path')
        temp.setAttribute('d', `M ${startX} ${startY} L ${state.builderConnect.x} ${state.builderConnect.y}`)
        temp.setAttribute('class', 'builder-edge-temp')
        els.builderEdges.append(temp)
      }
    }
  }

  function startBuilderConnectionLegacy(event, nodeId) {
    event.preventDefault()
    event.stopPropagation()
    const rect = els.builderStage.getBoundingClientRect()
    state.builderConnect = {
      from: nodeId,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    }
    try {
      els.builderStage.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort for older WebViews.
    }
    renderBuilderEdges()
  }

  function finishBuilderConnectionLegacy(event) {
    const connection = state.builderConnect
    if (!connection) return
    state.builderConnect = null
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.builder-node')
    const targetId = target?.dataset.id
    if (targetId && targetId !== connection.from && state.graph) {
      const duplicate = state.graph.edges.some((edge) => edge.from === connection.from && edge.to === targetId)
      if (!duplicate) {
        state.graph.edges.push({
          id: nextEdgeId(),
          from: connection.from,
          to: targetId,
          label: '',
        })
        state.selectedEdgeId = null
        state.selectedNodeId = connection.from
        syncBuilderSource()
      }
    }
    renderBuilder()
  }

  function renderBuilderLegacy() {
    if (!els.builderNodes) return
    if (!state.graph) {
      els.builderNodes.replaceChildren()
      renderBuilderEdges()
      updateBuilderUI()
      return
    }
    els.builderNodes.replaceChildren()
    if (state.graph.nodes.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'builder-empty'
      empty.textContent = t('builderEmpty')
      els.builderNodes.append(empty)
    }
    for (const node of state.graph.nodes) {
      const element = document.createElement('div')
      element.className = `builder-node type-${node.type}${node.id === state.selectedNodeId ? ' selected' : ''}`
      element.dataset.id = node.id
      element.style.left = `${node.x}px`
      element.style.top = `${node.y}px`

      const label = document.createElement('span')
      label.className = 'builder-node-label'
      label.textContent = node.label
      element.append(label)

      const port = document.createElement('button')
      port.type = 'button'
      port.className = 'builder-port'
      port.title = t('builderConnect')
      port.setAttribute('aria-label', t('builderConnect'))
      port.addEventListener('pointerdown', (event) => startBuilderConnection(event, node.id))
      element.append(port)

      element.addEventListener('click', (event) => {
        if (event.target.closest('.builder-port')) return
        event.stopPropagation()
        state.selectedNodeId = node.id
        state.selectedEdgeId = null
        updateBuilderSelection()
      })
      element.addEventListener('dblclick', (event) => {
        event.stopPropagation()
        openBuilderDialog('node', node.id)
      })
      element.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || event.target.closest('.builder-port')) return
        event.preventDefault()
        const stageRect = els.builderStage.getBoundingClientRect()
        state.builderDrag = {
          id: node.id,
          offsetX: event.clientX - (stageRect.left + node.x),
          offsetY: event.clientY - (stageRect.top + node.y),
          startX: event.clientX,
          startY: event.clientY,
          moved: false,
        }
        element.classList.add('dragging')
        try {
          element.setPointerCapture(event.pointerId)
        } catch {
          // Pointer capture is best-effort for older WebViews.
        }
      })
      element.addEventListener('pointermove', (event) => {
        const drag = state.builderDrag
        if (!drag || drag.id !== node.id) return
        if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3) {
          drag.moved = true
        }
        if (!drag.moved) return
        const stageRect = els.builderStage.getBoundingClientRect()
        const maxX = BUILDER_STAGE_WIDTH - (element.offsetWidth || 132) - 12
        const maxY = BUILDER_STAGE_HEIGHT - (element.offsetHeight || 54) - 12
        const rawX = event.clientX - stageRect.left - drag.offsetX
        const rawY = event.clientY - stageRect.top - drag.offsetY
        node.x = clamp(Math.round(rawX / 10) * 10, 12, maxX)
        node.y = clamp(Math.round(rawY / 10) * 10, 12, maxY)
        element.style.left = `${node.x}px`
        element.style.top = `${node.y}px`
        renderBuilderEdges()
      })
      const finishDrag = (event) => {
        const drag = state.builderDrag
        if (!drag || drag.id !== node.id) return
        state.builderDrag = null
        element.classList.remove('dragging')
        try {
          element.releasePointerCapture(event.pointerId)
        } catch {
          // The pointer may already have been released.
        }
        if (drag.moved) syncBuilderSource()
        renderBuilderEdges()
      }
      element.addEventListener('pointerup', finishDrag)
      element.addEventListener('pointercancel', finishDrag)
      els.builderNodes.append(element)
    }
    renderBuilderEdges()
    updateBuilderUI()
  }

  function openBuilderDialogLegacy(kind, id) {
    const item = kind === 'node'
      ? state.graph?.nodes.find((node) => node.id === id)
      : state.graph?.edges.find((edge) => edge.id === id)
    if (!item) return
    state.builderEdit = { kind, id }
    els.builderDialogTitle.textContent = t(kind === 'node' ? 'builderNodeTitle' : 'builderEdgeTitle')
    els.builderDialogHint.textContent = kind === 'node' ? '' : t('builderLabelHint')
    els.builderDialogHint.hidden = kind === 'node'
    els.builderDialogLabel.textContent = t(kind === 'node' ? 'builderNodeLabel' : 'builderEdgeLabel')
    els.builderDialogInput.value = kind === 'node' ? item.label : item.label
    els.builderDialogDelete.textContent = t(kind === 'node' ? 'builderDeleteNode' : 'builderDeleteEdge')
    showModal(els.builderDialog)
    requestAnimationFrame(() => {
      els.builderDialogInput.focus()
      els.builderDialogInput.select()
    })
  }

  function saveBuilderDialogLegacy() {
    if (!state.builderEdit || !state.graph) return
    const { kind, id } = state.builderEdit
    if (kind === 'node') {
      const node = state.graph.nodes.find((item) => item.id === id)
      if (node) node.label = els.builderDialogInput.value.trim().slice(0, 120) || node.label || node.id
    } else {
      const edge = state.graph.edges.find((item) => item.id === id)
      if (edge) edge.label = els.builderDialogInput.value.trim().slice(0, 120)
    }
    state.builderEdit = null
    els.builderDialog.close('save')
    syncBuilderSource()
    renderBuilder()
  }

  function deleteBuilderDialogItemLegacy() {
    if (!state.builderEdit) return
    if (state.builderEdit.kind === 'node') {
      state.selectedNodeId = state.builderEdit.id
      state.selectedEdgeId = null
    } else {
      state.selectedEdgeId = state.builderEdit.id
      state.selectedNodeId = null
    }
    state.builderEdit = null
    if (els.builderDialog.open) els.builderDialog.close('delete')
    deleteBuilderSelection()
  }

  function deleteBuilderSelectionLegacy() {
    if (!state.graph) return
    if (state.selectedNodeId) {
      const id = state.selectedNodeId
      state.graph.nodes = state.graph.nodes.filter((node) => node.id !== id)
      state.graph.edges = state.graph.edges.filter((edge) => edge.from !== id && edge.to !== id)
      state.selectedNodeId = null
      state.selectedEdgeId = null
    } else if (state.selectedEdgeId) {
      state.graph.edges = state.graph.edges.filter((edge) => edge.id !== state.selectedEdgeId)
      state.selectedEdgeId = null
    } else {
      return
    }
    syncBuilderSource()
    renderBuilder()
  }

  function builderLocalized(value) {
    if (!value) return ''
    if (typeof value === 'string') return value
    return value[locale] ?? value.en ?? value['zh-CN'] ?? ''
  }

  function builderSnapshot() {
    return {
      source: state.diagram?.source ?? '',
      graph: state.graph
        ? {
            nodes: (state.graph.nodes ?? []).map((node) => ({ ...node })),
            edges: (state.graph.edges ?? []).map((edge) => ({ ...edge })),
          }
        : null,
    }
  }

  function builderSnapshotsMatch(left, right) {
    return Boolean(left && right) && JSON.stringify(left) === JSON.stringify(right)
  }

  function appendBuilderHistory(list, snapshot) {
    if (list.length && builderSnapshotsMatch(list[list.length - 1], snapshot)) return
    list.push(snapshot)
    if (list.length > BUILDER_HISTORY_LIMIT) list.shift()
  }

  function pushBuilderHistory(snapshot = builderSnapshot()) {
    appendBuilderHistory(state.builderUndo, snapshot)
    state.builderRedo = []
    updateBuilderControls()
  }

  function restoreBuilderSnapshot(snapshot) {
    if (!state.diagram || !snapshot) return
    state.diagram.source = snapshot.source
    els.source.value = snapshot.source
    state.graph = snapshot.graph
      ? {
          nodes: snapshot.graph.nodes.map((node) => ({ ...node })),
          edges: snapshot.graph.edges.map((edge) => ({ ...edge })),
        }
      : null
    state.builderDoc = null
    state.builderEdit = null
    state.selectedNodeId = null
    state.selectedEdgeId = null
    if (els.builderDialog.open) els.builderDialog.close('cancel')
    ensureBuilderDoc()
    updateLineNumbers()
    markChanged()
    scheduleRender(0)
    renderBuilder()
  }

  function undoBuilderChange() {
    const snapshot = state.builderUndo.pop()
    if (!snapshot) return
    appendBuilderHistory(state.builderRedo, builderSnapshot())
    restoreBuilderSnapshot(snapshot)
  }

  function redoBuilderChange() {
    const snapshot = state.builderRedo.pop()
    if (!snapshot) return
    appendBuilderHistory(state.builderUndo, builderSnapshot())
    restoreBuilderSnapshot(snapshot)
  }

  function builderTypeName(type) {
    const mermaidType = {
      flowchart: 'flowchart',
      sequence: 'sequence',
      class: 'class',
      er: 'er',
      state: 'state',
      mindmap: 'mindmap',
      gantt: 'gantt',
      pie: 'pie',
      git: 'gitGraph',
      timeline: 'timeline',
      journey: 'journey',
      quadrant: 'quadrantChart',
      xychart: 'xychart',
    }[type] ?? type
    return formatDiagramType(mermaidType)
  }

  function updateBuilderControls() {
    if (!els.builderUndo) return
    els.builderUndo.disabled = state.builderUndo.length === 0
    els.builderRedo.disabled = state.builderRedo.length === 0
    els.builderAutoLayout.disabled = !state.builderDoc || isBuilderSvgCanvas(state.builderDoc)
    els.builderAnnotate.disabled = state.mode !== 'studio'
    els.builderZoomValue.textContent = `${Math.round(state.builderZoom * 100)}%`
    const selectedNode = state.builderDoc
      ? builderModel?.itemById(state.builderDoc, state.selectedNodeId)
      : null
    const selectedRelation = state.builderDoc
      ? builderModel?.relationById(state.builderDoc, state.selectedEdgeId)
      : null
    const canDelete = Boolean(selectedNode || (selectedRelation && !selectedRelation.derived))
    const canEdit = Boolean(selectedNode || (selectedRelation && !selectedRelation.derived))
    els.builderEditSelection.disabled = !canEdit
    els.builderDeleteSelection.disabled = !canDelete
  }

  function builderSupported() {
    if (!builderModel || state.mode !== 'studio') return false
    const type = builderModel.detectType(currentSource())
    return type !== 'unknown' && builderModel.palette(type).length > 0
  }

  function ensureBuilderDoc() {
    if (state.builderDoc) return state.builderDoc
    if (!builderModel || state.mode !== 'studio' || !state.diagram) return null
    const doc = builderModel.parse(state.diagram.source)
    if (!doc) {
      return null
    }
    builderModel.layout(doc)
    if (state.graph?.nodes?.length) builderModel.applyPositions(doc, state.graph)
    if (state.graph?.edges?.length) builderModel.applyVisualRelations(doc, state.graph.edges)
    if (state.graph?.edges?.length) builderModel.applyEdgeBends(doc, state.graph.edges)
    state.builderDoc = doc
    state.graph = builderModel.snapshot(doc)
    return doc
  }

  function syncBuilderSource() {
    if (state.mode !== 'studio' || !state.diagram || !state.builderDoc || !builderModel) return
    const source = builderModel.serialize(state.builderDoc)
    state.diagram.source = source
    els.source.value = source
    state.graph = builderModel.snapshot(state.builderDoc)
    updateLineNumbers()
    updateTypeBadge()
    markChanged()
    scheduleRender()
  }

  function applyBuilderZoom() {
    if (!els.builderStage) return
    els.builderStage.style.setProperty('zoom', String(state.builderZoom))
    els.builderZoomValue.textContent = `${Math.round(state.builderZoom * 100)}%`
    if (state.builderActive) els.zoomReset.textContent = `${Math.round(state.builderZoom * 100)}%`
  }

  function setBuilderZoom(value) {
    state.builderZoom = clamp(Number(value) || 1, 0.4, 2)
    applyBuilderZoom()
  }

  function fitBuilderCanvas() {
    const width = els.builderCanvas.clientWidth - 32
    const height = els.builderCanvas.clientHeight - 32
    if (width <= 0 || height <= 0) {
      setBuilderZoom(1)
      return
    }
    setBuilderZoom(Math.min(width / BUILDER_STAGE_WIDTH, height / BUILDER_STAGE_HEIGHT, 1.25))
  }

  function builderPointFromClient(clientX, clientY) {
    const rect = els.builderStage.getBoundingClientRect()
    return {
      x: (clientX - rect.left) / state.builderZoom,
      y: (clientY - rect.top) / state.builderZoom,
    }
  }

  function builderSvgElement(tag, attributes = {}, text = '') {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attributes)) {
      if (value === undefined || value === null || value === false) continue
      element.setAttribute(key, String(value))
    }
    if (text !== '') element.textContent = text
    return element
  }

  function builderXyShortLabel(value, limit = 16) {
    const text = String(value ?? '').replace(/\s+/g, ' ').trim()
    return text.length > limit ? `${text.slice(0, Math.max(1, limit - 1))}…` : text
  }

  function builderXySeriesColor(index) {
    const palette = BUILDER_XY_COLORS[effectiveMode()] || BUILDER_XY_COLORS.light
    return palette[index % palette.length]
  }

  function builderXySeriesDisplay(series, fallbackIndex) {
    const label = String(series?.label ?? '').trim()
    const generated = /^(bar|line)\s+(\d+)$/i.exec(label)
    if (!label || generated) {
      const number = generated?.[2] || String(fallbackIndex + 1)
      return `${series.kind === 'bar' ? t('builderXyBar') : t('builderXyLine')} ${number}`
    }
    return label
  }

  function builderXyTargetAttributes(id, kind) {
    if (!id) return {}
    return {
      class: `builder-xy-target${id === state.selectedNodeId ? ' selected' : ''}`,
      'data-builder-target': id,
      'data-builder-kind': kind,
    }
  }

  function renderBuilderXychart(doc, yRangeOverride = null) {
    const layer = els.builderXYLayer
    if (!layer || !builderModel || !doc) return
    layer.replaceChildren()
    let data = builderModel.xychartData(doc)
    if (!data) return
    if (yRangeOverride && yRangeOverride.yMax > yRangeOverride.yMin) {
      data = { ...data, yMin: yRangeOverride.yMin, yMax: yRangeOverride.yMax }
    }

    const plot = BUILDER_XY_PLOT
    const plotRight = plot.left + plot.width
    const plotBottom = plot.top + plot.height
    const plotCenterY = plot.top + plot.height / 2
    const ySpan = Math.max(1e-9, data.yMax - data.yMin)
    const series = data.series.map((entry, index) => ({
      ...entry,
      color: builderXySeriesColor(index),
      legend: builderXySeriesDisplay(entry, index),
    }))
    const pointCount = Math.max(1, data.xLabels.length, ...series.map((entry) => entry.values.length))
    const bandWidth = plot.width / pointCount
    const toY = (value) =>
      plot.top + ((data.yMax - clamp(Number(value) || 0, data.yMin, data.yMax)) / ySpan) * plot.height
    const zeroValue = clamp(0, data.yMin, data.yMax)
    const showValueLabels = pointCount <= 8 && series.length <= 3

    layer.append(
      builderSvgElement('rect', {
        class: 'builder-xy-card',
        x: 18,
        y: 18,
        width: 864,
        height: 564,
        rx: 16,
      }),
    )

    if (data.titleId) {
      const titleGroup = builderSvgElement('g', builderXyTargetAttributes(data.titleId, 'title'))
      titleGroup.classList.add('builder-xy-title-group')
      titleGroup.append(
        builderSvgElement(
          'text',
          { class: 'builder-xy-title', x: 450, y: 49, 'text-anchor': 'middle' },
          data.title || t('untitled'),
        ),
      )
      layer.append(titleGroup)
    }

    if (series.length) {
      let cursorX = plot.left
      const legendLimit = Math.max(6, Math.min(18, Math.floor(plot.width / series.length / 8) - 2))
      for (const entry of series) {
        const label = builderXyShortLabel(entry.legend, legendLimit)
        const legendGroup = builderSvgElement('g', {
          class: `builder-xy-legend-item${entry.id === state.selectedNodeId ? ' selected' : ''}`,
          'data-builder-legend': entry.id,
        })
        if (entry.kind === 'line') {
          legendGroup.append(
            builderSvgElement('line', {
              x1: cursorX,
              y1: 75,
              x2: cursorX + 15,
              y2: 75,
              stroke: entry.color,
            }),
            builderSvgElement('circle', {
              class: 'builder-xy-legend-dot',
              cx: cursorX + 7.5,
              cy: 75,
              r: 3.5,
              fill: entry.color,
            }),
          )
          cursorX += 20
        } else {
          legendGroup.append(
            builderSvgElement('rect', {
              x: cursorX,
              y: 68,
              width: 12,
              height: 13,
              rx: 3,
              fill: entry.color,
            }),
          )
          cursorX += 18
        }
        legendGroup.append(
          builderSvgElement('text', { class: 'builder-xy-legend-label', x: cursorX, y: 79 }, label),
        )
        layer.append(legendGroup)
        cursorX += label.length * 6.4 + 19
      }
    }

    const gridGroup = builderSvgElement('g', { class: 'builder-xy-grid' })
    const tickCount = 4
    for (let tick = 0; tick <= tickCount; tick += 1) {
      const ratio = tick / tickCount
      const y = plot.top + ratio * plot.height
      gridGroup.append(
        builderSvgElement('line', {
          class: 'builder-xy-grid-line',
          x1: plot.left,
          y1: y,
          x2: plotRight,
          y2: y,
        }),
      )
    }
    layer.append(gridGroup)

    const yAxisGroup = builderSvgElement('g', builderXyTargetAttributes(data.yAxisId, 'yaxis'))
    yAxisGroup.classList.add('builder-xy-axis-group', 'builder-xy-yaxis-group')
    yAxisGroup.append(
      builderSvgElement('line', {
        class: 'builder-xy-axis-line',
        x1: plot.left,
        y1: plot.top,
        x2: plot.left,
        y2: plotBottom,
      }),
    )
    for (let tick = 0; tick <= tickCount; tick += 1) {
      const ratio = tick / tickCount
      const value = data.yMax - ratio * ySpan
      yAxisGroup.append(
        builderSvgElement(
          'text',
          {
            class: 'builder-xy-axis-label',
            x: plot.left - 13,
            y: plot.top + ratio * plot.height + 4,
            'text-anchor': 'end',
          },
          builderModel.formatXyNumber(value),
        ),
      )
    }
    if (data.yTitle) {
      yAxisGroup.append(
        builderSvgElement(
          'text',
          {
            class: 'builder-xy-axis-title',
            x: 38,
            y: plotCenterY,
            'text-anchor': 'middle',
            transform: `rotate(-90 38 ${plotCenterY})`,
          },
          builderXyShortLabel(data.yTitle, 24),
        ),
      )
    }
    layer.append(yAxisGroup)

    const xAxisGroup = builderSvgElement('g', builderXyTargetAttributes(data.xAxisId, 'xaxis'))
    xAxisGroup.classList.add('builder-xy-axis-group', 'builder-xy-xaxis-group')
    xAxisGroup.append(
      builderSvgElement('line', {
        class: 'builder-xy-axis-line',
        x1: plot.left,
        y1: plotBottom,
        x2: plotRight,
        y2: plotBottom,
      }),
    )
    for (let index = 0; index < pointCount; index += 1) {
      const x = plot.left + (index + 0.5) * bandWidth
      xAxisGroup.append(
        builderSvgElement('line', {
          class: 'builder-xy-axis-tick',
          x1: x,
          y1: plotBottom,
          x2: x,
          y2: plotBottom + 5,
        }),
      )
      const label = data.xLabels[index]
      if (label) {
        xAxisGroup.append(
          builderSvgElement(
            'text',
            { class: 'builder-xy-axis-label', x, y: plotBottom + 24, 'text-anchor': 'middle' },
            builderXyShortLabel(label, 13),
          ),
        )
      }
    }
    if (data.xTitle) {
      xAxisGroup.append(
        builderSvgElement(
          'text',
          {
            class: 'builder-xy-axis-title',
            x: plot.left + plot.width / 2,
            y: plotBottom + 56,
            'text-anchor': 'middle',
          },
          builderXyShortLabel(data.xTitle, 32),
        ),
      )
    }
    layer.append(xAxisGroup)

    const barSeries = series.filter((entry) => entry.kind === 'bar')
    const orderedSeries = [
      ...barSeries,
      ...series.filter((entry) => entry.kind === 'line'),
    ]
    for (const entry of orderedSeries) {
      const groupAttributes = {
        class: `builder-xy-series builder-xy-series-${entry.kind}${entry.id === state.selectedNodeId ? ' selected' : ''}`,
        'data-builder-target': entry.id,
        'data-builder-kind': entry.kind,
      }
      const group = builderSvgElement('g', groupAttributes)
      group.style.setProperty('--builder-xy-series', entry.color)

      if (entry.kind === 'bar') {
        const slot = barSeries.findIndex((candidate) => candidate.id === entry.id)
        const sharedWidth = Math.min(84, bandWidth * 0.68)
        const gap = barSeries.length > 1 ? 4 : 0
        const barWidth = Math.max(3, (sharedWidth - gap * (barSeries.length - 1)) / barSeries.length)
        entry.values.forEach((value, index) => {
          const centerX = plot.left + (index + 0.5) * bandWidth
          const x = centerX - sharedWidth / 2 + slot * (barWidth + gap)
          const valueY = toY(value)
          const zeroY = toY(zeroValue)
          const y = Math.min(valueY, zeroY)
          const height = Math.max(2, Math.abs(valueY - zeroY))
          const bar = builderSvgElement('rect', {
            class: 'builder-xy-bar',
            x,
            y,
            width: barWidth,
            height,
            rx: Math.min(5, barWidth / 2),
            'data-builder-drag': 'value',
            'data-builder-index': index,
          })
          bar.append(
            builderSvgElement(
              'title',
              {},
              `${entry.legend}: ${builderModel.formatXyNumber(value)}`,
            ),
          )
          group.append(bar)
          if (showValueLabels) {
            group.append(
              builderSvgElement(
                'text',
                {
                  class: 'builder-xy-value-label',
                  x: centerX,
                  y: value >= zeroValue ? y - 7 : y + height + 15,
                  'text-anchor': 'middle',
                },
                builderModel.formatXyNumber(value),
              ),
            )
          }
        })
      } else {
        const points = entry.values
          .map((value, index) => ({
            value,
            index,
            x: plot.left + (index + 0.5) * bandWidth,
            y: toY(value),
          }))
          .filter((point) => Number.isFinite(point.value))
        if (points.length) {
          const pathData = points
            .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
            .join(' ')
          group.append(
            builderSvgElement('path', {
              class: 'builder-xy-line-hit',
              d: pathData,
            }),
            builderSvgElement('path', {
              class: 'builder-xy-line',
              d: pathData,
            }),
          )
          for (const point of points) {
            const hit = builderSvgElement('circle', {
              class: 'builder-xy-point-hit',
              cx: point.x,
              cy: point.y,
              r: 11,
              'data-builder-drag': 'value',
              'data-builder-index': point.index,
            })
            hit.append(
              builderSvgElement(
                'title',
                {},
                `${entry.legend}: ${builderModel.formatXyNumber(point.value)}`,
              ),
            )
            group.append(
              hit,
              builderSvgElement('circle', {
                class: 'builder-xy-point',
                cx: point.x,
                cy: point.y,
                r: 5,
              }),
            )
            if (showValueLabels) {
              group.append(
                builderSvgElement(
                  'text',
                  {
                    class: 'builder-xy-value-label',
                    x: point.x,
                    y: point.y - 10,
                    'text-anchor': 'middle',
                  },
                  builderModel.formatXyNumber(point.value),
                ),
              )
            }
          }
        }
      }
      layer.append(group)
    }

    const hasValues = series.some((entry) => entry.values.length > 0)
    if (!hasValues) {
      layer.append(
        builderSvgElement(
          'text',
          {
            class: 'builder-xy-empty',
            x: plot.left + plot.width / 2,
            y: plotCenterY,
            'text-anchor': 'middle',
          },
          t('builderXyEmpty'),
        ),
      )
    }
  }

  function isBuilderSvgCanvas(doc) {
    return Boolean(doc && BUILDER_SVG_CANVAS_TYPES.has(doc.type))
  }

  function builderSvgLayerActive(doc) {
    return isBuilderSvgCanvas(doc) && Boolean(els.builderXYLayer && !els.builderXYLayer.hasAttribute('hidden'))
  }

  function builderSvgBase(titleId, title) {
    const layer = els.builderXYLayer
    layer.append(
      builderSvgElement('rect', {
        class: 'builder-xy-card',
        x: 14,
        y: 14,
        width: 872,
        height: 572,
        rx: 16,
      }),
    )
    if (titleId || title) {
      const group = titleId
        ? builderSvgElement('g', builderXyTargetAttributes(titleId, 'title'))
        : builderSvgElement('g', { class: 'builder-svg-plain-title' })
      group.append(
        builderSvgElement('text', { class: 'builder-xy-title', x: 450, y: 48, 'text-anchor': 'middle' }, title || t('untitled')),
      )
      layer.append(group)
    }
  }

  function builderSvgEmpty(layer, y = 320) {
    layer.append(
      builderSvgElement('text', { class: 'builder-xy-empty', x: 450, y, 'text-anchor': 'middle' }, t('builderChartEmpty')),
    )
  }

  function renderBuilderPie(doc) {
    const data = builderModel.pieChartData(doc)
    const layer = els.builderXYLayer
    builderSvgBase(data.titleId, data.title)
    const slices = data.slices.filter((slice) => slice.value > 0)
    if (!slices.length || data.total <= 0) {
      builderSvgEmpty(layer, 326)
      return
    }
    const cx = 292
    const cy = 330
    const radius = 188
    let angle = -Math.PI / 2
    slices.forEach((slice) => {
      const index = data.slices.indexOf(slice)
      const color = builderXySeriesColor(index)
      const sweep = slice.fraction * Math.PI * 2
      const nextAngle = angle + sweep
      let d
      if (slice.fraction >= 0.9999) {
        d = `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx} ${cy + radius} A ${radius} ${radius} 0 1 1 ${cx} ${cy - radius} Z`
      } else {
        const x0 = cx + Math.cos(angle) * radius
        const y0 = cy + Math.sin(angle) * radius
        const x1 = cx + Math.cos(nextAngle) * radius
        const y1 = cy + Math.sin(nextAngle) * radius
        const largeArc = sweep > Math.PI ? 1 : 0
        d = `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`
      }
      const group = builderSvgElement('g', builderXyTargetAttributes(slice.id, 'slice'))
      group.classList.add('builder-pie-slice-group')
      const path = builderSvgElement('path', { class: 'builder-pie-slice', d, fill: color })
      path.append(builderSvgElement('title', {}, `${slice.label}: ${slice.value} (${(slice.fraction * 100).toFixed(1)}%)`))
      group.append(path)
      if (slice.fraction >= 0.045) {
        const midAngle = angle + sweep / 2
        const tx = cx + Math.cos(midAngle) * radius * 0.63
        const ty = cy + Math.sin(midAngle) * radius * 0.63
        const percent = slice.fraction >= 0.1 ? Math.round(slice.fraction * 100) : Number((slice.fraction * 100).toFixed(1))
        group.append(
          builderSvgElement('text', { class: 'builder-pie-percent', x: tx.toFixed(2), y: (ty + 4).toFixed(2), 'text-anchor': 'middle' }, `${percent}%`),
        )
      }
      layer.append(group)
      angle = nextAngle
    })

    const rowHeight = Math.min(36, Math.max(16, 472 / data.slices.length))
    const legendStartY = Math.max(84, 330 - (data.slices.length * rowHeight) / 2)
    data.slices.forEach((slice, index) => {
      const rowY = legendStartY + index * rowHeight
      const group = builderSvgElement('g', {
        class: `builder-xy-legend-item builder-pie-legend-item${slice.id === state.selectedNodeId ? ' selected' : ''}`,
        'data-builder-target': slice.id,
        'data-builder-legend': slice.id,
      })
      group.append(
        builderSvgElement('rect', {
          class: 'builder-pie-legend-hit',
          x: 522,
          y: rowY,
          width: 346,
          height: Math.max(14, rowHeight - 2),
          rx: 6,
        }),
        builderSvgElement('rect', {
          class: 'builder-pie-legend-swatch',
          x: 530,
          y: rowY + rowHeight / 2 - 6,
          width: 12,
          height: 12,
          rx: 3,
          fill: builderXySeriesColor(index),
        }),
        builderSvgElement('text', { class: 'builder-xy-legend-label', x: 552, y: rowY + rowHeight / 2 + 4 }, builderXyShortLabel(slice.label, 22)),
        builderSvgElement('text', { class: 'builder-pie-legend-value', x: 794, y: rowY + rowHeight / 2 + 4, 'text-anchor': 'end' }, builderModel.formatXyNumber(slice.value)),
        builderSvgElement('text', { class: 'builder-pie-legend-percent', x: 858, y: rowY + rowHeight / 2 + 4, 'text-anchor': 'end' }, `${(slice.fraction * 100).toFixed(1)}%`),
      )
      layer.append(group)
    })
  }

  function renderBuilderGantt(doc) {
    const data = builderModel.ganttChartData(doc)
    const layer = els.builderXYLayer
    builderSvgBase(data.titleId, data.title)
    const plotLeft = 284
    const plotRight = 858
    const bodyTop = 110
    const bodyBottom = 560
    const span = Math.max(1, data.maxTime - data.minTime)
    const toX = (ms) => plotLeft + ((ms - data.minTime) / span) * (plotRight - plotLeft)
    const rowCount = data.rows.length
    const rowHeight = rowCount ? Math.min(42, Math.max(18, (bodyBottom - bodyTop) / rowCount)) : 34
    const contentBottom = rowCount ? Math.min(bodyBottom, bodyTop + rowCount * rowHeight) : bodyBottom

    const grid = builderSvgElement('g', { class: 'builder-gantt-grid' })
    for (const tick of data.ticks) {
      const x = toX(tick.ms)
      grid.append(builderSvgElement('line', { class: 'builder-xy-grid-line', x1: x, y1: 100, x2: x, y2: contentBottom }))
    }
    layer.append(grid)
    const tickLabelLimit = data.ticks.length > 1
      ? Math.max(5, Math.min(10, Math.floor((toX(data.ticks[1].ms) - toX(data.ticks[0].ms)) / 6.2)))
      : 10
    for (const tick of data.ticks) {
      const x = toX(tick.ms)
      layer.append(builderSvgElement('text', { class: 'builder-xy-axis-label', x, y: 95, 'text-anchor': 'middle' }, builderXyShortLabel(tick.label, tickLabelLimit)))
    }
    layer.append(
      builderSvgElement('line', { class: 'builder-xy-axis-line', x1: plotLeft, y1: 102, x2: plotLeft, y2: contentBottom }),
      builderSvgElement('line', { class: 'builder-xy-axis-line', x1: plotLeft, y1: 104, x2: plotRight, y2: 104 }),
    )

    if (!rowCount) {
      builderSvgEmpty(layer, 340)
      return
    }
    data.rows.forEach((row, index) => {
      const rowY = bodyTop + index * rowHeight
      if (row.type === 'section') {
        if (!row.id) return
        const group = builderSvgElement('g', builderXyTargetAttributes(row.id, 'section'))
        group.classList.add('builder-gantt-section')
        group.append(
          builderSvgElement('rect', { class: 'builder-gantt-section-bg', x: 24, y: rowY + 1, width: 838, height: Math.max(12, rowHeight - 2), rx: 5 }),
          builderSvgElement('text', { class: 'builder-gantt-section-label', x: 34, y: rowY + rowHeight / 2 + 4 }, builderXyShortLabel(row.label, 30)),
        )
        layer.append(group)
        return
      }
      const group = builderSvgElement('g', builderXyTargetAttributes(row.id, 'task'))
      group.classList.add('builder-gantt-task')
      const x1 = toX(row.startMs)
      const x2 = toX(row.endMs)
      const barY = rowY + rowHeight * 0.22
      const barHeight = Math.max(6, rowHeight * 0.56)
      const centerY = barY + barHeight / 2
      const barX = Math.max(plotLeft, Math.min(x1, plotRight - 2))
      group.append(
        builderSvgElement('rect', { class: 'builder-gantt-row-hit', x: 24, y: rowY, width: 838, height: rowHeight }),
        builderSvgElement('text', { class: 'builder-gantt-task-label', x: 34, y: rowY + rowHeight / 2 + 4 }, builderXyShortLabel(row.label, 33)),
      )
      const status = row.milestone ? 'milestone' : row.crit ? 'crit' : row.done ? 'done' : row.active ? 'active' : 'default'
      if (row.milestone) {
        const s = Math.min(10, rowHeight * 0.38)
        group.append(
          builderSvgElement('polygon', {
            class: 'builder-gantt-milestone',
            points: `${x1},${centerY - s} ${x1 + s},${centerY} ${x1},${centerY + s} ${x1 - s},${centerY}`,
          }),
        )
      } else {
        group.append(
          builderSvgElement('rect', {
            class: 'builder-gantt-bar',
            'data-status': status,
            x: barX,
            y: barY,
            width: Math.max(3, Math.min(x2, plotRight) - barX),
            height: barHeight,
            rx: 4,
          }),
        )
      }
      const dateText = row.milestone ? row.startText : `${row.startText.slice(5)} → ${row.endText.slice(5)}`
      const labelX = (row.milestone ? x1 + 12 : Math.min(x2, plotRight)) + 8
      if (labelX + dateText.length * 6 < plotRight + 4) {
        group.append(
          builderSvgElement('text', { class: 'builder-gantt-date-label', x: labelX, y: centerY + 4 }, dateText),
        )
      }
      group.append(builderSvgElement('title', {}, `${row.label} · ${row.startText} → ${row.endText}\n${row.meta}`))
      layer.append(group)
    })
  }

  function renderBuilderTimeline(doc) {
    const data = builderModel.timelineChartData(doc)
    const layer = els.builderXYLayer
    builderSvgBase(data.titleId, data.title)
    const spineY = 458
    layer.append(
      builderSvgElement('line', { class: 'builder-timeline-spine', x1: 52, y1: spineY, x2: 842, y2: spineY }),
      builderSvgElement('polygon', { class: 'builder-timeline-arrow', points: '852,458 840,451 840,465' }),
    )
    if (!data.periods.length) {
      builderSvgEmpty(layer, 250)
      return
    }
    const count = data.periods.length
    const bandWidth = 800 / count
    const available = spineY - 92
    const maxVisible = Math.max(1, Math.floor((available + 6) / 24))
    data.periods.forEach((period, index) => {
      const color = builderXySeriesColor(index)
      const centerX = 50 + (index + 0.5) * bandWidth
      const group = builderSvgElement('g', builderXyTargetAttributes(period.id, 'period'))
      group.classList.add('builder-timeline-period')
      group.style.setProperty('--builder-period-color', color)
      group.append(
        builderSvgElement('rect', {
          class: 'builder-timeline-hit',
          x: centerX - bandWidth / 2 + 3,
          y: 80,
          width: Math.max(24, bandWidth - 6),
          height: spineY,
          rx: 10,
        }),
      )
      const visibleEvents = period.events.slice(0, maxVisible)
      if (period.events.length > maxVisible && maxVisible > 1) {
        visibleEvents[maxVisible - 1] = `+${period.events.length - maxVisible + 1} …`
      }
      const boxWidth = Math.min(bandWidth - 22, 238)
      const boxHeight = visibleEvents.length
        ? Math.min(32, Math.max(18, (available - 30 - (visibleEvents.length - 1) * 6) / visibleEvents.length))
        : 26
      const charLimit = Math.max(4, Math.floor(boxWidth / 7))
      let bottomY = spineY - 20
      for (let eventIndex = visibleEvents.length - 1; eventIndex >= 0; eventIndex -= 1) {
        const topY = bottomY - boxHeight
        group.append(
          builderSvgElement('rect', { class: 'builder-timeline-event-box', x: centerX - boxWidth / 2, y: topY, width: boxWidth, height: boxHeight, rx: 7 }),
          builderSvgElement('text', { class: 'builder-timeline-event-text', x: centerX, y: topY + boxHeight / 2 + 4, 'text-anchor': 'middle' }, builderXyShortLabel(visibleEvents[eventIndex], charLimit)),
        )
        bottomY = topY - 6
      }
      if (visibleEvents.length) {
        group.append(builderSvgElement('line', { class: 'builder-timeline-stem', x1: centerX, y1: bottomY + 4, x2: centerX, y2: spineY - 10 }))
      }
      const pillWidth = Math.min(bandWidth - 20, 224)
      group.append(
        builderSvgElement('circle', { class: 'builder-timeline-dot', cx: centerX, cy: spineY, r: 9 }),
        builderSvgElement('rect', { class: 'builder-timeline-pill', x: centerX - pillWidth / 2, y: spineY + 18, width: pillWidth, height: 38, rx: 19 }),
        builderSvgElement('text', { class: 'builder-timeline-pill-text', x: centerX, y: spineY + 42, 'text-anchor': 'middle' }, builderXyShortLabel(period.label, Math.max(4, Math.floor(pillWidth / 7.4)))),
      )
      layer.append(group)
    })
  }

  function builderJourneyScoreColor(score) {
    if (score >= 4.5) return '#0f9f6e'
    if (score >= 3.5) return '#2f6fed'
    if (score >= 2.5) return '#c9850a'
    return '#d13b5c'
  }

  function renderBuilderJourney(doc) {
    const data = builderModel.journeyChartData(doc)
    const layer = els.builderXYLayer
    builderSvgBase(data.titleId, data.title)
    const plotLeft = 108
    const plotRight = 864
    const plotTop = 108
    const plotBottom = 364
    const toY = (score) => plotBottom - ((clamp(Number(score) || 0, 1, 5) - 1) / 4) * (plotBottom - plotTop)

    for (let score = 1; score <= 5; score += 1) {
      const y = toY(score)
      layer.append(
        builderSvgElement('line', { class: 'builder-xy-grid-line', x1: plotLeft, y1: y, x2: plotRight, y2: y }),
        builderSvgElement('text', { class: 'builder-xy-axis-label', x: plotLeft - 14, y: y + 4, 'text-anchor': 'end' }, String(score)),
      )
    }
    layer.append(builderSvgElement('line', { class: 'builder-xy-axis-line', x1: plotLeft, y1: plotTop - 6, x2: plotLeft, y2: plotBottom }))
    if (!data.bands.length) {
      builderSvgEmpty(layer, 240)
      return
    }

    for (let bandIndex = 0; bandIndex < data.bands.length; bandIndex += 1) {
      const band = data.bands[bandIndex]
      const bandWidth = band.x1 - band.x0
      const color = builderXySeriesColor(bandIndex)
      const bandGroup = band.id
        ? builderSvgElement('g', builderXyTargetAttributes(band.id, 'section'))
        : builderSvgElement('g')
      bandGroup.classList.add('builder-journey-section')
      bandGroup.append(
        builderSvgElement('rect', { class: 'builder-journey-band-bg', x: band.x0 + 1, y: plotTop, width: Math.max(4, bandWidth - 2), height: 298, fill: color }),
        builderSvgElement('rect', { class: 'builder-journey-band-tab', x: band.x0 + 3, y: 376, width: Math.max(6, bandWidth - 6), height: 30, rx: 7, fill: color }),
        builderSvgElement('text', { class: 'builder-journey-band-label', x: (band.x0 + band.x1) / 2, y: 396, 'text-anchor': 'middle' }, builderXyShortLabel(band.label, Math.max(3, Math.floor((bandWidth - 16) / 7)))),
      )
      layer.append(bandGroup)
    }

    const allTasks = data.tasks
    if (allTasks.length > 1) {
      const d = allTasks.map((task, index) => `${index ? 'L' : 'M'} ${task.x.toFixed(2)} ${toY(task.score).toFixed(2)}`).join(' ')
      layer.append(builderSvgElement('path', { class: 'builder-journey-curve', d }))
    }

    for (const band of data.bands) {
      const bandWidth = band.x1 - band.x0
      const slotWidth = band.tasks.length ? bandWidth / band.tasks.length : bandWidth
      for (const task of band.tasks) {
        const y = toY(task.score)
        const labelLimit = Math.max(3, Math.min(18, Math.floor((slotWidth - 10) / 7)))
        const group = builderSvgElement('g', builderXyTargetAttributes(task.id, 'task'))
        group.classList.add('builder-journey-task')
        group.setAttribute('data-builder-drag', 'journey-score')
        group.style.setProperty('--builder-journey-score-color', builderJourneyScoreColor(task.score))
        group.append(
          builderSvgElement('line', { class: 'builder-journey-guide', x1: task.x, y1: y + 16, x2: task.x, y2: plotBottom + 4 }),
          builderSvgElement('circle', { class: 'builder-journey-point-hit', cx: task.x, cy: y, r: 25 }),
          builderSvgElement('text', { class: 'builder-journey-task-label', x: task.x, y: y - 24, 'text-anchor': 'middle' }, builderXyShortLabel(task.label, labelLimit)),
          builderSvgElement('circle', { class: 'builder-journey-score-circle', cx: task.x, cy: y, r: 15 }),
          builderSvgElement('text', { class: 'builder-journey-score-text', x: task.x, y: y + 4.5, 'text-anchor': 'middle' }, builderModel.formatXyNumber(task.score)),
          builderSvgElement('text', { class: 'builder-journey-actors', x: task.x, y: 434, 'text-anchor': 'middle' }, builderXyShortLabel(task.actors || '—', Math.max(4, Math.min(14, Math.floor(slotWidth / 6.8))))),
        )
        layer.append(group)
      }
    }
  }

  function renderBuilderQuadrant(doc) {
    const layer = els.builderXYLayer
    const stage = builderModel.quadrantStage
    const left = stage.left
    const top = stage.top
    const right = left + stage.width
    const bottom = top + stage.height
    const midX = left + stage.width / 2
    const midY = top + stage.height / 2
    const titleItem = doc.items.find((item) => item.kind === 'title')
    const xAxisItem = doc.items.find((item) => item.kind === 'xaxis')
    const yAxisItem = doc.items.find((item) => item.kind === 'yaxis')
    builderSvgBase(titleItem?.id || '', String(titleItem?.fields?.text || titleItem?.label || '').trim())

    const cellPositions = {
      1: { x: midX, y: top, lx: right - 14, ly: top + 26, anchor: 'end' },
      2: { x: left, y: top, lx: left + 14, ly: top + 26, anchor: 'start' },
      3: { x: left, y: midY, lx: left + 14, ly: bottom - 14, anchor: 'start' },
      4: { x: midX, y: midY, lx: right - 14, ly: bottom - 14, anchor: 'end' },
    }
    for (const [indexText, pos] of Object.entries(cellPositions)) {
      const index = Number(indexText)
      layer.append(
        builderSvgElement('rect', {
          class: 'builder-quadrant-cell-fill',
          x: pos.x,
          y: pos.y,
          width: stage.width / 2,
          height: stage.height / 2,
          fill: BUILDER_QUADRANT_CELL_COLORS[index - 1],
        }),
      )
      const item = doc.items.find((entry) => entry.kind === 'quadrant' && Number(entry.fields?.index) === index)
      if (item) {
        const group = builderSvgElement('g', builderXyTargetAttributes(item.id, 'quadrant'))
        group.classList.add('builder-quadrant-label-group')
        group.append(builderSvgElement('text', { class: 'builder-quadrant-label', x: pos.lx, y: pos.ly, 'text-anchor': pos.anchor }, builderXyShortLabel(item.fields?.label || item.label, 20)))
        layer.append(group)
      }
    }
    layer.append(
      builderSvgElement('rect', { class: 'builder-quadrant-border', x: left, y: top, width: stage.width, height: stage.height }),
      builderSvgElement('line', { class: 'builder-quadrant-crosshair', x1: midX, y1: top, x2: midX, y2: bottom }),
      builderSvgElement('line', { class: 'builder-quadrant-crosshair', x1: left, y1: midY, x2: right, y2: midY }),
    )

    const splitAxis = (value) => String(value || '').split(/\s*(?:-->|->)\s*/).map((part) => part.trim()).filter(Boolean)
    if (xAxisItem) {
      const [low = '', high = ''] = splitAxis(xAxisItem.fields?.value)
      const group = builderSvgElement('g', builderXyTargetAttributes(xAxisItem.id, 'xaxis'))
      group.classList.add('builder-quadrant-axis-labels')
      group.append(
        builderSvgElement('rect', { class: 'builder-quadrant-axis-hit', x: left - 6, y: bottom + 4, width: stage.width + 12, height: 36 }),
        builderSvgElement('text', { class: 'builder-xy-axis-label', x: left, y: bottom + 28, 'text-anchor': 'start' }, builderXyShortLabel(low, 26)),
        builderSvgElement('text', { class: 'builder-xy-axis-label', x: right, y: bottom + 28, 'text-anchor': 'end' }, builderXyShortLabel(high, 26)),
      )
      layer.append(group)
    }
    if (yAxisItem) {
      const [low = '', high = ''] = splitAxis(yAxisItem.fields?.value)
      const group = builderSvgElement('g', builderXyTargetAttributes(yAxisItem.id, 'yaxis'))
      group.classList.add('builder-quadrant-axis-labels')
      group.append(
        builderSvgElement('rect', { class: 'builder-quadrant-axis-hit', x: 10, y: top, width: left - 14, height: stage.height }),
        builderSvgElement('text', { class: 'builder-xy-axis-label', x: left - 12, y: top + 12, 'text-anchor': 'end' }, builderXyShortLabel(high, 13)),
        builderSvgElement('text', { class: 'builder-xy-axis-label', x: left - 12, y: bottom - 4, 'text-anchor': 'end' }, builderXyShortLabel(low, 13)),
      )
      layer.append(group)
    }

    const points = doc.items.filter((item) => item.kind === 'point')
    points.forEach((item) => {
      const nx = clamp(Number(item.fields?.x) || 0, 0, 1)
      const ny = clamp(Number(item.fields?.y) || 0, 0, 1)
      const cx = left + nx * stage.width
      const cy = top + (1 - ny) * stage.height
      const label = String(item.fields?.label || item.label || item.id)
      const labelText = builderXyShortLabel(label, 22)
      const approxWidth = labelText.length * 6.8
      const placeLeft = cx + 14 + approxWidth > right - 8
      const placeAbove = cy < top + 36
      const tx = placeLeft ? cx - 13 : cx + 13
      const ty = placeAbove ? cy - 12 : cy + 5
      const group = builderSvgElement('g', builderXyTargetAttributes(item.id, 'point'))
      group.classList.add('builder-quadrant-point')
      group.setAttribute('data-builder-drag', 'quadrant-point')
      group.append(
        builderSvgElement('line', { class: 'builder-quadrant-point-guide', x1: left, y1: cy, x2: cx, y2: cy }),
        builderSvgElement('line', { class: 'builder-quadrant-point-guide', x1: cx, y1: cy, x2: cx, y2: bottom }),
        builderSvgElement('circle', { class: 'builder-quadrant-point-hit', cx, cy, r: 22 }),
        builderSvgElement('circle', { class: 'builder-quadrant-point-dot', cx, cy, r: 6.5 }),
        builderSvgElement('text', {
          class: 'builder-quadrant-point-label',
          x: tx,
          y: ty,
          'text-anchor': placeLeft ? 'end' : 'start',
        }, labelText),
      )
      layer.append(group)
    })
  }

  function renderBuilderGit(doc) {
    const data = builderModel.gitGraphData(doc)
    const layer = els.builderXYLayer
    builderSvgBase('', 'gitGraph')
    const byId = new Map(data.nodes.map((node) => [node.id, node]))
    data.lanes.forEach((lane, index) => {
      const color = builderXySeriesColor(index)
      layer.append(
        builderSvgElement('line', { class: 'builder-git-lane-line', x1: 24, y1: lane.y, x2: 876, y2: lane.y, stroke: color }),
        builderSvgElement('text', { class: 'builder-git-lane-label', x: 24, y: lane.y - 9 }, builderXyShortLabel(lane.name, 14)),
      )
    })

    const linksGroup = builderSvgElement('g', { class: 'builder-git-links' })
    for (const link of data.links) {
      const from = byId.get(link.from)
      const to = byId.get(link.to)
      if (!from || !to) continue
      const dx = Math.max(20, Math.abs(to.x - from.x) * 0.5)
      const direction = to.x >= from.x ? 1 : -1
      const d = `M ${from.x} ${from.y} C ${from.x + dx * direction} ${from.y}, ${to.x - dx * direction} ${to.y}, ${to.x} ${to.y}`
      linksGroup.append(
        builderSvgElement('path', {
          class: `builder-git-link${link.kind === 'merge' ? ' is-merge' : ''}`,
          d,
          stroke: builderXySeriesColor(to.laneIndex),
        }),
      )
    }
    layer.append(linksGroup)

    if (!data.nodes.length) {
      builderSvgEmpty(layer, 300)
      return
    }
    const gitStep = data.nodes.length > 1
      ? Math.min(...data.nodes.slice(1).map((node, index) => Math.abs(node.x - data.nodes[index].x)).filter((value) => value > 1), 118)
      : 110
    const labelLimit = Math.max(4, Math.min(14, Math.floor((gitStep - 8) / 6.6)))
    data.nodes.forEach((node) => {
      const color = builderXySeriesColor(node.laneIndex)
      const group = builderSvgElement('g', builderXyTargetAttributes(node.id, node.kind))
      group.classList.add('builder-git-node-group')
      group.style.setProperty('--builder-git-color', color)
      if (node.kind === 'commit' || node.kind === 'merge') {
        group.append(
          builderSvgElement('circle', { class: 'builder-git-node-hit', cx: node.x, cy: node.y, r: 22 }),
          builderSvgElement('circle', {
            class: `builder-git-circle${node.kind === 'merge' ? ' is-merge' : ''}`,
            cx: node.x,
            cy: node.y,
            r: node.kind === 'merge' ? 13 : 11,
          }),
        )
        if (node.kind === 'merge') {
          group.append(builderSvgElement('circle', { class: 'builder-git-inner-dot', cx: node.x, cy: node.y, r: 4.5 }))
        }
        group.append(
          builderSvgElement('text', { class: 'builder-git-node-label', x: node.x, y: node.y + 32, 'text-anchor': 'middle' }, builderXyShortLabel(node.label, labelLimit)),
        )
        if (node.tag) {
          group.append(
            builderSvgElement('text', { class: 'builder-git-tag-label', x: node.x, y: node.y - 20, 'text-anchor': 'middle' }, builderXyShortLabel(node.tag, labelLimit)),
          )
        }
      } else {
        group.append(
          builderSvgElement('circle', { class: 'builder-git-node-hit', cx: node.x, cy: node.y, r: 20 }),
          builderSvgElement('rect', {
            class: 'builder-git-directive-diamond',
            x: node.x - 7,
            y: node.y - 7,
            width: 14,
            height: 14,
            rx: 2,
            fill: color,
            transform: `rotate(45 ${node.x} ${node.y})`,
          }),
          builderSvgElement('text', { class: 'builder-git-directive-label', x: node.x, y: node.y - 18, 'text-anchor': 'middle' }, builderXyShortLabel(node.label, labelLimit)),
        )
      }
      layer.append(group)
    })
  }

  function renderBuilderSequence(doc) {
    const data = builderModel.sequenceChartData(doc)
    const layer = els.builderXYLayer
    builderSvgBase('', 'sequenceDiagram')
    const participants = data.participants
    const count = participants.length
    if (!count) {
      builderSvgEmpty(layer, 260)
      return
    }
    const spanLeft = 92
    const spanRight = 808
    const centerFor = (index) => (count === 1 ? 450 : spanLeft + (index / (count - 1)) * (spanRight - spanLeft))
    const gap = count > 1 ? (spanRight - spanLeft) / (count - 1) : 200
    const boxWidth = Math.max(38, Math.min(168, gap - 24))
    const charLimit = Math.max(3, Math.floor(boxWidth / 7.2))
    const centerById = new Map(participants.map((p, index) => [p.id, centerFor(index)]))

    const flowCount = data.flow.length
    const flowTop = 124
    const flowSpan = 424
    const stepY = flowCount ? Math.min(56, Math.max(22, flowSpan / flowCount)) : 0
    const lifelineBottom = flowCount
      ? Math.max(450, Math.min(562, flowTop + (flowCount - 1) * stepY + stepY * 0.72))
      : 470

    for (const participant of participants) {
      const cx = centerById.get(participant.id)
      layer.append(builderSvgElement('line', { class: 'builder-seq-lifeline', x1: cx, y1: 78, x2: cx, y2: lifelineBottom }))
    }

    const activationIntervals = []
    const activeStacks = new Map()
    data.flow.forEach((entry, flowIndex) => {
      if (entry.type !== 'message') return
      const cx = centerById.get(entry.to)
      if (cx == null) return
      const y = flowTop + flowIndex * stepY
      if (entry.activation === '+') {
        if (!activeStacks.has(entry.to)) activeStacks.set(entry.to, [])
        activeStacks.get(entry.to).push({ cx, startY: y })
      } else if (entry.activation === '-') {
        const stack = activeStacks.get(entry.to) || []
        const open = stack.pop()
        if (open) activationIntervals.push({ cx, startY: open.startY, endY: y })
      }
    })
    for (const stack of activeStacks.values()) {
      for (const open of stack) activationIntervals.push({ cx: open.cx, startY: open.startY, endY: lifelineBottom })
    }
    for (const interval of activationIntervals) {
      if (interval.endY - interval.startY < 4) continue
      layer.append(builderSvgElement('rect', { class: 'builder-seq-activation', x: interval.cx - 4, y: interval.startY, width: 8, height: interval.endY - interval.startY, rx: 2 }))
    }

    data.flow.forEach((entry, flowIndex) => {
      const rowCenter = flowTop + flowIndex * stepY
      if (entry.type === 'message') {
        const x1 = centerById.get(entry.from)
        const x2 = centerById.get(entry.to)
        if (x1 == null || x2 == null) return
        const group = builderSvgElement('g', {
          class: `builder-seq-message-group${entry.id === state.selectedEdgeId ? ' selected' : ''}`,
          'data-builder-relation': entry.id,
        })
        const selfMessage = x1 === x2
        const direction = x2 >= x1 ? 1 : -1
        const lineY = selfMessage ? rowCenter - 6 : rowCenter + 4
        const groupTitle = `${entry.label || ''} (${entry.arrow || '->>'})`.trim()
        group.append(
          builderSvgElement('rect', {
            class: 'builder-seq-hit',
            x: selfMessage ? x1 - 6 : Math.min(x1, x2) - 8,
            y: rowCenter - stepY * 0.42,
            width: selfMessage ? 190 : Math.max(90, Math.abs(x2 - x1) + 16),
            height: Math.max(16, stepY * 0.84),
            rx: 5,
          }),
        )
        if (selfMessage) {
          const loopBottom = lineY + Math.max(14, stepY * 0.5)
          group.append(builderSvgElement('path', { class: `builder-seq-line${String(entry.arrow).startsWith('--') ? ' is-dashed' : ''}`, d: `M ${x1} ${lineY} C ${x1 + 38} ${lineY}, ${x1 + 38} ${loopBottom}, ${x1} ${loopBottom}` }))
          group.append(builderSvgElement('polygon', { class: 'builder-seq-arrowhead', points: `${x1},${loopBottom} ${x1 + 11},${loopBottom - 5} ${x1 + 11},${loopBottom + 5}` }))
          group.append(builderSvgElement('text', { class: 'builder-seq-message-label', x: x1 + 46, y: (lineY + loopBottom) / 2 + 4 }, builderXyShortLabel(entry.label || ' ', 26)))
        } else {
          group.append(
            builderSvgElement('line', {
              class: `builder-seq-line${String(entry.arrow).startsWith('--') ? ' is-dashed' : ''}`,
              x1,
              y1: lineY,
              x2,
              y2: lineY,
            }),
          )
          if (String(entry.arrow).endsWith('x')) {
            group.append(builderSvgElement('path', { class: 'builder-seq-cross', d: `M ${x2 - 5} ${lineY - 5} L ${x2 + 5} ${lineY + 5} M ${x2 - 5} ${lineY + 5} L ${x2 + 5} ${lineY - 5}` }))
          } else if (String(entry.arrow).endsWith(')')) {
            group.append(builderSvgElement('path', { class: 'builder-seq-open-head', d: `M ${x2 - direction * 10} ${lineY - 6} L ${x2} ${lineY} L ${x2 - direction * 10} ${lineY + 6}` }))
          } else {
            group.append(builderSvgElement('polygon', { class: 'builder-seq-arrowhead', points: `${x2},${lineY} ${x2 - direction * 10},${lineY - 5} ${x2 - direction * 10},${lineY + 5}` }))
          }
          const labelRoom = Math.max(60, Math.abs(x2 - x1) - 14)
          group.append(
            builderSvgElement('text', { class: 'builder-seq-message-label', x: (x1 + x2) / 2, y: lineY - 8, 'text-anchor': 'middle' }, builderXyShortLabel(entry.label || ' ', Math.max(3, Math.floor(labelRoom / 6.8)))),
          )
        }
        group.append(builderSvgElement('title', {}, groupTitle))
        layer.append(group)
        return
      }

      const rawTargets = String(entry.targets || '').split(',').map((target) => target.trim()).filter(Boolean)
      let indices = participants
        .map((participant, index) => ({ participant, index }))
        .filter(({ participant }) => rawTargets.some((target) =>
          target.toLowerCase() === String(participant.fields?.name || '').toLowerCase()
          || target.toLowerCase() === String(participant.label || '').toLowerCase(),
        ))
        .map(({ index }) => index)
      if (!indices.length) indices = [0]
      const targetXs = indices.map((index) => centerFor(index)).sort((a, b) => a - b)
      let width = 176
      let x = targetXs[0] - width / 2
      if (entry.position === 'left of') {
        width = Math.min(170, Math.max(64, targetXs[0] - 40))
        x = targetXs[0] - 12 - width
      } else if (entry.position === 'right of') {
        width = Math.min(170, Math.max(64, 856 - targetXs[0] - 12))
        x = targetXs[0] + 12
      } else {
        const minX = targetXs[0] - 28
        const maxX = targetXs[targetXs.length - 1] + 28
        width = Math.max(130, Math.min(720, maxX - minX))
        x = (targetXs[0] + targetXs[targetXs.length - 1]) / 2 - width / 2
      }
      x = clamp(x, 24, 876 - width)
      const height = Math.min(38, Math.max(20, stepY * 0.84))
      const group = builderSvgElement('g', builderXyTargetAttributes(entry.id, 'note'))
      group.classList.add('builder-seq-note-group')
      group.append(
        builderSvgElement('rect', { class: 'builder-seq-note-box', x, y: rowCenter - height / 2, width, height, rx: 6 }),
        builderSvgElement('text', { class: 'builder-seq-note-text', x: x + width / 2, y: rowCenter + 4.5, 'text-anchor': 'middle' }, builderXyShortLabel(entry.text || ' ', Math.max(4, Math.floor((width - 18) / 7)))),
        builderSvgElement('title', {}, entry.text || ''),
      )
      layer.append(group)
    })

    participants.forEach((participant, index) => {
      const cx = centerFor(index)
      const group = builderSvgElement('g', builderXyTargetAttributes(participant.id, participant.kind))
      group.classList.add('builder-seq-participant-group')
      group.append(
        builderSvgElement('rect', { class: `builder-seq-participant-box${participant.kind === 'actor' ? ' is-actor' : ''}`, x: cx - boxWidth / 2, y: 34, width: boxWidth, height: 44, rx: participant.kind === 'actor' ? 22 : 10 }),
        builderSvgElement('text', { class: 'builder-seq-participant-label', x: cx, y: 61, 'text-anchor': 'middle' }, builderXyShortLabel(participant.label || participant.fields?.name || participant.id, charLimit)),
      )
      layer.append(group)
    })
  }

  function renderBuilderSvgCanvas(doc) {
    switch (doc.type) {
      case 'xychart':
        renderBuilderXychart(doc)
        break
      case 'pie':
        renderBuilderPie(doc)
        break
      case 'gantt':
        renderBuilderGantt(doc)
        break
      case 'timeline':
        renderBuilderTimeline(doc)
        break
      case 'journey':
        renderBuilderJourney(doc)
        break
      case 'quadrant':
        renderBuilderQuadrant(doc)
        break
      case 'git':
        renderBuilderGit(doc)
        break
      case 'sequence':
        renderBuilderSequence(doc)
        break
      default:
        break
    }
  }

  function builderXyTargetFromEvent(event) {
    const element = event.target?.closest?.('[data-builder-target], [data-builder-legend], [data-builder-relation]')
    if (!element || !els.builderXYLayer?.contains(element)) return null
    const relationId = element.getAttribute('data-builder-relation') || ''
    if (relationId) {
      const relation = state.builderDoc && builderModel ? builderModel.relationById(state.builderDoc, relationId) : null
      return relation ? { relationId, relation } : null
    }
    const id = element.getAttribute('data-builder-target') || element.getAttribute('data-builder-legend') || ''
    if (!id || !state.builderDoc || !builderModel) return null
    const item = builderModel.itemById(state.builderDoc, id)
    return item ? { id, item } : null
  }

  function builderXyDragDescriptor(event) {
    const handle = event.target?.closest?.('[data-builder-drag]')
    if (!handle || !els.builderXYLayer?.contains(handle)) return null
    const mode = handle.getAttribute('data-builder-drag')
    if (!['value', 'journey-score', 'quadrant-point'].includes(mode)) return null
    const group = handle.closest('[data-builder-target]')
    const id = group?.getAttribute('data-builder-target') || handle.getAttribute('data-builder-target') || ''
    const doc = state.builderDoc
    if (!id || !doc || !builderModel) return null
    const item = builderModel.itemById(doc, id)
    if (!item) return null
    const point = builderPointFromClient(event.clientX, event.clientY)
    if (mode === 'journey-score') {
      return { mode, id, score: clamp(Number(item.fields.score) || 0, 1, 5), startPointY: point.y }
    }
    if (mode === 'quadrant-point') {
      const stage = builderModel.quadrantStage
      return {
        mode,
        id,
        offsetX: point.x - (stage.left + clamp(Number(item.fields.x) || 0, 0, 1) * stage.width),
        offsetY: point.y - (stage.top + (1 - clamp(Number(item.fields.y) || 0, 0, 1)) * stage.height),
      }
    }
    const index = Number(handle.getAttribute('data-builder-index'))
    if (!Number.isInteger(index)) return null
    const data = builderModel.xychartData(doc)
    const series = data?.series.find((entry) => entry.id === id)
    if (!series || !Number.isFinite(series.values[index])) return null
    return { mode: 'value', id, index, values: [...series.values], data }
  }

  function startBuilderXyValueDrag(event) {
    if (!state.builderActive || state.annotationMode || event.button !== 0) return
    const descriptor = builderXyDragDescriptor(event)
    if (!descriptor) return
    event.preventDefault()
    event.stopPropagation()
    state.builderXyClickBlocked = false
    state.builderXyDrag = {
      ...descriptor,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      history: builderSnapshot(),
    }
    state.selectedNodeId = descriptor.id
    state.selectedEdgeId = null
    updateBuilderSelection()
    try {
      els.builderXYLayer.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort for older WebViews.
    }
  }

  function moveBuilderXyValueDrag(event) {
    const drag = state.builderXyDrag
    const doc = state.builderDoc
    if (!drag || !doc || !builderModel) return
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) <= 3) return
      drag.moved = true
    }
    const point = builderPointFromClient(event.clientX, event.clientY)
    const item = builderModel.itemById(doc, drag.id)
    if (!item) return
    if (drag.mode === 'journey-score') {
      const score = clamp(Math.round(drag.score - (point.y - drag.startPointY) / 64), 1, 5)
      drag.nextScore = score
      item.fields.score = score
      renderBuilderJourney(doc)
      return
    }
    if (drag.mode === 'quadrant-point') {
      const stage = builderModel.quadrantStage
      const x = Math.round(clamp((point.x - stage.left - drag.offsetX) / stage.width, 0, 1) * 100) / 100
      const y = Math.round(clamp(1 - (point.y - stage.top - drag.offsetY) / stage.height, 0, 1) * 100) / 100
      drag.nextCoords = { x, y }
      item.fields.x = x
      item.fields.y = y
      renderBuilderQuadrant(doc)
      return
    }
    const ratio = clamp(
      (BUILDER_XY_PLOT.top + BUILDER_XY_PLOT.height - point.y) / BUILDER_XY_PLOT.height,
      0,
      1,
    )
    const value = clamp(drag.yMin + ratio * (drag.yMax - drag.yMin), drag.yMin, drag.yMax)
    drag.values[drag.index] = Math.round(value * 100) / 100
    item.fields.value = builderModel.formatXychartValues(drag.values)
    renderBuilderXychart(doc, { yMin: drag.yMin, yMax: drag.yMax })
  }

  function finishBuilderXyValueDrag(event, cancelled = false) {
    const drag = state.builderXyDrag
    if (!drag) return
    state.builderXyDrag = null
    try {
      els.builderXYLayer.releasePointerCapture(event.pointerId)
    } catch {
      // The pointer may already have been released.
    }
    if (cancelled) {
      if (drag.moved) {
        restoreBuilderSnapshot(drag.history)
        renderBuilder()
      }
      return
    }
    if (!drag.moved) return
    state.builderXyClickBlocked = true
    window.setTimeout(() => {
      state.builderXyClickBlocked = false
    }, 80)
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    if (drag.mode === 'journey-score' && drag.nextScore != null) {
      builderModel.updateItem(doc, drag.id, { fields: { score: drag.nextScore } })
    } else if (drag.mode === 'quadrant-point' && drag.nextCoords) {
      builderModel.updateItem(doc, drag.id, { fields: { ...drag.nextCoords } })
    } else if (drag.values) {
      builderModel.updateItem(doc, drag.id, {
        fields: { value: builderModel.formatXychartValues(drag.values) },
      })
    }
    pushBuilderHistory(drag.history)
    syncBuilderSource()
    renderBuilder()
  }

  function selectedBuilderItem() {
    if (!state.builderDoc || !state.selectedNodeId) return null
    return builderModel.itemById(state.builderDoc, state.selectedNodeId)
  }

  function addBuilderPaletteItem(entry, x, y) {
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    if (doc.items.length >= 200) {
      showToast(t('builderTooMany'), 'danger')
      return
    }
    const dropped = Number.isFinite(x) && Number.isFinite(y)
    const position = dropped
      ? {
          x: clamp(x, 18, BUILDER_STAGE_WIDTH - 150),
          y: clamp(y, 18, BUILDER_STAGE_HEIGHT - 76),
        }
      : nextBuilderPosition()
    const selected = selectedBuilderItem()
    const options = {
      label: builderLocalized(entry.defaultLabel || entry.label),
      x: position.x,
      y: position.y,
    }
    if (doc.type === 'mindmap' && selected) options.parentId = selected.id
    if (doc.type === 'sequence' && entry.kind === 'note') {
      const target = selected && ['participant', 'actor'].includes(selected.kind)
        ? selected
        : doc.items.find((item) => ['participant', 'actor'].includes(item.kind))
      if (target) options.targets = target.fields?.name || target.label || 'A'
    }
    if (doc.type === 'class' && entry.member && selected?.kind === 'class') {
      options.targetId = selected.id
    }
    if (doc.type === 'er' && entry.member && selected?.kind === 'entity') {
      options.targetId = selected.id
    }
    if ((doc.type === 'gantt' || doc.type === 'journey') && ['task', 'milestone'].includes(entry.kind)) {
      if (selected?.kind === 'section') options.sectionId = selected.id
      else if (selected?.fields?.sectionId) options.sectionId = selected.fields.sectionId
    }
    if (entry.stereotype) options.stereotype = entry.stereotype
    if (doc.type === 'quadrant' && entry.kind === 'point') {
      const stage = builderModel.quadrantStage
      if (dropped) {
        options.pointX = clamp((position.x + 66 - stage.left) / stage.width, 0, 1)
        options.pointY = clamp(1 - (position.y + 27 - stage.top) / stage.height, 0, 1)
      } else {
        const count = doc.items.filter((item) => item.kind === 'point').length
        options.pointX = clamp(0.24 + (count % 4) * 0.17, 0.08, 0.92)
        options.pointY = clamp(0.24 + (Math.floor(count / 2) % 4) * 0.16, 0.08, 0.92)
      }
    }
    const knownIds = new Set(doc.items.map((item) => item.id))
    const before = builderModel.serialize(doc)
    pushBuilderHistory()
    const item = builderModel.addItem(doc, entry.kind, options)
    if (!item) {
      state.builderUndo.pop()
      updateBuilderControls()
      return
    }
    if (!dropped && !isBuilderSvgCanvas(doc)) {
      for (const added of doc.items.filter((entry) => !knownIds.has(entry.id))) {
        Object.assign(added, builderModel.freePosition(doc, added))
      }
    }
    state.selectedNodeId = item.id
    state.selectedEdgeId = null
    if (builderModel.serialize(doc) === before) {
      state.builderUndo.pop()
      renderBuilder()
      return
    }
    syncBuilderSource()
    renderBuilder()
  }

  function addBuilderPaletteRelation(entry) {
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    const selected = selectedBuilderItem()
    const candidates = doc.items.filter((item) => builderModel.canConnectFrom(doc, item))
    if (candidates.length < 2) {
      showToast(t('builderNeedEntities'))
      return
    }
    state.selectedNodeId = selected && builderModel.canConnectFrom(doc, selected) ? selected.id : null
    state.selectedEdgeId = null
    updateBuilderSelection()
    openBuilderDialog('relation', null)
  }

  function renderBuilderPalette() {
    if (!els.builderPalette) return
    els.builderPalette.replaceChildren()
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    const entries = builderModel.palette(doc.type)
    for (const entry of entries) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `builder-palette-item role-${entry.role}`
      button.draggable = true
      button.dataset.builderRole = entry.role
      button.dataset.builderKind = entry.kind

      const shape = document.createElement('span')
      shape.className = `palette-shape shape-${entry.icon || entry.kind}`
      shape.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.textContent = builderLocalized(entry.label)
      button.append(shape, label)

      button.addEventListener('dragstart', (event) => {
        event.dataTransfer?.setData('text/plain', `mermaid-builder:${entry.role}:${entry.kind}`)
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy'
      })
      button.addEventListener('click', () => {
        if (entry.role === 'relation') addBuilderPaletteRelation(entry)
        else addBuilderPaletteItem(entry)
      })
      els.builderPalette.append(button)
    }
  }

  function builderItemText(item) {
    return String(item?.label || item?.fields?.label || item?.fields?.name || item?.id || '')
  }

  function annotationTokenForBuilderItem(item, doc) {
    if (['flowchart', 'sequence', 'class', 'er', 'state'].includes(doc?.type)) {
      return String(item.fields?.name || item.label || item.id)
    }
    return String(item.label || item.fields?.label || item.id)
  }

  function builderItemForTarget(token) {
    const doc = state.builderDoc
    const raw = String(token ?? '').trim().replace(/^@+/, '')
    if (!doc || !raw) return null
    const candidates = [raw, `flow_${raw}`, `seq_${raw}`, `class_${raw}`, `er_${raw}`, `state_${raw}`]
    for (const candidate of candidates) {
      const exact = doc.items.find(
        (item) =>
          item.id === candidate ||
          item.fields?.name === candidate ||
          item.label === candidate ||
          item.fields?.label === candidate,
      )
      if (exact) return exact
    }
    const lower = raw.toLowerCase()
    return doc.items.find(
      (item) =>
        String(item.fields?.name || '').toLowerCase() === lower ||
        builderItemText(item).toLowerCase() === lower,
    ) || null
  }

  function builderBoxForTokens(tokens) {
    const doc = state.builderDoc
    if (!doc) return null
    if (builderSvgLayerActive(doc)) {
      const stageRect = els.builderStage.getBoundingClientRect()
      if (stageRect.width && stageRect.height) {
        for (const token of tokens) {
          const item = builderItemForTarget(token)
          if (!item) continue
          const element = [...els.builderXYLayer.querySelectorAll('[data-builder-target]')].find(
            (target) => target.getAttribute('data-builder-target') === item.id,
          )
          const rect = element?.getBoundingClientRect()
          if (!rect || (!rect.width && !rect.height)) continue
          const padding = 4
          return {
            left: clamp((rect.left - stageRect.left - padding) / stageRect.width, 0, 1),
            top: clamp((rect.top - stageRect.top - padding) / stageRect.height, 0, 1),
            width: clamp((rect.width + padding * 2) / stageRect.width, 0, 1),
            height: clamp((rect.height + padding * 2) / stageRect.height, 0, 1),
          }
        }
      }
    }
    if (!els.builderNodes) return null
    for (const token of tokens) {
      const item = builderItemForTarget(token)
      if (!item) continue
      const element = [...els.builderNodes.querySelectorAll('.builder-node')].find(
        (node) => node.dataset.id === item.id,
      )
      const width = element?.offsetWidth || 132
      const height = element?.offsetHeight || 54
      return {
        left: clamp(item.x / BUILDER_STAGE_WIDTH, 0, 1),
        top: clamp(item.y / BUILDER_STAGE_HEIGHT, 0, 1),
        width: clamp(width / BUILDER_STAGE_WIDTH, 0, 1),
        height: clamp(height / BUILDER_STAGE_HEIGHT, 0, 1),
      }
    }
    return null
  }

  function builderNodeElement(item, doc) {
    const element = document.createElement('div')
    element.className = `builder-node type-${item.kind}${item.id === state.selectedNodeId ? ' selected' : ''}`
    element.dataset.id = item.id
    element.style.left = `${item.x}px`
    element.style.top = `${item.y}px`

    const label = document.createElement('span')
    label.className = 'builder-node-label'
    label.textContent = builderItemText(item)
    element.append(label)

    const details = builderModel.itemDetails(doc, item)
    if (details.length) {
      element.classList.add('has-details')
      const detailList = document.createElement('div')
      detailList.className = 'builder-node-details'
      for (const detail of details) {
        const row = document.createElement('span')
        row.className = `builder-node-detail detail-${detail.kind}`
        row.textContent = detail.text
        detailList.append(row)
      }
      element.append(detailList)
    }

    if (builderModel.canConnectFrom(doc, item)) {
      const port = document.createElement('button')
      port.type = 'button'
      port.className = 'builder-port'
      port.title = t('builderConnect')
      port.setAttribute('aria-label', t('builderConnect'))
      port.addEventListener('pointerdown', (event) => startBuilderConnection(event, item.id))
      element.append(port)
    }

    element.addEventListener('click', (event) => {
      if (event.target.closest('.builder-port')) return
      event.stopPropagation()
      if (state.annotationMode) {
        toggleTargetSelection(
          annotationTokenForBuilderItem(item, doc),
          event.metaKey || event.ctrlKey || event.shiftKey,
        )
        return
      }
      state.selectedNodeId = item.id
      state.selectedEdgeId = null
      updateBuilderSelection()
    })
    element.addEventListener('dblclick', (event) => {
      event.stopPropagation()
      openBuilderDialog('item', item.id)
    })
    element.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.target.closest('.builder-port')) return
      event.preventDefault()
      const point = builderPointFromClient(event.clientX, event.clientY)
      state.builderDrag = {
        id: item.id,
        offsetX: point.x - item.x,
        offsetY: point.y - item.y,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        history: builderSnapshot(),
      }
      element.classList.add('dragging')
      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        // Pointer capture is best-effort for older WebViews.
      }
    })
    element.addEventListener('pointermove', (event) => {
      const drag = state.builderDrag
      if (!drag || drag.id !== item.id) return
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3) {
        drag.moved = true
      }
      if (!drag.moved) return
      const point = builderPointFromClient(event.clientX, event.clientY)
      const width = element.offsetWidth || 132
      const height = element.offsetHeight || 54
      item.x = clamp(Math.round((point.x - drag.offsetX) / 8) * 8, 12, BUILDER_STAGE_WIDTH - width - 12)
      item.y = clamp(Math.round((point.y - drag.offsetY) / 8) * 8, 12, BUILDER_STAGE_HEIGHT - height - 12)
      element.style.left = `${item.x}px`
      element.style.top = `${item.y}px`
      renderBuilderEdges()
    })
    const finishDrag = (event) => {
      const drag = state.builderDrag
      if (!drag || drag.id !== item.id) return
      state.builderDrag = null
      element.classList.remove('dragging')
      try {
        element.releasePointerCapture(event.pointerId)
      } catch {
        // The pointer may already have been released.
      }
      if (!drag.moved) return
      pushBuilderHistory(drag.history)
      if (doc.type === 'quadrant' && item.kind === 'point') {
        const stage = builderModel.quadrantStage
        const width = element.offsetWidth || stage.pointWidth
        const height = element.offsetHeight || stage.pointHeight
        builderModel.updateItem(doc, item.id, {
          fields: {
            x: clamp((item.x + width / 2 - stage.left) / stage.width, 0, 1),
            y: clamp(1 - (item.y + height / 2 - stage.top) / stage.height, 0, 1),
          },
        })
      }
      syncBuilderSource()
      renderBuilder()
    }
    element.addEventListener('pointerup', finishDrag)
    element.addEventListener('pointercancel', finishDrag)
    return element
  }

  function builderEdgeGeometry(fromItem, toItem, fromWidth, fromHeight, toWidth, toHeight, offset = 0) {
    const vertical = Math.abs(toItem.x - fromItem.x) < 40 && Math.abs(toItem.y - fromItem.y) > 40
    let startX
    let startY
    let endX
    let endY
    let c1x
    let c1y
    let c2x
    let c2y
    if (vertical) {
      const down = toItem.y > fromItem.y
      startX = fromItem.x + fromWidth / 2
      startY = fromItem.y + (down ? fromHeight : 0)
      endX = toItem.x + toWidth / 2
      endY = toItem.y + (down ? 0 : toHeight)
      const spread = Math.max(36, Math.abs(endY - startY) * 0.35)
      c1x = startX + offset
      c1y = startY + (down ? spread : -spread)
      c2x = endX + offset
      c2y = endY - (down ? spread : -spread)
    } else {
      const forward = toItem.x >= fromItem.x
      startX = forward ? fromItem.x + fromWidth : fromItem.x
      startY = fromItem.y + fromHeight / 2
      endX = forward ? toItem.x : toItem.x + toWidth
      endY = toItem.y + toHeight / 2
      const bend = Math.max(48, Math.abs(endX - startX) * 0.45)
      c1x = startX + (forward ? bend : -bend)
      c1y = startY + offset
      c2x = endX - (forward ? bend : -bend)
      c2y = endY + offset
    }
    return {
      path: `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`,
      midX: (startX + 3 * c1x + 3 * c2x + endX) / 8,
      midY: (startY + 3 * c1y + 3 * c2y + endY) / 8,
    }
  }

  function builderNodeAtClient(clientX, clientY) {
    let best = null
    let bestArea = Infinity
    for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
      const rect = element.getBoundingClientRect()
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) continue
      const area = rect.width * rect.height
      if (area < bestArea) {
        best = element
        bestArea = area
      }
    }
    return best
  }

  function startBuilderEdgeDrag(event, relation) {
    if (event.button !== 0 || relation.derived || state.annotationMode) return
    event.preventDefault()
    event.stopPropagation()
    const doc = state.builderDoc
    const fromItem = doc && builderModel ? builderModel.itemById(doc, relation.from) : null
    const toItem = doc && builderModel ? builderModel.itemById(doc, relation.to) : null
    state.builderEdgeDrag = {
      id: relation.id,
      startX: event.clientX,
      startY: event.clientY,
      origin: Number(relation.fields.bend || 0),
      vertical: Boolean(fromItem && toItem && Math.abs(toItem.x - fromItem.x) < 40 && Math.abs(toItem.y - fromItem.y) > 40),
      history: builderSnapshot(),
    }
    state.selectedEdgeId = relation.id
    state.selectedNodeId = null
    try {
      els.builderStage.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort for older WebViews.
    }
    renderBuilderEdges()
    updateBuilderControls()
  }

  function renderBuilderEdges() {
    if (!els.builderEdges) return
    const namespace = 'http://www.w3.org/2000/svg'
    els.builderEdges.replaceChildren()
    const defs = document.createElementNS(namespace, 'defs')
    const marker = document.createElementNS(namespace, 'marker')
    marker.setAttribute('id', 'builder-arrow')
    marker.setAttribute('viewBox', '0 0 10 10')
    marker.setAttribute('refX', '9')
    marker.setAttribute('refY', '5')
    marker.setAttribute('markerWidth', '7')
    marker.setAttribute('markerHeight', '7')
    marker.setAttribute('orient', 'auto-start-reverse')
    const arrow = document.createElementNS(namespace, 'path')
    arrow.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z')
    arrow.setAttribute('class', 'builder-arrow')
    marker.append(arrow)
    defs.append(marker)
    els.builderEdges.append(defs)

    const doc = state.builderDoc
    if (!doc || !builderModel) return
    const elements = new Map()
    for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
      if (element.dataset.id) elements.set(element.dataset.id, element)
    }
    const itemMap = new Map(doc.items.map((item) => [item.id, item]))

    for (const relation of doc.relations) {
      const fromItem = itemMap.get(relation.from)
      const toItem = itemMap.get(relation.to)
      const fromElement = elements.get(relation.from)
      const toElement = elements.get(relation.to)
      if (!fromItem || !toItem || !fromElement || !toElement) continue
      const fromWidth = fromElement.offsetWidth || 132
      const fromHeight = fromElement.offsetHeight || 54
      const toWidth = toElement.offsetWidth || 132
      const toHeight = toElement.offsetHeight || 54
      const offset = Number(relation.fields.bend || 0)
      const geometry = builderEdgeGeometry(fromItem, toItem, fromWidth, fromHeight, toWidth, toHeight, offset)
      const pathData = geometry.path

      const hit = document.createElementNS(namespace, 'path')
      hit.setAttribute('d', pathData)
      hit.setAttribute('class', 'builder-edge-hit')
      hit.addEventListener('click', (event) => {
        event.stopPropagation()
        state.selectedEdgeId = relation.id
        state.selectedNodeId = null
        renderBuilderEdges()
        updateBuilderControls()
      })
      if (!relation.derived) {
        hit.addEventListener('pointerdown', (event) => startBuilderEdgeDrag(event, relation))
        hit.addEventListener('dblclick', (event) => {
          event.stopPropagation()
          openBuilderDialog('relation', relation.id)
        })
      }
      els.builderEdges.append(hit)

      const line = document.createElementNS(namespace, 'path')
      line.setAttribute('d', pathData)
      const arrowStyle = relation.visual ? (relation.fields.arrow || '-->') : '-->'
      if (arrowStyle !== '---' && arrowStyle !== '-.->') {
        line.setAttribute('marker-end', 'url(#builder-arrow)')
      }
      line.setAttribute('data-edge-id', relation.id)
      line.setAttribute(
        'class',
        `builder-edge-line${relation.id === state.selectedEdgeId ? ' selected' : ''}${relation.derived ? ' derived' : ''}${relation.visual ? ' visual' : ''}${arrowStyle === '-.->' ? ' dashed' : ''}${arrowStyle === '==>' ? ' thick' : ''}`,
      )
      els.builderEdges.append(line)

      if (relation.label) {
        const text = document.createElementNS(namespace, 'text')
        text.setAttribute('x', String(geometry.midX))
        text.setAttribute('y', String(geometry.midY - 8))
        text.setAttribute('class', 'builder-edge-label')
        text.textContent = relation.label
        els.builderEdges.append(text)
      }
      if (!relation.derived && relation.id === state.selectedEdgeId) {
        const handle = document.createElementNS(namespace, 'circle')
        handle.setAttribute('cx', String(geometry.midX))
        handle.setAttribute('cy', String(geometry.midY))
        handle.setAttribute('r', '7')
        handle.setAttribute('class', 'builder-edge-handle')
        handle.addEventListener('pointerdown', (event) => startBuilderEdgeDrag(event, relation))
        els.builderEdges.append(handle)
      }
    }

    if (state.builderConnect) {
      const fromItem = itemMap.get(state.builderConnect.from)
      const fromElement = elements.get(state.builderConnect.from)
      if (fromItem && fromElement) {
        const startX = fromItem.x + (fromElement.offsetWidth || 132)
        const startY = fromItem.y + (fromElement.offsetHeight || 54) / 2
        const temp = document.createElementNS(namespace, 'path')
        temp.setAttribute('d', `M ${startX} ${startY} L ${state.builderConnect.x} ${state.builderConnect.y}`)
        temp.setAttribute('class', 'builder-edge-temp')
        els.builderEdges.append(temp)
      }
    }
  }

  function startBuilderConnection(event, itemId) {
    event.preventDefault()
    event.stopPropagation()
    const point = builderPointFromClient(event.clientX, event.clientY)
    state.builderConnect = {
      from: itemId,
      x: point.x,
      y: point.y,
    }
    try {
      els.builderStage.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort for older WebViews.
    }
    renderBuilderEdges()
  }

  function finishBuilderConnection(event) {
    const connection = state.builderConnect
    if (!connection) return
    state.builderConnect = null
    for (const element of els.builderNodes.querySelectorAll('.connect-target')) {
      element.classList.remove('connect-target')
    }
    const doc = state.builderDoc
    if (!doc || !builderModel) {
      renderBuilderEdges()
      return
    }
    const target = builderNodeAtClient(event.clientX, event.clientY)
    const targetId = target?.dataset.id
    const fromItem = builderModel.itemById(doc, connection.from)
    const toItem = targetId ? builderModel.itemById(doc, targetId) : null
    if (
      fromItem &&
      toItem &&
      fromItem.id !== toItem.id &&
      builderModel.canConnectFrom(doc, fromItem) &&
      builderModel.canConnectFrom(doc, toItem)
    ) {
      const existing = doc.relations.find(
        (relation) => !relation.derived && relation.from === fromItem.id && relation.to === toItem.id,
      )
      if (existing) {
        state.selectedNodeId = null
        state.selectedEdgeId = existing.id
        renderBuilderEdges()
        updateBuilderControls()
        openBuilderDialog('relation', existing.id)
        return
      }
      pushBuilderHistory()
      const relation = builderModel.addRelation(doc, builderModel.relationKindFor(doc), {
        from: fromItem.id,
        to: toItem.id,
        label: '',
      })
      if (relation) {
        state.selectedNodeId = null
        state.selectedEdgeId = relation.id
        syncBuilderSource()
        renderBuilder()
        openBuilderDialog('relation', relation.id)
        return
      }
      state.builderUndo.pop()
    }
    renderBuilder()
  }

  function updateBuilderSelection() {
    for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
      element.classList.toggle('selected', element.dataset.id === state.selectedNodeId)
    }
    for (const element of els.builderEdges.querySelectorAll('.builder-edge-line')) {
      element.classList.toggle('selected', element.dataset.edgeId === state.selectedEdgeId)
    }
    for (const element of els.builderXYLayer?.querySelectorAll('[data-builder-target]') ?? []) {
      element.classList.toggle('selected', element.getAttribute('data-builder-target') === state.selectedNodeId)
    }
    for (const element of els.builderXYLayer?.querySelectorAll('[data-builder-legend]') ?? []) {
      element.classList.toggle('selected', element.getAttribute('data-builder-legend') === state.selectedNodeId)
    }
    for (const element of els.builderXYLayer?.querySelectorAll('[data-builder-relation]') ?? []) {
      element.classList.toggle('selected', element.getAttribute('data-builder-relation') === state.selectedEdgeId)
    }
    updateBuilderControls()
    if (state.builderDoc && builderModel && !isBuilderSvgCanvas(state.builderDoc)) renderBuilderEdges()
  }

  function renderBuilder() {
    if (!els.builderNodes) return
    const doc = ensureBuilderDoc()
    const isXychart = doc?.type === 'xychart'
    const isSvgCanvas = isBuilderSvgCanvas(doc)
    const hints = {
      xychart: 'builderXyHint',
      pie: 'builderPieHint',
      gantt: 'builderGanttHint',
      journey: 'builderJourneyHint',
      timeline: 'builderTimelineHint',
      quadrant: 'builderQuadrantHint',
      git: 'builderGitHint',
      sequence: 'builderSequenceHint',
    }
    els.builderStage?.classList.toggle('is-quadrant', false)
    els.builderStage?.classList.toggle('is-xychart', isXychart)
    els.builderStage?.classList.toggle('is-svg-canvas', isSvgCanvas)
    if (els.builderQuadrantLayer) els.builderQuadrantLayer.hidden = true
    if (els.builderXYLayer) {
      els.builderXYLayer.toggleAttribute('hidden', !isSvgCanvas)
      if (doc) els.builderXYLayer.setAttribute('aria-label', `${builderTypeName(doc.type)} canvas`)
    }
    els.builderTypeBadge.textContent = doc ? builderTypeName(doc.type) : ''
    els.builderTypeBadge.title = t('builderType')
    renderBuilderPalette()
    applyBuilderZoom()
    els.builderNodes.replaceChildren()
    if (els.builderXYLayer) els.builderXYLayer.replaceChildren()
    if (!doc) {
      renderBuilderEdges()
      updateBuilderControls()
      return
    }
    els.previewHint.textContent = hints[doc.type] ? t(hints[doc.type]) : t('builderHint')
    if (isSvgCanvas) {
      renderBuilderSvgCanvas(doc)
      updateBuilderControls()
      renderAnnotations()
      return
    }
    if (doc.items.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'builder-empty'
      empty.textContent = t('builderEmpty')
      els.builderNodes.append(empty)
    }
    for (const item of doc.items) els.builderNodes.append(builderNodeElement(item, doc))
    renderBuilderEdges()
    updateBuilderControls()
    renderAnnotations()
  }

  function builderFieldControl(field) {
    let control
    if (field.type === 'textarea') {
      control = document.createElement('textarea')
      control.rows = 4
      control.value = String(field.value ?? '')
    } else if (field.type === 'select') {
      control = document.createElement('select')
      for (const option of field.options ?? []) {
        const element = document.createElement('option')
        element.value = String(option.value ?? '')
        element.textContent = builderLocalized(option.label)
        element.selected = String(option.value ?? '') === String(field.value ?? '')
        control.append(element)
      }
    } else if (field.type === 'checkbox') {
      control = document.createElement('input')
      control.type = 'checkbox'
      control.checked = Boolean(field.value)
    } else {
      control = document.createElement('input')
      control.type = field.type === 'number' ? 'number' : 'text'
      control.value = String(field.value ?? '')
      if (field.min != null) control.min = String(field.min)
      if (field.max != null) control.max = String(field.max)
      if (field.step != null) control.step = String(field.step)
    }
    control.dataset.builderField = field.key
    control.dataset.builderType = field.type || 'text'
    return control
  }

  function renderBuilderDialogFields(fields) {
    els.builderDialogFields.replaceChildren()
    if (!fields.length) {
      const empty = document.createElement('p')
      empty.className = 'builder-dialog-empty'
      empty.textContent = t('builderNoFields')
      els.builderDialogFields.append(empty)
      return
    }
    for (const field of fields) {
      const wrapper = document.createElement('label')
      wrapper.className = 'builder-dialog-field'
      const title = document.createElement('span')
      title.textContent = builderLocalized(field.label)
      wrapper.append(title, builderFieldControl(field))
      els.builderDialogFields.append(wrapper)
    }
  }

  function openBuilderDialog(kind, id) {
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    const creating = kind === 'relation' && id == null
    const subject = kind === 'item'
      ? builderModel.itemById(doc, id)
      : creating
        ? null
        : builderModel.relationById(doc, id)
    if (!creating && !subject) return
    const derived = !creating && kind === 'relation' && subject.derived
    state.builderEdit = { kind, id }
    els.builderDialogTitle.textContent = t(
      creating ? 'builderNewRelation' : kind === 'item' ? 'builderNodeTitle' : 'builderEdgeTitle',
    )
    els.builderDialogHint.textContent = derived
      ? t('builderDerivedRelation')
      : creating
        ? t('builderSelectEntities')
      : kind === 'relation' && subject.visual
        ? t('builderVisualRelation')
        : kind === 'relation'
          ? t('builderLabelHint')
          : ''
    els.builderDialogHint.hidden = !els.builderDialogHint.textContent
    const fields = kind === 'item'
      ? builderModel.fieldsForItem(doc, subject)
      : builderModel.fieldsForRelation(doc, subject, creating)
    renderBuilderDialogFields(fields)
    els.builderDialogDelete.textContent = t(kind === 'item' ? 'builderDeleteNode' : 'builderDeleteEdge')
    els.builderDialogDelete.hidden = creating
    els.builderDialogDelete.disabled = derived || creating
    els.builderDialogSave.disabled = derived
    showModal(els.builderDialog)
    requestAnimationFrame(() => {
      const first = els.builderDialogFields.querySelector('input, textarea, select')
      first?.focus()
      if (first instanceof HTMLInputElement && first.type === 'text') first.select()
    })
  }

  function readBuilderDialogFields() {
    const fields = {}
    for (const control of els.builderDialogFields.querySelectorAll('[data-builder-field]')) {
      const key = control.getAttribute('data-builder-field')
      if (!key) continue
      if (control instanceof HTMLInputElement && control.type === 'checkbox') {
        fields[key] = control.checked
      } else if (control instanceof HTMLInputElement && control.type === 'number') {
        const value = Number(control.value)
        fields[key] = Number.isFinite(value) ? value : control.value
      } else {
        fields[key] = /** @type {HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement} */ (control).value
      }
    }
    return fields
  }

  function saveBuilderDialog() {
    const edit = state.builderEdit
    const doc = state.builderDoc
    if (!edit || !doc || !builderModel) return
    const fields = readBuilderDialogFields()
    if (edit.kind === 'relation') {
      const from = fields.from
      const to = fields.to
      const fromItem = builderModel.itemById(doc, from)
      const toItem = builderModel.itemById(doc, to)
      if (!fromItem || !toItem || fromItem.id === toItem.id
        || !builderModel.canConnectFrom(doc, fromItem) || !builderModel.canConnectFrom(doc, toItem)) {
        showToast(t('builderSelectEntities'))
        return
      }
      if (edit.id == null) {
        pushBuilderHistory()
        const relation = builderModel.addRelation(doc, builderModel.relationKindFor(doc), {
          ...fields,
          from: fromItem.id,
          to: toItem.id,
        })
        if (!relation) {
          state.builderUndo.pop()
          showToast(t('builderSelectEntities'))
          return
        }
        state.builderEdit = null
        state.selectedNodeId = null
        state.selectedEdgeId = relation.id
        els.builderDialog.close('save')
        syncBuilderSource()
        renderBuilder()
        return
      }
    }
    const patch = { fields }
    if (Object.prototype.hasOwnProperty.call(fields, 'label')) patch.label = fields.label
    if (edit.kind === 'relation' && Object.prototype.hasOwnProperty.call(fields, 'from')) patch.from = fields.from
    if (edit.kind === 'relation' && Object.prototype.hasOwnProperty.call(fields, 'to')) patch.to = fields.to
    pushBuilderHistory()
    const result = edit.kind === 'item'
      ? builderModel.updateItem(doc, edit.id, patch)
      : builderModel.updateRelation(doc, edit.id, patch)
    if (!result) {
      state.builderUndo.pop()
      showToast(t('builderSelectEntities'))
      return
    }
    state.builderEdit = null
    els.builderDialog.close('save')
    syncBuilderSource()
    renderBuilder()
  }

  function deleteBuilderDialogItem() {
    const edit = state.builderEdit
    if (!edit) return
    if (edit.kind === 'item') {
      state.selectedNodeId = edit.id
      state.selectedEdgeId = null
    } else {
      state.selectedEdgeId = edit.id
      state.selectedNodeId = null
    }
    state.builderEdit = null
    if (els.builderDialog.open) els.builderDialog.close('delete')
    deleteBuilderSelection()
  }

  function deleteBuilderSelection() {
    const doc = state.builderDoc
    if (!doc || !builderModel) return
    let removed = false
    if (state.selectedNodeId) {
      state.builderUndo.push(builderSnapshot())
      removed = builderModel.removeItem(doc, state.selectedNodeId)
      if (!removed) state.builderUndo.pop()
      state.selectedNodeId = null
      state.selectedEdgeId = null
    } else if (state.selectedEdgeId) {
      const relation = builderModel.relationById(doc, state.selectedEdgeId)
      if (relation && !relation.derived) {
        state.builderUndo.push(builderSnapshot())
        removed = builderModel.removeRelation(doc, relation.id)
        if (!removed) state.builderUndo.pop()
      }
      state.selectedEdgeId = null
    }
    if (!removed) {
      updateBuilderControls()
      return
    }
    state.builderRedo = []
    syncBuilderSource()
    renderBuilder()
  }

  function autoLayoutBuilder() {
    const doc = state.builderDoc
    if (!doc || !builderModel || isBuilderSvgCanvas(doc)) return
    pushBuilderHistory()
    builderModel.layout(doc)
    syncBuilderSource()
    renderBuilder()
  }

  function setViewMode(nextMode) {
    if (nextMode === 'builder') nextMode = 'visual'
    if (!['visual', 'source', 'diff'].includes(nextMode)) return
    if (state.mode === 'document' && nextMode === 'diff') return
    if (nextMode === 'visual' && state.mode === 'studio' && state.canvasMode === 'edit') {
      state.builderDoc = null
      if (!ensureBuilderDoc()) state.canvasMode = 'render'
    }
    if (nextMode !== 'visual') {
      state.annotationMode = false
      state.composerOpen = false
      setSelectedTargets([])
      state.activeAnnotationId = null
    }
    state.viewMode = nextMode
    state.selectedNodeId = null
    state.selectedEdgeId = null
    state.builderDrag = null
    state.builderConnect = null
    state.builderXyDrag = null
    state.builderXyClickBlocked = false
    if (nextMode !== 'visual') {
      state.builderEdit = null
      if (els.builderDialog.open) els.builderDialog.close()
    }
    updateViewModeUI()
    if (nextMode === 'visual') {
      if (state.builderActive) renderBuilder()
      else scheduleRender(0)
      renderAnnotations()
    } else if (nextMode === 'source') updateLineNumbers()
    if (nextMode === 'diff') refreshDiffState()
  }

  function setCanvasMode(mode) {
    if (state.mode !== 'studio' || resolvedViewMode() !== 'visual') return
    if (mode === 'edit') {
      if (!builderSupported()) {
        showToast(t('builderUnsupported'))
        return
      }
      state.canvasMode = 'edit'
      state.builderDoc = null
      ensureBuilderDoc()
      updateViewModeUI()
      renderBuilder()
      renderAnnotations()
      updateTypeBadge()
      return
    }
    if (mode !== 'render') return
    state.canvasMode = 'render'
    state.builderConnect = null
    state.builderDrag = null
    state.builderXyDrag = null
    state.builderXyClickBlocked = false
    updateViewModeUI()
    scheduleRender(0)
    renderAnnotations()
  }

  function extractMermaidNodeId(domId, diagramId) {
    if (!domId) return null
    const normalized =
      diagramId && domId.startsWith(`${diagramId}-`) ? domId.slice(diagramId.length + 1) : domId
    const flowchart = /(?:^|-)flowchart-(.+)-\d+$/.exec(normalized)
    if (flowchart?.[1]) return flowchart[1]
    const classId = /(?:^|-)classId-(.+)-\d+$/.exec(normalized)
    if (classId?.[1]) return classId[1]
    const stateId = /(?:^|-)state-(.+)-\d+$/.exec(normalized)
    if (stateId?.[1]) return stateId[1]
    const entityId = /(?:^|-)entity-(.+)-\d+$/.exec(normalized)
    if (entityId?.[1]) return entityId[1]
    return normalized
  }

  function stampMermaidTargets(svg) {
    const index = new Map()
    const diagramId = svg.getAttribute('id') ?? ''
    const register = (element, rawId, rawLabel = '') => {
      const id = String(rawId ?? '').trim().replace(/^@+/, '')
      if (!id || index.has(id)) return
      const label = String(rawLabel || element.textContent || id).replace(/\s+/g, ' ').trim().slice(0, 120)
      element.setAttribute('data-mermaid-target-id', id)
      element.setAttribute('data-mermaid-target-label', label)
      element.classList.add('mermaid-target')
      index.set(id, element)
    }

    for (const element of svg.querySelectorAll(
      'g.node[data-id], g.node[id], g.statediagram-state[data-id], g.statediagram-state[id], g[id*="entity-"], g.cluster[data-id], g.cluster[id], g.statediagram-cluster[data-id], g.statediagram-cluster[id]',
    )) {
      const id = element.getAttribute('data-id') || extractMermaidNodeId(element.getAttribute('id') ?? '', diagramId)
      if (id) register(element, id)
    }
    for (const element of svg.querySelectorAll('g.actor-top[data-id]')) {
      register(element, element.getAttribute('data-id') ?? '')
    }
    for (const element of svg.querySelectorAll('g.participant[data-id], g[data-et="participant"][data-id]')) {
      if (index.has(element.getAttribute('data-id') ?? '')) continue
      register(element, element.getAttribute('data-id') ?? '', element.textContent ?? '')
    }
    for (const element of svg.querySelectorAll('rect.actor-top[name]')) {
      const parent = element.parentElement
      register(parent?.tagName.toLowerCase() === 'g' ? parent : element, element.getAttribute('name') ?? '')
    }
    let step = 0
    for (const element of svg.querySelectorAll('text.messageText')) {
      step += 1
      element.setAttribute('data-mermaid-sequence-step', String(step))
      register(element, `#${step}`, element.textContent ?? '')
    }
    state.targetIndex = index
    return index
  }

  function resolveTargetElement(token) {
    let clean = String(token ?? '').trim().replace(/^@+/, '')
    if (!clean) return null
    const step = /^(?:#|step:?)\s*(\d+)$/i.exec(clean)
    if (step) clean = `#${step[1]}`
    const exact = state.targetIndex.get(clean)
    if (exact) return exact
    const lower = clean.toLowerCase()
    for (const [id, element] of state.targetIndex) {
      if (id.toLowerCase() === lower) return element
    }
    if (lower.length < 2) return null
    let best = null
    let bestLength = Infinity
    for (const [id, element] of state.targetIndex) {
      const label = String(element.getAttribute('data-mermaid-target-label') || id).toLowerCase()
      if (label === lower) return element
      if (label.includes(lower) && label.length < bestLength) {
        best = element
        bestLength = label.length
      }
    }
    return best
  }

  function unionRects(rects) {
    if (!rects.length) return null
    let left = Infinity
    let top = Infinity
    let right = -Infinity
    let bottom = -Infinity
    for (const rect of rects) {
      left = Math.min(left, rect.left)
      top = Math.min(top, rect.top)
      right = Math.max(right, rect.right)
      bottom = Math.max(bottom, rect.bottom)
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top }
  }

  function rawRectForTarget(token) {
    const element = resolveTargetElement(token)
    if (!element) return null
    const rect = element.getBoundingClientRect()
    if (!rect.width && !rect.height) return null
    const raws = [rect]
    if (/^#\d+$/.test(token)) {
      const step = Number(token.slice(1)) - 1
      const svg = els.preview.querySelector('svg')
      const line = svg?.querySelectorAll('.messageLine0, .messageLine1')[step]
      if (line) {
        const lineRect = line.getBoundingClientRect()
        if (lineRect.width || lineRect.height) raws.push(lineRect)
      }
    }
    return unionRects(raws)
  }

  function targetBoxForTokens(tokens) {
    const raws = expandTargetTokens(tokens).map(rawRectForTarget).filter(Boolean)
    const raw = unionRects(raws)
    if (!raw) return null
    const frame = els.previewFrame.getBoundingClientRect()
    if (!frame.width || !frame.height) return null
    const padding = 5
    const left = clamp((raw.left - padding - frame.left) / frame.width, 0, 1)
    const top = clamp((raw.top - padding - frame.top) / frame.height, 0, 1)
    const right = clamp((raw.right + padding - frame.left) / frame.width, 0, 1)
    const bottom = clamp((raw.bottom + padding - frame.top) / frame.height, 0, 1)
    return {
      left,
      top,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
      centerX: (left + right) / 2,
      centerY: (top + bottom) / 2,
    }
  }

  function targetBoxForToken(token) {
    return targetBoxForTokens([token])
  }

  function renderAnnotations() {
    if (!els.annotationLayer || !els.builderAnnotationLayer) return
    const builder = state.builderActive
    const layer = builder ? els.builderAnnotationLayer : els.annotationLayer
    const inactiveLayer = builder ? els.annotationLayer : els.builderAnnotationLayer
    inactiveLayer.replaceChildren()
    inactiveLayer.hidden = true
    layer.replaceChildren()
    const active =
      state.mode === 'studio' &&
      resolvedViewMode() === 'visual' &&
      (builder ? Boolean(state.builderDoc) : Boolean(els.preview.querySelector('svg')))
    if (!active) {
      layer.hidden = true
      renderAnnotationPanel()
      updateAnnotationButton()
      return
    }

    const frameRect = els.previewFrame.getBoundingClientRect()
    if (!builder && frameRect.width && frameRect.height) {
      renderVisualLinkOverlay()
      for (const link of els.preview.querySelectorAll('a[data-mermaid-nav-href]')) {
        const href = link.getAttribute('data-mermaid-nav-href') ?? ''
        const rect = link.getBoundingClientRect()
        if (!href || (!rect.width && !rect.height)) continue
        const badge = document.createElement('button')
        badge.type = 'button'
        badge.className = 'navigation-badge'
        badge.dataset.mermaidNavHref = href
        badge.textContent = '↗'
        badge.title = t('linkTitle', { href })
        badge.setAttribute('aria-label', badge.title)
        badge.style.left = `${clamp((rect.right - frameRect.left - 2) / frameRect.width, 0, 1) * 100}%`
        badge.style.top = `${clamp((rect.bottom - frameRect.top - 2) / frameRect.height, 0, 1) * 100}%`
        layer.append(badge)
      }
    }

    const boxForTokens = builder ? builderBoxForTokens : targetBoxForTokens
    for (const target of state.selectedTargets) {
      const box = boxForTokens([target])
      if (!box) continue
      const selection = document.createElement('div')
      selection.className = 'target-selection-box'
      selection.style.left = `${box.left * 100}%`
      selection.style.top = `${box.top * 100}%`
      selection.style.width = `${box.width * 100}%`
      selection.style.height = `${box.height * 100}%`
      layer.append(selection)
    }

    const showResolved = state.annotationFilter === 'all' || state.annotationMode
    state.annotations.forEach((note, index) => {
      if (note.status === 'resolved' && !showResolved) return
      const box = note.targets.length ? boxForTokens(note.targets) : null
      if (box) {
        const region = document.createElement('div')
        region.className = `annotation-region${note.status === 'resolved' ? ' is-resolved' : ''}`
        region.dataset.kind = note.kind
        region.dataset.id = note.id
        region.style.left = `${box.left * 100}%`
        region.style.top = `${box.top * 100}%`
        region.style.width = `${box.width * 100}%`
        region.style.height = `${box.height * 100}%`
        layer.append(region)
      }

      const pin = document.createElement('button')
      pin.type = 'button'
      pin.className = `annotation-pin${note.status === 'resolved' ? ' is-resolved' : ''}`
      pin.dataset.kind = note.kind
      pin.dataset.id = note.id
      pin.style.left = `${(box ? box.left + box.width : clamp(note.x, 0, 1)) * 100}%`
      pin.style.top = `${(box ? box.top : clamp(note.y, 0, 1)) * 100}%`
      pin.title = note.text
      pin.setAttribute('aria-label', `${t('annotationAria')} ${index + 1}: ${note.text}`)

      const number = document.createElement('span')
      number.className = 'annotation-number'
      number.textContent = `#${index + 1}`
      pin.append(number)
      if (note.replies.length) {
        const replies = document.createElement('span')
        replies.className = 'annotation-reply-count'
        replies.textContent = String(note.replies.length)
        pin.append(replies)
      }
      const card = document.createElement('span')
      card.className = 'annotation-card'
      card.textContent = note.text
      pin.append(card)
      pin.addEventListener('click', (event) => {
        event.stopPropagation()
        openAnnotationPopover(note.id, pin)
      })
      layer.append(pin)
    })
    layer.hidden = !layer.childElementCount
    renderAnnotationPanel()
    updateAnnotationButton()
    renderAnnotationPopover()
  }

  function renderVisualLinkOverlay() {
    const layer = els.annotationLayer
    layer.querySelectorAll('svg.visual-links').forEach((node) => node.remove())
    const doc = state.builderDoc
    if (!doc || !builderModel || state.mode !== 'studio' || resolvedViewMode() !== 'visual') return
    const visual = doc.relations.filter((relation) => relation.visual)
    if (!visual.length) return
    const frameRect = els.previewFrame.getBoundingClientRect()
    if (!frameRect.width || !frameRect.height) return
    const boxForToken = (token) => {
      const exact = targetBoxForTokens([token])
      if (exact) return exact
      const clean = String(token ?? '').replace(/\s+/g, ' ').trim()
      if (clean.length < 2) return null
      const texts = [...els.preview.querySelectorAll('svg text, svg tspan')]
      let best = null
      let bestLength = Infinity
      for (const text of texts) {
        const content = String(text.textContent ?? '').replace(/\s+/g, ' ').trim()
        if (!content.includes(clean) || content.length >= bestLength) continue
        best = text
        bestLength = content.length
      }
      const rect = best?.getBoundingClientRect()
      if (!rect || (!rect.width && !rect.height)) return null
      const padding = 5
      const left = clamp((rect.left - padding - frameRect.left) / frameRect.width, 0, 1)
      const top = clamp((rect.top - padding - frameRect.top) / frameRect.height, 0, 1)
      const right = clamp((rect.right + padding - frameRect.left) / frameRect.width, 0, 1)
      const bottom = clamp((rect.bottom + padding - frameRect.top) / frameRect.height, 0, 1)
      return {
        left,
        top,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
      }
    }
    const namespace = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(namespace, 'svg')
    svg.setAttribute('class', 'visual-links')
    let drawn = 0
    for (const relation of visual) {
      const fromItem = builderModel.itemById(doc, relation.from)
      const toItem = builderModel.itemById(doc, relation.to)
      if (!fromItem || !toItem) continue
      const fromBox = boxForToken(annotationTokenForBuilderItem(fromItem, doc))
      const toBox = boxForToken(annotationTokenForBuilderItem(toItem, doc))
      if (!fromBox || !toBox) continue
      const x1 = (fromBox.left + fromBox.width / 2) * frameRect.width
      const y1 = (fromBox.top + fromBox.height / 2) * frameRect.height
      const x2 = (toBox.left + toBox.width / 2) * frameRect.width
      const y2 = (toBox.top + toBox.height / 2) * frameRect.height
      const line = document.createElementNS(namespace, 'line')
      line.setAttribute('x1', String(x1))
      line.setAttribute('y1', String(y1))
      line.setAttribute('x2', String(x2))
      line.setAttribute('y2', String(y2))
      line.setAttribute('class', 'visual-link-line')
      svg.append(line)
      if (relation.label) {
        const text = document.createElementNS(namespace, 'text')
        text.setAttribute('x', String((x1 + x2) / 2))
        text.setAttribute('y', String((y1 + y2) / 2 - 8))
        text.setAttribute('class', 'visual-link-label')
        text.textContent = relation.label
        svg.append(text)
      }
      drawn += 1
    }
    if (drawn) layer.append(svg)
  }

  function annotationSummary() {
    return state.annotations
      .map((note, index) => {
        const targets = note.targets.length ? ` @${note.targets.join(' @')}` : ''
        const status = note.status === 'resolved' ? `[${t('resolved')}]` : `[${t('openNote')}]`
        const lines = [`#${index + 1} ${status} [${kindLabel(note.kind)}]${targets}`, note.text]
        for (const reply of note.replies) lines.push(`  ↳ ${authorLabel(reply.author)}: ${reply.text}`)
        return lines.join('\n')
      })
      .join('\n\n')
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    }
  }

  function renderAnnotationPanel() {
    if (!els.annotationList) return
    els.annotationList.replaceChildren()
    const openCount = state.annotations.filter((note) => note.status !== 'resolved').length
    const resolvedCount = state.annotations.length - openCount
    els.annotationFilterOpen.setAttribute('aria-pressed', String(state.annotationFilter === 'open'))
    els.annotationFilterAll.setAttribute('aria-pressed', String(state.annotationFilter === 'all'))
    els.annotationClearResolved.disabled = resolvedCount === 0
    els.annotationCopySummary.disabled = state.annotations.length === 0
    const visible =
      state.annotationFilter === 'open'
        ? state.annotations.filter((note) => note.status !== 'resolved')
        : state.annotations
    if (visible.length === 0) {
      const empty = document.createElement('p')
      empty.className = 'annotation-empty'
      empty.textContent = t('annotationPanelEmpty')
      els.annotationList.append(empty)
      return
    }
    for (const note of visible) {
      const index = state.annotations.indexOf(note)
      const item = document.createElement('article')
      item.className = `annotation-item${note.status === 'resolved' ? ' is-resolved' : ''}`
      item.dataset.id = note.id
      item.dataset.kind = note.kind

      const head = document.createElement('div')
      head.className = 'annotation-item-head'
      const number = document.createElement('span')
      number.className = 'annotation-item-number'
      number.textContent = `#${index + 1}`
      const kind = document.createElement('span')
      kind.className = 'kind-pill compact'
      kind.dataset.kind = note.kind
      kind.textContent = kindLabel(note.kind)
      const author = document.createElement('span')
      author.className = 'annotation-author'
      author.textContent = authorLabel(note.author)
      head.append(number, kind, author)
      if (note.targets.length) {
        for (const target of note.targets) {
          const chip = document.createElement('span')
          chip.className = 'annotation-target-chip'
          chip.textContent = `@${target}`
          head.append(chip)
        }
      } else {
        const chip = document.createElement('span')
        chip.className = 'annotation-target-chip'
        chip.textContent = `@${t('annotationWholeDiagram')}`
        head.append(chip)
      }
      if (note.replies.length) {
        const replies = document.createElement('span')
        replies.className = 'annotation-reply-summary'
        replies.textContent = t('repliesCount', { count: note.replies.length })
        head.append(replies)
      }

      const message = document.createElement('div')
      message.className = 'annotation-item-message'
      message.textContent = note.text
      item.append(head, message)

      if (note.replies.length) {
        const replyList = document.createElement('div')
        replyList.className = 'reply-list'
        for (const reply of note.replies) {
          replyList.append(createReplyElement(reply))
        }
        item.append(replyList)
      }

      const actions = document.createElement('div')
      actions.className = 'annotation-item-actions'
      actions.addEventListener('click', (event) => event.stopPropagation())
      const replyButton = document.createElement('button')
      replyButton.type = 'button'
      replyButton.className = 'button small'
      replyButton.textContent = t('reply')
      replyButton.addEventListener('click', () => {
        focusAnnotation(note.id, true)
        requestAnimationFrame(() => els.annotationReplyInput.focus())
      })
      const editButton = document.createElement('button')
      editButton.type = 'button'
      editButton.className = 'button small'
      editButton.textContent = t('edit')
      editButton.addEventListener('click', () => openAnnotationDialog(note.id))
      const statusButton = document.createElement('button')
      statusButton.type = 'button'
      statusButton.className = 'button small'
      statusButton.textContent = note.status === 'resolved' ? t('reopen') : t('resolve')
      statusButton.addEventListener('click', () => toggleAnnotationStatus(note.id))
      const deleteButton = document.createElement('button')
      deleteButton.type = 'button'
      deleteButton.className = 'button small danger'
      deleteButton.textContent = t('delete')
      deleteButton.addEventListener('click', () => deleteAnnotation(note.id))
      actions.append(replyButton, editButton, statusButton, deleteButton)
      item.append(actions)
      item.addEventListener('click', () => focusAnnotation(note.id, true))
      els.annotationList.append(item)
    }
  }

  function createReplyElement(reply) {
    const item = document.createElement('div')
    item.className = 'reply-item'
    const author = document.createElement('span')
    author.className = 'annotation-author'
    author.textContent = authorLabel(reply.author)
    const text = document.createElement('span')
    text.className = 'reply-text'
    text.textContent = reply.text
    item.append(author, text)
    return item
  }

  function positionAnnotationPopover(anchor) {
    const pane = els.annotationPopover.parentElement?.getBoundingClientRect()
    if (!pane) return
    const width = Math.min(380, Math.max(280, pane.width - 24))
    if (!anchor) {
      els.annotationPopover.style.left = `${Math.max(12, (pane.width - width) / 2)}px`
      els.annotationPopover.style.top = '48px'
      els.annotationPopover.style.width = `${width}px`
      return
    }
    const rect = anchor.getBoundingClientRect()
    const left = clamp(rect.right - pane.left - width + 18, 12, Math.max(12, pane.width - width - 12))
    const top = clamp(rect.bottom - pane.top + 8, 46, Math.max(46, pane.height - 310))
    els.annotationPopover.style.left = `${left}px`
    els.annotationPopover.style.top = `${top}px`
    els.annotationPopover.style.width = `${width}px`
  }

  function focusAnnotation(id, openPopover = true) {
    const pin = [...els.annotationLayer.querySelectorAll('.annotation-pin')].find(
      (item) => item.dataset.id === id,
    )
    pin?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
    if (openPopover) {
      requestAnimationFrame(() => openAnnotationPopover(id, pin))
    }
  }

  function openAnnotationPopover(id, anchor = null) {
    const note = state.annotations.find((item) => item.id === id)
    if (!note) return
    if (resolvedViewMode() !== 'visual') setViewMode('visual')
    state.activeAnnotationId = id
    state.replyDraft = ''
    renderAnnotationPopover()
    positionAnnotationPopover(anchor)
  }

  function closeAnnotationPopover() {
    state.activeAnnotationId = null
    state.replyDraft = ''
    els.annotationPopover.hidden = true
  }

  function renderAnnotationPopover() {
    if (!els.annotationPopover) return
    const note = state.annotations.find((item) => item.id === state.activeAnnotationId)
    if (!note || resolvedViewMode() !== 'visual') {
      els.annotationPopover.hidden = true
      return
    }
    els.annotationPopover.hidden = false
    els.annotationPopoverMeta.replaceChildren()
    const kind = document.createElement('span')
    kind.className = 'kind-pill compact'
    kind.dataset.kind = note.kind
    kind.textContent = kindLabel(note.kind)
    const author = document.createElement('span')
    author.className = 'annotation-author'
    author.textContent = authorLabel(note.author)
    els.annotationPopoverMeta.append(kind, author)
    if (note.targets.length) {
      for (const target of note.targets) {
        const chip = document.createElement('span')
        chip.className = 'annotation-target-chip'
        chip.textContent = `@${target}`
        els.annotationPopoverMeta.append(chip)
      }
    } else {
      const chip = document.createElement('span')
      chip.className = 'annotation-target-chip'
      chip.textContent = `@${t('annotationWholeDiagram')}`
      els.annotationPopoverMeta.append(chip)
    }
    els.annotationPopoverMessage.textContent = note.text
    els.annotationPopoverReplies.replaceChildren()
    for (const reply of note.replies) {
      els.annotationPopoverReplies.append(createReplyElement(reply))
    }
    els.annotationPopoverReplies.hidden = note.replies.length === 0
    els.annotationReplyInput.value = state.replyDraft
    els.annotationReplySend.disabled = !state.replyDraft.trim()
    els.annotationPopoverResolve.textContent = note.status === 'resolved' ? t('reopen') : t('resolve')
  }

  function addAnnotationReply() {
    const note = state.annotations.find((item) => item.id === state.activeAnnotationId)
    const text = state.replyDraft.replace(/\s+/g, ' ').trim().slice(0, 500)
    if (!note || !text) return
    const changed = commitReviewMutation({
      operation: 'reply',
      annotationId: note.id,
      input: { author: state.reviewAuthor, message: text },
    })
    if (!changed) return
    state.replyDraft = ''
    requestAnimationFrame(() => els.annotationReplyInput.focus())
  }

  function toggleAnnotationStatus(id) {
    const note = state.annotations.find((item) => item.id === id)
    if (!note) return
    commitReviewMutation({
      operation: 'set-status',
      annotationId: id,
      status: note.status === 'resolved' ? 'open' : 'resolved',
    })
  }

  function deleteAnnotation(id) {
    if (!commitReviewMutation({ operation: 'delete', annotationId: id })) return
    if (state.activeAnnotationId === id) closeAnnotationPopover()
  }

  function updateSelectionBar() {
    if (!els.selectionBar) return
    const visible =
      state.mode === 'studio' &&
      resolvedViewMode() === 'visual' &&
      state.selectedTargets.length > 0 &&
      !state.annotationMode
    els.selectionBar.hidden = !visible
    els.selectionChips.replaceChildren()
    if (!visible) return
    for (const target of state.selectedTargets) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'selection-chip'
      button.textContent = `@${target} ×`
      button.addEventListener('click', () => {
        setSelectedTargets(state.selectedTargets.filter((item) => item !== target))
        updateSelectionBar()
        renderAnnotations()
      })
      els.selectionChips.append(button)
    }
  }

  function updateAnnotationComposer() {
    if (!els.annotationComposer) return
    const visible =
      state.mode === 'studio' &&
      resolvedViewMode() === 'visual' &&
      state.annotationMode &&
      state.composerOpen
    els.annotationComposer.hidden = !visible
    if (!visible) return
    renderComposerKinds()
    els.composerTargetLabel.textContent = state.selectedTargets.length
      ? `${t('selectedTargets')}:`
      : t('composerTargetsHint')
    els.composerTargetChips.replaceChildren()
    if (!state.selectedTargets.length) {
      const chip = document.createElement('span')
      chip.className = 'composer-target-chip is-whole'
      chip.textContent = `@${t('annotationWholeDiagram')}`
      els.composerTargetChips.append(chip)
    } else {
      for (const target of state.selectedTargets) {
        const chip = document.createElement('button')
        chip.type = 'button'
        chip.className = 'composer-target-chip'
        chip.textContent = `@${target} ×`
        chip.addEventListener('click', (event) => {
          event.stopPropagation()
          setSelectedTargets(state.selectedTargets.filter((item) => item !== target))
          updateAnnotationComposer()
          renderAnnotations()
        })
        els.composerTargetChips.append(chip)
      }
    }
    els.composerSave.disabled = !els.composerInput.value.trim()
  }

  function setAnnotationMode(active) {
    if (state.mode !== 'studio') return
    if (active && resolvedViewMode() !== 'visual') setViewMode('visual')
    state.annotationMode = active
    state.composerOpen = active
    if (active) {
      state.annotationPanelOpen = true
      state.activeAnnotationId = null
      state.draftPosition = null
    } else {
      setSelectedTargets([])
      state.draftPosition = null
      els.composerInput.value = ''
    }
    updateAnnotationButton()
    updateAnnotationComposer()
    updateSelectionBar()
    renderAnnotations()
    renderVisualDiff()
    if (active) requestAnimationFrame(() => els.composerInput.focus())
  }

  function saveComposerAnnotation() {
    const text = els.composerInput.value.replace(/\s+/g, ' ').trim().slice(0, 500)
    if (!text) {
      showToast(t('annotationEmpty'), 'danger')
      els.composerInput.focus()
      return
    }
    const targets = [...state.selectedTargets]
    const box = targets.length ? targetBoxForTokens(targets) : null
    const noteId = nextAnnotationId()
    const position = state.draftPosition ?? (box ? { x: box.centerX, y: box.centerY } : null)
    commitReviewMutation({
      operation: 'add',
      input: {
        id: noteId,
        author: state.reviewAuthor,
        kind: state.draftKind,
        targets,
        message: text,
      },
    }, {
      positionFor: (note) => note.id === noteId && position ? position : null,
    })
    state.annotationMode = false
    state.composerOpen = false
    setSelectedTargets([])
    state.draftPosition = null
    els.composerInput.value = ''
    updateAnnotationButton()
    updateAnnotationComposer()
    updateSelectionBar()
  }

  function openAnnotationDialog(id) {
    const note = state.annotations.find((item) => item.id === id)
    if (!note) return
    state.editingAnnotationId = id
    state.annotationIsNew = false
    state.annotationEditKind = note.kind
    state.annotationOriginal = { text: note.text, kind: note.kind, color: note.color }
    els.annotationDialogTitle.textContent = t('annotationTitle')
    els.annotationDialogHint.textContent = t('annotationDialogHint')
    els.annotationInput.value = note.text
    els.annotationInput.placeholder = t('annotationPlaceholder')
    els.annotationTargetsPreview.textContent = t('annotationTargetsPreview', {
      targets: annotationTargetsText(note),
    })
    renderAnnotationKindOptions()
    showModal(els.annotationDialog)
    requestAnimationFrame(() => els.annotationInput.focus())
  }

  function closeAnnotationDialog(action) {
    const id = state.editingAnnotationId
    const note = id ? state.annotations.find((item) => item.id === id) : null
    if (!note) {
      if (els.annotationDialog.open) els.annotationDialog.close()
      state.editingAnnotationId = null
      return
    }
    if (action === 'save') {
      const text = els.annotationInput.value.replace(/\s+/g, ' ').trim().slice(0, 500)
      if (!text) {
        showToast(t('annotationEmpty'), 'danger')
        els.annotationInput.focus()
        return
      }
      const author = note.author
      const targets = [...note.targets]
      commitReviewMutation({ operation: 'delete', annotationId: id })
      commitReviewMutation({
        operation: 'add',
        input: { id, author, kind: state.annotationEditKind, targets, message: text },
      })
    } else if (action === 'delete') {
      commitReviewMutation({ operation: 'delete', annotationId: id })
      if (state.activeAnnotationId === id) closeAnnotationPopover()
    } else if (state.annotationOriginal) {
      note.text = state.annotationOriginal.text
      note.kind = state.annotationOriginal.kind
      note.color = state.annotationOriginal.color
    }
    if (els.annotationDialog.open) els.annotationDialog.close(action)
    state.editingAnnotationId = null
    state.annotationOriginal = null
    state.annotationIsNew = false
    updateAnnotationButton()
  }

  function clearResolvedAnnotations() {
    if (!commitReviewMutation({ operation: 'clear-resolved' })) return
    if (state.activeAnnotationId && !state.annotations.some((note) => note.id === state.activeAnnotationId)) {
      closeAnnotationPopover()
    }
  }

  function toggleTargetSelection(target, additive = false) {
    if (!target) return
    if (state.annotationMode || additive) {
      state.draftPosition = null
      const path = currentDiagramPath()
      const result = state.selectionContext.toggleNode(path, target)
      if (result.limited) showToast(t('selectionLimit', { count: Review.MAX_SELECTION_ITEMS }), 'danger')
      syncSelectionForCurrentDiagram()
    } else {
      setSelectedTargets([target])
    }
    updateSelectionBar()
    updateAnnotationComposer()
    renderAnnotations()
    renderDiscussion()
  }

  function resetTransientState() {
    state.builderActive = false
    state.canvasMode = 'render'
    state.builderDoc = null
    state.builderUndo = []
    state.builderRedo = []
    state.builderZoom = 1
    state.selectedNodeId = null
    state.selectedEdgeId = null
    state.builderDrag = null
    state.builderConnect = null
    state.builderXyDrag = null
    state.builderXyClickBlocked = false
    state.builderEdit = null
    state.panDrag = null
    state.selectedTargets = []
    state.targetIndex = new Map()
    state.activeAnnotationId = null
    state.annotationFilter = 'open'
    state.replyDraft = ''
    state.draftPosition = null
    state.annotationMode = false
    state.annotationPanelOpen = false
    state.composerOpen = false
    state.editingAnnotationId = null
    state.annotationOriginal = null
    state.annotationIsNew = false
    state.workspaceContentDirty = false
    state.showDiffOverlay = true
    state.diff = null
    clearTimeout(state.diffTimer)
    els.annotationPopover.hidden = true
    els.annotationComposer.hidden = true
    els.selectionBar.hidden = true
    closeTransientDialogs()
  }

  function hydrateDiagram(diagram, keepNavigation = false) {
    resetTransientState()
    if (!keepNavigation) {
      state.navHistory = []
      state.navIndex = -1
      state.pendingNavigation = null
      updateNavHistoryButtons()
    }
    state.viewMode = 'visual'
    const annotations = Array.isArray(diagram.annotations)
      ? diagram.annotations
          .map((note, index) => normalizeAnnotation(note, index))
          .filter((note) => note.text)
      : []
    state.diagram = {
      ...diagram,
      graph: diagram.graph
        ? {
            nodes: Array.isArray(diagram.graph.nodes) ? diagram.graph.nodes.map((node) => ({ ...node })) : [],
            edges: Array.isArray(diagram.graph.edges) ? diagram.graph.edges.map((edge) => ({ ...edge })) : [],
          }
        : null,
      annotations,
    }
    state.graph = state.diagram.graph
    state.annotations = state.diagram.annotations
    state.baselineSource = state.diagram.source
    state.diff = computeDiffState(state.baselineSource, state.diagram.source)
    state.annotationPanelOpen = state.annotations.length > 0
    state.document = null
    state.dirty = false
    state.saving = false
    state.workspaceDirty = false
    state.workspaceContentDirty = false
    state.workspaceOpenPath = ''
    state.workspaceSavedPath = ''
    state.workspaceError = ''
    state.workspaceBusy = null
    state.shouldFit = true
    state.zoom = 1
    state.revision = 0
    state.mode = 'studio'
    syncSelectionForCurrentDiagram()
    const detected = builderModel?.detectType(state.diagram.source)
    state.canvasMode = detected && builderModel.palette(detected).length ? 'edit' : 'render'
    els.importButton.disabled = false
    els.title.value = state.diagram.title
    els.source.value = state.diagram.source
    els.annotationLayer.replaceChildren()
    els.annotationLayer.hidden = true
    els.diffLayer.replaceChildren()
    els.diffLayer.hidden = true
    updateLineNumbers()
    renderLibrary()
    updateDocumentMeta()
    if (state.canvasMode === 'edit') renderBuilder()
    updateWorkspaceStatus()
    scheduleRender(0)
  }

  function hydrateDocument(document) {
    resetTransientState()
    state.viewMode = 'visual'
    state.navHistory = []
    state.navIndex = -1
    state.pendingNavigation = null
    updateNavHistoryButtons()
    state.document = { ...document }
    state.diagram = null
    state.graph = null
    state.annotations = []
    state.baselineSource = ''
    state.diff = null
    state.dirty = false
    state.saving = false
    state.workspaceBusy = null
    state.shouldFit = true
    state.zoom = 1
    state.mode = 'document'
    els.title.value = state.document.title
    els.source.value = state.document.source
    els.annotationLayer.replaceChildren()
    els.annotationLayer.hidden = true
    updateLineNumbers()
    updateDocumentMeta()
    updateWorkspaceStatus()
    scheduleRender(0)
  }

  function applyLibraryMessage(message) {
    state.library = Array.isArray(message.items) ? message.items : []
    state.activeId = message.activeId || null
    if (message.workspace) applyWorkspace(message.workspace)
    if (message.activeDiagram) {
      hydrateDiagram(message.activeDiagram)
    } else {
      resetTransientState()
      state.mode = 'studio'
      renderLibrary()
      updateDocumentMeta()
    }
  }

  function handleMessage(message) {
    if (!message || typeof message !== 'object') return
    switch (message.type) {
      case 'library':
        applyLibraryMessage(message)
        break
      case 'workspace':
        applyWorkspace(message.workspace)
        break
      case 'library-changed':
        state.library = Array.isArray(message.items) ? message.items : state.library
        if (message.activeId && (!state.diagram || !state.library.some((item) => item.id === state.diagram.id))) {
          state.activeId = message.activeId
        }
        renderLibrary()
        break
      case 'diagram':
        if (!message.diagram) break
        state.activeId = message.diagram.id
        hydrateDiagram(message.diagram)
        break
      case 'document':
        hydrateDocument(message)
        break
      case 'saved':
        if (state.mode === 'studio' && state.diagram && message.id === state.diagram.id) {
          if (Number(message.revision) === state.revision) {
            state.saving = false
            state.dirty = false
            state.diagram.updatedAt = Number(message.updatedAt) || state.diagram.updatedAt
            const item = state.library.find((one) => one.id === state.diagram.id)
            if (item) {
              item.title = state.diagram.title
              item.updatedAt = state.diagram.updatedAt
            }
            renderLibrary()
          }
          updateSaveState()
        }
        break
      case 'workspaceSaved':
        state.workspaceBusy = null
        state.workspaceDirty = false
        state.workspaceContentDirty = false
        state.workspaceError = ''
        state.workspaceKey = message.workspace || state.workspaceKey
        state.fileName = message.fileName || message.path || state.fileName
        state.workspaceOpenPath = message.path || state.fileName
        state.workspaceSavedPath = message.path || state.fileName
        els.fileNameInput.value = state.fileName
        renderWorkspace()
        updateWorkspaceStatus()
        if (state.pendingNavigation) {
          performWorkspaceNavigation(state.pendingNavigation)
          break
        }
        showToast(t('savedWorkspace', { path: state.workspaceSavedPath }))
        break
      case 'workspaceConflict':
        state.workspaceBusy = null
        updateWorkspaceStatus()
        askOverwrite(message)
        break
      case 'workspaceOpened':
        {
        const previous =
          state.workspaceOpenPath && state.workspaceKey
            ? { workspace: state.workspaceKey, path: state.workspaceOpenPath }
            : null
        const openedPath = message.path || message.fileName || state.fileName
        const pendingNavigation = state.pendingNavigation
        if (pendingNavigation && pendingNavigation.path === openedPath) {
          if (pendingNavigation.push && previous) {
            state.navHistory = state.navHistory.slice(0, state.navIndex + 1)
            state.navHistory.push({ workspace: message.workspace, path: openedPath })
            state.navIndex = state.navHistory.length - 1
          } else if (typeof pendingNavigation.targetIndex === 'number') {
            state.navIndex = pendingNavigation.targetIndex
          }
        } else {
          state.navHistory = [{ workspace: message.workspace, path: openedPath }]
          state.navIndex = 0
        }
        state.pendingNavigation = null
        if (message.workspaceState) applyWorkspace(message.workspaceState)
        state.workspaceBusy = null
        state.workspaceError = ''
        state.workspaceKey = message.workspace || state.workspaceKey
        state.fileName = message.fileName || message.path || state.fileName
        els.fileNameInput.value = state.fileName
        hydrateDiagram({
          id: state.diagram?.id,
          title: message.title || state.fileName,
          source: message.source || '',
          graph: message.graph ?? null,
          annotations: message.annotations ?? [],
          updatedAt: Date.now(),
        }, true)
        state.workspaceSavedPath = message.path || state.fileName
        state.workspaceOpenPath = message.path || state.fileName
        state.workspaceDirty = false
        state.workspaceContentDirty = false
        syncSelectionForCurrentDiagram()
        renderWorkspace()
        updateWorkspaceStatus()
        renderEvolution()
        renderDiscussion()
        updateNavHistoryButtons()
        saveNow()
        showToast(t('openedWorkspace', { path: state.workspaceSavedPath }))
        break
        }
      case 'workspaceError':
        state.workspaceBusy = null
        state.proposalBusy = false
        state.proposalCreating = false
        state.pendingNavigation = null
        pendingNavigationConfirmation = false
        state.workspaceError = String(message.text ?? t('workspaceError'))
        updateWorkspaceStatus()
        updateNavHistoryButtons()
        showToast(state.workspaceError, 'danger')
        break
      case 'created':
      case 'imported':
        state.library = Array.isArray(message.items) ? message.items : state.library
        state.activeId = message.activeId || message.diagram?.id || state.activeId
        if (message.diagram) {
          hydrateDiagram(message.diagram)
          showToast(message.type === 'imported' ? t('imported') : t('created'))
          send({ type: 'workspace' })
        }
        break
      case 'deleted':
        state.library = Array.isArray(message.items) ? message.items : []
        state.activeId = message.activeId || null
        renderLibrary()
        if (message.activeDiagram && (!state.diagram || message.id === state.diagram.id)) {
          hydrateDiagram(message.activeDiagram)
        }
        showToast(t('deleted'))
        break
      case 'proposals':
      case 'proposalSaved': {
        const creating = state.proposalCreating
        state.proposalCreating = false
        const savingCandidate = state.workspaceBusy === 'proposal-save'
        applyProposalsMessage(message)
        if (state.pendingProposalReload) {
          const path = state.pendingProposalReload
          state.pendingProposalReload = ''
          if (path && state.currentFiles.includes(path)) {
            state.workspaceContentDirty = false
            state.pendingNavigation = null
            performWorkspaceNavigation({
              workspace: state.workspaceKey,
              path,
              push: false,
              proposalId: null,
            })
          }
        }
        if (message.type === 'proposalSaved' && message.proposal) {
          if (!state.activeProposalId) state.activeProposalId = message.proposal.id
          if (creating) {
            const plan = Review.candidateLensPlan(message.proposal, currentDiagramPath())
            const changed = Review.proposalChangedDiagrams(message.proposal)
            const target = plan.targetPath || currentDiagramPath()
            if (target && changed.includes(target)) openProposalLens(message.proposal.id, target)
          }
          if (savingCandidate) {
            state.workspaceBusy = null
            state.workspaceDirty = false
            state.workspaceContentDirty = false
            state.workspaceError = ''
            const candidatePath = state.proposalSourcePath
              ? `.evolve/${message.proposal.id}/${state.proposalSourcePath}`
              : state.workspaceOpenPath || state.fileName
            state.workspaceSavedPath = candidatePath
            updateWorkspaceStatus()
            showToast(t('savedWorkspace', { path: candidatePath }))
            if (state.pendingNavigation) {
              const pending = state.pendingNavigation
              pendingNavigationConfirmation = false
              performWorkspaceNavigation(pending)
            }
          }
          renderEvolution()
          renderDiscussion()
        }
        break
      }
      case 'proposalDiagram':
        state.proposalBusy = false
        {
          const path = message.path || state.fileName
          const pending = state.pendingNavigation
          state.activeProposalId = message.proposalId || null
          state.proposalSourcePath = message.selected === 'candidate' ? path : ''
          state.proposalStatus = message.proposalStatus || 'unchanged'
          hydrateDiagram({
            id: state.diagram?.id,
            title: (path.split('/').pop() ?? path).replace(/\.(mmd|mermaid)$/i, ''),
            source: message.mermaid || '',
            graph: message.graph ?? null,
            annotations: message.annotations ?? [],
            updatedAt: Date.now(),
          }, true)
          state.workspaceOpenPath = path
          state.workspaceSavedPath = state.proposalSourcePath
            ? `.evolve/${state.activeProposalId}/${path}`
            : path
          state.fileName = path
          els.fileNameInput.value = path
          state.workspaceBusy = null
          syncSelectionForCurrentDiagram()
          if (pending && pending.path === path && (pending.proposalId || null) === (message.proposalId || null)) {
            state.pendingNavigation = null
            if (Array.isArray(pending.focusTargets) && pending.focusTargets.length) {
              setSelectedTargets(pending.focusTargets)
            }
          }
          updateWorkspaceStatus()
          renderEvolution()
          renderDiscussion()
          showToast(t('openedWorkspace', { path: state.workspaceSavedPath }))
        }
        break
      case 'reviewApplied':
        state.workspaceBusy = null
        {
          const expectedProposal = state.activeProposalId && state.proposalSourcePath
            ? state.activeProposalId
            : null
          const matches = message.annotations
            && state.diagram
            && message.path === state.workspaceOpenPath
            && (message.proposalId || null) === expectedProposal
          if (matches) {
            applyReviewSource(message.source || '')
            state.dirty = false
            state.workspaceDirty = false
            state.workspaceContentDirty = false
            state.workspaceError = ''
            state.workspaceSavedPath = message.proposalId
              ? `.evolve/${message.proposalId}/${message.path}`
              : message.path
            if (message.proposalId) {
              send({ type: 'proposals', workspace: state.workspaceKey })
            }
            updateSaveState()
          }
        }
        updateWorkspaceStatus()
        break
      case 'error':
        state.saving = false
        state.workspaceBusy = null
        state.dirty = state.mode === 'studio' && Boolean(state.diagram)
        els.importButton.disabled = false
        updateSaveState()
        updateWorkspaceStatus()
        showToast(String(message.text ?? t('error')), 'danger')
        break
      default:
        break
    }
  }

  function handleEditorKeydown(event) {
    if (event.key === 'Tab' && !event.shiftKey && !els.source.readOnly) {
      event.preventDefault()
      const start = els.source.selectionStart
      const end = els.source.selectionEnd
      const value = els.source.value
      els.source.value = `${value.slice(0, start)}  ${value.slice(end)}`
      els.source.selectionStart = start + 2
      els.source.selectionEnd = start + 2
      els.source.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      scheduleRender(0)
      return
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      if (state.mode === 'studio' && state.workspaceKey) saveToWorkspace()
      else saveNow()
    }
  }

  function cycleTheme() {
    const order = ['auto', 'light', 'dark']
    const at = order.indexOf(state.themePreference)
    state.themePreference = order[(at + 1) % order.length]
    updateThemeButton()
    if (state.builderActive) renderBuilder()
    scheduleRender(0)
  }

  function activeProposal() {
    return state.activeProposalId
      ? state.proposals.find((item) => item.id === state.activeProposalId) ?? null
      : null
  }

  function renderDiscussion() {
    const visible = state.discussionOpen && state.mode === 'studio'
    els.discussionDrawer.hidden = !visible
    els.discussionButton.setAttribute('aria-pressed', String(visible))
    if (!visible) return
    const path = state.workspaceOpenPath || state.fileName || 'draft'
    els.discussionPath.textContent = state.activeProposalId ? `${path} · ${state.activeProposalId}` : path
    els.discussionTargets.replaceChildren()
    const groups = state.selectionContext.grouped()
    if (groups.length) {
      for (const group of groups) {
        const chip = document.createElement('span')
        chip.className = 'review-chip'
        const prefix = group.diagramPath === path ? '' : `${group.diagramPath} · `
        if (group.whole) {
          chip.textContent = `${prefix}@${t('annotationWholeDiagram')}`
        } else {
          chip.textContent = `${prefix}@${group.nodes.join(', @')}`
        }
        els.discussionTargets.append(chip)
      }
    } else {
      const chip = document.createElement('span')
      chip.className = 'review-chip is-whole'
      chip.textContent = `@${t('annotationWholeDiagram')}`
      els.discussionTargets.append(chip)
    }
    const human = Review.collectHumanAnnotations(state.annotations)
    const selected = groups.reduce(
      (total, group) => total + group.nodes.length + (group.whole ? 1 : 0),
      0,
    )
    els.discussionSummary.textContent = t('discussionHint', {
      count: human.length,
      selected,
    })
    const proposal = activeProposal()
    els.discussionCopyFeedback.disabled = !proposal
    els.discussionCopyHandoff.disabled = !proposal || proposal.status !== 'approved'
  }

  async function copyPrompt(text) {
    if (await copyText(text)) showToast(t('promptCopied'))
  }

  function discussionPrompts() {
    const path = state.workspaceOpenPath || state.fileName || 'draft'
    const proposal = activeProposal()
    return {
      notes: Review.buildDiagramNotesFeedbackPrompt({
        diagramPath: path,
        annotations: state.annotations,
        proposalId: state.activeProposalId,
      }),
      launch: Review.buildEvolveLaunchPrompt({
        scopes: state.evolveScopes.length ? state.evolveScopes : defaultEvolveScopes(),
        lever: state.proposalLever,
        intuition: state.evolveIntuition,
        annotations: state.annotations,
        diagramPath: path,
      }),
      feedback: proposal
        ? Review.buildProposalFeedbackPrompt({
          proposal,
          annotations: state.annotations,
          diagramPath: path,
        })
        : '',
      handoff: proposal
        ? Review.buildApproveHandoffPrompt({ ...proposal, proposalId: proposal.id })
        : '',
    }
  }

  function scopeChoices() {
    const out = []
    const seen = new Set()
    const push = (raw) => {
      const value = String(raw ?? '').trim().replace(/^\.\/+/, '')
      if (!value || value === 'draft' || seen.has(value)) return
      seen.add(value)
      out.push(value)
    }
    const path = currentDiagramPath()
    if (path && path !== 'draft') {
      if (path.includes('/')) push(path.split('/')[0])
      else push(path)
    }
    for (const file of state.currentFiles) {
      const clean = String(file ?? '').trim()
      if (!clean) continue
      push(clean.includes('/') ? clean.split('/')[0] : clean)
    }
    return out.slice(0, 8)
  }

  function defaultEvolveScopes() {
    const choices = scopeChoices()
    if (choices.length) return [choices[0]]
    return ['.']
  }

  function proposalLifecycleState(proposal) {
    const lifecycle = Review.lifecycleStateOf(
      proposal,
      Review.parseLifecycleRecord(proposal.lifecycle),
      Review.convergenceFingerprint(proposal),
    )
    if (lifecycle === 'approved' && Review.remainingDiffCount(proposal) === 0) return 'converged'
    return lifecycle
  }

  function proposalStateText(proposal) {
    const lifecycle = proposalLifecycleState(proposal)
    const remaining = Review.remainingDiffCount(proposal)
    if (lifecycle === 'converged') return `✓ ${t('proposalStateConverged')}`
    if (lifecycle === 'converging') return `↻ ${t('proposalStateConverging')} · ${remaining}`
    if (lifecycle === 'approved') return `${t('proposalStateApproved')} · ${remaining}`
    return t('proposalStateDraft')
  }

  function proposalStrategyText(proposal) {
    if (proposal.strategy === 'localize') return t('proposalStrategyLocalize')
    if (proposal.strategy === 'refine-and-shift') return t('proposalStrategyRefine')
    return t('proposalStrategyModelShift')
  }

  function openProposalLens(proposalId, path, focusTargets = []) {
    if (!state.workspaceKey || !path) return
    state.approveConfirming = false
    state.discardConfirming = false
    requestWorkspaceNavigation({
      workspace: state.workspaceKey,
      path,
      push: false,
      proposalId: proposalId || null,
      focusTargets,
    })
  }

  function selectProposalLens(proposalId) {
    if (!proposalId) {
      openProposalLens(null, currentDiagramPath())
      return
    }
    const proposal = state.proposals.find((item) => item.id === proposalId)
    if (!proposal) return
    const path = currentDiagramPath()
    const plan = Review.candidateLensPlan(proposal, path)
    const changed = Review.proposalChangedDiagrams(proposal)
    const target = plan.targetPath || path
    if (changed.includes(target)) {
      if (plan.notice === 'jumped') showToast(t('proposalAutoJump', { path: target }))
      openProposalLens(proposalId, target)
      return
    }
    state.activeProposalId = proposalId
    state.proposalSourcePath = ''
    state.approveConfirming = false
    state.discardConfirming = false
    state.decisionExpanded = false
    renderEvolution()
    renderDiscussion()
    showToast(t('proposalNoChanges'))
  }

  function requestProposals() {
    if (!state.workspaceKey) {
      showToast(t('workspaceMissing'), 'danger')
      return
    }
    state.proposalBusy = true
    renderEvolution()
    send({ type: 'proposals', workspace: state.workspaceKey })
  }

  function renderEvolution() {
    const visible = state.evolutionOpen && state.mode === 'studio'
    els.evolutionDrawer.hidden = !visible
    els.evolutionButton.setAttribute('aria-pressed', String(visible))
    if (!visible) return
    els.evolutionStatus.textContent = state.proposalBusy ? '…' : `${state.proposals.length} · ${state.workspaceKey ?? ''}`
    els.evolutionLever.value = state.proposalLever
    els.evolutionIntuition.value = state.evolveIntuition

    const scopes = els.evolutionScopes
    scopes.replaceChildren()
    const choices = scopeChoices()
    if (!choices.length) {
      const empty = document.createElement('span')
      empty.className = 'review-chip is-whole'
      empty.textContent = `.`
      scopes.append(empty)
    } else {
      for (const scope of choices) {
        const active = state.evolveScopes.includes(scope)
        const button = document.createElement('button')
        button.type = 'button'
        button.className = `review-chip review-chip-button${active ? ' is-active' : ''}`
        button.textContent = active ? `✓ ${scope}` : scope
        button.addEventListener('click', () => {
          state.evolveScopes = active
            ? state.evolveScopes.filter((item) => item !== scope)
            : [...state.evolveScopes, scope]
          renderEvolution()
        })
        scopes.append(button)
      }
    }

    const lens = els.evolutionLensBar
    lens.replaceChildren()
    const current = document.createElement('button')
    current.type = 'button'
    current.className = `lens-tab${state.activeProposalId === null ? ' is-active' : ''}`
    current.textContent = `● ${t('proposalCurrent')}`
    current.addEventListener('click', () => selectProposalLens(null))
    lens.append(current)
    for (const proposal of state.proposals) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `lens-tab${state.activeProposalId === proposal.id ? ' is-active' : ''}`
      const lifecycle = proposalLifecycleState(proposal)
      const suffix = lifecycle === 'draft' ? '' : ` · ${proposalStateText(proposal)}`
      button.textContent = `✦ ${proposal.title}${suffix}`
      button.addEventListener('click', () => selectProposalLens(proposal.id))
      lens.append(button)
    }
    if (state.proposals.length === 0 && !state.proposalBusy) {
      const empty = document.createElement('p')
      empty.className = 'review-note'
      empty.textContent = t('proposalNoChange')
      lens.append(empty)
    }

    const actions = els.evolutionActions
    actions.replaceChildren()
    els.evolutionDecision.hidden = true
    els.evolutionDecision.replaceChildren()
    const proposal = activeProposal()
    const addButton = (label, onClick, className = '') => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `button small ${className}`.trim()
      button.textContent = label
      button.disabled = state.proposalBusy
      button.addEventListener('click', onClick)
      actions.append(button)
      return button
    }
    const addDiscardConfirmation = (target) => {
      const confirm = document.createElement('span')
      confirm.className = 'review-confirm'
      confirm.textContent = target && proposalLifecycleState(target) === 'draft'
        ? t('proposalDiscardConfirm')
        : t('proposalEndConfirm')
      actions.append(confirm)
      if (target && state.proposals.length > 1) {
        addButton(t('proposalDiscardOne'), () => endProposal(target.id), 'danger')
      }
      addButton(t('proposalDiscardAll'), () => endProposal(null), 'danger')
      addButton('×', () => { state.discardConfirming = false; renderEvolution() })
    }
    if (!proposal) {
      if (state.proposals.length) {
        if (state.discardConfirming) addDiscardConfirmation(null)
        else addButton(t('proposalDiscardAll'), () => {
          state.discardConfirming = true
          renderEvolution()
        }, 'danger')
      }
      return
    }
    const lifecycle = proposalLifecycleState(proposal)
    if (state.discardConfirming) {
      addDiscardConfirmation(proposal)
    } else if (lifecycle === 'draft') {
      if (state.approveConfirming) {
        const confirm = document.createElement('span')
        confirm.className = 'review-confirm'
        confirm.textContent = t('proposalApproveConfirm')
        actions.append(confirm)
        addButton(t('proposalApproveYes'), () => {
          state.approveConfirming = false
          state.proposalBusy = true
          state.proposalStatus = 'approved'
          send({ type: 'proposalStatus', workspace: state.workspaceKey, proposalId: proposal.id, status: 'approved' })
          const prompt = Review.buildApproveHandoffPrompt({ ...proposal, proposalId: proposal.id })
          copyPrompt(prompt)
        }, 'primary')
        addButton('×', () => { state.approveConfirming = false; renderEvolution() })
      } else {
        addButton(`✓ ${t('proposalApprove')}`, () => {
          state.approveConfirming = true
          renderEvolution()
        }, 'primary')
      }
      addButton(t('proposalDiscard'), () => {
        state.discardConfirming = true
        renderEvolution()
      }, 'danger')
    } else if (lifecycle === 'converged') {
      addButton(`✓ ${t('proposalArchive')}`, () => endProposal(proposal.id))
    } else {
      addButton(t('proposalEndEvolution'), () => {
        state.discardConfirming = true
        renderEvolution()
      }, 'danger')
    }
    addButton(t('copyProposalPrompt'), () => copyPrompt(discussionPrompts().feedback))
    if (proposal.status === 'approved') {
      addButton(t('copyHandoffPrompt'), () => copyPrompt(discussionPrompts().handoff))
    }

    const decision = els.evolutionDecision
    decision.hidden = false
    decision.replaceChildren()
    const head = document.createElement('button')
    head.type = 'button'
    head.className = 'decision-head'
    const metrics = [
      `${t('proposalLedgerEliminated')} ×${proposal.complexity.eliminatedAccidental.length}`,
      `${t('proposalLedgerLocalized')} ×${proposal.complexity.localizedEssential.length}`,
      `${t('proposalEdgeTitle')} ×${proposal.edgeDecisions.length}`,
    ]
    head.textContent = `[${proposalStateText(proposal)}] ${proposalStrategyText(proposal)} · ${proposal.summary || proposal.title} · ${metrics.join(' · ')} ${state.decisionExpanded ? '▴' : '▾'}`
    head.addEventListener('click', () => {
      state.decisionExpanded = !state.decisionExpanded
      renderEvolution()
    })
    decision.append(head)
    if (!state.decisionExpanded) return

    const ledger = document.createElement('div')
    ledger.className = 'ledger-grid'
    const columns = [
      [t('proposalLedgerEliminated'), proposal.complexity.eliminatedAccidental],
      [t('proposalLedgerLocalized'), proposal.complexity.localizedEssential],
      [t('proposalLedgerNew'), proposal.complexity.newAbstractions],
    ]
    for (const [title, items] of columns) {
      const col = document.createElement('div')
      col.className = 'ledger-col'
      const heading = document.createElement('strong')
      heading.textContent = title
      col.append(heading)
      if (!items.length) {
        const empty = document.createElement('span')
        empty.textContent = title === t('proposalLedgerNew') ? `✓ ${t('proposalLedgerZero')}` : '—'
        col.append(empty)
      } else {
        const list = document.createElement('ul')
        for (const item of items) {
          const li = document.createElement('li')
          li.textContent = item
          list.append(li)
        }
        col.append(list)
      }
      ledger.append(col)
    }
    decision.append(ledger)

    if (proposal.edgeDecisions.length) {
      const section = document.createElement('div')
      section.className = 'edge-section'
      const heading = document.createElement('strong')
      heading.textContent = t('proposalEdgeTitle')
      section.append(heading)
      for (const edge of proposal.edgeDecisions) {
        const row = document.createElement('div')
        row.className = 'edge-row'
        const info = document.createElement('div')
        info.className = 'edge-info'
        const rule = document.createElement('div')
        rule.textContent = `[${edge.id}] ${edge.rule}`
        const cost = document.createElement('div')
        cost.className = 'review-note'
        cost.textContent = `${t('proposalEdgeCost')}：${edge.cost}`
        info.append(rule, cost)
        if (edge.diagram) {
          const locate = document.createElement('button')
          locate.type = 'button'
          locate.className = 'review-file-button'
          locate.textContent = `↗ ${t('proposalLocate')} ${edge.diagram}${edge.targets?.length ? ` @${edge.targets.join(',')}` : ''}`
          locate.addEventListener('click', () => {
            openProposalLens(proposal.id, edge.diagram, edge.targets || [])
          })
          info.append(locate)
        }
        const group = document.createElement('div')
        group.className = 'edge-verdicts'
        for (const verdict of ['keep', 'cut', 'discuss']) {
          const key = `verdict${verdict[0].toUpperCase()}${verdict.slice(1)}`
          const button = document.createElement('button')
          button.type = 'button'
          button.className = `button small${edge.verdict === verdict ? ' primary' : ''}`
          button.textContent = t(key)
          button.disabled = proposal.status !== 'draft' || state.proposalBusy
          button.addEventListener('click', () => {
            state.proposalBusy = true
            send({
              type: 'proposalVerdict',
              workspace: state.workspaceKey,
              proposalId: proposal.id,
              edgeId: edge.id,
              verdict,
            })
          })
          group.append(button)
        }
        row.append(info, group)
        section.append(row)
      }
      decision.append(section)
    }

    const changed = [
      ...proposal.modifiedDiagrams,
      ...proposal.addedDiagrams,
      ...proposal.deletedDiagrams,
    ]
    if (changed.length) {
      const files = document.createElement('div')
      files.className = 'edge-section'
      const heading = document.createElement('strong')
      heading.textContent = t('proposalChangedFiles')
      files.append(heading)
      for (const path of [...new Set(changed)]) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'review-file-button'
        button.textContent = path
        button.addEventListener('click', () => {
          openProposalLens(proposal.id, path)
        })
        files.append(button)
      }
      decision.append(files)
    }
  }

  function endProposal(proposalId) {
    state.approveConfirming = false
    state.discardConfirming = false
    state.proposalBusy = true
    if (state.proposalSourcePath && (!proposalId || state.activeProposalId === proposalId)) {
      state.pendingProposalReload = currentDiagramPath()
    }
    if (!proposalId || state.activeProposalId === proposalId) {
      state.activeProposalId = null
      state.proposalSourcePath = ''
    }
    send({
      type: 'proposalEnd',
      workspace: state.workspaceKey,
      ...(proposalId ? { proposalId } : {}),
    })
  }

  function applyProposalsMessage(message) {
    state.proposalBusy = false
    state.proposals = Array.isArray(message.proposals) ? message.proposals : []
    state.currentFiles = Array.isArray(message.currentFiles) ? message.currentFiles : []
    if (state.activeProposalId && !state.proposals.some((item) => item.id === state.activeProposalId)) {
      state.activeProposalId = null
      state.proposalSourcePath = ''
    }
    renderEvolution()
    renderDiscussion()
  }

  function bindEvents() {
    els.source.addEventListener('input', () => {
      if (state.mode === 'studio' && state.diagram) {
        state.diagram.source = els.source.value
        state.graph = null
        state.builderDoc = null
        markChanged()
        scheduleRender()
      }
      updateLineNumbers()
    })
    els.source.addEventListener('scroll', () => {
      els.lineNumbers.scrollTop = els.source.scrollTop
    })
    els.source.addEventListener('keydown', handleEditorKeydown)
    els.title.addEventListener('input', () => {
      if (state.mode === 'studio' && state.diagram) {
        state.diagram.title = els.title.value.slice(0, 120)
        markChanged()
      }
    })
    els.newButton.addEventListener('click', () => createDiagram(null))
    els.templateButton.addEventListener('click', () => {
      renderTemplateGrid()
      showModal(els.templateDialog)
    })
    els.workspaceSelect.addEventListener('change', () => {
      state.workspaceKey = els.workspaceSelect.value || null
      state.workspaceOpenPath = ''
      state.workspaceSavedPath = ''
      state.workspaceError = ''
      updateWorkspaceStatus()
      persistWorkspace()
    })
    els.fileNameInput.addEventListener('input', () => {
      state.fileName = els.fileNameInput.value.trim().slice(0, 240)
      state.workspaceSavedPath = ''
      state.workspaceError = ''
      if (state.workspaceKey) state.workspaceDirty = true
      updateWorkspaceStatus()
      clearTimeout(state.workspaceTimer)
      state.workspaceTimer = setTimeout(persistWorkspace, 300)
    })
    els.openWorkspaceFile.addEventListener('click', openWorkspaceFile)
    els.saveWorkspaceButton.addEventListener('click', () => saveToWorkspace(false))
    els.themeButton.addEventListener('click', cycleTheme)
    els.importButton.addEventListener('click', importDocument)
    els.navBack.addEventListener('click', () => navigateHistory(-1))
    els.navForward.addEventListener('click', () => navigateHistory(1))
    els.viewVisual.addEventListener('click', () => setViewMode('visual'))
    els.viewSource.addEventListener('click', () => setViewMode('source'))
    els.viewDiff.addEventListener('click', () => setViewMode('diff'))
    els.canvasModeEdit.addEventListener('click', () => setCanvasMode('edit'))
    els.canvasModeRender.addEventListener('click', () => setCanvasMode('render'))
    els.diffOverlayButton.addEventListener('click', () => {
      state.showDiffOverlay = !state.showDiffOverlay
      updateViewModeUI()
    })
    els.copySourceButton.addEventListener('click', async () => {
      const copied = await copyText(currentSource())
      if (copied) showToast(t('copied'))
    })
    els.diffSetBaseline.addEventListener('click', () => {
      state.baselineSource = currentSource()
      refreshDiffState()
      showToast(t('baselineSet'))
    })
    els.annotationButton.addEventListener('click', () => {
      if (state.mode === 'studio') setAnnotationMode(!state.annotationMode)
    })
    els.annotationAdd.addEventListener('click', () => setAnnotationMode(true))
    els.annotationPanelClose.addEventListener('click', () => {
      if (state.annotationMode) setAnnotationMode(false)
      state.annotationPanelOpen = false
      updateAnnotationButton()
    })
    els.annotationFilterOpen.addEventListener('click', () => {
      state.annotationFilter = 'open'
      renderAnnotations()
    })
    els.annotationFilterAll.addEventListener('click', () => {
      state.annotationFilter = 'all'
      renderAnnotations()
    })
    els.annotationCopySummary.addEventListener('click', async () => {
      if (!state.annotations.length) return
      const copied = await copyText(annotationSummary())
      if (copied) showToast(t('copySummaryDone'))
    })
    els.annotationClearResolved.addEventListener('click', clearResolvedAnnotations)
    els.selectionClear.addEventListener('click', () => {
      setSelectedTargets([])
      updateSelectionBar()
      renderAnnotations()
      renderDiscussion()
    })
    els.reviewAuthorSelect.addEventListener('change', () => {
      state.reviewAuthor = els.reviewAuthorSelect.value || 'human'
    })
    els.discussionButton.addEventListener('click', () => {
      state.discussionOpen = !state.discussionOpen
      if (state.discussionOpen) state.evolutionOpen = false
      renderDiscussion()
      renderEvolution()
    })
    els.discussionClose.addEventListener('click', () => {
      state.discussionOpen = false
      renderDiscussion()
    })
    els.discussionCopyNotes.addEventListener('click', () => copyPrompt(discussionPrompts().notes))
    els.discussionCopyLaunch.addEventListener('click', () => copyPrompt(discussionPrompts().launch))
    els.discussionCopyFeedback.addEventListener('click', () => copyPrompt(discussionPrompts().feedback))
    els.discussionCopyHandoff.addEventListener('click', () => copyPrompt(discussionPrompts().handoff))
    els.discussionCopySummary.addEventListener('click', async () => {
      if (!state.annotations.length) return
      const copied = await copyText(annotationSummary())
      if (copied) showToast(t('copySummaryDone'))
    })
    els.evolutionButton.addEventListener('click', () => {
      state.evolutionOpen = !state.evolutionOpen
      if (state.evolutionOpen) {
        state.discussionOpen = false
        state.approveConfirming = false
        state.discardConfirming = false
        if (!state.evolveScopes.length) state.evolveScopes = defaultEvolveScopes()
        requestProposals()
      }
      renderDiscussion()
      renderEvolution()
    })
    els.evolutionClose.addEventListener('click', () => {
      state.evolutionOpen = false
      renderEvolution()
    })
    els.evolutionLever.addEventListener('change', () => {
      state.proposalLever = els.evolutionLever.value
    })
    els.evolutionIntuition.addEventListener('input', () => {
      state.evolveIntuition = els.evolutionIntuition.value
    })
    els.evolutionLaunch.addEventListener('click', () => copyPrompt(discussionPrompts().launch))
    els.evolutionCreateButton.addEventListener('click', () => {
      if (!state.workspaceKey) {
        showToast(t('workspaceMissing'), 'danger')
        return
      }
      const proposalId = els.evolutionNewId.value.trim()
      const title = els.evolutionNewTitle.value.trim()
      const path = state.workspaceOpenPath || state.fileName
      state.proposalCreating = true
      state.proposalBusy = true
      send({
        type: 'proposalCreate',
        workspace: state.workspaceKey,
        proposalId,
        title: title || proposalId,
        path: state.mode === 'studio' ? path : '',
        source: state.mode === 'studio' && state.diagram ? state.diagram.source : '',
        graph: state.mode === 'studio' ? state.graph : null,
        annotations: state.mode === 'studio' ? state.annotations : [],
      })
      els.evolutionNewId.value = ''
      els.evolutionNewTitle.value = ''
      renderEvolution()
    })
    els.selectionAnnotate.addEventListener('click', () => setAnnotationMode(true))
    els.composerInput.addEventListener('input', () => {
      els.composerSave.disabled = !els.composerInput.value.trim()
    })
    els.composerInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        saveComposerAnnotation()
      } else if (event.key === 'Escape') {
        setAnnotationMode(false)
      }
    })
    els.composerSave.addEventListener('click', saveComposerAnnotation)
    els.composerCancel.addEventListener('click', () => setAnnotationMode(false))
    els.annotationPopoverClose.addEventListener('click', closeAnnotationPopover)
    els.annotationReplyInput.addEventListener('input', () => {
      state.replyDraft = els.annotationReplyInput.value
      els.annotationReplySend.disabled = !state.replyDraft.trim()
    })
    els.annotationReplyInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        addAnnotationReply()
      } else if (event.key === 'Escape') {
        closeAnnotationPopover()
      }
    })
    els.annotationReplySend.addEventListener('click', addAnnotationReply)
    els.annotationPopoverEdit.addEventListener('click', () => {
      if (state.activeAnnotationId) openAnnotationDialog(state.activeAnnotationId)
    })
    els.annotationPopoverResolve.addEventListener('click', () => {
      if (state.activeAnnotationId) toggleAnnotationStatus(state.activeAnnotationId)
    })
    els.annotationPopoverDelete.addEventListener('click', () => {
      if (state.activeAnnotationId) deleteAnnotation(state.activeAnnotationId)
    })
    els.builderUndo.addEventListener('click', undoBuilderChange)
    els.builderRedo.addEventListener('click', redoBuilderChange)
    els.builderAutoLayout.addEventListener('click', autoLayoutBuilder)
    els.builderEditSelection.addEventListener('click', () => {
      if (state.selectedNodeId) openBuilderDialog('item', state.selectedNodeId)
      else if (state.selectedEdgeId) openBuilderDialog('relation', state.selectedEdgeId)
    })
    els.builderAnnotate.addEventListener('click', () => setAnnotationMode(!state.annotationMode))
    els.builderZoomOut.addEventListener('click', () => setBuilderZoom(state.builderZoom / 1.15))
    els.builderZoomIn.addEventListener('click', () => setBuilderZoom(state.builderZoom * 1.15))
    els.builderFit.addEventListener('click', fitBuilderCanvas)
    els.builderCanvas.addEventListener('wheel', (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setBuilderZoom(state.builderZoom * (event.deltaY < 0 ? 1.1 : 0.9))
    }, { passive: false })
    els.builderXYLayer.addEventListener('click', (event) => {
      if (!state.builderActive) return
      if (state.builderXyClickBlocked) {
        state.builderXyClickBlocked = false
        event.stopPropagation()
        return
      }
      const target = builderXyTargetFromEvent(event)
      if (!target) return
      event.stopPropagation()
      if (target.relation) {
        if (state.annotationMode) return
        closeAnnotationPopover()
        state.selectedEdgeId = target.relationId
        state.selectedNodeId = null
        updateBuilderSelection()
        return
      }
      if (state.annotationMode) {
        toggleTargetSelection(
          annotationTokenForBuilderItem(target.item, state.builderDoc),
          event.metaKey || event.ctrlKey || event.shiftKey,
        )
        return
      }
      closeAnnotationPopover()
      state.selectedNodeId = target.id
      state.selectedEdgeId = null
      updateBuilderSelection()
    })
    els.builderXYLayer.addEventListener('dblclick', (event) => {
      if (!state.builderActive) return
      const target = builderXyTargetFromEvent(event)
      if (!target) return
      event.stopPropagation()
      if (target.relation) openBuilderDialog('relation', target.relationId)
      else openBuilderDialog('item', target.id)
    })
    els.builderXYLayer.addEventListener('pointerdown', startBuilderXyValueDrag)
    els.builderXYLayer.addEventListener('pointermove', moveBuilderXyValueDrag)
    els.builderXYLayer.addEventListener('pointerup', (event) => finishBuilderXyValueDrag(event))
    els.builderXYLayer.addEventListener('pointercancel', (event) => finishBuilderXyValueDrag(event, true))
    els.builderDeleteSelection.addEventListener('click', deleteBuilderSelection)
    els.builderDialogSave.addEventListener('click', saveBuilderDialog)
    els.builderDialogDelete.addEventListener('click', deleteBuilderDialogItem)
    els.builderDialogCancel.addEventListener('click', () => {
      state.builderEdit = null
      els.builderDialog.close('cancel')
    })
    els.builderDialog.addEventListener('cancel', (event) => {
      event.preventDefault()
      state.builderEdit = null
      els.builderDialog.close('cancel')
    })
    els.builderDialog.addEventListener('click', (event) => {
      if (event.target === els.builderDialog) {
        state.builderEdit = null
        els.builderDialog.close('cancel')
      }
    })
    els.builderStage.addEventListener('dragover', (event) => {
      if (!state.builderActive) return
      event.preventDefault()
      els.builderCanvas.classList.add('drag-over')
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
    })
    els.builderStage.addEventListener('dragleave', () => {
      els.builderCanvas.classList.remove('drag-over')
    })
    els.builderStage.addEventListener('drop', (event) => {
      if (!state.builderActive) return
      event.preventDefault()
      els.builderCanvas.classList.remove('drag-over')
      const raw = event.dataTransfer?.getData('text/plain') ?? ''
      if (!raw.startsWith('mermaid-builder:')) return
      const [, role, kind] = raw.split(':')
      const doc = state.builderDoc
      const entry = doc && builderModel
        ? builderModel.palette(doc.type).find((item) => item.role === role && item.kind === kind)
        : null
      if (!entry) return
      if (entry.role === 'relation') {
        addBuilderPaletteRelation(entry)
        return
      }
      const point = builderPointFromClient(event.clientX, event.clientY)
      addBuilderPaletteItem(entry, point.x - 66, point.y - 27)
    })
    els.builderStage.addEventListener('pointermove', (event) => {
      const edgeDrag = state.builderEdgeDrag
      if (edgeDrag && state.builderDoc && builderModel) {
        const relation = builderModel.relationById(state.builderDoc, edgeDrag.id)
        if (relation) {
          const delta = (edgeDrag.vertical ? event.clientX - edgeDrag.startX : event.clientY - edgeDrag.startY)
            / state.builderZoom
          relation.fields.bend = clamp(Math.round((edgeDrag.origin + delta) / 4) * 4, -240, 240)
          renderBuilderEdges()
        }
        return
      }
      if (!state.builderConnect) return
      const point = builderPointFromClient(event.clientX, event.clientY)
      state.builderConnect.x = point.x
      state.builderConnect.y = point.y
      const hovered = builderNodeAtClient(event.clientX, event.clientY)
      const doc = state.builderDoc
      const fromItem = doc && builderModel ? builderModel.itemById(doc, state.builderConnect.from) : null
      const valid = hovered && fromItem && hovered.dataset.id !== fromItem.id
        && builderModel?.canConnectFrom(doc, builderModel.itemById(doc, hovered.dataset.id))
      for (const element of els.builderNodes.querySelectorAll('.builder-node')) {
        element.classList.toggle('connect-target', Boolean(valid) && element === hovered)
      }
      renderBuilderEdges()
    })
    els.builderStage.addEventListener('pointerup', (event) => {
      const edgeDrag = state.builderEdgeDrag
      if (edgeDrag) {
        state.builderEdgeDrag = null
        const relation = state.builderDoc && builderModel
          ? builderModel.relationById(state.builderDoc, edgeDrag.id)
          : null
        if (relation && Number(relation.fields.bend || 0) !== Number(edgeDrag.origin || 0)) {
          pushBuilderHistory(edgeDrag.history)
          syncBuilderSource()
        }
        renderBuilderEdges()
        return
      }
      finishBuilderConnection(event)
    })
    els.builderStage.addEventListener('pointercancel', () => {
      state.builderConnect = null
      state.builderEdgeDrag = null
      for (const element of els.builderNodes.querySelectorAll('.connect-target')) {
        element.classList.remove('connect-target')
      }
      renderBuilderEdges()
    })
    els.builderStage.addEventListener('click', (event) => {
      if (!state.builderActive) return
      if (
        event.target.closest('.builder-node')
        || event.target.closest('.builder-edge-hit')
        || event.target.closest('.builder-xy-target')
        || event.target.closest('.builder-xy-legend-item')
      ) return
      if (state.annotationMode) {
        const point = builderPointFromClient(event.clientX, event.clientY)
        state.draftPosition = {
          x: clamp(point.x / BUILDER_STAGE_WIDTH, 0.02, 0.98),
          y: clamp(point.y / BUILDER_STAGE_HEIGHT, 0.02, 0.98),
        }
        setSelectedTargets([])
        updateAnnotationComposer()
        renderAnnotations()
        return
      }
      closeAnnotationPopover()
      state.selectedNodeId = null
      state.selectedEdgeId = null
      updateBuilderSelection()
    })
    els.previewFrame.addEventListener('click', (event) => {
      if (resolvedViewMode() !== 'visual' || state.mode !== 'studio') return
      if (event.target.closest?.('.annotation-pin, .annotation-popover, .annotation-panel')) return
      const navigableLink = event.target.closest?.(
        'a[data-mermaid-nav-href], .navigation-badge[data-mermaid-nav-href]',
      )
      if (navigableLink) {
        event.preventDefault()
        event.stopPropagation()
        navigateWorkspaceLink(navigableLink.getAttribute('data-mermaid-nav-href') ?? '')
        return
      }
      const targetElement = event.target.closest?.('[data-mermaid-target-id]')
      if (targetElement) {
        event.stopPropagation()
        closeAnnotationPopover()
        toggleTargetSelection(
          targetElement.getAttribute('data-mermaid-target-id') ?? '',
          event.metaKey || event.ctrlKey || event.shiftKey,
        )
        return
      }
      if (state.annotationMode) {
        const rect = els.previewFrame.getBoundingClientRect()
        if (rect.width && rect.height) {
          state.draftPosition = {
            x: clamp((event.clientX - rect.left) / rect.width, 0.02, 0.98),
            y: clamp((event.clientY - rect.top) / rect.height, 0.02, 0.98),
          }
          setSelectedTargets([])
          updateAnnotationComposer()
          renderAnnotations()
        }
        return
      }
      setSelectedTargets([])
      closeAnnotationPopover()
      updateSelectionBar()
      renderAnnotations()
    })
    els.annotationSave.addEventListener('click', () => closeAnnotationDialog('save'))
    els.annotationDelete.addEventListener('click', () => closeAnnotationDialog('delete'))
    els.annotationCancel.addEventListener('click', () => closeAnnotationDialog('cancel'))
    els.annotationInput.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        closeAnnotationDialog('save')
      }
    })
    els.annotationDialog.addEventListener('cancel', (event) => {
      event.preventDefault()
      closeAnnotationDialog('cancel')
    })
    els.annotationDialog.addEventListener('click', (event) => {
      if (event.target === els.annotationDialog) closeAnnotationDialog('cancel')
    })
    els.zoomOut.addEventListener('click', () => {
      if (state.builderActive) setBuilderZoom(state.builderZoom / 1.15)
      else setZoom(state.zoom / 1.15)
    })
    els.zoomIn.addEventListener('click', () => {
      if (state.builderActive) setBuilderZoom(state.builderZoom * 1.15)
      else setZoom(state.zoom * 1.15)
    })
    els.zoomReset.addEventListener('click', () => {
      if (state.builderActive) setBuilderZoom(1)
      else setZoom(1)
    })
    els.fitButton.addEventListener('click', () => {
      if (state.builderActive) fitBuilderCanvas()
      else fitToWindow()
    })
    els.previewScroll.addEventListener('wheel', (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setZoom(state.zoom * (event.deltaY < 0 ? 1.1 : 0.9), event.clientX, event.clientY)
    }, { passive: false })
    els.previewScroll.addEventListener('pointerdown', (event) => {
      if (
        event.button !== 0 ||
        state.annotationMode ||
        state.builderActive ||
        resolvedViewMode() !== 'visual'
      ) return
      if (
        event.target.closest?.(
          'button, input, textarea, select, a, .annotation-panel, [data-mermaid-target-id]',
        )
      ) {
        return
      }
      state.panDrag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: els.previewScroll.scrollLeft,
        top: els.previewScroll.scrollTop,
      }
      els.previewScroll.classList.add('panning')
      try {
        els.previewScroll.setPointerCapture(event.pointerId)
      } catch {}
    })
    els.previewScroll.addEventListener('pointermove', (event) => {
      const pan = state.panDrag
      if (!pan || pan.pointerId !== event.pointerId) return
      event.preventDefault()
      els.previewScroll.scrollLeft = pan.left - (event.clientX - pan.x)
      els.previewScroll.scrollTop = pan.top - (event.clientY - pan.y)
    })
    const finishCanvasPan = (event) => {
      if (!state.panDrag || state.panDrag.pointerId !== event.pointerId) return
      state.panDrag = null
      els.previewScroll.classList.remove('panning')
      try {
        els.previewScroll.releasePointerCapture(event.pointerId)
      } catch {}
    }
    els.previewScroll.addEventListener('pointerup', finishCanvasPan)
    els.previewScroll.addEventListener('pointercancel', finishCanvasPan)
    els.templateClose.addEventListener('click', () => els.templateDialog.close('cancel'))
    els.confirmCancel.addEventListener('click', () => els.confirmDialog.close('cancel'))
    els.confirmDelete.addEventListener('click', () => els.confirmDialog.close('confirm'))
    els.confirmDialog.addEventListener('close', () => {
      if (els.confirmDialog.returnValue === 'confirm') {
        if (pendingNavigationConfirmation) {
          const request = state.pendingNavigation
          pendingNavigationConfirmation = false
          pendingWorkspaceSave = null
          pendingDelete = null
          if (request) saveToWorkspace(true, state.workspaceOpenPath || state.fileName)
          return
        }
        if (pendingWorkspaceSave) {
          const pending = pendingWorkspaceSave
          pendingWorkspaceSave = null
          pendingDelete = null
          state.workspaceKey = pending.workspace || state.workspaceKey
          state.fileName = pending.path || pending.fileName || state.fileName
          els.fileNameInput.value = state.fileName
          saveToWorkspace(true)
          return
        }
        if (pendingDelete) {
          send({ type: 'delete', id: pendingDelete.id })
        }
      }
      pendingNavigationConfirmation = false
      if (state.pendingNavigation && els.confirmDialog.returnValue !== 'confirm') {
        state.pendingNavigation = null
      }
      pendingDelete = null
      pendingWorkspaceSave = null
    })
    window.addEventListener('keydown', (event) => {
      const active = document.activeElement
      const editing =
        active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)
      if (event.key === 'Escape') {
        if (state.annotationMode) setAnnotationMode(false)
        else if (state.activeAnnotationId) closeAnnotationPopover()
        else if (state.selectedTargets.length) {
          setSelectedTargets([])
          updateSelectionBar()
          renderAnnotations()
        }
        return
      }
      if (!state.builderActive || state.mode !== 'studio' || editing) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redoBuilderChange()
        else undoBuilderChange()
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redoBuilderChange()
        return
      }
      if (event.key !== 'Delete' && event.key !== 'Backspace') return
      if (!state.selectedNodeId && !state.selectedEdgeId) return
      event.preventDefault()
      deleteBuilderSelection()
    })
    for (const dialog of [els.templateDialog, els.confirmDialog]) {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close('cancel')
      })
    }
  }

  function init() {
    if (!page) {
      document.body.textContent = 'Kettu page API is unavailable.'
      return
    }
    applyLocale()
    renderTemplateGrid()
    bindEvents()
    updateThemeButton()
    updateDocumentMeta()
    setPreviewMessage(t('loading'))
    page.onMessage(handleMessage)
    page.onTheme(() => {
      updateThemeButton()
      if (state.themePreference === 'auto') scheduleRender(0)
    })
    page.onLocale((next) => {
      locale = next === 'zh-CN' ? 'zh-CN' : 'en'
      applyLocale()
      renderTemplateGrid()
      renderLibrary()
      updateDocumentMeta()
      if (state.builderActive) renderBuilder()
      scheduleRender(0)
    })
    page.postMessage({ type: 'open' })
  }

  init()
})()
