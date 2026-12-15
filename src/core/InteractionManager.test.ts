import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DiagramRenderer } from './DiagramRenderer';
import { InteractionManager } from './InteractionManager';
import { RectangleNode } from '../elements/nodes/RectangleNode';
import { Edge } from '../elements/Edge';
import { MiniMap } from './overlays/MiniMap';
import { stubCanvasContext, stubAnimationFrame } from '../test/testUtils';
import { ClipboardManager } from './ClipboardManager';
import { HistoryManager, createNodeSnapshot } from './HistoryManager';
import { PropertyChangeBatcher } from './PropertyChangeBatcher';

describe('InteractionManager', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    stubCanvasContext();
    stubAnimationFrame();
  });

  it('copies and pastes selected nodes through ClipboardManager', () => {
    const canvas = document.createElement('canvas');
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 100, retina: false });
    const history = new HistoryManager();
    const interaction = new InteractionManager({ renderer });
    const clipboard = new ClipboardManager({
      renderer,
      selectionManager: interaction.selection,
      historyManager: history,
      nodeFactory: (data) => new RectangleNode(data),
      edgeFactory: (data) => new Edge(data),
    });
    const node = new RectangleNode({
      id: 'source',
      x: 10,
      y: 15,
      width: 20,
      height: 25,
    });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    clipboard.copySelection();
    clipboard.pasteSelection();

    expect(renderer.nodes.size).toBe(2);
    expect(history.undoCount).toBe(1);
    const pasted = Array.from(renderer.nodes.values()).find(
      (candidate) => candidate.id !== node.id
    );
    expect(pasted).toMatchObject({ x: 30, y: 35 });
  });

  it('batches property changes through PropertyChangeBatcher', () => {
    vi.useFakeTimers();
    try {
      const canvas = document.createElement('canvas');
      const renderer = new DiagramRenderer(canvas, { width: 200, height: 100, retina: false });
      const history = new HistoryManager();
      const batcher = new PropertyChangeBatcher({ renderer, historyManager: history });
      const node = new RectangleNode({
        id: 'batched-node',
        x: 10,
        y: 15,
        width: 20,
        height: 25,
      });
      renderer.addNode(node);
      const before = createNodeSnapshot(node);
      node.style = { fill: '#123456' };
      const after = createNodeSnapshot(node);

      batcher.queue('node', node.id, before, after);
      vi.runAllTimers();

      expect(history.undoCount).toBe(1);
      history.undo();
      expect(node.style.fill).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('deletes selected nodes on Delete key', () => {
    const canvas = document.createElement('canvas');
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 100, retina: false });
    const interaction = new InteractionManager({ renderer });

    const node = new RectangleNode({ x: 10, y: 10, width: 20, height: 20 });
    renderer.addNode(node);

    interaction.selection.select(node.id);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));

    expect(renderer.getNode(node.id)).toBeUndefined();
  });

  it('does not delete selected nodes in navigationOnly mode', () => {
    const canvas = document.createElement('canvas');
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 100, retina: false });
    const interaction = new InteractionManager({ renderer, navigationOnly: true });

    const node = new RectangleNode({ x: 10, y: 10, width: 20, height: 20 });
    renderer.addNode(node);

    interaction.selection.select(node.id);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));

    expect(renderer.getNode(node.id)).toBeDefined();
  });

  it('drags selected node and updates position', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = new InteractionManager({ renderer });

    const node = new RectangleNode({ x: 50, y: 50, width: 60, height: 40 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    const centerX = 50 + 60 / 2;
    const centerY = 50 + 40 / 2;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: centerX, clientY: centerY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: centerX + 40,
        clientY: centerY + 50,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: centerX + 40,
        clientY: centerY + 50,
        button: 0,
        bubbles: true,
      })
    );

    expect(node.x).toBe(90);
    expect(node.y).toBe(100);
  });

  it('does not drag selected node in navigationOnly mode', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = new InteractionManager({ renderer, navigationOnly: true });

    const node = new RectangleNode({ x: 50, y: 50, width: 60, height: 40 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    const centerX = 50 + 60 / 2;
    const centerY = 50 + 40 / 2;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: centerX, clientY: centerY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: centerX + 40,
        clientY: centerY + 50,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: centerX + 40,
        clientY: centerY + 50,
        button: 0,
        bubbles: true,
      })
    );

    expect(node.x).toBe(50);
    expect(node.y).toBe(50);
  });

  it('drags two nodes with editable-polyline: control points follow delta', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 200,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 200, retina: false });
    const interaction = renderer.enableInteractions({ alignToNodes: false });

    const nodeA = new RectangleNode({ x: 50, y: 80, width: 60, height: 40 });
    const nodeB = new RectangleNode({ x: 250, y: 80, width: 60, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 150, y: 50 },
        { x: 200, y: 120 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 110, y: 100 }, { x: 250, y: 100 });

    interaction.selection.select(nodeA.id);
    interaction.selection.addToSelection(nodeB.id);

    const startX = 80;
    const startY = 100;
    const deltaX = 30;
    const deltaY = -20;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: startX, clientY: startY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: startX + deltaX,
        clientY: startY + deltaY,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: startX + deltaX,
        clientY: startY + deltaY,
        button: 0,
        bubbles: true,
      })
    );

    expect(edge.controlPoints).toHaveLength(2);
    expect(edge.controlPoints![0]).toEqual({ x: 180, y: 30 });
    expect(edge.controlPoints![1]).toEqual({ x: 230, y: 100 });
  });

  it('undo restores nodes and editable-polyline control points after drag', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 200,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 200, retina: false });
    const interaction = renderer.enableInteractions({ alignToNodes: false });

    const nodeA = new RectangleNode({ x: 50, y: 80, width: 60, height: 40 });
    const nodeB = new RectangleNode({ x: 250, y: 80, width: 60, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 150, y: 50 },
        { x: 200, y: 120 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 110, y: 100 }, { x: 250, y: 100 });

    const cpBefore = [
      { x: edge.controlPoints![0]!.x, y: edge.controlPoints![0]!.y },
      { x: edge.controlPoints![1]!.x, y: edge.controlPoints![1]!.y },
    ];
    const posBeforeA = { x: nodeA.x, y: nodeA.y };

    interaction.selection.select(nodeA.id);
    interaction.selection.addToSelection(nodeB.id);

    const startX = 80;
    const startY = 100;
    const deltaX = 30;
    const deltaY = -20;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: startX, clientY: startY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: startX + deltaX,
        clientY: startY + deltaY,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: startX + deltaX,
        clientY: startY + deltaY,
        button: 0,
        bubbles: true,
      })
    );

    expect(nodeA.x).not.toBe(posBeforeA.x);
    expect(edge.controlPoints![0]!.x).not.toBe(cpBefore[0]!.x);

    interaction.history.undo();

    expect(nodeA.x).toBe(posBeforeA.x);
    expect(nodeA.y).toBe(posBeforeA.y);
    expect(edge.controlPoints![0]).toEqual(cpBefore[0]);
    expect(edge.controlPoints![1]).toEqual(cpBefore[1]);
  });

  it('undo restores editable-polyline control point after drag', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 200,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 200, retina: false });
    const interaction = renderer.enableInteractions({ alignToNodes: false });

    const nodeA = new RectangleNode({ x: 50, y: 80, width: 60, height: 40 });
    const nodeB = new RectangleNode({ x: 250, y: 80, width: 60, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 150, y: 50 },
        { x: 200, y: 120 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 110, y: 100 }, { x: 250, y: 100 });
    interaction.selection.select(edge.id);

    const before = [
      { x: edge.controlPoints![0]!.x, y: edge.controlPoints![0]!.y },
      { x: edge.controlPoints![1]!.x, y: edge.controlPoints![1]!.y },
    ];

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 150, clientY: 50, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 160,
        clientY: 70,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 160, clientY: 70, button: 0, bubbles: true })
    );

    expect(edge.controlPoints![0]).not.toEqual(before[0]);
    expect(interaction.history.canUndo).toBe(true);

    interaction.history.undo();
    expect(edge.controlPoints![0]).toEqual(before[0]);
    expect(edge.controlPoints![1]).toEqual(before[1]);
  });

  it('undo of a segment face drag restores the previous control points', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 200,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 200, retina: false });
    const interaction = renderer.enableInteractions({ alignToNodes: false });

    const nodeA = new RectangleNode({ x: 50, y: 80, width: 60, height: 40 });
    const nodeB = new RectangleNode({ x: 250, y: 80, width: 60, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'editable-polyline',
      controlPoints: [{ x: 180, y: 100 }],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 110, y: 100 }, { x: 250, y: 100 });
    interaction.selection.select(edge.id);

    const beforeCount = edge.controlPoints!.length;
    const grabX = (110 + 180) / 2;
    const grabY = 100;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: grabX,
        clientY: grabY,
        button: 0,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: grabX,
        clientY: grabY + 30,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: grabX,
        clientY: grabY + 30,
        button: 0,
        bubbles: true,
      })
    );

    // The straight face slid to y=130; undo returns the original bend.
    expect(edge.controlPoints).toEqual([
      { x: 110, y: 130 },
      { x: 250, y: 130 },
    ]);
    interaction.history.undo();
    expect(edge.controlPoints).toHaveLength(beforeCount);
    expect(edge.controlPoints).toEqual([{ x: 180, y: 100 }]);
  });

  it('undo restores control point removed by double click', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 200,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 200, retina: false });
    const interaction = renderer.enableInteractions({ alignToNodes: false });

    const nodeA = new RectangleNode({ x: 50, y: 80, width: 60, height: 40 });
    const nodeB = new RectangleNode({ x: 250, y: 80, width: 60, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 150, y: 50 },
        { x: 200, y: 120 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 110, y: 100 }, { x: 250, y: 100 });
    interaction.selection.select(edge.id);

    canvas.dispatchEvent(
      new MouseEvent('dblclick', { clientX: 150, clientY: 50, bubbles: true })
    );

    expect(edge.controlPoints).toHaveLength(1);
    interaction.history.undo();
    expect(edge.controlPoints).toHaveLength(2);
    expect(edge.controlPoints![0]).toEqual({ x: 150, y: 50 });
  });

  it('starts type-to-edit on printable key for allowed selected node', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const node = new RectangleNode({
      x: 20,
      y: 20,
      width: 80,
      height: 40,
      label: 'Old note',
    });
    renderer.addNode(node);
    const interaction = new InteractionManager({
      renderer,
      canTypeToEditLabel: id => id === node.id,
    });
    interaction.selection.select(node.id);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', bubbles: true }));

    const editor = document.body.querySelector('textarea[aria-label="Edit label"]');
    expect(editor).toBeInstanceOf(HTMLTextAreaElement);
    if (!(editor instanceof HTMLTextAreaElement)) {
      return;
    }
    expect(editor.value).toBe('A');
    expect(editor.selectionStart).toBe(1);
    expect(editor.selectionEnd).toBe(1);

    editor.value = 'Alpha';
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(node.label?.text).toBe('Alpha');
    interaction.destroy();
  });

  it('does not type-to-edit when canTypeToEditLabel rejects the node', () => {
    document.body.innerHTML = '';
    const canvas = document.createElement('canvas');
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const node = new RectangleNode({
      x: 20,
      y: 20,
      width: 80,
      height: 40,
      label: 'Shape',
    });
    renderer.addNode(node);
    const interaction = new InteractionManager({
      renderer,
      canTypeToEditLabel: () => false,
    });
    interaction.selection.select(node.id);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', bubbles: true }));

    expect(document.body.querySelector('textarea[aria-label="Edit label"]')).toBeNull();
    interaction.destroy();
  });

  it('edits node label on double click', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    new InteractionManager({ renderer });

    const node = new RectangleNode({
      x: 20,
      y: 20,
      width: 80,
      height: 40,
      label: 'Old node label',
    });
    renderer.addNode(node);

    canvas.dispatchEvent(new MouseEvent('dblclick', { clientX: 40, clientY: 40, bubbles: true }));

    const editor = document.body.querySelector('textarea[aria-label="Edit label"]');
    expect(editor).toBeInstanceOf(HTMLTextAreaElement);
    if (!(editor instanceof HTMLTextAreaElement)) {
      return;
    }

    editor.value = 'New node label';
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(node.label?.text).toBe('New node label');
  });

  it('edits edge label on double click', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 220,
      right: 400,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 220, retina: false });
    new InteractionManager({ renderer });

    const source = new RectangleNode({ x: 20, y: 40, width: 60, height: 40, label: 'A' });
    const target = new RectangleNode({ x: 220, y: 40, width: 60, height: 40, label: 'B' });
    renderer.addNode(source);
    renderer.addNode(target);

    const edge = new Edge({
      from: { nodeId: source.id },
      to: { nodeId: target.id },
      type: 'straight',
      label: 'Old edge label',
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 80, y: 60 }, { x: 220, y: 60 });

    canvas.dispatchEvent(new MouseEvent('dblclick', { clientX: 150, clientY: 60, bubbles: true }));

    const editor = document.body.querySelector('textarea[aria-label="Edit label"]');
    expect(editor).toBeInstanceOf(HTMLTextAreaElement);
    if (!(editor instanceof HTMLTextAreaElement)) {
      return;
    }

    editor.value = 'New edge label';
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(edge.label?.text).toBe('New edge label');
  });

  it('prefers nearest edge label on double click', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 500,
      height: 300,
      right: 500,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const renderer = new DiagramRenderer(canvas, { width: 500, height: 300, retina: false });
    new InteractionManager({ renderer });

    const source = new RectangleNode({ x: 40, y: 100, width: 80, height: 40, label: 'A' });
    const target = new RectangleNode({ x: 320, y: 100, width: 80, height: 40, label: 'B' });
    renderer.addNode(source);
    renderer.addNode(target);

    const yesEdge = new Edge({
      from: { nodeId: source.id },
      to: { nodeId: target.id },
      type: 'polyline',
      label: 'Yes',
      labelOffset: -10,
    });
    const retryEdge = new Edge({
      from: { nodeId: source.id },
      to: { nodeId: target.id },
      type: 'bezier',
      label: 'Retry',
      labelOffset: 14,
    });

    renderer.addEdge(yesEdge);
    renderer.addEdge(retryEdge);
    yesEdge.updateEndpoints({ x: 120, y: 120 }, { x: 320, y: 120 });
    retryEdge.updateEndpoints({ x: 120, y: 120 }, { x: 320, y: 120 });

    const retryLabelPos = retryEdge.getLabelPosition();
    expect(retryLabelPos).not.toBeNull();
    if (!retryLabelPos) {
      return;
    }

    canvas.dispatchEvent(
      new MouseEvent('dblclick', {
        clientX: Math.round(retryLabelPos.x),
        clientY: Math.round(retryLabelPos.y),
        bubbles: true,
      })
    );

    const editor = document.body.querySelector('textarea[aria-label="Edit label"]');
    expect(editor).toBeInstanceOf(HTMLTextAreaElement);
    if (!(editor instanceof HTMLTextAreaElement)) {
      return;
    }

    expect(editor.value).toBe('Retry');
  });

  it('drags horizontal scrollbar thumb to pan viewport', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 120,
      right: 200,
      bottom: 120,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 120, retina: false });
    new InteractionManager({ renderer });

    const distantNode = new RectangleNode({ x: 420, y: 20, width: 80, height: 40 });
    renderer.addNode(distantNode);

    expect(renderer.offsetX).toBe(0);

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 10, clientY: 112, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 170,
        clientY: 112,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 170, clientY: 112, button: 0, bubbles: true })
    );

    expect(renderer.offsetX).toBeLessThan(0);
  });

  it('stops scrollbar drag when mouse button is released outside canvas', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 120,
      right: 200,
      bottom: 120,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 120, retina: false });
    new InteractionManager({ renderer });

    renderer.addNode(new RectangleNode({ x: 420, y: 20, width: 80, height: 40 }));
    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: 10,
        clientY: 112,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );

    const offsetBeforeReenter = renderer.offsetX;
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 170,
        clientY: 112,
        button: 0,
        buttons: 0,
        bubbles: true,
      })
    );

    expect(renderer.offsetX).toBe(offsetBeforeReenter);
  });

  it('stops canvas pan when mouse button is released outside canvas', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 180,
      right: 300,
      bottom: 180,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 180, retina: false });
    new InteractionManager({ renderer });

    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: 40,
        clientY: 40,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );

    const offsetBeforeReenterX = renderer.offsetX;
    const offsetBeforeReenterY = renderer.offsetY;
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 120,
        clientY: 120,
        button: 0,
        buttons: 0,
        bubbles: true,
      })
    );

    expect(renderer.offsetX).toBe(offsetBeforeReenterX);
    expect(renderer.offsetY).toBe(offsetBeforeReenterY);
  });

  it('handles PageDown viewport scrolling', () => {
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 240,
      height: 140,
      right: 240,
      bottom: 140,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 240, height: 140, retina: false });
    new InteractionManager({ renderer });
    renderer.addNode(new RectangleNode({ x: 20, y: 600, width: 120, height: 80 }));
    canvas.focus();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
    expect(renderer.offsetY).toBeLessThan(0);
  });

  it('keeps zoom behavior when wheel has minor horizontal noise', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 240,
      height: 140,
      right: 240,
      bottom: 140,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 240, height: 140, retina: false });
    new InteractionManager({ renderer });

    expect(renderer.zoom).toBe(1);
    canvas.dispatchEvent(
      new WheelEvent('wheel', {
        clientX: 120,
        clientY: 70,
        deltaX: 0.3,
        deltaY: -80,
        bubbles: true,
      })
    );

    expect(renderer.zoom).not.toBe(1);
  });

  it('ignores pure horizontal wheel scroll for viewport pan', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 240,
      height: 140,
      right: 240,
      bottom: 140,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 240, height: 140, retina: false });
    new InteractionManager({ renderer });

    const initialOffsetX = renderer.offsetX;
    const initialZoom = renderer.zoom;
    canvas.dispatchEvent(
      new WheelEvent('wheel', {
        clientX: 120,
        clientY: 70,
        deltaX: 80,
        deltaY: 0,
        bubbles: true,
      })
    );

    expect(renderer.offsetX).toBe(initialOffsetX);
    expect(renderer.zoom).toBe(initialZoom);
  });

  it('drags minimap viewport to pan diagram', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 220,
      right: 400,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const renderer = new DiagramRenderer(canvas, { width: 400, height: 220, retina: false });
    renderer.use(new MiniMap({ width: 160, height: 96, padding: 10 }));
    new InteractionManager({ renderer });
    renderer.addNode(new RectangleNode({ x: 0, y: 40, width: 120, height: 80 }));
    renderer.addNode(new RectangleNode({ x: 900, y: 40, width: 120, height: 80 }));

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 250, clientY: 156, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 330,
        clientY: 156,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 330, clientY: 156, button: 0, bubbles: true })
    );

    expect(renderer.offsetX).toBeLessThan(0);
  });

  it('does not select node when clicking minimap over its thumbnail', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 220,
      right: 400,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const renderer = new DiagramRenderer(canvas, { width: 400, height: 220, retina: false });
    renderer.use(new MiniMap({ width: 160, height: 96, padding: 10 }));
    const interaction = new InteractionManager({ renderer });
    const node = new RectangleNode({ x: 280, y: 140, width: 120, height: 80 });
    renderer.addNode(node);

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 300, clientY: 160, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 300, clientY: 160, button: 0, bubbles: true })
    );

    expect(interaction.selection.selectedIds.has(node.id)).toBe(false);
  });

  it('does not select edge when clicking minimap over its path', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 220,
      right: 400,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const renderer = new DiagramRenderer(canvas, { width: 400, height: 220, retina: false });
    renderer.use(new MiniMap({ width: 160, height: 96, padding: 10 }));
    const interaction = new InteractionManager({ renderer });

    const nodeA = new RectangleNode({ x: 260, y: 130, width: 20, height: 20 });
    const nodeB = new RectangleNode({ x: 400, y: 150, width: 20, height: 20 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);
    const edge = new Edge({
      from: { nodeId: nodeA.id },
      to: { nodeId: nodeB.id },
      type: 'straight',
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 275, y: 155 }, { x: 355, y: 165 });

    expect(renderer.getElementAtPoint({ x: 300, y: 160 })).toBe(edge);

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 300, clientY: 160, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 300, clientY: 160, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 300, clientY: 160, button: 0, bubbles: true })
    );

    expect(interaction.selection.selectedIds.has(edge.id)).toBe(false);
  });

  it('undo restores deleted node', () => {
    const canvas = document.createElement('canvas');
    const renderer = new DiagramRenderer(canvas, { width: 200, height: 100, retina: false });
    const interaction = new InteractionManager({ renderer });

    const node = new RectangleNode({ x: 10, y: 10, width: 20, height: 20 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    expect(renderer.getNode(node.id)).toBeUndefined();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }));
    expect(renderer.getNode(node.id)).toBeDefined();
  });

  it('resizes node via corner handle', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = renderer.enableInteractions();

    const node = new RectangleNode({ x: 50, y: 50, width: 60, height: 40 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    const seHandleX = 50 + 60 + 6;
    const seHandleY = 50 + 40 + 6;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: seHandleX,
        clientY: seHandleY,
        button: 0,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: seHandleX + 20,
        clientY: seHandleY + 10,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: seHandleX + 20,
        clientY: seHandleY + 10,
        button: 0,
        bubbles: true,
      })
    );

    expect(node.width).toBe(80);
    expect(node.height).toBe(50);
    expect(interaction.history.canUndo).toBe(true);

    interaction.history.undo();
    expect(node.x).toBe(50);
    expect(node.y).toBe(50);
    expect(node.width).toBe(60);
    expect(node.height).toBe(40);

    interaction.history.redo();
    expect(node.width).toBe(80);
    expect(node.height).toBe(50);
  });

  it('changes canvas cursor when hovering a selected node resize handle', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = renderer.enableInteractions();

    const node = new RectangleNode({ x: 50, y: 50, width: 60, height: 40 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    const seHandleX = 50 + 60 + 6;
    const seHandleY = 50 + 40 + 6;
    const neHandleX = 50 + 60 + 6;
    const neHandleY = 50 - 6;

    canvas.dispatchEvent(
      new MouseEvent('mousemove', { clientX: seHandleX, clientY: seHandleY, bubbles: true })
    );
    expect(canvas.style.cursor).toBe('nwse-resize');

    canvas.dispatchEvent(
      new MouseEvent('mousemove', { clientX: neHandleX, clientY: neHandleY, bubbles: true })
    );
    expect(canvas.style.cursor).toBe('nesw-resize');

    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 80, clientY: 70, bubbles: true }));
    expect(canvas.style.cursor).not.toMatch(/resize/);
  });

  it('does not show a resize cursor when handles are disabled', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = renderer.enableInteractions();

    const node = new RectangleNode({
      x: 50,
      y: 50,
      width: 60,
      height: 40,
      resizeHandlesEnabled: false,
    });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    canvas.dispatchEvent(
      new MouseEvent('mousemove', { clientX: 50 + 60 + 6, clientY: 50 + 40 + 6, bubbles: true })
    );
    expect(canvas.style.cursor).not.toMatch(/resize/);
  });

  it('does not record history when resize bounds are unchanged', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = renderer.enableInteractions();

    const node = new RectangleNode({ x: 50, y: 50, width: 60, height: 40 });
    renderer.addNode(node);
    interaction.selection.select(node.id);

    const seHandleX = 50 + 60 + 6;
    const seHandleY = 50 + 40 + 6;

    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: seHandleX,
        clientY: seHandleY,
        button: 0,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: seHandleX,
        clientY: seHandleY,
        button: 0,
        bubbles: true,
      })
    );

    expect(interaction.history.canUndo).toBe(false);
  });

  it('selection rect selects nodes within bounds', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = renderer.enableInteractions();

    const nodeA = new RectangleNode({ x: 50, y: 50, width: 40, height: 40 });
    const nodeB = new RectangleNode({ x: 150, y: 50, width: 40, height: 40 });
    renderer.addNode(nodeA);
    renderer.addNode(nodeB);

    canvas.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: 10,
        clientY: 10,
        button: 0,
        ctrlKey: true,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 100,
        clientY: 100,
        button: 0,
        buttons: 1,
        ctrlKey: true,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 100, clientY: 100, button: 0, bubbles: true })
    );

    expect(interaction.selection.selectedIds.has(nodeA.id)).toBe(true);
  });

  it('ends active minimap drag session on destroy', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 220,
      right: 400,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const renderer = new DiagramRenderer(canvas, { width: 400, height: 220, retina: false });
    renderer.use(new MiniMap({ width: 160, height: 96, padding: 10 }));
    const interaction = new InteractionManager({ renderer });
    renderer.addNode(new RectangleNode({ x: 900, y: 40, width: 120, height: 80 }));

    const endOverlayDragSpy = vi.spyOn(renderer, 'endOverlayDrag');
    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 250, clientY: 156, button: 0, bubbles: true })
    );

    interaction.destroy();
    expect(endOverlayDragSpy).toHaveBeenCalledTimes(1);
  });

  it('undo restores host-moved follower nodes when recordAdditionalDragStartPositions is used', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 300, retina: false });
    const interaction = new InteractionManager({ renderer });

    const leader = new RectangleNode({ x: 0, y: 0, width: 200, height: 200 });
    const follower = new RectangleNode({ x: 50, y: 50, width: 40, height: 40 });
    renderer.addNode(leader);
    renderer.addNode(follower);
    interaction.selection.select(leader.id);

    let leaderInitial = { x: leader.x, y: leader.y };
    let followerInitial = { x: follower.x, y: follower.y };

    interaction.drag.on('dragstart', (ids: string[]) => {
      if (ids.length === 1 && ids[0] === leader.id) {
        leaderInitial = { x: leader.x, y: leader.y };
        followerInitial = { x: follower.x, y: follower.y };
        interaction.recordAdditionalDragStartPositions([follower.id]);
      }
    });
    interaction.drag.on('drag', () => {
      follower.x = followerInitial.x + (leader.x - leaderInitial.x);
      follower.y = followerInitial.y + (leader.y - leaderInitial.y);
    });

    // Hit leader only (follower sits on top at 50,50 — avoid stacking order picking the inner node)
    const startX = 20;
    const startY = 20;
    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: startX, clientY: startY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: startX + 25,
        clientY: startY + 15,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: startX + 25,
        clientY: startY + 15,
        button: 0,
        bubbles: true,
      })
    );

    expect(leader.x).not.toBe(leaderInitial.x);
    expect(follower.x).toBe(followerInitial.x + (leader.x - leaderInitial.x));

    interaction.history.undo();

    expect(leader.x).toBe(leaderInitial.x);
    expect(leader.y).toBe(leaderInitial.y);
    expect(follower.x).toBe(followerInitial.x);
    expect(follower.y).toBe(followerInitial.y);
  });

  it('undo restores inner editable-polyline control points moved with a group leader', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 400, height: 300, retina: false });
    const interaction = new InteractionManager({ renderer });

    const leader = new RectangleNode({ x: 0, y: 0, width: 280, height: 200 });
    const childA = new RectangleNode({ x: 30, y: 40, width: 40, height: 30 });
    const childB = new RectangleNode({ x: 180, y: 40, width: 40, height: 30 });
    renderer.addNode(leader);
    renderer.addNode(childA);
    renderer.addNode(childB);
    const edge = new Edge({
      from: { nodeId: childA.id },
      to: { nodeId: childB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 90, y: 20 },
        { x: 150, y: 80 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 70, y: 55 }, { x: 180, y: 55 });

    const cpBefore = [
      { x: edge.controlPoints![0]!.x, y: edge.controlPoints![0]!.y },
      { x: edge.controlPoints![1]!.x, y: edge.controlPoints![1]!.y },
    ];
    let leaderInitial = { x: leader.x, y: leader.y };
    let childAInitial = { x: childA.x, y: childA.y };
    let childBInitial = { x: childB.x, y: childB.y };

    interaction.selection.select(leader.id);
    interaction.drag.on('dragstart', (ids: string[]) => {
      if (ids.length === 1 && ids[0] === leader.id) {
        leaderInitial = { x: leader.x, y: leader.y };
        childAInitial = { x: childA.x, y: childA.y };
        childBInitial = { x: childB.x, y: childB.y };
        interaction.recordAdditionalDragStartPositions([childA.id, childB.id]);
      }
    });
    interaction.drag.on('drag', () => {
      const dx = leader.x - leaderInitial.x;
      const dy = leader.y - leaderInitial.y;
      childA.x = childAInitial.x + dx;
      childA.y = childAInitial.y + dy;
      childB.x = childBInitial.x + dx;
      childB.y = childBInitial.y + dy;
      edge.controlPoints = cpBefore.map((p) => ({ x: p.x + dx, y: p.y + dy }));
    });

    const startX = 20;
    const startY = 20;
    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: startX, clientY: startY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: startX + 40,
        clientY: startY + 25,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: startX + 40,
        clientY: startY + 25,
        button: 0,
        bubbles: true,
      })
    );

    expect(leader.x).not.toBe(leaderInitial.x);
    expect(edge.controlPoints![0]!.x).not.toBe(cpBefore[0]!.x);

    interaction.history.undo();

    expect(leader.x).toBe(leaderInitial.x);
    expect(childA.x).toBe(childAInitial.x);
    expect(childB.x).toBe(childBInitial.x);
    expect(edge.controlPoints![0]).toEqual(cpBefore[0]);
    expect(edge.controlPoints![1]).toEqual(cpBefore[1]);
  });

  it('undo restores editable-polyline bends inside a nested grouping box', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 500,
      height: 360,
      right: 500,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 500, height: 360, retina: false });
    const interaction = new InteractionManager({ renderer });

    const outer = new RectangleNode({ x: 0, y: 0, width: 360, height: 260 });
    const inner = new RectangleNode({ x: 40, y: 40, width: 380, height: 180 });
    const childA = new RectangleNode({ x: 60, y: 70, width: 40, height: 30 });
    const childB = new RectangleNode({ x: 340, y: 70, width: 40, height: 30 });
    renderer.addNode(outer);
    renderer.addNode(inner);
    renderer.addNode(childA);
    renderer.addNode(childB);
    const edge = new Edge({
      from: { nodeId: childA.id },
      to: { nodeId: childB.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 120, y: 30 },
        { x: 250, y: 90 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 100, y: 85 }, { x: 340, y: 85 });

    const cpBefore = [
      { x: edge.controlPoints![0]!.x, y: edge.controlPoints![0]!.y },
      { x: edge.controlPoints![1]!.x, y: edge.controlPoints![1]!.y },
    ];
    let outerInitial = { x: outer.x, y: outer.y };
    let innerInitial = { x: inner.x, y: inner.y };
    let childAInitial = { x: childA.x, y: childA.y };
    let childBInitial = { x: childB.x, y: childB.y };

    interaction.selection.select(outer.id);
    interaction.drag.on('dragstart', (ids: string[]) => {
      if (ids.length === 1 && ids[0] === outer.id) {
        outerInitial = { x: outer.x, y: outer.y };
        innerInitial = { x: inner.x, y: inner.y };
        childAInitial = { x: childA.x, y: childA.y };
        childBInitial = { x: childB.x, y: childB.y };
        interaction.recordAdditionalDragStartPositions([inner.id, childA.id, childB.id]);
      }
    });
    interaction.drag.on('drag', () => {
      const dx = outer.x - outerInitial.x;
      const dy = outer.y - outerInitial.y;
      inner.x = innerInitial.x + dx;
      inner.y = innerInitial.y + dy;
      childA.x = childAInitial.x + dx;
      childA.y = childAInitial.y + dy;
      childB.x = childBInitial.x + dx;
      childB.y = childBInitial.y + dy;
      edge.controlPoints = cpBefore.map((p) => ({ x: p.x + dx, y: p.y + dy }));
    });

    const startX = 20;
    const startY = 20;
    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: startX, clientY: startY, button: 0, bubbles: true })
    );
    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: startX + 36,
        clientY: startY + 20,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );
    canvas.dispatchEvent(
      new MouseEvent('mouseup', {
        clientX: startX + 36,
        clientY: startY + 20,
        button: 0,
        bubbles: true,
      })
    );

    expect(outer.x).not.toBe(outerInitial.x);
    expect(edge.controlPoints![0]!.x).not.toBe(cpBefore[0]!.x);

    interaction.history.undo();

    expect(outer.x).toBe(outerInitial.x);
    expect(inner.x).toBe(innerInitial.x);
    expect(childA.x).toBe(childAInitial.x);
    expect(childB.x).toBe(childBInitial.x);
    expect(edge.controlPoints![0]).toEqual(cpBefore[0]);
    expect(edge.controlPoints![1]).toEqual(cpBefore[1]);
  });

  it('skips edit hover while panning empty canvas and restores it after mouseup', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 300, height: 200, retina: false });
    const interaction = new InteractionManager({ renderer });
    renderer.addNode(new RectangleNode({ x: 50, y: 50, width: 60, height: 40 }));

    const hoverMove = vi.spyOn(interaction.connection, 'handleMouseMove');
    const badgeHover = vi.spyOn(renderer, 'updateBadgeHover');
    const offsetBefore = { x: renderer.offsetX, y: renderer.offsetY };

    canvas.dispatchEvent(
      new MouseEvent('mousedown', { clientX: 10, clientY: 10, button: 0, bubbles: true })
    );
    hoverMove.mockClear();
    badgeHover.mockClear();

    canvas.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX: 50,
        clientY: 40,
        button: 0,
        buttons: 1,
        bubbles: true,
      })
    );

    expect(renderer.offsetX).not.toBe(offsetBefore.x);
    expect(renderer.offsetY).not.toBe(offsetBefore.y);
    expect(hoverMove).not.toHaveBeenCalled();
    expect(badgeHover).not.toHaveBeenCalled();

    canvas.dispatchEvent(
      new MouseEvent('mouseup', { clientX: 50, clientY: 40, button: 0, bubbles: true })
    );
    hoverMove.mockClear();

    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 80, clientY: 70, bubbles: true }));
    expect(hoverMove).toHaveBeenCalled();
  });

  it('removes colinear bends when an editable-polyline is deselected', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 500,
      height: 300,
      right: 500,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const renderer = new DiagramRenderer(canvas, { width: 500, height: 300, retina: false });
    const interaction = new InteractionManager({ renderer });

    const source = new RectangleNode({ x: 40, y: 40, width: 80, height: 40 });
    const target = new RectangleNode({ x: 280, y: 200, width: 100, height: 40 });
    renderer.addNode(source);
    renderer.addNode(target);

    const edge = new Edge({
      from: { nodeId: source.id },
      to: { nodeId: target.id },
      type: 'editable-polyline',
      controlPoints: [
        { x: 152, y: 60 },
        { x: 180, y: 60 },
        { x: 180, y: 220 },
      ],
    });
    renderer.addEdge(edge);
    edge.updateEndpoints({ x: 120, y: 60 }, { x: 280, y: 220 });

    interaction.selection.select(edge.id);
    expect(edge.controlPoints).toHaveLength(3);

    interaction.selection.clearSelection();
    expect(edge.controlPoints).toEqual([
      { x: 180, y: 60 },
      { x: 180, y: 220 },
    ]);

    interaction.history.undo();
    expect(edge.controlPoints).toEqual([
      { x: 152, y: 60 },
      { x: 180, y: 60 },
      { x: 180, y: 220 },
    ]);
  });
  describe('junction drag undo (DGTW-4273)', () => {
    const setup = (): {
      canvas: HTMLCanvasElement;
      renderer: DiagramRenderer;
      interaction: InteractionManager;
    } => {
      const canvas = document.createElement('canvas');
      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 600,
        height: 400,
        right: 600,
        bottom: 400,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect);
      const renderer = new DiagramRenderer(canvas, { width: 600, height: 400, retina: false });
      const interaction = new InteractionManager({ renderer });
      return { canvas, renderer, interaction };
    };

    const dragBy = (
      canvas: HTMLCanvasElement,
      start: { x: number; y: number },
      delta: { x: number; y: number }
    ): void => {
      canvas.dispatchEvent(
        new MouseEvent('mousedown', {
          clientX: start.x,
          clientY: start.y,
          button: 0,
          bubbles: true,
        })
      );
      canvas.dispatchEvent(
        new MouseEvent('mousemove', {
          clientX: start.x + delta.x,
          clientY: start.y + delta.y,
          button: 0,
          buttons: 1,
          bubbles: true,
        })
      );
      canvas.dispatchEvent(
        new MouseEvent('mouseup', {
          clientX: start.x + delta.x,
          clientY: start.y + delta.y,
          button: 0,
          bubbles: true,
        })
      );
    };

    const geometry = (
      edges: Edge[]
    ): Array<{ id: string; from: unknown; to: unknown; controlPoints: unknown; path: unknown }> =>
      edges.map((e) => ({
        id: e.id,
        path: JSON.parse(JSON.stringify(e.path)),
        from: JSON.parse(JSON.stringify(e.from)),
        to: JSON.parse(JSON.stringify(e.to)),
        controlPoints: JSON.parse(JSON.stringify(e.controlPoints ?? null)),
      }));

    it('undo restores junction node, incident edges and edges attached to those edges', () => {
      const { canvas, renderer, interaction } = setup();

      const a = new RectangleNode({ x: 40, y: 40, width: 60, height: 40 });
      const b = new RectangleNode({ x: 400, y: 40, width: 60, height: 40 });
      const c = new RectangleNode({ x: 220, y: 300, width: 60, height: 40 });
      const junction = new RectangleNode({ x: 238, y: 48, width: 24, height: 24 });
      renderer.addNode(a);
      renderer.addNode(b);
      renderer.addNode(c);
      renderer.addNode(junction);

      // Incident edges (junction is a node endpoint)
      const e1 = new Edge({
        from: { nodeId: a.id },
        to: { nodeId: junction.id },
        type: 'editable-polyline',
        controlPoints: [
          { x: 140, y: 60 },
          { x: 140, y: 120 },
        ],
      });
      const e2 = new Edge({
        from: { nodeId: junction.id },
        to: { nodeId: b.id },
        type: 'editable-polyline',
        controlPoints: [
          { x: 320, y: 120 },
          { x: 320, y: 60 },
        ],
      });
      // Plain (non-editable) edge incident to the junction: endpoints may be re-locked on drag.
      const e3 = new Edge({
        from: { nodeId: junction.id },
        to: { nodeId: c.id },
        type: 'polyline',
      });
      renderer.addEdge(e1);
      renderer.addEdge(e2);
      renderer.addEdge(e3);
      // Edge attached to the host edge e1 (relation → relation)
      const attached = new Edge({
        from: { nodeId: c.id },
        to: { edgeId: e1.id, pathParam: 0.5 },
        type: 'editable-polyline',
        controlPoints: [{ x: 160, y: 320 }],
      });
      renderer.addEdge(attached);
      renderer.syncLayout();

      const edges = [e1, e2, e3, attached];
      const geometryBefore = geometry(edges);
      const junctionBefore = { x: junction.x, y: junction.y };

      dragBy(canvas, { x: 250, y: 60 }, { x: 40, y: 90 });

      expect(junction.x).not.toBe(junctionBefore.x);
      expect(junction.y).not.toBe(junctionBefore.y);

      expect(interaction.history.undoCount).toBe(1);
      interaction.history.undo();

      expect({ x: junction.x, y: junction.y }).toEqual(junctionBefore);
      expect(geometry(edges)).toEqual(geometryBefore);

      // Redo / undo stays symmetrical
      const geometryAfterDrag = (interaction.history.redo(), geometry(edges));
      expect(junction.x).not.toBe(junctionBefore.x);
      interaction.history.undo();
      expect(geometry(edges)).toEqual(geometryBefore);
      expect(geometryAfterDrag).not.toEqual(geometryBefore);
    });

    it('flushes edge paths before host undo/redo/change listeners run', () => {
      const { canvas, renderer, interaction } = setup();

      const a = new RectangleNode({ x: 40, y: 200, width: 60, height: 40 });
      const junction = new RectangleNode({ x: 238, y: 48, width: 24, height: 24 });
      const b = new RectangleNode({ x: 400, y: 40, width: 60, height: 40 });
      renderer.addNode(a);
      renderer.addNode(junction);
      renderer.addNode(b);
      const toJunction = new Edge({
        from: { nodeId: a.id },
        to: { nodeId: junction.id },
        type: 'straight',
      });
      const fromJunction = new Edge({
        from: { nodeId: junction.id },
        to: { nodeId: b.id },
        type: 'straight',
      });
      renderer.addEdge(toJunction);
      renderer.addEdge(fromJunction);
      // Host edge for an edge-attached junction anchor (midpoint is read from the path).
      const anchored = new Edge({
        from: { nodeId: a.id },
        to: { edgeId: fromJunction.id, pathParam: 0.5 },
        type: 'straight',
      });
      renderer.addEdge(anchored);
      renderer.syncLayout();

      const pathOf = (edge: Edge): string => JSON.stringify(edge.path);
      const pathsBefore = [toJunction, fromJunction, anchored].map(pathOf);

      dragBy(canvas, { x: 250, y: 60 }, { x: 60, y: 120 });
      renderer.syncLayout();
      const pathsAfterDrag = [toJunction, fromJunction, anchored].map(pathOf);
      expect(pathsAfterDrag).not.toEqual(pathsBefore);

      const seen: Array<{ event: string; paths: string[] }> = [];
      const record = (event: string) => (): void => {
        seen.push({ event, paths: [toJunction, fromJunction, anchored].map(pathOf) });
      };
      interaction.history.on('undo', record('undo'));
      interaction.history.on('change', record('change'));
      interaction.history.on('redo', record('redo'));

      interaction.history.undo();
      expect(seen.map((entry) => entry.event)).toEqual(['undo', 'change']);
      for (const entry of seen) {
        expect(entry.paths).toEqual(pathsBefore);
      }

      seen.length = 0;
      interaction.history.redo();
      expect(seen.map((entry) => entry.event)).toEqual(['redo', 'change']);
      for (const entry of seen) {
        expect(entry.paths).toEqual(pathsAfterDrag);
      }
    });

    it('restores edge attachments and bends that changed during a junction drag', () => {
      const { canvas, renderer, interaction } = setup();

      const a = new RectangleNode({ x: 40, y: 40, width: 60, height: 40 });
      const b = new RectangleNode({ x: 400, y: 40, width: 60, height: 40 });
      const c = new RectangleNode({ x: 220, y: 300, width: 60, height: 40 });
      const junction = new RectangleNode({ x: 238, y: 48, width: 24, height: 24 });
      for (const node of [a, b, c, junction]) {
        renderer.addNode(node);
      }
      const host = new Edge({
        from: { nodeId: a.id },
        to: { nodeId: junction.id },
        type: 'straight',
      });
      const incident = new Edge({
        from: { nodeId: junction.id, portId: 'anchor:right:0' },
        to: { nodeId: b.id },
        type: 'polyline',
      });
      renderer.addEdge(host);
      renderer.addEdge(incident);
      // Hangs off `host` through edgeId / pathParam; its other end is not a dragged node.
      const attached = new Edge({
        from: { nodeId: c.id },
        to: { edgeId: host.id, pathParam: 0.5 },
        type: 'polyline',
      });
      renderer.addEdge(attached);
      renderer.syncLayout();

      const edges = [host, incident, attached];
      const before = geometry(edges).map(({ path: _path, ...rest }) => rest);

      // Host-side adjustments applied while the junction is moving (e.g. re-attach, new bends).
      interaction.drag.on('drag', () => {
        incident.from = { ...incident.from, portId: 'anchor:bottom:0' };
        attached.to = { edgeId: host.id, pathParam: 0.8 };
        attached.controlPoints = [{ x: 10, y: 20 }];
      });

      dragBy(canvas, { x: 250, y: 60 }, { x: 40, y: 90 });
      expect(incident.from.portId).toBe('anchor:bottom:0');
      expect(attached.to.pathParam).toBe(0.8);

      interaction.history.undo();
      expect(geometry(edges).map(({ path: _path, ...rest }) => rest)).toEqual(before);

      interaction.history.redo();
      expect(incident.from.portId).toBe('anchor:bottom:0');
      expect(attached.to.pathParam).toBe(0.8);
      expect(attached.controlPoints).toEqual([{ x: 10, y: 20 }]);
    });
  });
});
