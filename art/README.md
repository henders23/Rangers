# Comic art and the new squad

The sources behind the comic pages and the first four Rangers. Nothing here is part of the build; the finished files are in `public/comic/` and `public/soldiers/`.

- `squad/*.webp`: the drawings each 3D model was made from. The models were made with Tripo, then weathered, thinned and posed by `scripts/assets/soldiers.py` and `scripts/assets/pack.mjs`.
- `comic/`: finished comic pictures. `t_*` are inked from the game's own ship models.
- `tools/`: the working scripts that ink ships (`passes.cjs`, `ink.py`, `t2.py`) and colour line art (`colour.py`). `toon.py` inks a rendered picture, `panels.py` makes every decision panel and portrait with it, and `pages.cjs` photographs comic pages as the game shows them. They expect a scratch folder layout and a local dev server.
- `ships/`: ship pictures from Paul's asset pack that aren't enemies, cut out and cropped: the breach pod, Commander Vance's wrecked frigate, and Kestrel 9 whole and cut away. Nothing uses them yet. The enemy ships from the same pack are in `public/ships/art/`.
- `title-layout.jpg`: the rough layout the title screen artwork was drawn from, made from the first title picture and `ships/kestrel-9-exterior.webp`.
- `COMICS-NEEDED.md`: the brief for every comic page that still has no art.
- `comic-cast.jpg`: everybody's face and armour on one sheet, used as the reference for new comic pictures.
