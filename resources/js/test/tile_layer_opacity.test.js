/** @jest-environment jsdom */
import fs from "fs";

// Load the app's real jQuery 3 so the test reflects the production environment.
// jQuery 3 no longer provides $.support.opacity, which is what caused tiles to
// receive inline opacity in every browser.
(0, eval)(fs.readFileSync("resources/lib/jquery/jquery-3.6.0.min.js", "utf8"));
window.Layer = { extend: (methods) => methods };
// TileLayer.js is strict mode, so its top-level var stays local to the eval; export it explicitly.
(0, eval)(fs.readFileSync("resources/js/Tiling/Layer/TileLayer.js", "utf8") + "\n;window.TileLayer = TileLayer;");

function makeLayer() {
  document.body.innerHTML = '<div id="moving-container"><div class="tile-layer-container"></div></div>';
  return Object.assign(Object.create(window.TileLayer), {
    domNode: window.jQuery(".tile-layer-container"),
    opacity: 50,
    tileSize: 512,
    tileset: 0,
    _tiles: {},
    getTileURL: () => "about:blank",
    tileLoader: { reloadTiles: () => {} },
  });
}

test("new layer opacity is applied to the layer container, not to individual tiles", () => {
  const layer = makeLayer();
  layer._applyLayerCompositing();
  layer.getTile(null, 0, 0, 1);

  expect(document.querySelector(".tile-layer-container").style.opacity).toBe("0.5");
  const tiles = document.querySelectorAll(".tile-layer-container img.tile");
  expect(tiles.length).toBe(1);
  expect(tiles[0].style.opacity).toBe("");
});

test("setOpacity updates the container and leaves loaded tiles without inline opacity", () => {
  const layer = makeLayer();
  layer._applyLayerCompositing();
  layer.getTile(null, 0, 0, 1);
  layer.getTile(null, 1, 0, 1);

  layer.setOpacity(30);

  expect(document.querySelector(".tile-layer-container").style.opacity).toBe("0.3");
  document.querySelectorAll(".tile-layer-container img.tile").forEach((img) => {
    expect(img.style.opacity).toBe("");
  });
});
