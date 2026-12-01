import type { DiagramEdge, DiagramNode, DiagramSpec } from '../../types/diagram';

// ============================================================================
// Classic Chen ERD (EXACT style of reference graduation thesis: rectangles,
// double rectangles for weak entities, radial fanned oval attributes with thin
// arrows & underlined PKs / dashed-underlined Partial Keys, vertical diamonds
// & double diamonds for identifying relationships, and boxed [1]/[M]/[N] badges)
// Engineered for A4 Landscape printing with ZERO overlapping ovals or crossings.
// ============================================================================

export interface FanAttrDef {
  label: string;
  isPk?: boolean;
  isPartialKey?: boolean;
}

export interface FanSpec {
  entityId: string;
  entityLabel: string;
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  direction: 'up' | 'down';
  radiusX?: number;
  radiusY?: number;
  angleSpreadDeg?: number;
  ovalW?: number;
  ovalH?: number;
  attrs: FanAttrDef[];
}

/**
 * Generates an entity rectangle + evenly fanned radial attribute ovals
 * with exact perimeter-to-perimeter arrow geometry (zero overlap!).
 */
export function buildChenEntityFan(spec: FanSpec): {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
} {
  const {
    entityId,
    entityLabel,
    cx,
    cy,
    w = 148,
    h = 54,
    direction,
    radiusX = 142,
    radiusY = 178,
    angleSpreadDeg = 104,
    ovalW = 108,
    ovalH = 34,
    attrs,
  } = spec;

  const nodes: DiagramNode[] = [
    {
      id: entityId,
      type: 'erd_chen_entity',
      label: entityLabel,
      x: Math.round(cx - w / 2),
      y: Math.round(cy - h / 2),
      w,
      h,
    },
  ];

  const edges: DiagramEdge[] = [];
  const count = attrs.length;
  const baseAngleDeg = direction === 'up' ? -90 : 90;
  const startDeg = baseAngleDeg - angleSpreadDeg / 2;
  const stepDeg = count > 1 ? angleSpreadDeg / (count - 1) : 0;

  attrs.forEach((attr, idx) => {
    const thetaDeg = startDeg + idx * stepDeg;
    const thetaRad = (thetaDeg * Math.PI) / 180;

    // Oval center along elliptical arc from entity center
    const ox = cx + radiusX * Math.cos(thetaRad);
    const oy = cy + radiusY * Math.sin(thetaRad);

    // Compute readable radial rotation along the ray (always right-side up: -82..+82 deg)
    let rotDeg = thetaDeg;
    if (rotDeg > 90) rotDeg -= 180;
    if (rotDeg < -90) rotDeg += 180;
    if (rotDeg > 82) rotDeg = 82;
    if (rotDeg < -82) rotDeg = -82;

    const attrId = `${entityId}_attr_${idx + 1}`;
    nodes.push({
      id: attrId,
      type: 'erd_attr',
      label: attr.label,
      isPk: attr.isPk,
      isPartialKey: attr.isPartialKey,
      rotation: Math.round(rotDeg),
      x: Math.round(ox - ovalW / 2),
      y: Math.round(oy - ovalH / 2),
      w: ovalW,
      h: ovalH,
    });

    // Anchor on entity top/bottom perimeter spread evenly across inner 72% of box width
    const t = count > 1 ? idx / (count - 1) : 0.5;
    const anchorSpread = direction === 'up' ? t : 1 - t;
    const startX = cx - w * 0.36 + anchorSpread * (w * 0.72);
    const startY = direction === 'up' ? cy - h / 2 : cy + h / 2;

    // Exact endpoint on the inner tip of the rotated oval (along ray toward entity)
    const dx = ox - startX;
    const dy = oy - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const inset = ovalW / 2 + 2;
    const endX = ox - (dx / dist) * inset;
    const endY = oy - (dy / dist) * inset;

    edges.push({
      id: `edge_${attrId}`,
      from: entityId,
      to: attrId,
      label: '',
      waypoints: [
        [Math.round(startX), Math.round(startY)],
        [Math.round(endX), Math.round(endY)],
      ],
      labelPos: [Math.round((startX + endX) / 2), Math.round((startY + endY) / 2)],
      arrowEnd: true,
      thinAttrArrow: true,
    });
  });

  return { nodes, edges };
}

