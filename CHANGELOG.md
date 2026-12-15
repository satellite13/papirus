# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

[Русская версия](./CHANGELOG.ru.md)

## [Unreleased]

## [0.9.28] - 2026-12-15

### Fixed
- Undoing a junction (or any node) drag restores incident and edge-attached link geometry in the same history transaction: attachments (`nodeId` / `portId` / `edgeId` / `pathParam`) and bends via `ChangeEdgeGeometryCommand`.
- `DiagramRenderer.syncLayout()` flushes group bounds and edge paths synchronously; InteractionManager runs it on undo/redo (before host listeners) and on drag end so hosts that persist midpoints (e.g. wArchi edge-anchors) do not write pre-undo paths.

## [0.9.27] - 2026-12-14

### Fixed
- With `attachToOutline`, the floating connect "+" no longer appears for a buried border under an overlapping peer (e.g. pasted sticky notes), and still appears for a node resting on a much larger framing container.

### Added
- Optional `canTypeToEditLabel` in `enableInteractions`: a printable key with a single matching selected node starts inline label edit with that character (Miro-style type-to-edit). `LabelEditor.start(..., { selectAll: false })` places the caret at the end.

## [0.9.26] - 2026-12-12

### Fixed
- A node can be narrowed to its wrapped label: minimum content size measures the label against the available width instead of the single unwrapped line. `minContentWidth` and `minContentHeight` set an optional floor.
- The inline label editor opens at the width of the longest line (120–420 px) and tall enough for every line.
- Dropping a new connection on an occupied port attaches to that port. The existing edge's stroke no longer wins the hit.

## [0.9.25] - 2026-11-27

### Added
- Draw.io-style face editing: dragging a straight (orthogonal) segment body — or a bend that sits inside a straight run — slides the whole face perpendicular to itself instead of kinking at the grab point. Corner bends keep free movement; Alt+drag keeps the legacy insert-a-bend-and-drag gesture; a plain click still adds a waypoint; diagonal segments keep insert-then-drag.
- Edge edit points toggle: `connection.setEdgeEditPointsEnabled(false)` (or `edgeEditPointsEnabled: false` in `enableInteractions`) hides polyline editing points — bend handles, segment drag and insert handles — and ignores bend gestures; label drag and endpoint reconnection keep working.

## [0.9.24] - 2026-11-26

### Added
- Nodes: `labelOverflow: 'hide'` option — a centered label that does not fit the shape no longer stretches the node and is not rendered; the state is exposed via `node.labelHiddenByOverflow` (host hover tooltip), and min-size and SVG export respect the mode.

## [0.9.23] - 2026-11-24

### Fixed
- With attach-to-outline on, dropping a reconnect inside a node projects the end onto that node's contour before the history event, instead of locking the nearest port.

## [0.9.22] - 2026-11-23

### Fixed
- Locked edge ports (`anchor:<side>:<n>`) keep their side direction when the node has no matching anchors (e.g. zero ports on that side). Polyline routes between nodes inside a group no longer leave the container via the wrong exit.

## [0.9.21] - 2026-11-19

### Fixed
- Dragging on a polyline segment body inserts a bend and moves it. Crossing the drag threshold no longer cancels the pending insert.

## [0.9.20] - 2026-11-19

### Added
- Polyline / editable-polyline corners render with a small fillet (`EDGE_BEND_RADIUS` = 3); SVG export matches. Hit-testing stays on the sharp path.
- Mid-segment handles move orthogonal segments; auto-`polyline` promotes to `editable-polyline` on first drag. Endpoint segments insert stub bends.
- Drag edge labels to update `labelPosition` / `labelOffset` (`labelDragStart` / `labelDragEnd`). Click a segment body (not the mid-handle) inserts a bend (replaces mid-segment `+`).
- Deselecting an `editable-polyline` drops colinear bends on straight H/V runs (undoable).

### Changed
- Auto `polyline` routing minimizes bends first, then length (one bend ≈ 160 px), counting turns at the exit/entry stubs; a post-pass removes leftover staircases without crossing nodes.
- The route ends with a perpendicular stub of the end marker's visible size + 4 px (min 12 px; 14 px for the legacy `arrowType` arrow) when it turns before the target. Close facing nodes turn mid-gap, so the stub may be shorter. Changing `endMarker` / `startMarker` / `arrowType` re-routes the edge.
- Without obstacles, a known target side (even alone) is approached from outside along its normal.

