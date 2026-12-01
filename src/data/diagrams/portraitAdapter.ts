import type { DiagramEdge, DiagramNode, DiagramSpec } from '../../types/diagram';
import {
  buildChenEntityFan,
  ENTITY_FANS,
  WEAK_ENTITY_NODES,
  WEAK_ENTITY_ATTR_EDGES,
  RELATION_NODES,
  RELATION_EDGES,
  type FanSpec,
} from './erd';

/**
 * Robust helper to snap arrow start/end to node perimeters.
 */
function snapPointToNode(node: DiagramNode, targetPt: [number, number]): [number, number] {
  const cx = node.x + node.w / 2;
  const cy = node.y + node.h / 2;
  const dx = targetPt[0] - cx;
  const dy = targetPt[1] - cy;

  if (node.type === 'erd_attr') {
    const rx = node.w / 2;
    const ry = node.h / 2;
    const angle = Math.atan2(dy, dx);
    return [Math.round(cx + rx * Math.cos(angle)), Math.round(cy + ry * Math.sin(angle))];
  }

  if (node.type === 'erd_chen_relation' || node.type === 'erd_chen_identifying_relation') {
    // Diamond shape: vertices at top, bottom, left, right
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx > 0 ? [node.x + node.w, cy] : [node.x, cy];
    } else {
      return dy > 0 ? [cx, node.y + node.h] : [cx, node.y];
    }
  }

  // Rectangles / Rounded rects
  const aspect = (node.w / 2) / (node.h / 2);
  const tan = Math.abs(dy) > 0 ? Math.abs(dx / dy) : 999;
  if (tan >= aspect) {
    // Hits left or right face
    const px = dx > 0 ? node.x + node.w : node.x;
    const py = Math.max(node.y + 10, Math.min(node.y + node.h - 10, targetPt[1]));
    return [px, py];
  } else {
    // Hits top or bottom face
    const py = dy > 0 ? node.y + node.h : node.y;
    const px = Math.max(node.x + 10, Math.min(node.x + node.w - 10, targetPt[0]));
    return [px, py];
  }
}

/**
 * CONTEXT DIAGRAM (dfd-context) - Dedicated Portrait A4 Layout
 */
function buildPortraitContextDiagram(raw: DiagramSpec): DiagramSpec {
  const targetW = 1040;
  const targetH = 1480;

  const nodeMap = new Map<string, DiagramNode>();
  raw.nodes.forEach((n) => {
    if (n.id === 'P0') {
      nodeMap.set(n.id, { ...n, x: 380, y: 520, w: 280, h: 440 });
    } else if (n.id === 'E_USER') {
      nodeMap.set(n.id, { ...n, x: 820, y: 520, w: 180, h: 440 });
    } else if (n.id === 'E_META') {
      nodeMap.set(n.id, { ...n, x: 40, y: 520, w: 180, h: 440 });
    } else if (n.id === 'E_ADMIN') {
      nodeMap.set(n.id, { ...n, x: 320, y: 50, w: 400, h: 74 });
    } else if (n.id === 'E_AI') {
      nodeMap.set(n.id, { ...n, x: 320, y: 1320, w: 400, h: 74 });
    } else {
      nodeMap.set(n.id, { ...n });
    }
  });

  const edgeMap: Record<string, Partial<DiagramEdge>> = {
    'ctx-e1': { waypoints: [[820, 560], [660, 560]], labelPos: [740, 560], labelWidth: 150 },
    'ctx-e2': { waypoints: [[820, 620], [660, 620]], labelPos: [740, 620], labelWidth: 150 },
    'ctx-e3': { waypoints: [[820, 680], [660, 680]], labelPos: [740, 680], labelWidth: 150 },
    'ctx-e3b': { waypoints: [[820, 740], [660, 740]], labelPos: [740, 740], labelWidth: 150 },
    'ctx-e4': { waypoints: [[660, 800], [820, 800]], labelPos: [740, 800], labelWidth: 150 },
    'ctx-e5': { waypoints: [[660, 860], [820, 860]], labelPos: [740, 860], labelWidth: 150 },
    'ctx-e8': { waypoints: [[380, 580], [220, 580]], labelPos: [300, 580], labelWidth: 150 },
    'ctx-e9': { waypoints: [[220, 660], [380, 660]], labelPos: [300, 660], labelWidth: 150 },
    'ctx-e10': { waypoints: [[380, 740], [220, 740]], labelPos: [300, 740], labelWidth: 150 },
    'ctx-e11': { waypoints: [[220, 820], [380, 820]], labelPos: [300, 820], labelWidth: 150 },
    'ctx-e6': { waypoints: [[460, 124], [460, 520]], labelPos: [460, 260], labelWidth: 200 },
    'ctx-e7': { waypoints: [[580, 520], [580, 124]], labelPos: [580, 390], labelWidth: 200 },
    'ctx-e12': { waypoints: [[440, 960], [440, 1320]], labelPos: [440, 1050], labelWidth: 190 },
    'ctx-e13': { waypoints: [[520, 1320], [520, 960]], labelPos: [520, 1140], labelWidth: 190 },
    'ctx-e14': { waypoints: [[600, 960], [600, 1320]], labelPos: [600, 1230], labelWidth: 190 },
  };

  const edges: DiagramEdge[] = raw.edges.map((e) => {
    const override = edgeMap[e.id];
    if (override) {
      return { ...e, ...override };
    }
    return e;
  });

  return {
    ...raw,
    width: targetW,
    height: targetH,
    nodes: Array.from(nodeMap.values()),
    edges,
  };
}

