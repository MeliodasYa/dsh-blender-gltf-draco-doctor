function parseKv(input, allowedKeys) {
  const out = {};
  const raw = String(input || "").trim();
  if (!raw) return { ok: true, kv: out };
  for (const part of raw.split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx <= 0 || idx === part.length - 1) return { ok: false, error: "Invalid token (expected key=value): " + part };
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (!allowedKeys.has(k)) return { ok: false, error: "Unknown key: " + k };
    if (Object.prototype.hasOwnProperty.call(out, k)) return { ok: false, error: "Duplicate key: " + k };
    out[k] = v;
  }
  return { ok: true, kv: out };
}
function parseBool(v, fallback) {
  if (v === undefined) return { ok: true, val: fallback };
  const s = String(v).toLowerCase();
  if (s === "true") return { ok: true, val: true };
  if (s === "false") return { ok: true, val: false };
  return { ok: false, error: "Expected boolean true|false, got: " + v };
}
const ALLOWED = new Set(["assetName", "posBits", "normalBits", "uvBits", "imageFormat"]);
const VALID_IMG = new Set(["WEBP", "JPEG", "AUTO"]);
export function generate({ input = "assetName=hero_prop posBits=14 normalBits=10 uvBits=12 imageFormat=WEBP" } = {}) {
  const parsed = parseKv(input, ALLOWED);
  if (!parsed.ok) return parsed;
  const kv = parsed.kv;
  const assetName = String(kv.assetName || "hero_prop").trim();
  const posBits = Number(kv.posBits ?? 14);
  const normalBits = Number(kv.normalBits ?? 10);
  const uvBits = Number(kv.uvBits ?? 12);
  const imageFormat = String(kv.imageFormat || "WEBP").trim().toUpperCase();
  if (!/^[a-z0-9._-]{2,48}$/i.test(assetName)) return { ok: false, error: "assetName must be 2..48 slug chars." };
  if (!Number.isInteger(posBits) || posBits < 11 || posBits > 16) return { ok: false, error: "posBits must be integer 11..16." };
  if (!Number.isInteger(normalBits) || normalBits < 8 || normalBits > 14) return { ok: false, error: "normalBits must be integer 8..14." };
  if (!Number.isInteger(uvBits) || uvBits < 10 || uvBits > 14) return { ok: false, error: "uvBits must be integer 10..14." };
  if (!VALID_IMG.has(imageFormat)) return { ok: false, error: "imageFormat must be WEBP|JPEG|AUTO." };
  const lines = [
    "import bpy",
    "",
    "def export_asset(out_path=\"dist/" + assetName + ".glb\"):",
    "    bpy.ops.export_scene.gltf(",
    "        filepath=out_path,",
    "        export_format=\"GLB\",",
    "        export_yup=True,",
    "        export_apply=True,",
    "        export_image_format=\"" + imageFormat + "\",",
    "        export_draco_mesh_compression_enable=True,",
    "        export_draco_mesh_compression_level=6,",
    "        export_draco_position_quantization=" + posBits + ",",
    "        export_draco_normal_quantization=" + normalBits + ",",
    "        export_draco_texcoord_quantization=" + uvBits + ",",
    "        export_unused_images=False,",
    "        export_cameras=False,",
    "        export_lights=False,",
    "    )",
    "",
    "if __name__ == \"__main__\":",
    "    export_asset()",
  ];
  return { ok: true, assetName, posBits, normalBits, uvBits, imageFormat, code: lines.join("\n") + "\n" };
}