## [0.9.19] - 2026-11-09

### Fixed
- Dragging an edge end along the same outline follows the cursor. The axis magnet no longer pulls it back onto the line through the other end.
- A new editable-polyline bend pulled slightly off its segment stays a corner. The magnet no longer snaps that bend back onto its own segment. Alignment to a neighboring bend axis is unchanged.

### Changed
- License switched from AGPL-3.0-or-later + commercial dual licensing to MIT.

## [0.9.18] - 2026-10-20

### Fixed
- Composite `CText`: long names no longer overlap sibling slots or spill past the shape. Words wider than the slot break character-by-character (`breakLongWords`), and by default text that exceeds the assigned slot height is truncated with an ellipsis (`overflow: 'truncate'`; use `'visible'` for the previous overflow behavior).
- `CContainer.render()` measures children against the real inner width so flex layout sees wrapped sizes instead of single-line estimates.

### Changed
- Default composite text overflow is now `'truncate'`. Existing serialized components without `overflow` get the new default; set `overflow: 'visible'` to keep legacy spill.
- Composite width floor for wrapped text is the widest character (after long-word breaking), not the longest unbroken word.

## [0.9.17] - 2026-10-13

### Fixed
- PNG export paints edges after nodes, so arrowheads stay visible on top of nodes.

## [0.9.16] - 2026-10-13

### Fixed
- Outline connect: the port marker stays visible under the pointer. The crosshair cursor no longer covers it, and the marker keeps a fixed screen size with a white ring so it stays readable at any zoom.

## [0.9.15] - 2026-09-25

### Fixed
- Composite shapes with wrapped text: narrowing them by resize now wraps text by words and raises the height floor instead of stretching the width to one unwrapped line; content minimums are recomputed during resize so the shape can be widened again.

## [0.9.14] - 2026-09-01

### Fixed
- Reconnect keeps the node–edge index in sync; style export stores overrides instead of merged theme styles.
- Mouseup outside the canvas no longer leaves reconnect or batchers stuck.
- Group double-paint, PNG export bounds, bezier hit-tests, flex shrink, and SVG color escaping.

## [0.9.13] - 2026-08-31

### Changed
- Off-screen edges are culled by their real path, so fat bezier bounds no longer keep hidden links in the paint loop.
- The minimap and rulers no longer rebuild on every pan; the minimap shows nodes only.
- The grid keeps a readable step while zooming instead of jumping with the scale.
- Labels stay until the element leaves the viewport, then hide together with the line gap under them.
- Dragging empty canvas skips edit hover, so panning feels as light as the hand tool.

## [0.9.12] - 2026-08-27

### Changed
- Panning no longer drops a Retina backing store to 1×. The canvas stays at the native pixel ratio for the whole gesture.

## [0.9.11] - 2026-08-26

### Changed
- Nodes, groups, and edges outside the viewport are not painted, so a large diagram does less work while you pan.

## [0.9.10] - 2026-08-26

### Changed
- Chrome no longer uses a software 2D context. That hint did not stop the canvas from going blank and made panning heavier.

### Fixed
- While panning a Retina diagram, the backing store drops to 1× and returns to the native ratio when the gesture ends, so Chrome has a smaller buffer to keep alive during the drag.

## [0.9.9] - 2026-08-26

### Fixed
- Chrome no longer blanks a large diagram while panning: the 2D canvas uses a software backing store, so the GPU cannot drop the context. Safari is unchanged.

## [0.9.8] - 2026-08-24

### Fixed
- After Chrome drops the accelerated 2D context while panning a large diagram, restore no longer resets `canvas.width`. That reset was causing a second context loss and a longer blank flash.

## [0.9.7] - 2026-08-24

### Fixed
- Panning a large diagram no longer leaves a blank canvas (grid, rulers, and minimap vanished until the next pan). Same-size resize no longer resets the bitmap, and a redraw requested during paint is kept for the next frame.

## [0.9.6] - 2026-08-23

### Fixed
- With `attachToOutline`, a drop on a node's contour stays on that node when a nearby crossing stroke is farther away, so a large container fill does not steal the connection.

