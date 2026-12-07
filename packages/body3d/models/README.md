# Body models

The Deploy database workflow uploads every file here to the public `body-models` Supabase bucket,
and the app downloads the current one once and keeps it on the phone. The name matches
`modelFileName()` in `src/models.ts`.

| File                                                      | Body                                         | Licence      |
| --------------------------------------------------------- | -------------------------------------------- | ------------ |
| `free-anatomy@2.json` (current, 4.6 MB)                   | Heatsy Body Model, with the skeleton of `@1` | CC BY-SA 4.0 |
| `free-anatomy@1.json` (kept for older app builds, 9.1 MB) | BodyParts3D / Z-Anatomy                      | CC BY-SA 4.0 |

To ship a new body, add a file with a new version (for example `free-anatomy@3.json`), bump the
version in `src/models.ts` and `web/player.js`, and the Deploy database workflow uploads it. Never
change a published file in place, because phones and CDNs cache it forever.

## Format 2

`free-anatomy@2.json` is a JSON manifest with the mesh bytes in base64 (`bin`):

- `lo`, `sc`: positions are 16-bit steps, `lo + q * sc`, in metres (y up, the body faces +z, left is +x).
- `joints`, `fingers`: joint centres in the rest pose; `points`: measured contact points (heels,
  seat, back, front) and where loads rest (traps, horns, upper chest).
- `bones`: the player's skeleton bone names.
- `meshes`: one entry per muscle part and side (`g` is the player's muscle group, `l` the name),
  plus `frame` (the mannequin head, hands and feet, visible bones and tendon-only surface) and
  `bone` (the skeleton). Byte offsets: `vo` positions, `io` indices (`i32` for 32-bit), `to`
  tendon weight per vertex (0 to 255), `wo` skin (4 bone indices then 4 weights out of 255 per
  vertex). `ax` is the part's main fibre direction.

Rebuild it with:

```bash
git clone https://github.com/heatsy-app/heatsy-body-model /tmp/heatsy-body-model
node packages/body3d/scripts/build-heatsy-body.mjs /tmp/heatsy-body-model
```

The script checks the glb's SHA-256 (commit `6cf6a0a`, 2026-10-18), so a changed upstream model
needs a deliberate update and a new version here.

## Credits and licence (CC BY-SA 4.0)

`free-anatomy@2.json` is an adaptation of the **Heatsy Body Model** by DDDEV LTD
(https://github.com/heatsy-app/heatsy-body-model, file `model/body_superficial.app5m.glb` and
`data/muscles.json`), which is adapted from **Z-Anatomy** by Gauthier Kervyn and Marcin Zielinski
(https://github.com/Z-Anatomy/Models-of-human-anatomy), which is derived from **BodyParts3D**,
© The Database Center for Life Science (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).
The skeleton comes from `free-anatomy@1.json` (BodyParts3D / Z-Anatomy). No Z-Anatomy part under
non-commercial terms (inner ear, kidney) is used.

Licence: Creative Commons Attribution-ShareAlike 4.0 International,
https://creativecommons.org/licenses/by-sa/4.0/. This adaptation is released under the same
licence. The licence covers the body file only, not the app's code. The creators of Heatsy,
Z-Anatomy and BodyParts3D do not endorse this app. The material is provided as is, without
warranty.

Changes made to the Heatsy Body Model:

1. Split its single mesh into one mesh per muscle part and side, named from `data/muscles.json`
   and grouped into the app's muscle groups; surfaces with no part id became the `frame` mesh.
2. Moved its skin weights from its 56 bones onto the app's 46-bone skeleton (bones that share a
   player bone add their weights).
3. Replaced the per-vertex fibre directions with one main direction per part.
4. Re-quantised positions to 16-bit steps over the body's bounding box.
5. Heatsy's superficial layer has no erector spinae, so the lumbar surface and the latissimus'
   aponeurosis over them (the thoracolumbar fascia) became the `erectors` (lower back) mesh, with
   a quarter of their tendon tint.
6. Added the BodyParts3D / Z-Anatomy skeleton from `free-anatomy@1.json`, refitted to the body's
   proportions, and measured joint and contact points.

The app shows the credit on the exercise guide (`library.detail.credit` in `packages/i18n`), and
the file carries it in its `credit`, `license` and `source` fields.
