# Free 3D anatomy and exercise animation assets: research report

- **Date:** 2026-12-06
- **Status:** Research only. No app code changes.
- **Constraint:** Commercial app, no budget. Only assets that are free **and** licensed for commercial use, bundled or downloaded by a mobile app.
- **Related:** [ADR-005 exercise library and 3D body](adr/005-exercise-library-and-3d-body.md) · [`packages/body3d`](../packages/body3d)

> Not legal advice. Every licence below was read at its source on the date above. Re-check before shipping a new asset, because terms change.

## 1. Summary

1. **Keep the current architecture.** The app already renders a three.js body inside a WebView (ADR-005) and plays every exercise as keyframed joint angles on its own rig, with phases, mistakes and muscle roles. The brief's proposed stack (Blender + glTF + React Three Fiber + React Native) would be a rewrite with no user-visible gain. Section 6 explains why and compares Flutter and native options.
2. **Best anatomy upgrade: the Heatsy Body Model** (CC BY-SA 4.0). It is a single skinned glTF (4.4 MB, 56-bone skeleton) built from the same Z-Anatomy source the app already uses, with 96 named muscles (119 parts), fibre directions and tendon weights per vertex. Same licence family as today, half the download size, and already rigged for animation.
3. **There is no free, commercially licensed library of realistic gym lifts.** Nothing free covers bench press, deadlift, lat pulldown or curls with equipment. The usable free motion sources cover bodyweight and mobility moves only (squat, lunge, jumping jacks, push-up, sit-up, stretches). The academic fitness datasets (Fit3D, AMASS) are non-commercial.
4. **So the motion plan is: keep authoring keyframes, and use free data as reference.** Use CMU mocap and UI-PRMD (public domain, includes *incorrect* squats and lunges) to check joint angles and timing, and capture missing lifts yourself with free markerless tools when a lift needs more realism.
5. **Licence watch-outs:** Mixamo forbids redistributing raw files, and the app ships its body from a *public* storage bucket, so Mixamo clips should not be put there unchanged. Z-Anatomy contains two non-commercial parts (inner ear, kidney) that must never be pulled in. Mint's "CC0 anatomy" models are AI-generated, static and anatomically unverified.

## 2. What the app already has

Checked in the repo on 2026-12-06 (commit `6842b97`).

| Area | Today | Where |
|---|---|---|
| Renderer | three.js 0.160 in a single-file web page, hosted by `react-native-webview` | `packages/body3d`, ADR-005 |
| Body mesh | `free-anatomy@1.json`, 9.1 MB, BodyParts3D / Z-Anatomy, CC BY-SA 4.0, credit shown in app | `packages/body3d/models/README.md`, `src/models.ts` |
| Rig | App-built skeleton from joint centres, per-muscle skinned meshes, finger rig, two-bone arm IK | `web/engine/rig.js`, `skin-weights.js`, `hand-rig.js` |
| Motions | More than 100 keyframed motions as data: poses, timeline, anchor, camera framing | `web/engine/exercises/`, `web/engine/library/` |
| Phases, mistakes, muscles | Per exercise: steps with camera views, `mistakes` as pose deltas, `muscles` as primary / secondary / stabilizer | `web/engine/exercises/README.md` |
| Equipment | Procedural kit: bench, rack, bars, machines | `web/engine/equipment.js`, `machines.js`, `gym-kit.js` |

Against the brief's ten expected features: interactive body, front and back views, muscle selection and highlighting, primary and secondary muscles, animated demos, play / pause / replay / slow motion, camera rotation and zoom, phases, mistakes and exercise-to-muscle mapping **all exist already**. The full-screen viewer is being built in another thread. The open question is quality, not features.

## 3. Anatomy model resources

### 3.1 The five projects in the brief

All links opened and repositories cloned on 2026-12-06.

#### Heatsy Body Model: recommended

