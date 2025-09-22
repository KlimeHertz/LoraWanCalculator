A) Line draw + probe points (Gateway ↔ Sensor)

    Mode: “Draw Line” (toolbar). All other mechanics disabled (no add/move/delete).
    Rule: Selection must be exactly one gateway and one sensor (in any order). If not, show inline error toast.
    Action: Draw a geodesic polyline between the two devices and auto-place 10 equally spaced probe points excluding endpoints.
    Artifacts:
    Polyline layer with a unique ID.
    10 probe point markers (lightweight markers) stored under the line’s ID.
    Data: Persist pair IDs, line length (haversine), bearings, probe coordinates.
    Acceptance:
    Disables other modes while active.
    Creates exactly 10 probes between endpoints (no overlap).
    Works with map zoom/drag without breaking selection.

B) Toolbar (your current items, clarified)

    Line Draw: as above.
    Edit Device: opens side panel/modal to edit type (GW, sensor), coords, height (AGL), TX power, antenna gain, label, battery, reporting interval.
    Delete Device: remove device and all incident lines; confirm dialog.
    Delete Line: “select 2 devices” → delete the single line between them; if multiple lines exist, list to pick.
    Duplicate: duplicate selected device (clone props, new ID) with slight offset; keep links off by default.
    Start Measurements: run calculations (below) on:
    all lines, or
    selected line only (if a line is selected).
    Show/Hide Labels: toggle device labels & line metrics.    
    Go to Coordinates: input lat,lng (and optional zoom); pans and focuses; validates numeric ranges.

Should-have (Pro v1): 
E) Multi-select & constraints

    Lasso select / Shift-click to multi-select devices; bulk actions: delete, toggle labels, set TX power.
    Lock/Unlock device: prevent moves/deletes; lock icon overlay; respected by all modes.
    Snapping: while moving devices (in move mode), snap to nearest meter or grid; optional snap-to-road (OSM).