## [0.9.5] - 2026-08-22

### Fixed
- Hovering a selected node's resize corner sets `nwse-resize` / `nesw-resize` instead of leaving the default cursor (`updateBadgeHover` was clearing it, and ResizeManager never set a replacement).

## [0.9.4] - 2026-08-20

### Added
- Node `labelPlacement` `top` / `bottom` / `left` / `right` draws the name outside the shape AABB (`labelGap`, default 4). `center` / `auto` stay inside. Works for simple nodes and for `CompositeNode` (external `Node.label`, internal `__name__` CText is skipped). `getVisualBounds()` includes the external label for fit/export.

### Fixed
- From a child E you can drop a new connection onto a visible C–D stroke that crosses nested containers A⊃B: the group fill no longer shows a lock or steals the drop. The new edge attaches on the path (midpoint if you release there). Node-to-node inside the container is unchanged.
- Dragging an endpoint that is already glued to a relation can reattach it to another visible stroke (or slide along the same one), not only to nodes. As with a new connection, a visible stroke within 40px wins over component fill and outline.
- Pointer hit-testing prefers edges over node fills, matching paint order, so a stroke on a container body is selectable.
- External `CompositeNode` labels inherit color and font (including italic) from the suppressed `__name__` CText instead of the default Node.label style.
- Centered node icons use the full shape box (minus `contentInset`), so they can fill a circle/diamond instead of stopping at the inscribed text square.
- `hitTestResizeHandle` ignores corners when `resizeHandlesEnabled` is false, so hidden handles cannot start a resize.
- With `resizeHandlesEnabled` false the dashed selection frame still draws; only the resize ports are omitted.

## [0.9.3] - 2026-08-18

### Changed
- With `attachToOutline`, the floating connect handle appears only within 4px of the contour and stays hidden over resize corners, so corner resize is not blocked by the crosshair.

### Fixed
- The outline connect handle is placed on the real shape contour, so diamonds, circles, and custom paths show the port even where the outline sits far inside the bounding box.

## [0.9.2] - 2026-08-14

### Fixed
- Outline-attached edges on circles, diamonds, and custom shapes take the outward side from the real outline point, not from rectangular perimeter fractions.

## [0.9.1] - 2026-08-13

### Added
- With `attachToOutline`, hovering a node shows a plus handle at the closest outline point to the cursor; dragging it starts a connection without Shift.

## [0.9.0] - 2026-08-13

### Added
- Undo and redo for resizing nodes and for editing polyline control points (insert, drag, and double-click remove as one gesture).

## [0.8.4] - 2026-08-06

### Added
- Edge marker type `stealth`: filled barbed arrowhead with a shallow concave heel (canvas and SVG export).

## [0.8.3] - 2026-07-28

### Fixed
- With `attachToOutline` off, reconnecting an edge end to a side port no longer snaps back to the facing top/bottom after `updateAll` (user-chosen `portId` sides are kept; only unset ends are nudged to facing).

## [0.8.2] - 2026-07-28

### Fixed
- Same-side elbows (`left→left`, `right→right`, `top→top`, `bottom→bottom`) route around siblings and endpoint nodes instead of cutting through a stack or licking the source side face.
- Internal edges inside a container prefer a short corridor past siblings rather than wrapping out onto the canvas.
- Locked anchors keep intentional same-side and wrap configurations (`bottom→bottom`, `bottom→top`, `top→top`); only unset or OEF-lateral ports are nudged to facing sides.

## [0.8.1] - 2026-07-28

### Fixed
- Orthogonal polylines no longer crawl along wide target edges when the attachment slides left on the bottom side (`attachToOutline` used equal perimeter quarters for direction).
- Obstacle-aware routing stays active while dragging nodes (avoids temporary contour-glued paths).
- Fallback outer routes stay orthogonal (no diagonal segments between exit/entry stubs).
- Vertically stacked nodes prefer facing top/bottom ports so side locks do not force a contour jog.

## [0.8.0] - 2026-07-28

### Added
- Orthogonal polyline routing that exits the source, goes around parent/target obstacles, and approaches the target from the correct side (`routeOrthogonalAround`).
- Basic example toolbar toggle **Lock** for `edge.lockAnchors` (floating nearest-side attachment when off).