- **Repo:** https://github.com/heatsy-app/heatsy-body-model (last commit 2026-10-18)
- **Download:** `model/body_superficial.app5m.glb` in the repo, 4,357,304 bytes.
- **Licence:** CC BY-SA 4.0 (full text in `LICENSE`, attribution and change list in `NOTICE.md`). Commercial use allowed. Credit required. Adaptations must stay CC BY-SA 4.0.
- **What it is:** One skinned mesh, 79,658 vertices, 149,030 triangles, 56-bone skeleton with linear blend skinning. Superficial layer of Z-Anatomy muscles, tendons and bones, with simplified mannequin head, hands and feet. Quantised positions (0.1 mm).
- **Muscle access:** Per-vertex `_PART_ID` attribute decoded by `data/muscles.json`: 17 groups, 96 muscles, 119 parts, each with English and Latin names, layer and action. Also `_FIBER` (fibre direction) and `_TENDON` (tendon weight) per vertex, useful for a striated muscle look and for heat that fades into tendons.
- **Notes:** Muscles are one mesh separated by vertex ids, not separate meshes. Highlighting is done in the shader (look up a colour by part id), which is cheaper on mobile than 100+ draw calls. Heads in the Heatsy app are a paid asset and are not included. The repo states Z-Anatomy's non-commercial parts are not used.
- **Fit for this app:** Very high. Same source and licence as today, about half the size, already rigged. Its 56 bones would need mapping to the app's joint names (see section 7).

#### Z-Anatomy: the upstream source

- **Repo:** https://github.com/Z-Anatomy/Models-of-human-anatomy (last commit 2026-12-06). Contains `Z-Anatomy.zip` (Blender application template, 87 MB) and `Z-Biomechanics.7z` (22 MB archive holding a 138 MB `Startup.blend`).
- **Site:** https://www.z-anatomy.com/ (loads, content is a JavaScript app).
- **Licence:** `License.txt` says all code and content is CC BY-SA 4.0. It also lists sources that are **not** BY-SA: "Anatomy of the Inner Ear" (CC BY-NC-SA 4.0) and "Kidney" (CC BY-NC 4.0). **Flag:** never export those two, or anything derived from them, into the app.
- **What it is:** A full Blender atlas: every muscle, bone, ligament, organ, vessel and nerve as separate named objects, with Wikipedia-based definitions (CC BY-SA 3.0).
- **Notes:** Not rigged in the main template. The contents of the `Z-Biomechanics` variant were listed but not opened (Blender was not available in this research). It is worth opening in Blender before any rebuild.
- **Fit:** The best source to rebuild from if you need deeper layers or finer parts, but it needs Blender work. Heatsy and Free Muscle are already-processed versions of it.

#### Open Anatomy 3D

- **Repo:** https://github.com/MervinR07/open-anatomy-3d (last commit 2026-10-25) · npm `open-anatomy-3d` 0.1.0 · demo https://mervinr07.github.io/open-anatomy-3d/
- **Licence:** Code MIT. Models CC BY 4.0 (**no ShareAlike**). Built directly from BodyParts3D 4.0 (which DBCLS now publishes under CC BY 4.0), plus HuBMAP organs (CC BY 4.0) and a MakeHuman female body (CC0). Credit line in `ATTRIBUTION.md`.
- **What it is:** Male (7.6 MB) and female (8.1 MB) glb, about 1M triangles each, meshopt-compressed. 147 named structures across skin, skeleton, muscles, organs, vessels and nerves.
- **Muscle access:** Only 41 muscle structures, grouped coarsely (for example `upper_arm_muscles_l` merges biceps and triceps, `chest_muscles_l`, `back_muscles_l`). Too coarse for a gym app that separates biceps from triceps and lats from traps.
- **Rig:** None. Static pose.
- **Fit:** Low for muscles, but notable for two reasons: it is the only real anatomical **female** body found, and its CC BY licence shows a ShareAlike-free route (rebuild directly from BodyParts3D rather than from Z-Anatomy).

#### Free Muscle (`free-muscles`)