// ============================================================================
// Strong Entities (Top Row: 5 entities fanning UP, Bottom Row: 5 entities fanning DOWN)
// ============================================================================
export const ENTITY_FANS: FanSpec[] = [
  // ===== TOP ROW (cy = 328) =====
  {
    entityId: 'ENT_PERMISSION',
    entityLabel: 'الصلاحية',
    cx: 1815,
    cy: 328,
    w: 128,
    h: 54,
    direction: 'up',
    radiusX: 108,
    radiusY: 160,
    angleSpreadDeg: 60,
    ovalW: 112,
    ovalH: 34,
    attrs: [
      { label: 'id الصلاحية', isPk: true },
      { label: 'اسم الصلاحية' },
    ],
  },
  {
    entityId: 'ENT_ROLE',
    entityLabel: 'الدور',
    cx: 1522,
    cy: 328,
    w: 116,
    h: 54,
    direction: 'up',
    radiusX: 118,
    radiusY: 168,
    angleSpreadDeg: 82,
    ovalW: 108,
    ovalH: 34,
    attrs: [
      { label: 'id الدور', isPk: true },
      { label: 'اسم الدور' },
      { label: 'تاريخ الإنشاء' },
    ],
  },
  {
    entityId: 'ENT_USER',
    entityLabel: 'المستخدم',
    cx: 1200,
    cy: 328,
    w: 142,
    h: 54,
    direction: 'up',
    radiusX: 148,
    radiusY: 178,
    angleSpreadDeg: 104,
    ovalW: 110,
    ovalH: 34,
    attrs: [
      { label: 'id المستخدم', isPk: true },
      { label: 'الاسم الكامل' },
      { label: 'البريد الإلكتروني' },
      { label: 'كلمة المرور' },
      { label: 'حالة الحساب' },
      { label: 'تاريخ التسجيل' },
    ],
  },
  {
    entityId: 'ENT_PAGE',
    entityLabel: 'صفحة فيسبوك',
    cx: 845,
    cy: 328,
    w: 148,
    h: 54,
    direction: 'up',
    radiusX: 148,
    radiusY: 178,
    angleSpreadDeg: 104,
    ovalW: 110,
    ovalH: 34,
    attrs: [
      { label: 'id الصفحة', isPk: true },
      { label: 'معرّف Meta' },
      { label: 'اسم الصفحة' },
      { label: 'رمز التفويض' },
      { label: 'حالة الربط' },
      { label: 'تاريخ الربط' },
    ],
  },
  {
    entityId: 'ENT_POST',
    entityLabel: 'المنشور التسويقي',
    cx: 490,
    cy: 328,
    w: 152,
    h: 54,
    direction: 'up',
    radiusX: 148,
    radiusY: 178,
    angleSpreadDeg: 104,
    ovalW: 110,
    ovalH: 34,
    attrs: [
      { label: 'id المنشور', isPk: true },
      { label: 'نص المنشور' },
      { label: 'الوسائط المرفقة' },
      { label: 'حالة المنشور' },
      { label: 'نوع المحتوى' },
      { label: 'تاريخ الإنشاء' },
    ],
  },

  // ===== BOTTOM ROW (cy = 810) =====
  {
    entityId: 'ENT_ADMIN_LOG',
    entityLabel: 'سجل أنشطة النظام',
    cx: 1785,
    cy: 810,
    w: 166,
    h: 54,
    direction: 'down',
    radiusX: 132,
    radiusY: 186,
    angleSpreadDeg: 96,
    ovalW: 108,
    ovalH: 32,
    attrs: [
      { label: 'id السجل', isPk: true },
      { label: 'نوع العملية' },
      { label: 'معرّف المنفّذ' },
      { label: 'حالة الخدمات' },
      { label: 'تاريخ العملية' },
    ],
  },
  {
    entityId: 'ENT_PLAN',
    entityLabel: 'الخطة التسويقية',
    cx: 1465,
    cy: 810,
    w: 148,
    h: 54,
    direction: 'down',
    radiusX: 142,
    radiusY: 196,
    angleSpreadDeg: 108,
    ovalW: 106,
    ovalH: 32,
    attrs: [
      { label: 'id الخطة', isPk: true },
      { label: 'اسم الخطة' },
      { label: 'الأهداف' },
      { label: 'الجمهور' },
      { label: 'المحاور' },
      { label: 'وتيرة النشر' },
    ],
  },
  {
    entityId: 'ENT_AI_OUT',
    entityLabel: 'مخرج الذكاء',
    cx: 1110,
    cy: 810,
    w: 142,
    h: 54,
    direction: 'down',
    radiusX: 142,
    radiusY: 196,
    angleSpreadDeg: 108,
    ovalW: 108,
    ovalH: 32,
    attrs: [
      { label: 'id المخرج', isPk: true },
      { label: 'النص المولّد' },
      { label: 'معايير التوليد' },
      { label: 'تصنيف المراجعة' },
      { label: 'ملاحظات المراجعة' },
      { label: 'حالة الاعتماد' },
    ],
  },
  {
    entityId: 'ENT_JOB',
    entityLabel: 'مهمة الجدولة',
    cx: 795,
    cy: 810,
    w: 142,
    h: 54,
    direction: 'down',
    radiusX: 132,
    radiusY: 188,
    angleSpreadDeg: 98,
    ovalW: 110,
    ovalH: 32,
    attrs: [
      { label: 'id المهمة', isPk: true },
      { label: 'موعد النشر' },
      { label: 'المنطقة الزمنية' },
      { label: 'معرّف Meta' },
      { label: 'حالة المحاولة' },
    ],
  },
  {
    entityId: 'ENT_METRIC',
    entityLabel: 'مؤشر الأداء',
    cx: 490,
    cy: 810,
    w: 142,
    h: 54,
    direction: 'down',
    radiusX: 98,
    radiusY: 150,
    angleSpreadDeg: 52,
    ovalW: 116,
    ovalH: 34,
    attrs: [
      { label: 'معرف المؤشر', isPk: true },
      { label: 'اسم المؤشر' },
    ],
  },
];