/**
 * LEVEL 0 DIAGRAM (dfd-level0) - Dedicated Portrait A4 Layout
 */
function buildPortraitLevel0Diagram(raw: DiagramSpec): DiagramSpec {
  const targetW = 1140;
  const targetH = 1620;

  const nodeMap = new Map<string, DiagramNode>();

  const procYMap: Record<string, number> = {
    P1: 140,
    P2: 330,
    P3: 520,
    P4: 710,
    P5: 900,
    P6: 1090,
    P7: 1280,
  };

  const dsYMap: Record<string, number> = {
    D1: 110,
    D2: 180,
    D8: 345,
    D4: 535,
    D3: 725,
    D5: 915,
    D6: 1105,
    D7: 1295,
  };

  raw.nodes.forEach((n) => {
    if (procYMap[n.id] !== undefined) {
      nodeMap.set(n.id, { ...n, x: 480, y: procYMap[n.id], w: 280, h: 92 });
    } else if (dsYMap[n.id] !== undefined) {
      nodeMap.set(n.id, { ...n, x: 180, y: dsYMap[n.id], w: 220, h: 52 });
    } else if (n.id === 'E_ADMIN') {
      nodeMap.set(n.id, { ...n, x: 930, y: 220, w: 170, h: 80 });
    } else if (n.id === 'E_USER') {
      nodeMap.set(n.id, { ...n, x: 930, y: 550, w: 170, h: 360 });
    } else if (n.id === 'E_AI') {
      nodeMap.set(n.id, { ...n, x: 20, y: 880, w: 120, h: 100 });
    } else if (n.id === 'E_META') {
      nodeMap.set(n.id, { ...n, x: 20, y: 1120, w: 120, h: 180 });
    } else {
      nodeMap.set(n.id, { ...n });
    }
  });

  const edgeMap: Record<string, Partial<DiagramEdge>> = {
    // Admin <-> P2
    'dfd-level0': { waypoints: [[930, 250], [840, 250], [840, 360], [760, 360]], labelPos: [840, 305], labelWidth: 140 },
    'l0-p2-admin': { waypoints: [[760, 390], [880, 390], [880, 275], [930, 275]], labelPos: [880, 335], labelWidth: 140 },

    // User -> Processes (dedicated parallel corridor lanes)
    'l0-u-p1': { waypoints: [[930, 580], [800, 580], [800, 186], [760, 186]], labelPos: [800, 380], labelWidth: 150 },
    'l0-u-p3': { waypoints: [[930, 630], [825, 630], [825, 566], [760, 566]], labelPos: [825, 598], labelWidth: 140 },
    'l0-u-p4': { waypoints: [[930, 680], [850, 680], [850, 756], [760, 756]], labelPos: [850, 718], labelWidth: 140 },
    'l0-u-p5': { waypoints: [[930, 730], [875, 730], [875, 946], [760, 946]], labelPos: [875, 838], labelWidth: 140 },
    'l0-u-p6': { waypoints: [[930, 780], [900, 780], [900, 1136], [760, 1136]], labelPos: [900, 958], labelWidth: 140 },
    'l0-u-p7': { waypoints: [[930, 830], [920, 830], [920, 1326], [760, 1326]], labelPos: [920, 1078], labelWidth: 140 },

    // Process -> Datastores
    'l0-p1-d1': { waypoints: [[480, 150], [400, 150]], labelPos: [440, 150], labelWidth: 110 },
    'l0-p1-d2': { waypoints: [[480, 206], [400, 206]], labelPos: [440, 206], labelWidth: 110 },
    'l0-p2-d1': { waypoints: [[480, 350], [440, 350], [440, 136], [400, 136]], labelPos: [440, 240], labelWidth: 110 },
    'l0-p2-d8': { waypoints: [[480, 371], [400, 371]], labelPos: [440, 371], labelWidth: 110 },
    'l0-p3-d4': { waypoints: [[480, 561], [400, 561]], labelPos: [440, 561], labelWidth: 110 },
    'l0-p4-d3': { waypoints: [[480, 751], [400, 751]], labelPos: [440, 751], labelWidth: 110 },
    'l0-p5-d5': { waypoints: [[480, 941], [400, 941]], labelPos: [440, 941], labelWidth: 110 },
    'l0-p6-d6': { waypoints: [[480, 1131], [400, 1131]], labelPos: [440, 1131], labelWidth: 110 },
    'l0-p7-d7': { waypoints: [[480, 1321], [400, 1321]], labelPos: [440, 1321], labelWidth: 110 },

    // Inter-process flows
    'l0-p4-p3': { waypoints: [[620, 710], [620, 612]], labelPos: [620, 661], labelWidth: 130 },
    'l0-p5-p4': { waypoints: [[620, 802], [620, 900]], labelPos: [620, 851], labelWidth: 130 },
    'l0-p6-p7': { waypoints: [[620, 1182], [620, 1280]], labelPos: [620, 1231], labelWidth: 130 },

    // External AI flows
    'l0-ai-p4': { waypoints: [[140, 910], [160, 910], [160, 770], [480, 770]], labelPos: [160, 840], labelWidth: 120 },
    'l0-p5-ai-req': { waypoints: [[480, 920], [160, 920], [160, 940], [140, 940]], labelPos: [290, 920], labelWidth: 130 },
    'l0-ai-p5-out': { waypoints: [[140, 960], [480, 960]], labelPos: [310, 960], labelWidth: 130 },

    // External Meta flows
    'l0-meta-p1': { waypoints: [[480, 220], [150, 220], [150, 1140], [140, 1140]], labelPos: [150, 680], labelWidth: 130 },
    'l0-meta-p2': { waypoints: [[480, 390], [160, 390], [160, 1180], [140, 1180]], labelPos: [160, 780], labelWidth: 130 },
    'l0-meta-p6': { waypoints: [[480, 1160], [140, 1160]], labelPos: [310, 1160], labelWidth: 130 },
    'l0-meta-p7': { waypoints: [[480, 1340], [160, 1340], [160, 1260], [140, 1260]], labelPos: [310, 1340], labelWidth: 130 },
  };

  const edges: DiagramEdge[] = raw.edges.map((e) => {
    const override = edgeMap[e.id];
    if (override) {
      return { ...e, ...override };
    }
    return e;
  });

  return {
    ...raw,
    width: targetW,
    height: targetH,
    nodes: Array.from(nodeMap.values()),
    edges,
  };
}