- **Repo:** https://github.com/tiralonghipol/free-muscles (last commit 2026-10-16) · demo https://tiralonghipol.github.io/free-muscles/
- **Licence:** App code MIT. `public/anatomy.glb` is derived from Z-Anatomy, CC BY-SA 4.0. Exercise data from free-exercise-db (public domain).
- **What it is:** A React Three Fiber web demo. `anatomy.glb` is 1.7 MB (Draco), about 310k triangles, 400+ separately named muscle meshes plus skeleton. Each mesh has `userData` with `kind`, `label` (for example "Long head of biceps brachii") and an exercise `group`.
- **Useful extras:** `scripts/build-anatomy.py` is a working Blender script that turns Z-Anatomy's FBX into a mobile glb and maps muscles to 17 exercise groups by regex. It is the quickest template for rebuilding a body. The x-ray idea (fade whatever covers a selected deep muscle) is a good UX reference.
- **Rig:** None. Static mesh.
- **Fit:** Good for finer muscle selection and deep muscles; not animatable without rigging.

#### Mint "human anatomy" collection: flagged

- **Page:** https://mint.gg/free-3d-models/collection/human-anatomy (249 models)
- **Licence:** Pages state CC0 1.0. Terms: https://docs.mint.gg/terms-of-service
- **Flag:** Model pages say each model "was generated with Mint Modeler", an AI text/image-to-3D tool. Each is a static GLB of about 20k triangles with no skeleton. Example: https://mint.gg/free-3d-models/human-quadriceps-muscle
- **Fit:** Not recommended. AI-generated anatomy is not verified as anatomically correct, the parts do not fit together into one body, and the copyright status of AI output is unsettled in several countries even with a CC0 label. Fine for decorative marketing images only.

### 3.2 Other sources checked

| Source | Link | Licence | Verdict |
|---|---|---|---|
| BodyParts3D (DBCLS) | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html | CC BY 4.0 (licence page: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) | The root source of everything above. Raw OBJ in mm, unrigged, needs heavy processing. Use only to build a ShareAlike-free body. |
| MakeHuman / MPFB | https://static.makehumancommunity.org/about/license.html · https://extensions.blender.org/add-ons/mpfb/ | Core assets CC0 (software GPL / AGPL, which does not cover exported models) | Rigged, clothed-skin bodies, no muscles. Useful as a CC0 skin or avatar layer and as a retarget skeleton. |
| Quaternius Universal Animation Library | https://quaternius.com/packs/universalanimationlibrary.html | CC0 | Rigged humanoid (FBX, GLB, Blend). No anatomy. Useful as a CC0 rig to retarget onto. |
| Paid rigged écorché models (CGTrader, Superhive, RenderHub) | not listed | Paid | Out of scope. |

### 3.3 Best five anatomy resources, ranked

1. **Heatsy Body Model:** rigged, per-muscle ids, mobile-sized, same licence as today.
2. **Z-Anatomy:** the master source for any rebuild or deeper layers (avoid the two NC parts).
3. **Free Muscle:** 400+ separately named muscles in 1.7 MB, plus a reusable Blender build script.
4. **Open Anatomy 3D:** CC BY (no ShareAlike), female body, organs; muscles too coarse.
5. **BodyParts3D:** CC BY root data for a fully ShareAlike-free body, at the cost of building it yourself.

## 4. Exercise animation resources

### 4.1 Findings

No free source has realistic, commercially usable animations of loaded gym lifts (bench press, deadlift, shoulder press, lat pulldown, curls, triceps extensions) with equipment. Results that look like that (TricksUp, RBStudio, CGTrader fitness packs) are paid.