// ============================================================================
// Weak Entity Cluster: «تفاصيل قياس الأداء» beside «يُقاس بـ»
// Depends on BOTH «المنشور التسويقي» and «مؤشر الأداء» via Identifying Relations
// ============================================================================
export const WEAK_ENTITY_NODES: DiagramNode[] = [
  {
    id: 'ENT_PERF_DETAILS',
    type: 'erd_chen_weak_entity',
    label: 'تفاصيل قياس الأداء',
    x: 207,
    y: 539,
    w: 166,
    h: 62,
  },
  {
    id: 'ENT_PERF_DETAILS_attr_1',
    type: 'erd_attr',
    label: 'معرف التفصيل',
    isPartialKey: true,
    rotation: 0,
    x: 28,
    y: 434,
    w: 124,
    h: 36,
  },
  {
    id: 'ENT_PERF_DETAILS_attr_2',
    type: 'erd_attr',
    label: 'نوع القياس',
    rotation: 0,
    x: 20,
    y: 512,
    w: 124,
    h: 36,
  },
  {
    id: 'ENT_PERF_DETAILS_attr_3',
    type: 'erd_attr',
    label: 'قيمة القياس',
    rotation: 0,
    x: 20,
    y: 590,
    w: 124,
    h: 36,
  },
  {
    id: 'ENT_PERF_DETAILS_attr_4',
    type: 'erd_attr',
    label: 'وقت الجلب',
    rotation: 0,
    x: 28,
    y: 668,
    w: 124,
    h: 36,
  },
  {
    id: 'ERD_PERF_NOTE',
    type: 'erd_note',
    label:
      'توضيح الكيان الضعيف (تفاصيل قياس الأداء)\nالمفتاح الجزئي: معرف التفصيل (مسطّر بخط متقطع)\nالمفتاح المركب: (id المنشور + معرف المؤشر + معرف التفصيل)\nيحدد نوع المؤشر/تفاصيل القياس (مثل: الإعجابات،\nالتعليقات، المشاركات، الوصول، الظهور — أمثلة توضيحية)',
    x: 18,
    y: 846,
    w: 364,
    h: 128,
  },
];