/**
 * LEVEL 1 DIAGRAMS (dfd-l1-p1 to dfd-l1-p7) - Dedicated Portrait A4 Layout
 */
function buildPortraitLevel1Diagram(raw: DiagramSpec): DiagramSpec {
  const targetW = 1040;
  const targetH = 1480;

  const procs = raw.nodes.filter((n) => n.id.startsWith('P')).sort((a, b) => a.id.localeCompare(b.id));
  const ents = raw.nodes.filter((n) => n.id.startsWith('E_'));
  const dss = raw.nodes.filter((n) => n.id.startsWith('D'));

  const nodeMap = new Map<string, DiagramNode>();
  const N = procs.length;
  const topPad = 120;
  const bottomPad = 140;
  const availH = targetH - topPad - bottomPad;
  const pitch = Math.floor(availH / Math.max(1, N));

  // Center column: Processes
  procs.forEach((p, idx) => {
    const py = topPad + idx * pitch + Math.floor((pitch - 92) / 2);
    nodeMap.set(p.id, { ...p, x: 380, y: py, w: 320, h: 92 });
  });

  // Right column: Entities
  ents.forEach((e, idx) => {
    const totalEntH = Math.min(520, N * 80);
    const entH = Math.floor(totalEntH / Math.max(1, ents.length));
    const ey = topPad + idx * (entH + 40) + Math.floor((availH - totalEntH) / 2);
    nodeMap.set(e.id, { ...e, x: 840, y: ey, w: 160, h: entH });
  });

  // Left column: Datastores
  dss.forEach((ds, idx) => {
    const dsPitch = Math.floor(availH / Math.max(1, dss.length));
    const dy = topPad + idx * dsPitch + Math.floor((dsPitch - 58) / 2);
    nodeMap.set(ds.id, { ...ds, x: 40, y: dy, w: 200, h: 58 });
  });

  // Route edges orthogonally between nodes
  const edges: DiagramEdge[] = raw.edges.map((edge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    if (!fromNode || !toNode) return edge;

    let waypoints: [number, number][];
    let labelPos: [number, number];

    // Case 1: Entity -> Process (Right to Center)
    if (edge.from.startsWith('E_') && edge.to.startsWith('P')) {
      const fromPt: [number, number] = [fromNode.x, fromNode.y + fromNode.h / 2];
      const toPt: [number, number] = [toNode.x + toNode.w, toNode.y + toNode.h / 2];
      if (Math.abs(fromPt[1] - toPt[1]) < 8) {
        waypoints = [fromPt, toPt];
      } else {
        const laneX = Math.round((fromNode.x + toNode.x + toNode.w) / 2);
        waypoints = [fromPt, [laneX, fromPt[1]], [laneX, toPt[1]], toPt];
      }
      labelPos = [Math.round((fromPt[0] + toPt[0]) / 2), Math.round((fromPt[1] + toPt[1]) / 2)];
    }
    // Case 2: Process -> Entity (Center to Right)
    else if (edge.from.startsWith('P') && edge.to.startsWith('E_')) {
      const fromPt: [number, number] = [fromNode.x + fromNode.w, fromNode.y + fromNode.h / 2];
      const toPt: [number, number] = [toNode.x, toNode.y + toNode.h / 2];
      if (Math.abs(fromPt[1] - toPt[1]) < 8) {
        waypoints = [fromPt, toPt];
      } else {
        const laneX = Math.round((fromNode.x + fromNode.w + toNode.x) / 2);
        waypoints = [fromPt, [laneX, fromPt[1]], [laneX, toPt[1]], toPt];
      }
      labelPos = [Math.round((fromPt[0] + toPt[0]) / 2), Math.round((fromPt[1] + toPt[1]) / 2)];
    }
    // Case 3: Process -> Datastore (Center to Left)
    else if (edge.from.startsWith('P') && edge.to.startsWith('D')) {
      const fromPt: [number, number] = [fromNode.x, fromNode.y + fromNode.h / 2];
      const toPt: [number, number] = [toNode.x + toNode.w, toNode.y + toNode.h / 2];
      if (Math.abs(fromPt[1] - toPt[1]) < 8) {
        waypoints = [fromPt, toPt];
      } else {
        const laneX = Math.round((fromNode.x + toNode.x + toNode.w) / 2);
        waypoints = [fromPt, [laneX, fromPt[1]], [laneX, toPt[1]], toPt];
      }
      labelPos = [Math.round((fromPt[0] + toPt[0]) / 2), Math.round((fromPt[1] + toPt[1]) / 2)];
    }
    // Case 4: Datastore -> Process (Left to Center)
    else if (edge.from.startsWith('D') && edge.to.startsWith('P')) {
      const fromPt: [number, number] = [fromNode.x + fromNode.w, fromNode.y + fromNode.h / 2];
      const toPt: [number, number] = [toNode.x, toNode.y + toNode.h / 2];
      if (Math.abs(fromPt[1] - toPt[1]) < 8) {
        waypoints = [fromPt, toPt];
      } else {
        const laneX = Math.round((fromNode.x + fromNode.w + toNode.x) / 2);
        waypoints = [fromPt, [laneX, fromPt[1]], [laneX, toPt[1]], toPt];
      }
      labelPos = [Math.round((fromPt[0] + toPt[0]) / 2), Math.round((fromPt[1] + toPt[1]) / 2)];
    }
    // Case 5: Process -> Process (Vertical sequential)
    else {
      const fromPt: [number, number] = [fromNode.x + fromNode.w / 2, fromNode.y + fromNode.h];
      const toPt: [number, number] = [toNode.x + toNode.w / 2, toNode.y];
      waypoints = [fromPt, toPt];
      labelPos = [fromPt[0], Math.round((fromPt[1] + toPt[1]) / 2)];
    }

    return {
      ...edge,
      waypoints,
      labelPos,
      labelWidth: 140,
    };
  });

  return {
    ...raw,
    width: targetW,
    height: targetH,
    nodes: Array.from(nodeMap.values()),
    edges,
  };
}