| Source | Link | Licence | Gym content | Verdict |
|---|---|---|---|---|
| **CMU Graphics Lab Motion Capture** | http://mocap.cs.cmu.edu/ · FBX conversion: https://data.4tu.nl/datasets/0448aab2-3332-449f-a8e2-d208cb58c7df | Custom: "You may include this data in commercially-sold products, but you may not resell this data directly, even in converted form." | Squats in jumping-jack routines (13_29, 13_30, 14_06, 14_14), alternating squats (22_14, 23_14), lunges (144_11, 144_12, 144_17, 144_18), stretches, yoga, sun salutation. No lifts. | **Usable** as reference and for bodyweight moves. Do not host the raw files publicly as a dataset. |
| **UI-PRMD** (University of Idaho) | https://webpages.uidaho.edu/ui-prmd/ | Open Data Commons PDDL 1.0 (public domain). Citation requested. | Deep squat, hurdle step, inline lunge, side lunge, sit to stand, leg raise, four shoulder moves; **correct and incorrect versions** of each, Vicon and Kinect, joint angles. | **Usable.** Best free reference for the "common mistakes" deltas. Angles, not a ready rig animation. |
| **Mixamo** (Adobe) | https://www.mixamo.com/ · FAQ: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html | Free with Adobe ID. "Royalty free for personal, commercial, and non-profit projects". Adobe's licensing FAQ forbids distributing "the raw character and animation files". | A handful of bodyweight clips (for example air squat, push-up, sit-ups, jumping jacks, burpee, bicycle crunch, as named in Adobe community threads; catalogue needs a login, so the exact list is unverified). No barbell or machine lifts. | **Use with care.** Bake into the app's own motion format; never upload unchanged FBX to the public `body-models` bucket. Not an anatomy rig. |
| Quaternius UAL 1 and 2 | https://quaternius.com/packs/universalanimationlibrary.html · https://quaternius.com/packs/universalanimationlibrary2.html | CC0 | None (locomotion, combat, emotes). | Licence-safe, but no exercise content. |
| KinemIQ free library | https://kinemiq.app/free-game-animations/ | Per clip: CC0 (Quaternius), CC BY 4.0 (100STYLE), CC BY 3.0 (ACCAD) | None (locomotion, combat). | Not useful for gym. |
| ACCAD Open Motion Project | https://accad.osu.edu/research/motion-lab/system-data | CC BY 3.0 | None (walk, run, gestures, martial arts, dance). | Not useful for gym. |
| Rokoko free assets | https://www.rokoko.com/ja/mocap/free-mocap-assets | Page says commercial use allowed; full terms in Rokoko ToS (not reviewed in detail) | None mentioned. | Not useful for gym. |
| Fit3D / AIFit | https://fit3d.imar.ro/ · licence https://fit3d.imar.ro/legal | **Non-commercial** ("any use for commercial purposes is prohibited") | 37+ gym exercises. | **Do not use** without a paid licence (licenses@imar.ro). |
| AMASS | https://amass.is.tue.mpg.de/license.html | **Non-commercial**, also bans training commercial models | Includes sports and exercise. | **Do not use.** |
| Bandai Namco Research Motion Dataset | via https://www.cgchannel.com/2022/05/download-3000-free-mocap-moves-from-bandai-namco-research/ | **CC BY-NC-ND** | Stylised everyday and combat. | **Do not use.** |

### 4.2 Make your own motion data for free

Where a lift needs to look more natural than keyframes, the free route is to capture it.

| Tool | Link | Licence | Use |
|---|---|---|---|
| MediaPipe Pose Landmarker | https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker | Code samples Apache 2.0; check the linked model card before using the model in a product | Outputs 33 3D world landmarks in metres from one phone video. Good enough to read joint angles and timing per phase, then write them into a motion file. |
| FreeMoCap | https://pypi.org/project/freemocap (1.8.2) | Software AGPL-3.0 | Multi-camera markerless capture to Blender. AGPL covers the software, not your recordings, and the app would not ship the software. |

A practical loop: film a qualified coach (or yourself) from the side and front, extract angles, compare against the current keyframes, and adjust. This turns "realism" into data without paying for a mocap studio.

### 4.3 Best five motion resources, ranked