### Fixed
- Edge path rebuilds when routing obstacles change (e.g. reconnect preview → settled path).
- Reconnect preview uses the same obstacle-aware routing as settled edges.
- Source node is kept as a routing obstacle so paths do not cut back through it.
- Close facing nodes no longer draw a U-turn “tail” when exit stubs would cross.
- Basic example: Grid toggle uses the primary button style when enabled.

### Changed
- `PolylinePathStrategy` uses the new around-obstacles router when source/parent/target roles are available.

## [0.7.3] - 2026-07-26

### Added
- Optional per-side proportional `contentInset` via `contentInsetScale` and `contentInsetBaseSize` (reference px scale with node size).

## [0.7.2] - 2026-07-24

### Fixed
- Composite nodes render interactive `badges` (same top-left icons as regular nodes).

## [0.7.1] - 2026-07-21

### Fixed
- Changing an edge path type recalculates the path immediately (bezier → straight no longer keeps old control points visually).
- With `lockAnchors` off, endpoints float to the nearest port/outline toward the other end instead of staying on a stored port or jumping to the node center.

## [0.7.0] - 2026-07-21

### Added
- Edge endpoints can attach to another edge via `edgeId` + `pathParam` (junction / note→relation).
- `ConnectionManager` accepts a connection drop onto an existing edge path.
- `Edge.getPointAt` / `getClosestPointOnPath` helpers and `docs/edge-endpoints.md`.

### Changed
- `EdgeEndpointUpdater` resolves edge-attached ends in a second pass after node-anchored edges.

## [0.6.5] - 2026-07-14

### Added
- Typed `onClick` on composite `CComponent`.
- Public exports for path strategies, property-change history batching, and additional geometry helpers.

### Changed
- Shared SVG asset loading and tinting for node icons, composite icons, and SVG export.
- `MiniMap` now extends `BaseOverlay`.

### Documentation
- Expanded `docs/`: new `composite.md`, updated API/elements/interactions/overlays/renderer/utils indexes; fixed `bindToProperty: '__name__'` examples; documented badges, marker types, `DiagramPlugin` pointer hooks, `ConnectionManager` control-point events, and composite serialization.

## [0.6.4] - 2026-06-02

### Fixed
- SVG export for `CompositeNode` with `shapeType: 'custom'` now renders the custom outline via `svgPath` instead of falling back to a rectangle.

## [0.6.3] - 2026-04-07

### Fixed
- SVG export for edge labels now matches canvas behavior: `labelFollowPath` rotation is applied, and `labelLineGap` creates a gap in the exported edge path under the label.

## [0.6.2] - 2026-03-31

### Added
- Edge marker type `square` for `startMarker` / `endMarker`: canvas rendering, SVG export, and default size in `MARKER_SIZES`.

## [0.6.1] - 2026-03-31

### Changed
- Composite `CText`: binding to the display name uses `bindToProperty: '__name__'` instead of legacy `role: 'name'`; deserialization, interaction handling, examples, and tests updated accordingly.

### Documentation
- README, API/elements docs, and examples expanded for `CompositeNode`, edge label options (`labelPosition`, `labelFollowPath`, `labelLineGap`), and related UI in the basic and composite demos.

## [0.6.0] - 2026-03-31

### Added
- New `CompositeNode` with flex layout for complex notation elements (BPMN, ArchiMate, C4, UML), including examples such as swimlane and status card compositions.
- New edge label options: `labelPosition` and `labelFollowPath` for finer label placement behavior.
- Composite serialization now includes `label`, `bindToProperty`, and `bindsNotationIcon` fields in `SerializedCComponent`.

### Fixed
- Edge rendering with label offset/line gap now correctly respects label rotation.
- Composite text SVG export now follows wrapped lines consistently; auto-size measurement behavior was stabilized to avoid inflated bounds in examples.

## [0.5.9] - 2026-03-25

### Fixed
- `SvgExporter`: edge SVG export no longer draws a legacy end arrow when `startMarker` / `endMarker` are set explicitly but one or both ends are `none` (aligned with canvas `Edge` rendering). Added regression tests.

## [0.5.8] - 2026-03-25