export const WEAK_ENTITY_ATTR_EDGES: DiagramEdge[] = [
  {
    id: 'edge_ENT_PERF_DETAILS_attr_1',
    from: 'ENT_PERF_DETAILS',
    to: 'ENT_PERF_DETAILS_attr_1',
    label: '',
    waypoints: [
      [207, 550],
      [154, 452],
    ],
    labelPos: [180, 501],
    arrowEnd: true,
    thinAttrArrow: true,
  },
  {
    id: 'edge_ENT_PERF_DETAILS_attr_2',
    from: 'ENT_PERF_DETAILS',
    to: 'ENT_PERF_DETAILS_attr_2',
    label: '',
    waypoints: [
      [207, 563],
      [146, 530],
    ],
    labelPos: [176, 546],
    arrowEnd: true,
    thinAttrArrow: true,
  },
  {
    id: 'edge_ENT_PERF_DETAILS_attr_3',
    from: 'ENT_PERF_DETAILS',
    to: 'ENT_PERF_DETAILS_attr_3',
    label: '',
    waypoints: [
      [207, 577],
      [146, 608],
    ],
    labelPos: [176, 592],
    arrowEnd: true,
    thinAttrArrow: true,
  },
  {
    id: 'edge_ENT_PERF_DETAILS_attr_4',
    from: 'ENT_PERF_DETAILS',
    to: 'ENT_PERF_DETAILS_attr_4',
    label: '',
    waypoints: [
      [207, 590],
      [154, 686],
    ],
    labelPos: [180, 638],
    arrowEnd: true,
    thinAttrArrow: true,
  },
];

// ============================================================================
// Relationship Diamonds (Regular & Double Identifying Diamonds)
// ============================================================================
export const RELATION_NODES: DiagramNode[] = [
  // Top row horizontal diamonds (cy = 328)
  {
    id: 'REL_ROLE_PERM',
    type: 'erd_chen_relation',
    label: 'يمتلك',
    x: 1630,
    y: 284,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_ROLE',
    type: 'erd_chen_relation',
    label: 'يُسند له',
    x: 1332,
    y: 284,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_CONNECT',
    type: 'erd_chen_relation',
    label: 'يربط',
    x: 988,
    y: 284,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_CONTAINS',
    type: 'erd_chen_relation',
    label: 'تضم',
    x: 632,
    y: 284,
    w: 72,
    h: 88,
  },

  // Middle corridor diamonds (ZERO crossing paths!)
  {
    id: 'REL_LOG',
    type: 'erd_chen_relation',
    label: 'ينفّذ',
    x: 1749,
    y: 526,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_CREATE_PLAN',
    type: 'erd_chen_relation',
    label: 'يُعدّ',
    x: 1289,
    y: 526,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_ORGANIZE',
    type: 'erd_chen_relation',
    label: 'تنظّم',
    x: 959,
    y: 442,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_APPROVE',
    type: 'erd_chen_relation',
    label: 'يُعتمد كـ',
    x: 806,
    y: 582,
    w: 78,
    h: 88,
  },
  {
    id: 'REL_SCHEDULE',
    type: 'erd_chen_relation',
    label: 'يُجدول',
    x: 611,
    y: 564,
    w: 74,
    h: 88,
  },
  {
    id: 'REL_MEASURE',
    type: 'erd_chen_relation',
    label: 'يُقاس بـ',
    x: 451,
    y: 526,
    w: 78,
    h: 88,
  },

  // Identifying Relationships (Double Diamonds) linking Weak Entity to BOTH Owners
  {
    id: 'REL_ID_POST',
    type: 'erd_chen_identifying_relation',
    label: 'يرتبط بـ',
    x: 259,
    y: 370,
    w: 92,
    h: 90,
  },
  {
    id: 'REL_ID_METRIC',
    type: 'erd_chen_identifying_relation',
    label: 'يُعرّف بـ',
    x: 259,
    y: 680,
    w: 92,
    h: 90,
  },

  // Bottom row horizontal diamonds (cy = 810)
  {
    id: 'REL_GENERATE',
    type: 'erd_chen_relation',
    label: 'تولّد',
    x: 1252,
    y: 766,
    w: 72,
    h: 88,
  },
  {
    id: 'REL_RECORD',
    type: 'erd_chen_relation',
    label: 'توثّق',
    x: 606,
    y: 766,
    w: 72,
    h: 88,
  },
];

