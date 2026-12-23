# Comic art and the new squad

Not used by the game yet, and not part of the build.

- `squad/*.webp`: the drawings each 3D model was made from.
- `squad/models/`: game-ready soldiers with the same 20-bone skeleton as `public/soldiers/`, and the lighter `light/` copies.
  Made with Tripo, then weathered, thinned and posed by `scripts/assets/soldiers.py` and `scripts/assets/pack.mjs`.
- `comic/`: finished comic pictures. `t_*` are inked from the game's own ship models.
- `tools/`: the working scripts that ink ships (`passes.cjs`, `ink.py`, `t2.py`) and colour line art (`colour.py`). They expect a scratch folder layout and a local dev server.