### Added
- Diagram plugin hooks for overlay pointer ownership: optional `beginOverlayDrag` / `updateOverlayDrag` / `endOverlayDrag` and `blocksDiagramPointerAtScreen` on `DiagramPlugin` (used by `MiniMap` and routed through `DiagramRenderer`).
- `ConnectionManager` events `controlPointDragStart` and `controlPointDragEnd` when dragging polyline/bezier control points (for host apps such as collaborative editing).

### Changed
- `InteractionManager`, `ConnectionManager`, `ResizeManager`, `SelectionManager`, and `ContextMenuManager` respect overlay pointer blocking so minimap and similar overlays receive drags and clicks predictably.
- `MiniMap`: implements overlay drag sessions and screen hit-testing via the new plugin contract.

## [0.5.7] - 2026-03-25

### Changed
- Documentation and README examples aligned with the current public API and maintainer guidance (AGENTS, renderer and utils docs).

## [0.5.6] - 2026-03-17

### Added
- `enableInteractions()` option `previewPathType` to configure the connection preview path while dragging a new edge: `'bezier'` (default) or `'straight'`.

### Changed
- Interaction docs and README examples updated for `previewPathType`.
- Added tests covering both connection preview modes.

## [0.5.5] - 2026-03-15

### Changed
- Internal release workflow documentation was clarified and standardized for maintainers.

## [0.5.4] - 2026-03-04

### Changed
- InteractionManager: refactored mouse down event handling; in `navigationOnly` mode, navigation (panning) takes priority over selection; simplified conditions for starting selection rectangle and clearing selections.

## [0.5.3] - 2026-03-03

### Added
- `enableInteractions()` option `alignmentScreenTolerance`: screen distance (px) within which alignment guides snap when dragging. When not set, the default from `ALIGNMENT_SCREEN_TOLERANCE` (8) is used. Allows host apps (e.g. warchi) to use a larger value (e.g. 80) for easier alignment.

### Changed
- Default `ALIGNMENT_SCREEN_TOLERANCE` in constants is 8 again; override via options when needed.
- Docs: `alignmentScreenTolerance` described in `docs/interactions.md`.

## [0.5.2] - 2026-03-03

### Added
- Edge option `labelLineGap`: when `true` and the edge has a label, the line is not drawn through the label bounds (gap at label). Supported in serialization, history, and clipboard. New geometry helper `segmentRectIntersections` in `utils/geometry`.

### Changed
- Docs: edge options (`labelOffset`, `labelLineGap`) and example in `docs/elements.md`; `docs/README.md` mentions `labelLineGap`.

## [0.5.1] - 2026-03-03

### Changed
- ContextMenuManager: enhanced icon handling options for context menu items.

## [0.5.0] - 2026-03-02

### Added
- Interactive node properties: inline editing of custom properties in selection panel (feature/interactive-properties).

## [0.4.0] - 2026-03-01

### Added
- Node content layout settings: `contentInset`, `label.inset`, icon `placement`/`inset`, and edge `labelBackground` support across runtime/serialization/export paths.
- Extended `basic` example controls for node/edge label layout and background customization.

### Changed
- Refactored node inner layout and SVG export behavior for text/icon/content area placement.
- Updated README (EN/RU) and docs pages for current layout API usage.

### Fixed
- Improved selected panel refresh logic to keep style settings consistent after selection changes.

## [0.3.23] - 2026-03-01

### Added
- Node style: added icon placement support and related options for node layout.
- Examples (`basic`): added controls for content/label insets and edge label background inset/radius.

### Changed
- Refactored node inner layout logic and SVG export handling for text, icon, and content area placement.
- Updated docs and examples for new content layout settings.

### Fixed
- Improved selected panel refresh behavior to keep style panel state consistent when selection changes.

## [0.3.22] - 2026-02-28

### Fixed
- TextLabel: защита от `undefined` в `text` — при отсутствии или присвоении `undefined` (например из опций лейбла при десериализации) больше не возникает `TypeError: undefined is not an object (evaluating 'this._text.split')`. В конструкторе и сеттере используется `?? ''`, в `measure()` — безопасное разбиение по строкам.

## [0.3.21] - 2026-02-27

### Fixed
- Keyboard shortcuts (Ctrl+Z/Y/C/V) work with any keyboard layout: uses `event.code` instead of `event.key` for letter keys.

## [0.3.20] - 2026-02-27

