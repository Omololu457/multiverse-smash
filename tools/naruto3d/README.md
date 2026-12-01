# Naruto 3D render pipeline

This folder turns the rigged Collada models (`.dae` + textures) into the side-view sprite strips the game uses. It poses the bones in code, renders them with three.js in headless Chromium, and writes one PNG strip per animation.

## Setup (once)

    cd tools/naruto3d && npm init -y && npm i three@0.170.0
    ln -s ../../node_modules/playwright node_modules/playwright
    ln -s ../../node_modules/playwright-core node_modules/playwright-core

Unzip the model zips into `tools/naruto3d/models/`, or point `MODELS=/path` at the folder that holds them. The models stay out of git.

## Render

    node rig.mjs NTBSS_NarutoUzumaki/NTBSS_NarutoUzumaki.dae naruto_anims.mjs out_n [idle,light]
    node rig.mjs "NTBSS_KuramaNine-Tails/NTBSS_KuramaNine-Tails.dae" kurama_anims.mjs out_k
    node review.mjs sheet.png out_n idle,walk,light 100      # contact sheet for eyeballing
    node measure.mjs out_n 160                               # top / bottom-gap per strip

Copy the results to the repo root:

- `out_n/<a>.png` becomes `naruto3d_<a>.png`
- `out_k/<a>.png` becomes `naruto3d_kurama_<a>.png`

Then rebuild the blood map:

    node tools/bloodmap/enumerate.mjs /tmp/defs.json && python3 tools/bloodmap/build.py --only naruto3d --defs /tmp/defs.json

## Writing poses (lib.mjs)

A pose looks like `{root:{ry,rx,dy,dz}, b:{Bone:{z,x,y}}, s:{Bone:scale}}`. Angles are in degrees, in the character's own frame:

- **Axes:** x is his left, y is up, z is forward.
- **x rotation:** positive swings a hanging limb back. On the spine, positive leans forward.
- **Arms:** a negative z lowers `LeftArm`; a positive z lowers `RightArm`.

Use `kf([[t,pose],...], t)` for keyframes. Grounded animations are foot-locked automatically; pass `{air:true}` for jump and fall.
