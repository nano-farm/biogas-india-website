# 3D model assets

| Capacity | File | Flag in `manifest.json` |
| --- | --- | --- |
| 1 m³ | `plant-1m3.glb` | `plant-1m3` |
| 2 m³ | `plant-2m3.glb` | `plant-2m3` |
| 3 m³ | `plant-3m3.glb` | `plant-3m3` |

Set a flag to `false` to withdraw a model. Its buttons are then disabled and the capacity card says the model is being prepared.

Each file uses metres, Y up, front toward +Z, with the origin at the base centre. The viewer needs these parent nodes in every file:

| Node | Contents |
| --- | --- |
| `Digester` | White ribbed tank and relief nameplate |
| `GasHolder` | Green cone and seating ring |
| `GasPipe` | Centre post and cap |
| `GasValve` | Hose, fittings, lever and brass connector |
| `FeedInlet` | Hopper, cover and left channel |
| `SlurryOutlet` | Right channel, socket and discharge pipe |

The models show the plant exterior only. Their proportions are visual reconstructions from a photograph, so do not publish their dimensions as product specifications.
