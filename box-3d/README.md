# 3D cardboard box

| File | What it is |
| --- | --- |
| `box.glb` | The 3D model: geometry, materials, textures and a `Spin` animation. Opens in Blender, Framer, Webflow, Spline and other 3D tools. |
| `box-3d.js` | The box for your website, with the model and hover rotation built in. |
| `box.webp` | Still picture, shown while loading and where 3D is unavailable. |

Upload `box-3d.js` and `box.webp`, then paste this where the box should appear:

```html
<box-3d style="max-width: 320px"><img src="/box-3d/box.webp" alt="Cardboard box"></box-3d>
<script src="/box-3d/box-3d.js" defer></script>
```

- `speed="5"`: seconds per turn.
- `hover-target=".card"`: spin when the surrounding `.card` element is hovered.

`source/` holds the code that generates the files: `npm install && npm run build`.