// ============================================================================
// Relationship Connector Lines with Boxed [1] / [M] / [N] Cardinalities
// ============================================================================
export const RELATION_EDGES: DiagramEdge[] = [
  // 0. Role [M] --- REL_ROLE_PERM (يمتلك) --- [N] Permission
  {
    id: 'erd-r0a',
    from: 'ENT_ROLE',
    to: 'REL_ROLE_PERM',
    label: '',
    waypoints: [
      [1580, 328],
      [1630, 328],
    ],
    labelPos: [1605, 328],
    arrowEnd: false,
    cardinalityStart: 'M',
    cardinalityStartPos: [1605, 304],
    boxedCardinality: true,
  },
  {
    id: 'erd-r0b',
    from: 'REL_ROLE_PERM',
    to: 'ENT_PERMISSION',
    label: '',
    waypoints: [
      [1702, 328],
      [1751, 328],
    ],
    labelPos: [1726, 328],
    arrowEnd: false,
    cardinalityEnd: 'N',
    cardinalityEndPos: [1726, 304],
    boxedCardinality: true,
  },

  // 1. Role [1] --- REL_ROLE (يُسند له) --- [M] User
  {
    id: 'erd-r1a',
    from: 'ENT_ROLE',
    to: 'REL_ROLE',
    label: '',
    waypoints: [
      [1464, 328],
      [1404, 328],
    ],
    labelPos: [1434, 328],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1434, 304],
    boxedCardinality: true,
  },
  {
    id: 'erd-r1b',
    from: 'REL_ROLE',
    to: 'ENT_USER',
    label: '',
    waypoints: [
      [1332, 328],
      [1271, 328],
    ],
    labelPos: [1302, 328],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [1302, 304],
    boxedCardinality: true,
  },

  // 2. User [1] --- REL_CONNECT (يربط) --- [M] FacebookPage
  {
    id: 'erd-r2a',
    from: 'ENT_USER',
    to: 'REL_CONNECT',
    label: '',
    waypoints: [
      [1129, 328],
      [1060, 328],
    ],
    labelPos: [1095, 328],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1095, 304],
    boxedCardinality: true,
  },
  {
    id: 'erd-r2b',
    from: 'REL_CONNECT',
    to: 'ENT_PAGE',
    label: '',
    waypoints: [
      [988, 328],
      [919, 328],
    ],
    labelPos: [954, 328],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [954, 304],
    boxedCardinality: true,
  },

  // 3. FacebookPage [1] --- REL_CONTAINS (تضم) --- [M] Post
  {
    id: 'erd-r3a',
    from: 'ENT_PAGE',
    to: 'REL_CONTAINS',
    label: '',
    waypoints: [
      [771, 328],
      [704, 328],
    ],
    labelPos: [738, 328],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [738, 304],
    boxedCardinality: true,
  },
  {
    id: 'erd-r3b',
    from: 'REL_CONTAINS',
    to: 'ENT_POST',
    label: '',
    waypoints: [
      [632, 328],
      [566, 328],
    ],
    labelPos: [599, 328],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [599, 304],
    boxedCardinality: true,
  },

  // 4. User [1] --- REL_LOG (ينفّذ) --- [M] SystemActivityLog (سجل أنشطة النظام)
  {
    id: 'erd-r4a',
    from: 'ENT_USER',
    to: 'REL_LOG',
    label: '',
    waypoints: [
      [1245, 355],
      [1785, 526],
    ],
    labelPos: [1515, 440],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1495, 412],
    boxedCardinality: true,
  },
  {
    id: 'erd-r4b',
    from: 'REL_LOG',
    to: 'ENT_ADMIN_LOG',
    label: '',
    waypoints: [
      [1785, 614],
      [1785, 783],
    ],
    labelPos: [1785, 698],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [1810, 698],
    boxedCardinality: true,
  },

  // 5. User [1] --- REL_CREATE_PLAN (يُعدّ) --- [M] MarketingPlan
  {
    id: 'erd-r5a',
    from: 'ENT_USER',
    to: 'REL_CREATE_PLAN',
    label: '',
    waypoints: [
      [1200, 355],
      [1325, 526],
    ],
    labelPos: [1262, 440],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1288, 434],
    boxedCardinality: true,
  },
  {
    id: 'erd-r5b',
    from: 'REL_CREATE_PLAN',
    to: 'ENT_PLAN',
    label: '',
    waypoints: [
      [1325, 614],
      [1465, 783],
    ],
    labelPos: [1395, 698],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [1422, 694],
    boxedCardinality: true,
  },

  // 6. MarketingPlan [1] --- REL_ORGANIZE (تنظّم) --- [M] Post
  {
    id: 'erd-r6a',
    from: 'ENT_PLAN',
    to: 'REL_ORGANIZE',
    label: '',
    waypoints: [
      [1420, 783],
      [1031, 486],
    ],
    labelPos: [1225, 634],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1245, 614],
    boxedCardinality: true,
  },
  {
    id: 'erd-r6b',
    from: 'REL_ORGANIZE',
    to: 'ENT_POST',
    label: '',
    waypoints: [
      [959, 486],
      [560, 355],
    ],
    labelPos: [760, 420],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [776, 398],
    boxedCardinality: true,
  },

  // 7. AIOutput [M] --- REL_APPROVE (يُعتمد كـ) --- [1] Post
  {
    id: 'erd-r7a',
    from: 'ENT_AI_OUT',
    to: 'REL_APPROVE',
    label: '',
    waypoints: [
      [1075, 783],
      [884, 626],
    ],
    labelPos: [980, 704],
    arrowEnd: false,
    cardinalityStart: 'M',
    cardinalityStartPos: [998, 686],
    boxedCardinality: true,
  },
  {
    id: 'erd-r7b',
    from: 'REL_APPROVE',
    to: 'ENT_POST',
    label: '',
    waypoints: [
      [806, 626],
      [538, 355],
    ],
    labelPos: [672, 490],
    arrowEnd: false,
    cardinalityEnd: '1',
    cardinalityEndPos: [718, 502],
    boxedCardinality: true,
  },

  // 8. Post [1] --- REL_SCHEDULE (يُجدول) --- [M] PublishJob
  {
    id: 'erd-r8a',
    from: 'ENT_POST',
    to: 'REL_SCHEDULE',
    label: '',
    waypoints: [
      [514, 355],
      [648, 564],
    ],
    labelPos: [581, 460],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [558, 468],
    boxedCardinality: true,
  },
  {
    id: 'erd-r8b',
    from: 'REL_SCHEDULE',
    to: 'ENT_JOB',
    label: '',
    waypoints: [
      [648, 652],
      [775, 783],
    ],
    labelPos: [712, 718],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [738, 708],
    boxedCardinality: true,
  },

  // 9. Post [1] --- REL_MEASURE (يُقاس بـ) --- [M] PerformanceMetric (PRESERVED DIRECT RELATION)
  {
    id: 'erd-r9a',
    from: 'ENT_POST',
    to: 'REL_MEASURE',
    label: '',
    waypoints: [
      [490, 355],
      [490, 526],
    ],
    labelPos: [490, 440],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [464, 440],
    boxedCardinality: true,
  },
  {
    id: 'erd-r9b',
    from: 'REL_MEASURE',
    to: 'ENT_METRIC',
    label: '',
    waypoints: [
      [490, 614],
      [490, 783],
    ],
    labelPos: [490, 698],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [464, 698],
    boxedCardinality: true,
  },

  // 10. MarketingPlan [1] --- REL_GENERATE (تولّد) --- [M] AIOutput
  {
    id: 'erd-r10a',
    from: 'ENT_PLAN',
    to: 'REL_GENERATE',
    label: '',
    waypoints: [
      [1391, 810],
      [1324, 810],
    ],
    labelPos: [1358, 810],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [1358, 785],
    boxedCardinality: true,
  },
  {
    id: 'erd-r10b',
    from: 'REL_GENERATE',
    to: 'ENT_AI_OUT',
    label: '',
    waypoints: [
      [1252, 810],
      [1181, 810],
    ],
    labelPos: [1216, 810],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [1216, 785],
    boxedCardinality: true,
  },

  // 11. PublishJob [1] --- REL_RECORD (توثّق) --- [M] PerformanceMetric
  {
    id: 'erd-r11a',
    from: 'ENT_JOB',
    to: 'REL_RECORD',
    label: '',
    waypoints: [
      [724, 810],
      [678, 810],
    ],
    labelPos: [701, 810],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [701, 785],
    boxedCardinality: true,
  },
  {
    id: 'erd-r11b',
    from: 'REL_RECORD',
    to: 'ENT_METRIC',
    label: '',
    waypoints: [
      [606, 810],
      [561, 810],
    ],
    labelPos: [584, 810],
    arrowEnd: false,
    cardinalityEnd: 'M',
    cardinalityEndPos: [584, 785],
    boxedCardinality: true,
  },

  // 12. Identifying Relation 1: Post [1] --- <<يرتبط بـ>> === [M] Weak Entity (تفاصيل قياس الأداء)
  {
    id: 'erd-r12a',
    from: 'ENT_POST',
    to: 'REL_ID_POST',
    label: '',
    waypoints: [
      [414, 342],
      [351, 415],
    ],
    labelPos: [382, 378],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [402, 392],
    boxedCardinality: true,
  },
  {
    id: 'erd-r12b',
    from: 'REL_ID_POST',
    to: 'ENT_PERF_DETAILS',
    label: '',
    waypoints: [
      [305, 460],
      [305, 539],
    ],
    labelPos: [305, 500],
    arrowEnd: false,
    doubleLine: true,
    cardinalityEnd: 'M',
    cardinalityEndPos: [330, 499],
    boxedCardinality: true,
  },

  // 13. Identifying Relation 2: PerformanceMetric [1] --- <<يُعرّف بـ>> === [M] Weak Entity (تفاصيل قياس الأداء)
  {
    id: 'erd-r13a',
    from: 'ENT_METRIC',
    to: 'REL_ID_METRIC',
    label: '',
    waypoints: [
      [419, 796],
      [351, 725],
    ],
    labelPos: [385, 760],
    arrowEnd: false,
    cardinalityStart: '1',
    cardinalityStartPos: [402, 742],
    boxedCardinality: true,
  },
  {
    id: 'erd-r13b',
    from: 'REL_ID_METRIC',
    to: 'ENT_PERF_DETAILS',
    label: '',
    waypoints: [
      [305, 680],
      [305, 601],
    ],
    labelPos: [305, 640],
    arrowEnd: false,
    doubleLine: true,
    cardinalityEnd: 'M',
    cardinalityEndPos: [330, 641],
    boxedCardinality: true,
  },
];