1. **The app's own keyframe engine** (no licence risk, already covers more than 100 motions with equipment).
2. **UI-PRMD:** public domain, correct and incorrect squats and lunges for the mistakes feature.
3. **CMU mocap:** commercial inclusion allowed, squats, lunges, jumping jacks, stretches, yoga.
4. **Self-capture with MediaPipe or FreeMoCap:** the only free route to realistic loaded lifts.
5. **Mixamo:** a few bodyweight clips, baked into the app's own format, never redistributed raw.

## 5. Licensing comparison

| Asset | Commercial | Attribution | ShareAlike | Modify | Redistribute raw | Bundle in mobile app | Flag |
|---|---|---|---|---|---|---|---|
| Heatsy Body Model | Yes | Yes | Yes (BY-SA 4.0) | Yes | Yes, under BY-SA | Yes | Changed model must stay BY-SA |
| Z-Anatomy | Yes | Yes | Yes | Yes | Yes | Yes | Inner ear (NC-SA) and kidney (NC) excluded |
| Free Muscle glb | Yes | Yes | Yes | Yes | Yes | Yes | |
| Open Anatomy 3D | Yes | Yes | **No** (BY 4.0) | Yes | Yes | Yes | |
| BodyParts3D | Yes | Yes | **No** (BY 4.0) | Yes | Yes | Yes | Old files carry a BY-SA 2.1 JP header; current terms are BY 4.0 |
| Mint anatomy | Stated CC0 | No | No | Yes | Yes | Stated yes | **AI-generated, accuracy unverified** |
| MakeHuman core assets | Yes | No | No | Yes | Yes | Yes | |
| Quaternius UAL | Yes | No | No | Yes | Yes | Yes | |
| CMU mocap | Yes, in products | Acknowledgement requested | No | Yes | **No resale**, even converted | Yes | Don't publish as a dataset |
| UI-PRMD | Yes | Citation requested | No | Yes | Yes | Yes | |
| Mixamo | Yes | No | No | Yes | **No** | Yes, inside the product | Don't host raw files publicly |
| Fit3D | **No** | | | | | | Non-commercial |
| AMASS | **No** | | | | | | Non-commercial |
| Bandai Namco | **No** | | | No (ND) | | | Non-commercial, no derivatives |

**ShareAlike in practice:** CC BY-SA applies to the *model* and its adaptations, not to the app's code. The app already meets it: the body is credited and is a separate downloaded file. If you ever want a body you can keep proprietary, rebuild from BodyParts3D directly (CC BY 4.0), as Open Anatomy 3D did.

## 6. Technology evaluation

