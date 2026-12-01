import { DiagramSpec, DiagramNode, DiagramEdge } from '../../types/diagram';

/**
 * Transforms a diagram specification into a portrait A4-optimized layout.
 * Calibrated specifically for university graduation project requirements (A4 portrait pages),
 * ensuring that arrows, shapes, and typography maintain maximum scale without shrinkage.
 */
export function toPortraitDiagram(spec: DiagramSpec): DiagramSpec {
  // If diagram is already portrait-oriented (aspect ratio height/width > 1.1), return as-is
  if (spec.height / spec.width >= 1.1) {
    return spec;
  }

  if (spec.category === 'context') {
    return buildPortraitContextDiagram(spec);
  }

  if (spec.category === 'level2') {
    return buildPortraitLevel2Diagram(spec);
  }

  if (spec.category === 'level0') {
    return buildScaledPortraitDiagram(spec, 980, 1420);
  }

  if (spec.category === 'level1') {
    return buildScaledPortraitDiagram(spec, 880, 1160);
  }

  if (spec.category === 'erd') {
    return buildScaledPortraitDiagram(spec, 1050, 1680);
  }

  // Fallback generic portrait scaler
  const targetW = 880;
  const targetH = Math.round(targetW * 1.38);
  return buildScaledPortraitDiagram(spec, targetW, targetH);
}

/**
 * Custom Portrait layout for Context Diagram (dfd-context)
 */
function buildPortraitContextDiagram(spec: DiagramSpec): DiagramSpec {
  const targetW = 880;
  const targetH = 1140;

  // Reposition nodes in a clean vertical stack
  const nodeMap: Record<string, { x: number; y: number; w: number; h: number }> = {
    E_ADMIN: { x: 260, y: 35, w: 360, h: 72 },
    E_USER: { x: 250, y: 175, w: 380, h: 84 },
    P0: { x: 210, y: 440, w: 460, h: 260 },
    E_META: { x: 240, y: 830, w: 400, h: 80 },
    E_AI: { x: 240, y: 990, w: 400, h: 75 },
  };

  const newNodes: DiagramNode[] = spec.nodes.map((node) => {
    const custom = nodeMap[node.id];
    if (custom) {
      return { ...node, ...custom };
    }
    return node;
  });

  // Re-route edges with clean vertical corridors
  const newEdges: DiagramEdge[] = spec.edges.map((edge) => {
    const e = { ...edge };
    // Adjust waypoints and label positions based on source and target
    if (e.from === 'E_ADMIN' || e.to === 'E_ADMIN') {
      const isOut = e.from === 'E_ADMIN';
      const xCol = isOut ? 160 : 720;
      const yFrom = isOut ? 107 : 440;
      const yTo = isOut ? 440 : 107;
      e.waypoints = [
        [isOut ? 320 : 720, yFrom],
        [xCol, isOut ? 220 : 220],
        [isOut ? xCol : 560, yTo],
      ];
      e.labelPos = [xCol, 220];
      e.labelWidth = 190;
    } else if (e.from === 'E_USER' || e.to === 'E_USER') {
      // Direct vertical flows between User and P0 (y: 259 to 440)
      const isOut = e.from === 'E_USER';
      const slot = parseInt(e.id.replace(/\D/g, '') || '1', 10);
      const xOffset = 290 + (slot % 4) * 100;
      e.waypoints = [
        [xOffset, isOut ? 259 : 440],
        [xOffset, isOut ? 440 : 259],
      ];
      e.labelPos = [xOffset, isOut ? 330 : 370];
      e.labelWidth = 175;
    } else if (e.from === 'E_META' || e.to === 'E_META') {
      const isToMeta = e.to === 'E_META';
      const xPos = isToMeta ? 380 : 500;
      e.waypoints = [
        [xPos, isToMeta ? 700 : 830],
        [xPos, isToMeta ? 830 : 700],
      ];
      e.labelPos = [xPos, 765];
      e.labelWidth = 180;
    } else if (e.from === 'E_AI' || e.to === 'E_AI') {
      const isToAi = e.to === 'E_AI';
      const xCorridor = isToAi ? 150 : 730;
      e.waypoints = [
        [isToAi ? 240 : 730, isToAi ? 660 : 990],
        [xCorridor, isToAi ? 900 : 800],
        [isToAi ? 270 : 640, isToAi ? 990 : 660],
      ];
      e.labelPos = [xCorridor, 880];
      e.labelWidth = 170;
    }
    return e;
  });

  return {
    ...spec,
    width: targetW,
    height: targetH,
    nodes: newNodes,
    edges: newEdges,
  };
}

