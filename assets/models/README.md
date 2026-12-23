# 3D model assets

Place the finished GLB files here when they are ready. Do not commit placeholder or fake models.

| Capacity | Expected file |
| --- | --- |
| 1 m³ | `plant-1m3.glb` |
| 2 m³ | `plant-2m3.glb` |
| 3 m³ | `plant-3m3.glb` |

The site looks for these paths:

- `/assets/models/plant-1m3.glb`
- `/assets/models/plant-2m3.glb`
- `/assets/models/plant-3m3.glb`

Until a file is present, leave its flag in `manifest.json` set to `false`. The matching capacity card and the interactive viewer then show a designed placeholder. See the project README for integration notes.
