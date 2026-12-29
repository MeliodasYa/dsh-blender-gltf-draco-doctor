import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 Blender glTF/Draco flaws and ignores comments/clean script", () => {
  const dirty = [
    "import bpy",
    "bpy.ops.export_scene.gltf(",
    "    filepath=\"hero.gltf\",",
    "    export_format=\"GLTF_SEPARATE\",",
    "    export_yup=False,",
    "    export_apply=False,",
    "    export_draco_mesh_compression_enable=False,",
    "    export_draco_position_quantization=8,",
    "    export_unused_images=True,",
    ")",
  ].join("\n");
  assert.equal(new Set(scanText(dirty, "export_asset.py").map((f) => f.ruleId)).size, 5);
  const commented = dirty.split("\n").map((l) => "# " + l).join("\n");
  assert.equal(scanText(commented, "export_asset.py").length, 0);
  assert.equal(scanText(generate().code, "export_asset.py").length, 0);
});

test("generator validates strict Draco bit depths and emits clean GLB exporter", () => {
  assert.equal(generate({ input: "badtoken" }).ok, false);
  assert.equal(generate({ input: "unknownKey=1" }).ok, false);
  assert.equal(generate({ input: "posBits=6" }).ok, false);
  assert.equal(generate({ input: "imageFormat=BMP" }).ok, false);
  const res = generate({ input: "assetName=drone_body posBits=14 normalBits=10 uvBits=12 imageFormat=WEBP" });
  assert.equal(res.ok, true);
  assert.equal(res.code.includes('export_format="GLB"'), true);
  assert.equal(res.code.includes("export_draco_mesh_compression_enable=True"), true);
  assert.equal(res.code.includes("export_unused_images=False"), true);
  assert.equal(scanText(res.code, "export_drone.py").length, 0);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({ inject: (deps, fn) => {
    if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
    if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
  }});
  let status = 0; const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-blender-gltf-draco-doctor/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-blender-gltf-draco-doctor/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