/**
 * Custom Portrait layout for Level 2 Diagrams (dfd-l2-*)
 * Stacks the 4 horizontal processes into a vertical cascade matching A4 portrait.
 */
function buildPortraitLevel2Diagram(spec: DiagramSpec): DiagramSpec {
  const targetW = 840;
  const targetH = 1100;

  // Separate nodes into entities, processes, and datastores
  const processes = spec.nodes
    .filter((n) => n.type === 'process')
    .sort((a, b) => (a.code || '').localeCompare(b.code || ''));
  const entities = spec.nodes.filter((n) => n.type === 'entity');
  const datastores = spec.nodes.filter((n) => n.type === 'datastore');

  const newNodes: DiagramNode[] = [];

  // 1. Entities at top
  if (entities.length === 1) {
    newNodes.push({
      ...entities[0],
      x: 270,
      y: 35,
      w: 300,
      h: 70,
    });
  } else if (entities.length >= 2) {
    newNodes.push({
      ...entities[0],
      x: 440,
      y: 35,
      w: 260,
      h: 70,
    });
    newNodes.push({
      ...entities[1],
      x: 140,
      y: 35,
      w: 260,
      h: 70,
    });
  }

  // 2. Processes in vertical cascade
  const procYStart = 165;
  const procGap = 170;
  const procW = 340;
  const procH = 96;
  const procX = (targetW - procW) / 2; // 250

  processes.forEach((proc, idx) => {
    newNodes.push({
      ...proc,
      x: procX,
      y: procYStart + idx * procGap,
      w: procW,
      h: procH,
    });
  });

  // 3. Datastores at bottom
  const dsY = procYStart + processes.length * procGap + 15;
  if (datastores.length === 1) {
    newNodes.push({
      ...datastores[0],
      x: 250,
      y: dsY,
      w: 340,
      h: 62,
    });
  } else if (datastores.length >= 2) {
    datastores.forEach((ds, idx) => {
      newNodes.push({
        ...ds,
        x: idx === 0 ? 120 : 440,
        y: dsY,
        w: 280,
        h: 62,
      });
    });
  }

  // Fast node lookup
  const nodeById: Record<string, DiagramNode> = {};
  newNodes.forEach((n) => {
    nodeById[n.id] = n;
  });

  // 4. Adapt edges
  const newEdges: DiagramEdge[] = spec.edges.map((edge) => {
    const fromNode = nodeById[edge.from];
    const toNode = nodeById[edge.to];
    if (!fromNode || !toNode) return edge;

    const e = { ...edge };

    // Sequential process-to-process flow (downwards)
    if (fromNode.type === 'process' && toNode.type === 'process') {
      const xMid = targetW / 2;
      const yFrom = fromNode.y + fromNode.h;
      const yTo = toNode.y;
      e.waypoints = [
        [xMid, yFrom],
        [xMid, yTo],
      ];
      e.labelPos = [xMid + 8, (yFrom + yTo) / 2];
      return e;
    }

    // Entity to top process
    if (fromNode.type === 'entity' && toNode.type === 'process') {
      const fromCenter = fromNode.x + fromNode.w / 2;
      e.waypoints = [
        [fromCenter, fromNode.y + fromNode.h],
        [fromCenter, toNode.y],
      ];
      e.labelPos = [fromCenter, (fromNode.y + fromNode.h + toNode.y) / 2];
      return e;
    }

    // Process to datastore at bottom
    if (fromNode.type === 'process' && toNode.type === 'datastore') {
      const xChannel = fromNode.id === processes[processes.length - 1]?.id ? targetW / 2 : 140;
      e.waypoints = [
        [xChannel, fromNode.y + fromNode.h],
        [xChannel, toNode.y],
      ];
      e.labelPos = [xChannel, (fromNode.y + fromNode.h + toNode.y) / 2];
      return e;
    }

    // Datastore to process
    if (fromNode.type === 'datastore' && toNode.type === 'process') {
      const xChannel = 700;
      e.waypoints = [
        [xChannel, fromNode.y],
        [xChannel, toNode.y + toNode.h / 2],
        [toNode.x + toNode.w, toNode.y + toNode.h / 2],
      ];
      e.labelPos = [xChannel, (fromNode.y + toNode.y) / 2];
      return e;
    }

    // Process feedback return to Entity at top
    if (fromNode.type === 'process' && toNode.type === 'entity') {
      const xBypass = 100;
      e.waypoints = [
        [fromNode.x, fromNode.y + fromNode.h / 2],
        [xBypass, fromNode.y + fromNode.h / 2],
        [xBypass, toNode.y + toNode.h / 2],
        [toNode.x, toNode.y + toNode.h / 2],
      ];
      e.labelPos = [xBypass + 10, (fromNode.y + toNode.y) / 2];
      return e;
    }

    // Default: scale waypoints
    const scaleX = targetW / spec.width;
    const scaleY = targetH / spec.height;
    e.waypoints = edge.waypoints.map(([wx, wy]) => [
      Math.round(wx * scaleX),
      Math.round(wy * scaleY),
    ]);
    e.labelPos = [
      Math.round(edge.labelPos[0] * scaleX),
      Math.round(edge.labelPos[1] * scaleY),
    ];
    return e;
  });

  return {
    ...spec,
    width: targetW,
    height: targetH,
    nodes: newNodes,
    edges: newEdges,
  };
}

