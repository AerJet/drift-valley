# Drop-in sprite sheets (optional)

Drift Valley paints all of its pixel art procedurally, so an empty folder
here is a finished game. If you are an artist, replacing a sheet below
swaps the generated art for yours when the file exists (same name, same
grid):

| File | Grid | Frames |
| --- | --- | --- |
| `valley_tiles.png` | 32 × 32 | outdoor tiles: grass, dirt, water, cobble |
| `interior_tiles.png` | 32 × 32 | floors, wallpaper, rugs |
| `avatar_sheet.png` | 32 × 46 | 4 columns (down, up, left, right) × 5 rows (idle0, idle1, walk0, walk1, sit) |
| `pets_sheet.png` | 32 × 24 | 3 rows (shiba, frog, spirit cat) × 2 frames |

Keep the palette close to `src/game/palette.ts` (1px `#3B2D2A` outlines,
`#FAF3E0` cream, `#8FA893` sage) and the world will stay coherent.