/**
 * LEVEL 2 DIAGRAMS (dfd-l2-*) - Dedicated Portrait A4 Layout
 */
function buildPortraitLevel2Diagram(raw: DiagramSpec): DiagramSpec {
  const targetW = 860;
  const targetH = 1220;

  const nodeMap = new Map<string, DiagramNode>();
  const procs = raw.nodes.filter((n) => n.id.startsWith('P')).sort((a, b) => a.id.localeCompare(b.id));
  const ents = raw.nodes.filter((n) => n.id.startsWith('E_'));
  const dss = raw.nodes.filter((n) => n.id.startsWith('D'));

  // Top: Entity
  ents.forEach((e, idx) => {
    const ew = Math.floor(520 / Math.max(1, ents.length));
    nodeMap.set(e.id, { ...e, x: 170 + idx * (ew + 20), y: 40, w: ew, h: 70 });
  });

  // Center: 4 Processes
  const procYPositions = [180, 370, 560, 750];
  procs.forEach((p, idx) => {
    const py = procYPositions[idx] ?? 180 + idx * 190;
    nodeMap.set(p.id, { ...p, x: 240, y: py, w: 380, h: 96 });
  });

  // Bottom: Datastores
  dss.forEach((ds, idx) => {
    const dw = Math.floor(520 / Math.max(1, dss.length));
    nodeMap.set(ds.id, { ...ds, x: 170 + idx * (dw + 20), y: 950, w: dw, h: 62 });
  });

  const edges: DiagramEdge[] = raw.edges.map((edge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    if (!fromNode || !toNode) return edge;

    let waypoints: [number, number][];
    let labelPos: [number, number];

    // Entity to top process
    if (edge.from.startsWith('E_') && edge.to.startsWith('P')) {
      waypoints = [[430, 110], [430, 180]];
      labelPos = [430, 145];
    }
    // Process to Process (downward cascade)
    else if (edge.from.startsWith('P') && edge.to.startsWith('P')) {
      const fromPt: [number, number] = [fromNode.x + fromNode.w / 2, fromNode.y + fromNode.h];
      const toPt: [number, number] = [toNode.x + toNode.w / 2, toNode.y];
      waypoints = [fromPt, toPt];
      labelPos = [430, Math.round((fromPt[1] + toPt[1]) / 2)];
    }
    // Feedback to Entity (Right corridor bypass)
    else if (edge.from.startsWith('P') && edge.to.startsWith('E_')) {
      const fromY = fromNode.y + fromNode.h / 2;
      waypoints = [[fromNode.x + fromNode.w, fromY], [740, fromY], [740, 75], [toNode.x + toNode.w, 75]];
      labelPos = [740, Math.round((fromY + 75) / 2)];
    }
    // Process to Datastore (Left corridor bypass)
    else if (edge.from.startsWith('P') && edge.to.startsWith('D')) {
      const fromY = fromNode.y + fromNode.h / 2;
      const laneX = 140;
      waypoints = [[fromNode.x, fromY], [laneX, fromY], [laneX, 980], [toNode.x, 980]];
      labelPos = [laneX, Math.round((fromY + 980) / 2)];
    }
    // Datastore to Process (Left corridor bypass)
    else {
      const toY = toNode.y + toNode.h / 2;
      const laneX = 80;
      waypoints = [[fromNode.x, 980], [laneX, 980], [laneX, toY], [toNode.x, toY]];
      labelPos = [laneX, Math.round((toY + 980) / 2)];
    }

    return {
      ...edge,
      waypoints,
      labelPos,
      labelWidth: 140,
    };
  });

  return {
    ...raw,
    width: targetW,
    height: targetH,
    nodes: Array.from(nodeMap.values()),
    edges,
  };
}

