# Comic art

What the next comic pages are drawn from. Nothing here is part of the build; the finished files are in `public/comic/`. Older inks, layouts and the drawings behind the soldier models were removed on 24 December 2026 and can be restored from git history.

- `tools/pages.cjs`: photographs comic pages as the game shows them. It needs a local dev server.
- `ships/`: ship pictures from Paul's asset pack that aren't enemies, cut out and cropped: the breach pod, Commander Vance's wrecked frigate, and Kestrel 9 whole and cut away. Only the reference sheets use them. The enemy ships from the same pack are in `public/ships/art/`.
- `BRIEF.md`: the full brief for new and redrawn comic art, with every picture still wanted.
- `refs/`: reference sheets for the look, the crew, the ships and the places.
- `tools/refs.py`: rebuilds those sheets and the cast sheet from pictures in the game.
- `comic-cast.jpg`: everybody's face and armour on one sheet, used as the reference for new comic pictures.