### Fixed
- `_canvasRect` cache invalidation every frame: `screenToWorld`/`worldToScreen` correctly account for layout changes (e.g., panel resizing around canvas without canvas size change).

## [0.3.19] - 2026-02-27

### Fixed
- When switching edge type from `editable-polyline` to `bezier`/`straight`/`polyline`, control points are now removed.
- Removed type casting for `attachToOutline` in ConnectionManager.

### Changed
- Refactoring: `mergeBounds`, `clonePoints` in geometry; tolerance constants; `hasEditableControlPoints`, `getPathVertices` in Edge.
- Optimized `resolveAlignmentDelta`: only checks nodes in drag area.
- Optimized edge iteration in ConnectionManager (reverse loop instead of `reverse()`).

### Added
- ConnectionManager tests: create connection (attachToOutline), reconnect.
- Lowered coverage thresholds (lines/statements 48%, branches/functions 39%).

## [0.3.18] - 2026-02-27

### Fixed
- With `attachToOutline`, edge endpoint for `CustomShapeNode` follows the shape contour (Path2D), not the bounding rectangle.

## [0.3.17] - 2026-02-27

### Added
- `CustomShapeNodeOptions.svgPath` — option for correct SVG export of custom shapes. Path2D cannot be converted to SVG, so `svgPath` is set separately (string or factory `(w, h) => string`).
- `ShapeFactories.svg` — ready SVG paths for hexagon, parallelogram, cylinder, document, chamfered.
- `CustomShapeNode.getSvgPath()`, `setSvgPath()` — access to SVG path for export.
- `TextLabel.getWrappedLines(ctx, maxWidth)` — get word-wrapped text for SVG export.
- `Node.getLabelBoundsForExport(ctx)` — bounds and label lines for SVG export (with icon and placement).

### Fixed
- SVG export of node labels: text now wraps by words (as on canvas), not rendered in a single line.
- SVG export of labels: text positioning (with icon, labelPlacement, getLabelContainerBounds) matches canvas rendering.

## [0.3.16] - 2026-02-26

### Fixed
- `fillOpacity` and `strokeOpacity` now applied when rendering `CustomShapeNode` and `DiamondNode` (previously only in SVG export).

## [0.3.15] - 2026-02-26

### Added
- `contentMargin` option in `MiniMap`: margin (in world coordinates) around content, extends view drag area when dragging minimap frame.

### Changed
- Updated docs: `contentMargin` in examples and docs; `overlays.md` — `anchor`, `enabled` options; `renderer.md` — `scrollbar` instead of deprecated `scrollbarOverlay`; `elements.md` — `editable-polyline` edge type.

## [0.3.14] - 2026-02-25

### Added
- `attachToOutline` option in `enableInteractions`: when enabled, edges can attach anywhere on the shape outline, not just ports; attachment position stored in `EdgeEndpoint.outlineParam`.
- With `attachToOutline`: ports and anchors hidden; outline snapping with magnetic snap; horizontal/vertical alignment with other edge end or nearest polyline breakpoint.
- Shift+click on node starts connection from nearest point on outline.

### Fixed
- With Outline ON for editable polyline, horizontal/vertical snap uses nearest breakpoint, not opposite edge end.
- When dragging on CircleNode and DiamondNode outline, edge end follows actual contour (ellipse/diamond), not bounding box.

## [0.3.13] - 2026-02-24

### Fixed
- Fixed minimap rendering: minimap frame and viewport frame no longer inherit dash from previously rendered dashed edges.
- Added explicit `lineDash`/`lineDashOffset` reset in `MiniMap` before drawing frames so canvas state does not leak between elements.

## [0.3.12] - 2026-02-24

### Added
- New edge path type `editable-polyline` with interactive breakpoints.
- For `editable-polyline`: default center point, `+` buttons on segments to insert breakpoints, double-click to remove point.
- Axis magnets and grid snap for editing breakpoints.
- Smart-align nodes when dragging with visual guides.
- `alignToNodes` setting in `enableInteractions` and runtime toggle `interactions.drag.setAlignmentEnabled(...)`.

### Changed
- Updated examples (`basic`, `ports`): added `editable-polyline` demo, Align ON/OFF and Rulers ON/OFF toggles, expanded snap controls.
- Updated docs (`README.md`, `README.ru.md`, `docs/interactions.md`) with new interactive features.