/**
 * CHEN ERD (erd) - Dedicated 4-Tier Portrait A4 Layout
 */
function buildPortraitErdDiagram(raw: DiagramSpec): DiagramSpec {
  const targetW = 1200;
  const targetH = 1720;

  // Portrait Fan specs across 4 vertical tiers
  const portraitFans: FanSpec[] = [
    // Tier 1: Access & Administration (cy = 190, up)
    {
      entityId: 'ENT_USER',
      entityLabel: 'المستخدم\nUser',
      cx: 240,
      cy: 190,
      direction: 'up',
      radiusX: 130,
      radiusY: 150,
      angleSpreadDeg: 110,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_USER')!.attrs,
    },
    {
      entityId: 'ENT_ROLE',
      entityLabel: 'الدور\nRole',
      cx: 600,
      cy: 190,
      direction: 'up',
      radiusX: 120,
      radiusY: 140,
      angleSpreadDeg: 90,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_ROLE')!.attrs,
    },
    {
      entityId: 'ENT_PERMISSION',
      entityLabel: 'الصلاحية\nPermission',
      cx: 960,
      cy: 190,
      direction: 'up',
      radiusX: 120,
      radiusY: 140,
      angleSpreadDeg: 90,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_PERMISSION')!.attrs,
    },

    // Tier 2: Planning & AI Generation (cy = 580, down)
    {
      entityId: 'ENT_ADMIN_LOG',
      entityLabel: 'سجل النظام\nAudit Log',
      cx: 160,
      cy: 580,
      direction: 'down',
      radiusX: 120,
      radiusY: 140,
      angleSpreadDeg: 90,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_ADMIN_LOG')!.attrs,
    },
    {
      entityId: 'ENT_PLAN',
      entityLabel: 'خطة النشر\nPublishing Plan',
      cx: 520,
      cy: 580,
      direction: 'down',
      radiusX: 130,
      radiusY: 150,
      angleSpreadDeg: 100,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_PLAN')!.attrs,
    },
    {
      entityId: 'ENT_AI_OUT',
      entityLabel: 'مخرجات الذكاء\nAI Generation',
      cx: 900,
      cy: 580,
      direction: 'down',
      radiusX: 130,
      radiusY: 150,
      angleSpreadDeg: 100,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_AI_OUT')!.attrs,
    },

    // Tier 3: Facebook Pages & Posts (cy = 980, up)
    {
      entityId: 'ENT_JOB',
      entityLabel: 'المهمة المجدولة\nScheduled Job',
      cx: 200,
      cy: 980,
      direction: 'up',
      radiusX: 120,
      radiusY: 140,
      angleSpreadDeg: 90,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_JOB')!.attrs,
    },
    {
      entityId: 'ENT_POST',
      entityLabel: 'المنشور\nPost',
      cx: 580,
      cy: 980,
      direction: 'up',
      radiusX: 135,
      radiusY: 150,
      angleSpreadDeg: 105,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_POST')!.attrs,
    },
    {
      entityId: 'ENT_PAGE',
      entityLabel: 'صفحة فيسبوك\nFacebook Page',
      cx: 960,
      cy: 980,
      direction: 'up',
      radiusX: 130,
      radiusY: 150,
      angleSpreadDeg: 100,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_PAGE')!.attrs,
    },

    // Tier 4: Analytics & Metrics (cy = 1380, down)
    {
      entityId: 'ENT_METRIC',
      entityLabel: 'مؤشر الأداء\nPerformance Metric',
      cx: 740,
      cy: 1380,
      direction: 'down',
      radiusX: 130,
      radiusY: 150,
      angleSpreadDeg: 100,
      attrs: ENTITY_FANS.find((f) => f.entityId === 'ENT_METRIC')!.attrs,
    },
  ];

  const fanResults = portraitFans.map(buildChenEntityFan);
  const fanNodes = fanResults.flatMap((r) => r.nodes);
  const fanEdges = fanResults.flatMap((r) => r.edges);

  // Weak Entity and its attributes at Tier 4
  const weakNodes: DiagramNode[] = [
    {
      id: 'ENT_PERF_DETAILS',
      type: 'erd_chen_weak_entity',
      label: 'تفاصيل قياس الأداء\nPerformance Details',
      x: 240,
      y: 1350,
      w: 180,
      h: 64,
    },
    {
      id: 'ENT_PERF_DETAILS_attr_1',
      type: 'erd_attr',
      label: 'معرف التفصيل',
      isPartialKey: true,
      rotation: 0,
      x: 60,
      y: 1300,
      w: 120,
      h: 36,
    },
    {
      id: 'ENT_PERF_DETAILS_attr_2',
      type: 'erd_attr',
      label: 'نوع القياس',
      rotation: 0,
      x: 60,
      y: 1360,
      w: 120,
      h: 36,
    },
    {
      id: 'ENT_PERF_DETAILS_attr_3',
      type: 'erd_attr',
      label: 'قيمة القياس',
      rotation: 0,
      x: 60,
      y: 1420,
      w: 120,
      h: 36,
    },
    {
      id: 'ENT_PERF_DETAILS_attr_4',
      type: 'erd_attr',
      label: 'وقت الجلب',
      rotation: 0,
      x: 60,
      y: 1480,
      w: 120,
      h: 36,
    },
    {
      id: 'ERD_PERF_NOTE',
      type: 'erd_note',
      label:
        'توضيح الكيان الضعيف (تفاصيل قياس الأداء)\nالمفتاح الجزئي: معرف التفصيل (مسطّر بخط متقطع)\nالمفتاح المركب: (id المنشور + معرف المؤشر + معرف التفصيل)\nيحدد نوع المؤشر/تفاصيل القياس (الإعجابات، التعليقات، المشاركات، الوصول)',
      x: 240,
      y: 1540,
      w: 680,
      h: 90,
    },
  ];

  const weakEdges: DiagramEdge[] = [
    {
      id: 'edge_ENT_PERF_DETAILS_attr_1',
      from: 'ENT_PERF_DETAILS',
      to: 'ENT_PERF_DETAILS_attr_1',
      label: '',
      waypoints: [[240, 1360], [180, 1318]],
      labelPos: [210, 1339],
      arrowEnd: true,
      thinAttrArrow: true,
    },
    {
      id: 'edge_ENT_PERF_DETAILS_attr_2',
      from: 'ENT_PERF_DETAILS',
      to: 'ENT_PERF_DETAILS_attr_2',
      label: '',
      waypoints: [[240, 1378], [180, 1378]],
      labelPos: [210, 1378],
      arrowEnd: true,
      thinAttrArrow: true,
    },
    {
      id: 'edge_ENT_PERF_DETAILS_attr_3',
      from: 'ENT_PERF_DETAILS',
      to: 'ENT_PERF_DETAILS_attr_3',
      label: '',
      waypoints: [[240, 1396], [180, 1438]],
      labelPos: [210, 1417],
      arrowEnd: true,
      thinAttrArrow: true,
    },
    {
      id: 'edge_ENT_PERF_DETAILS_attr_4',
      from: 'ENT_PERF_DETAILS',
      to: 'ENT_PERF_DETAILS_attr_4',
      label: '',
      waypoints: [[240, 1414], [180, 1498]],
      labelPos: [210, 1456],
      arrowEnd: true,
      thinAttrArrow: true,
    },
  ];

  // 14 Relation Diamonds positioned midway between connected entities
  const relPositions: Record<string, [number, number]> = {
    REL_ROLE: [384, 146],
    REL_ROLE_PERM: [744, 146],
    REL_LOG: [124, 346],
    REL_CREATE_PLAN: [344, 346],
    REL_GENERATE: [674, 536],
    REL_ORGANIZE: [514, 746],
    REL_APPROVE: [704, 746],
    REL_CONNECT: [944, 546],
    REL_CONTAINS: [734, 936],
    REL_SCHEDULE: [354, 936],
    REL_RECORD: [164, 1146],
    REL_MEASURE: [624, 1146],
    REL_ID_POST: [414, 1146],
    REL_ID_METRIC: [484, 1336],
  };

  const relNodes: DiagramNode[] = RELATION_NODES.map((rn) => {
    const pos = relPositions[rn.id];
    if (pos) {
      return { ...rn, x: pos[0], y: pos[1] };
    }
    return rn;
  });

  // Updated relation edges with clean orthogonal waypoints
  const edgeCoordMap: Record<string, Partial<DiagramEdge>> = {
    'erd-r0a': { waypoints: [[674, 190], [744, 190]], labelPos: [709, 190], cardinalityStartPos: [690, 170] },
    'erd-r0b': { waypoints: [[816, 190], [886, 190]], labelPos: [851, 190], cardinalityEndPos: [870, 170] },
    'erd-r1a': { waypoints: [[526, 190], [456, 190]], labelPos: [491, 190], cardinalityStartPos: [506, 170] },
    'erd-r1b': { waypoints: [[384, 190], [314, 190]], labelPos: [349, 190], cardinalityEndPos: [334, 170] },
    'erd-r2a': { waypoints: [[240, 217], [240, 590], [944, 590]], labelPos: [592, 590], cardinalityStartPos: [260, 237] },
    'erd-r2b': { waypoints: [[980, 634], [980, 953]], labelPos: [980, 793], cardinalityEndPos: [960, 933] },
    'erd-r3a': { waypoints: [[886, 980], [806, 980]], labelPos: [846, 980], cardinalityStartPos: [866, 960] },
    'erd-r3b': { waypoints: [[734, 980], [654, 980]], labelPos: [694, 980], cardinalityEndPos: [674, 960] },
    'erd-r4a': { waypoints: [[240, 217], [240, 390], [196, 390]], labelPos: [218, 390], cardinalityStartPos: [260, 237] },
    'erd-r4b': { waypoints: [[160, 434], [160, 553]], labelPos: [160, 493], cardinalityEndPos: [180, 533] },
    'erd-r5a': { waypoints: [[240, 217], [240, 390], [344, 390]], labelPos: [292, 390], cardinalityStartPos: [260, 237] },
    'erd-r5b': { waypoints: [[416, 390], [520, 390], [520, 553]], labelPos: [468, 390], cardinalityEndPos: [540, 533] },
    'erd-r6a': { waypoints: [[520, 607], [520, 746], [514, 746]], labelPos: [520, 676], cardinalityStartPos: [540, 627] },
    'erd-r6b': { waypoints: [[550, 834], [580, 834], [580, 953]], labelPos: [565, 834], cardinalityEndPos: [600, 933] },
    'erd-r7a': { waypoints: [[900, 607], [900, 790], [776, 790]], labelPos: [838, 790], cardinalityStartPos: [880, 627] },
    'erd-r7b': { waypoints: [[704, 790], [600, 790], [600, 953]], labelPos: [652, 790], cardinalityEndPos: [620, 933] },
    'erd-r8a': { waypoints: [[506, 980], [426, 980]], labelPos: [466, 980], cardinalityStartPos: [486, 960] },
    'erd-r8b': { waypoints: [[354, 980], [274, 980]], labelPos: [314, 980], cardinalityEndPos: [294, 960] },
    'erd-r9a': { waypoints: [[600, 1007], [600, 1190], [624, 1190]], labelPos: [600, 1098], cardinalityStartPos: [620, 1027] },
    'erd-r9b': { waypoints: [[696, 1190], [740, 1190], [740, 1353]], labelPos: [718, 1190], cardinalityEndPos: [760, 1333] },
    'erd-r10a': { waypoints: [[594, 580], [674, 580]], labelPos: [634, 580], cardinalityStartPos: [614, 560] },
    'erd-r10b': { waypoints: [[746, 580], [826, 580]], labelPos: [786, 580], cardinalityEndPos: [806, 560] },
    'erd-r11a': { waypoints: [[200, 1007], [200, 1146]], labelPos: [200, 1076], cardinalityStartPos: [220, 1027] },
    'erd-r11b': { waypoints: [[200, 1234], [200, 1380], [666, 1380]], labelPos: [433, 1380], cardinalityEndPos: [646, 1360] },
    'erd-r12a': { waypoints: [[580, 1007], [580, 1190], [486, 1190]], labelPos: [533, 1190], cardinalityStartPos: [560, 1027] },
    'erd-r12b': { waypoints: [[414, 1190], [330, 1190], [330, 1350]], labelPos: [372, 1190], cardinalityEndPos: [310, 1330] },
    'erd-r13a': { waypoints: [[666, 1380], [556, 1380]], labelPos: [611, 1380], cardinalityStartPos: [646, 1360] },
    'erd-r13b': { waypoints: [[484, 1380], [420, 1380]], labelPos: [452, 1380], cardinalityEndPos: [400, 1360] },
  };

  const relEdges: DiagramEdge[] = RELATION_EDGES.map((re) => {
    const override = edgeCoordMap[re.id];
    if (override) {
      return { ...re, ...override };
    }
    return re;
  });

  return {
    ...raw,
    width: targetW,
    height: targetH,
    nodes: [...fanNodes, ...weakNodes, ...relNodes],
    edges: [...fanEdges, ...weakEdges, ...relEdges],
  };
}

/**
 * Universal portrait adapter for graduation documentation (A4 vertical printing).
 */
export function toPortraitDiagram(raw: DiagramSpec): DiagramSpec {
  if (raw.category === 'context') {
    return buildPortraitContextDiagram(raw);
  }
  if (raw.category === 'level0') {
    return buildPortraitLevel0Diagram(raw);
  }
  if (raw.category === 'level1') {
    return buildPortraitLevel1Diagram(raw);
  }
  if (raw.category === 'level2') {
    return buildPortraitLevel2Diagram(raw);
  }
  if (raw.category === 'erd') {
    return buildPortraitErdDiagram(raw);
  }
  return raw;
}