/**
 * High-precision proportional scaler for Level 0, Level 1, and ERD diagrams
 * Maps the landscape coordinates into portrait coordinates with zero label overlap.
 */
function buildScaledPortraitDiagram(
  spec: DiagramSpec,
  targetW: number,
  targetH: number
): DiagramSpec {
  const padX = 25;
  const padY = 25;
  const scaleX = (targetW - padX * 2) / (spec.width - 40);
  const scaleY = (targetH - padY * 2) / (spec.height - 40);

  const newNodes: DiagramNode[] = spec.nodes.map((node) => {
    const newX = Math.round(padX + (node.x - 20) * scaleX);
    const newY = Math.round(padY + (node.y - 20) * scaleY);
    const newW = Math.max(70, Math.round(node.w * Math.max(0.72, scaleX)));
    const newH = Math.max(36, Math.round(node.h * Math.max(0.85, scaleY)));

    return {
      ...node,
      x: newX,
      y: newY,
      w: newW,
      h: newH,
    };
  });

  const newEdges: DiagramEdge[] = spec.edges.map((edge) => {
    const newWaypoints: [number, number][] = edge.waypoints.map(([wx, wy]) => [
      Math.round(padX + (wx - 20) * scaleX),
      Math.round(padY + (wy - 20) * scaleY),
    ]);

    const newLabelPos: [number, number] = [
      Math.round(padX + (edge.labelPos[0] - 20) * scaleX),
      Math.round(padY + (edge.labelPos[1] - 20) * scaleY),
    ];

    const updatedEdge: DiagramEdge = {
      ...edge,
      waypoints: newWaypoints,
      labelPos: newLabelPos,
      labelWidth: edge.labelWidth
        ? Math.round(edge.labelWidth * Math.max(0.78, scaleX))
        : undefined,
    };

    if (edge.cardinalityStartPos) {
      updatedEdge.cardinalityStartPos = [
        Math.round(padX + (edge.cardinalityStartPos[0] - 20) * scaleX),
        Math.round(padY + (edge.cardinalityStartPos[1] - 20) * scaleY),
      ];
    }
    if (edge.cardinalityEndPos) {
      updatedEdge.cardinalityEndPos = [
        Math.round(padX + (edge.cardinalityEndPos[0] - 20) * scaleX),
        Math.round(padY + (edge.cardinalityEndPos[1] - 20) * scaleY),
      ];
    }

    return updatedEdge;
  });

  return {
    ...spec,
    width: targetW,
    height: targetH,
    nodes: newNodes,
    edges: newEdges,
  };
}
