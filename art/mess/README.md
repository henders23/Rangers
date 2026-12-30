# The crew in the mess

Everybody round the table is cut out of their own portrait, so a new portrait can sit down without being redrawn.
Needs Python with `rembg`, `onnxruntime` and `opencv-python-headless`. Run from the top of the repository, with folders `work/cut`, `work/seat` and `work/match`:

1. `cut.py u2net_human_seg <names>` takes the background off. Use `birefnet-general-lite` for robots, and anybody it misses.
2. `table.py` cuts the table out of the three pictures of the mess, to go in front of people.
3. `blanket.py`, then `chair.py`, make the blanket, the empty chair and the turned-over mug.
4. `sit.py` sizes everybody. Each name in it has a width, the top of the head, the chin and the middle of the face.
5. `match.py` lights and inks everybody the same way, for the lamp in this room, and brings them down to the size of the furniture.
6. `post.py` is separate. It makes the big pictures of the ship's crew at their posts, `post-*.webp`, from `cut.py`'s cut-outs.
7. `export.py` writes `public/comic/sat-*.webp`, the rest of the pictures, and `src/figures.ts`.