| Option | How it would work | Skinned glTF animation | Fit for this app |
|---|---|---|---|
| **three.js in a WebView (today)** | Single-file page in `react-native-webview`, typed message protocol | Yes (three.js) | **Keep.** One engine for app, admin and prototype; already measured (765 kB page, one GL context, draws only while moving). |
| React Three Fiber + `expo-gl` (the brief's proposal) | R3F renders through Expo's GL context | Yes | Rewrite of `packages/body3d` for no visible gain; `expo-gl` lags WebGL in the browser for features and debugging. |
| `react-native-filament` (Margelo) | Native Filament renderer, React components | Yes, glb only, `<Animator>` with transitions | Best native option if WebView memory ever becomes a problem. Adds about 4 MB to the app. Would need the motion engine ported from JS keyframes to glTF clips. |
| Flutter `flutter_scene` | Flutter GPU / Impeller | Yes, skinned meshes and blended animation | Pre-1.0 (0.24.x), breaking changes expected. Only relevant if the app moved to Flutter, which it won't. |
| Native SceneKit / RealityKit (iOS), Filament or SceneView (Android) | Two separate native renderers | Yes | Twice the work for one app. Not worth it. |
| Blender | Offline editing, rebuilding the body, baking | n/a | **Yes, as a tool**: rebuild or trim the body, map Heatsy bones, export glb. Not part of the app. |

Recommended architecture stays as ADR-005: **Blender (offline) → glb → a converter script → the app's model file → three.js player in the WebView.** The brief's "GLB/glTF as the format" is right for the source asset; the app can keep its own compact runtime file.

## 7. Recommended asset combination

1. **Body:** Heatsy Body Model as `free-anatomy@2`, keeping the CC BY-SA credit (add DDDEV LTD's adaptation to the credit line). Map its 119 parts to the app's muscle ids, and its 56 bones to the app's joints.
2. **Deep muscles (optional, later):** pull specific deep parts (rotator cuff, brachialis, soleus) from Free Muscle or Z-Anatomy when a guide needs them.
3. **Motions:** keep the keyframe engine. Use UI-PRMD to tune squat and lunge angles and their mistakes, CMU for bodyweight timing, and phone-video capture for the loaded lifts.
4. **Exercise metadata:** cross-check muscle roles against free-exercise-db (https://github.com/yuhonas/free-exercise-db, Unlicense / public domain). Its 17 groups match Heatsy's 17 groups and Free Muscle's.
5. **Female body (later):** no free rigged female muscle body exists. Open Anatomy 3D's female (CC BY) is static; adapting Heatsy's male muscles to a MakeHuman CC0 female proportion is the likely route.

## 8. Implementation complexity

Estimates for one developer familiar with the codebase; none of this is started.

| Step | Effort | Risk |
|---|---|---|
| Spike: load Heatsy glb in the prototype, colour by `_PART_ID` in the shader | 1 to 2 days | Low |
| Map Heatsy bones to the app's rig and re-play existing motions | 3 to 5 days | Medium: the app's poses assume its own joint centres and finger rig |
| Converter to the app's model format, version bump, credit update | 1 to 2 days | Low |
| Tune squat and lunge plus mistakes from UI-PRMD | 2 to 3 days | Low |
| Self-capture pipeline (video → MediaPipe → angles → motion file) | 4 to 6 days for the first lift, then about half a day per lift | Medium: occlusion on lying lifts like bench press |
| Switching renderer to Filament or R3F | 3 to 6 weeks | High; not recommended |

## 9. Recommended starting exercise library

The brief's ten exercises, with the best free motion source for each. All ten already exist as keyframed motions or variants in the app.

| Exercise | Best free reference | Notes |
|---|---|---|
| Squat | UI-PRMD deep squat (correct and incorrect), CMU 13_29 / 22_14 | Strongest free data; start here |
| Lunge | UI-PRMD inline and side lunge, CMU 144_17 | Mistakes data available |
| Push-up | Mixamo push-up (bake only), self-capture | |
| Plank | Static pose; no capture needed | |
| Deadlift | Self-capture | No free loaded data |
| Bench press | Self-capture (hard: lying, occluded) | No free data |
| Shoulder press | Self-capture; UI-PRMD shoulder abduction for range | |
| Bicep curl | Self-capture | Simple single-joint; keyframes are already close |
| Triceps extension | Self-capture | Same |
| Lat pulldown | Self-capture | Machine path is fixed, so keyframes work well |

## 10. Verification log

All checked on 2026-12-06.

- Cloned and read `README`, `LICENSE` and attribution files of: heatsy-app/heatsy-body-model (`6cf6a0a`), MervinR07/open-anatomy-3d (`c050aa7`), tiralonghipol/free-muscles (`605dd1c`), Z-Anatomy/Models-of-human-anatomy.
- Read licence pages: BodyParts3D (CC BY 4.0), Mixamo FAQ and Adobe community licensing FAQ, CMU mocap home page, UI-PRMD, Fit3D legal, AMASS licence, Quaternius UAL 1 and 2, ACCAD, KinemIQ, MakeHuman licence, Mint model page and collection.
- Not verified: Mixamo's exact exercise list (needs an Adobe login), the contents of Z-Anatomy's `Z-Biomechanics` Blender file, and Rokoko's full terms of service.