const fanResults = ENTITY_FANS.map(buildChenEntityFan);
const allFanNodes = fanResults.flatMap((r) => r.nodes);
const allFanEdges = fanResults.flatMap((r) => r.edges);

export const ERD_DIAGRAM: DiagramSpec = {
  id: 'erd-system',
  figureNumber: 'شكل (3.17)',
  sectionNumber: '3.4.5',
  category: 'erd',
  categoryLabel: 'مخطط الكينونات والعلاقات (ERD)',
  title: 'مخطط الكينونات والعلاقات (ERD) — تصميم تشين القياسي للطباعة A4',
  subtitle:
    'الكينونات القوية العشر والكيان الضعيف «تفاصيل قياس الأداء» بعلاقاته التعريفية ودرجاتها (1 : M و M : N) بنسبة A4 أفقية',
  description:
    'يعرض مخطط الكينونات والعلاقات (ERD) وفق نموذج تشين الأكاديمي القياسي البنية البياناتية الشاملة لمنصة جدولة النشر على فيسبوك وإدارة المحتوى التسويقي، متضمناً الكينونات القوية (الدور، الصلاحية بعلاقة M:N، المستخدم، صفحة فيسبوك، المنشور التسويقي، سجل أنشطة النظام، الخطة التسويقية، مخرج الذكاء، مهمة الجدولة، ومؤشر الأداء بصفتيه معرف المؤشر واسم المؤشر) مع الإبقاء على العلاقة المباشرة «يُقاس بـ» وإضافة الكيان الضعيف «تفاصيل قياس الأداء» المرتبط بعلاقتين تعريفيتين مع كل من المنشور التسويقي ومؤشر الأداء ومفتاحه الجزئي «معرف التفصيل» والمفتاح المركب (id المنشور + معرف المؤشر + معرف التفصيل).',
  urIds: ['UR-01', 'UR-02', 'UR-03', 'UR-04', 'UR-05', 'UR-06', 'UR-07'],
  frIds: ['FR-01', 'FR-04', 'FR-08', 'FR-10', 'FR-12', 'FR-17', 'FR-25', 'FR-28', 'FR-33'],
  width: 1956,
  height: 1120,
  nodes: [...allFanNodes, ...WEAK_ENTITY_NODES, ...RELATION_NODES],
  edges: [...allFanEdges, ...WEAK_ENTITY_ATTR_EDGES, ...RELATION_EDGES],
};