## [0.3.11] - 2026-02-24

### Fixed
- Fixed canvas pan sticking when releasing mouse outside canvas: on cursor re-entry, pan session correctly ends.
- Added InteractionManager test for pan completion after `mouseup` loss.

## [0.3.10] - 2026-02-24

### Fixed
- Fixed scrollbars/minimap drag sticking: if mouse released outside canvas, drag session forcibly ends on cursor return.
- Disabled horizontal pan from wheel/trackpad: wheel scroll now used for zoom only.
- Updated `basic` example: removed deprecated Shift+wheel horizontal pan hint.

## [0.3.9] - 2026-02-23

### Fixed
- Fixed node icon export to SVG: icons now correctly included in export file.
- Fixed SVG export of rounded rectangles: runtime `RectangleNode.cornerRadius` now used (as in canvas render).
- SVG export of nodes: added `fillOpacity`, `strokeOpacity`, `lineDash`, `lineDashOffset`.
- SVG text labels: `TextStyle.opacity` and node label position via `getLabelPosition()`.
- SVG node labels: `padding`/`margin` and text alignment (`left`/`center`/`right`).
- SVG edges: `strokeOpacity`, `lineCap`, `lineJoin`.
- SVG edge labels: added `labelBackground` export, improved style/position matching.
- Fixed layer order in SVG export: edges and arrows render above nodes (as in canvas).

## [0.3.4] - 2026-02-19

### Added
- Self-loop edges (node to itself) allowed via ConnectionManager.
- For `polyline`: obstacle-aware orthogonal routing with shape avoidance; obstacle margin 12, turn penalty, horizontal-first priority.
- For `bezier`: self-loop/corner avoidance rules so path does not pass under shape in short local edges.

### Changed
- DiagramRenderer draw order: edges now render above nodes; edge handles remain top layer.
- Bezier and polyline avoidance rules limited to self-loop cases where needed.

## [0.3.3] - 2026-02-19

### Fixed
- Fixed SVG export of edge labels: when `SvgExportOptions.edgeLabelOffset` absent, runtime `edge.labelOffset` now used per edge.

### Added
- `basic` example: Label Offset setting for interactive edge label offset adjustment.

## [0.3.2] - 2026-02-19

### Fixed
- Fixed marker rendering in SVG export for diagrams with different marker types: markers now output as geometry (`path`/`circle`), fixing SVG viewer compatibility with `marker-start`/`marker-end`.

## [0.3.1] - 2026-02-19

### Fixed
- Fixed SVG export for new edge markers (`startMarker`/`endMarker`): arrow, open, diamond, circle types now export correctly.
- Added fallback to legacy `arrowType` in SVG export to match canvas render behavior.

### Changed
- SVG export edge label behavior: label renders without offset by default; `SvgExportOptions.edgeLabelOffset` for explicit offset.

## [0.3.0] - 2026-02-19

### Added
- Public API to disable node resize handles: `NodeOptions.resizeHandlesEnabled` and `node.resizeHandlesEnabled`
- Public API for custom shape: `CustomShapeNodeOptions.shapeType` and `customShapeNode.shapeType`
- Public setters `TextLabel.padding` and `TextLabel.margin` for runtime padding/margin

### Changed
- Improved integration with external diagram editors: less need for internal field access and `any` casts

## [0.2.0] - 2026-02-18

### Added
- Inline label editing on double-click for nodes and edges (InteractionManager)
- New docs: `renderer.md`, `input.md`, `search.md`
- Label Pad/Margin and Icon Pad/Margin/Gap settings in Node Style panel of `basic` example

### Changed
- Improved node text layout: word wrap considers available text area with icon; circle/diamond use inscribed rect; node expansion only if wrap does not fix overflow
- Updated examples (`basic`, `ports`, `custom-shapes`): improved toolbars and icons, inline edit hints, simplified theme, better canvas size handling
- Expanded docs on interactivity, overlays, and elements

## [0.1.0] - 2026-02-18

