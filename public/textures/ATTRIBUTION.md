# Planetary Textures Attribution

The Earth surface, night city lights, and packed bump/roughness/cloud maps in this directory are local copies sourced from the Three.js examples repository (`examples/textures/planets/`), originally created by **Solar System Scope** from **NASA Visible Earth** imagery (resized and channel-merged for Three.js).

## Files

- `earth_day_4096.jpg` — Daytime surface color map (4096 × 2048)
- `earth_night_4096.jpg` — Nighttime city lights map (4096 × 2048)
- `earth_bump_roughness_clouds_4096.jpg` — Packed channel map (`R`: terrain elevation/bump, `G`: surface roughness / land-ocean mask, `B`: global cloud density) (4096 × 2048)

## License & Credits

- **Original Texture Author:** [Solar System Scope](https://www.solarsystemscope.com/textures/) (derived from NASA Visible Earth data)
- **Texture License:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
- **Channel-Merged & Resized Package:** [mrdoob/three.js](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets) ([MIT License](https://github.com/mrdoob/three.js/blob/dev/LICENSE)) — resized and merged into `earth_bump_roughness_clouds_4096.jpg` (based on the Three.js Journey Earth shaders setup).