### Added
- First public release
- `DiagramRenderer` — main renderer with coordinate system, zoom, and panning
- Elements: `RectangleNode`, `CircleNode`, `DiamondNode`, `CustomShapeNode`, `Edge`, `Group`
- `InteractionManager` with drag/select/connect/undo/redo/copy/paste
- `StyleManager` with themes (default, dark) and custom style classes
- `Serializer` for JSON save/load
- `ImageExporter` and `SvgExporter`
- Overlays: `GridOverlay`, `MiniMap`, `RulersOverlay`, `GuidesOverlay`
- Utilities: `AutoLayout`, `AutoRouting`, `alignNodes`, `distributeNodes`
- Port (`Port`) and node icon (`NodeImage`) support
- Edge animations (flow effect)
- Context menu and search/filter

[Unreleased]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.28...HEAD
[0.9.28]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.27...v0.9.28
[0.9.27]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.26...v0.9.27
[0.9.26]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.25...v0.9.26
[0.9.25]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.24...v0.9.25
[0.9.24]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.23...v0.9.24
[0.9.18]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.17...v0.9.18
[0.9.17]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.16...v0.9.17
[0.9.16]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.15...v0.9.16
[0.9.15]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.14...v0.9.15
[0.9.14]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.13...v0.9.14
[0.9.13]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.12...v0.9.13
[0.9.12]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.11...v0.9.12
[0.9.11]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.10...v0.9.11
[0.9.10]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.9...v0.9.10
[0.9.9]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.8...v0.9.9
[0.9.8]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.7...v0.9.8
[0.9.7]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.6...v0.9.7
[0.9.6]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.5...v0.9.6
[0.9.5]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.4...v0.9.5
[0.9.4]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.3...v0.9.4
[0.9.3]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.2...v0.9.3
[0.9.2]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.1...v0.9.2
[0.9.1]: https://gitverse.ru/ngroznykh/papirus/compare/v0.9.0...v0.9.1
[0.9.0]: https://gitverse.ru/ngroznykh/papirus/compare/v0.8.4...v0.9.0
[0.8.4]: https://gitverse.ru/ngroznykh/papirus/compare/v0.8.3...v0.8.4
[0.8.3]: https://gitverse.ru/ngroznykh/papirus/compare/v0.8.2...v0.8.3
[0.8.2]: https://gitverse.ru/ngroznykh/papirus/compare/v0.8.1...v0.8.2
[0.8.1]: https://gitverse.ru/ngroznykh/papirus/compare/v0.8.0...v0.8.1
[0.8.0]: https://gitverse.ru/ngroznykh/papirus/compare/v0.7.3...v0.8.0
[0.7.3]: https://gitverse.ru/ngroznykh/papirus/compare/v0.7.2...v0.7.3
[0.7.2]: https://gitverse.ru/ngroznykh/papirus/compare/v0.7.1...v0.7.2
[0.7.1]: https://gitverse.ru/ngroznykh/papirus/compare/v0.7.0...v0.7.1
[0.7.0]: https://gitverse.ru/ngroznykh/papirus/compare/v0.6.5...v0.7.0
[0.6.5]: https://gitverse.ru/ngroznykh/papirus/compare/v0.6.4...v0.6.5
[0.6.4]: https://gitverse.ru/ngroznykh/papirus/compare/v0.6.3...v0.6.4
[0.6.3]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.6.3
[0.6.2]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.6.2
[0.6.1]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.6.1
[0.6.0]: https://gitverse.ru/ngroznykh/papirus/compare/v0.6.0...v0.6.1
[0.5.9]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.9
[0.5.8]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.8
[0.5.7]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.7
[0.5.6]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.6
[0.5.5]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.5
[0.5.4]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.4
[0.5.3]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.3
[0.5.2]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.2
[0.5.1]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.1
[0.5.0]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.5.0
[0.4.0]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.4.0
[0.3.23]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.23
[0.3.22]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.22
[0.3.21]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.21
[0.3.20]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.20
[0.3.19]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.19
[0.3.18]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.18
[0.3.17]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.17
[0.3.16]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.16
[0.3.15]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.15
[0.3.14]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.14
[0.3.13]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.13
[0.3.12]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.12
[0.3.11]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.11
[0.3.10]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.10
[0.3.9]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.9
[0.3.4]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.4
[0.3.3]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.3
[0.3.2]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.2
[0.3.1]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.1
[0.3.0]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.3.0
[0.2.0]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.2.0
[0.1.0]: https://gitverse.ru/ngroznykh/papirus/releases/tag/v0.1.0
