import path from "node:path";

const EXTS = new Set([
  ".js", ".mjs", ".cjs", ".ts", ".json", ".yml", ".yaml", ".sh", ".bash", ".py",
  ".c", ".h", ".cpp", ".rs", ".toml", ".ini", ".conf", ".cfg", ".env", ".txt", ".mk", ".cmake",
  ".v", ".sv", ".svh", ".vh", ".vlt", ".f",
  ".vhd", ".vhdl",
  ".kicad_pcb", ".kicad_pro", ".kicad_dru", ".kicad_sch",
  ".scad", ".fcmacro",
  ".gltf",
  ".m3u8", ".mpd",
  ".gst",
  ".cf",
  ".sieve", ".siv",
  ".exports", ".fstab", ".smb", ".krb5",
]);
const BASENAMES = new Set([
  "dockerfile", "makefile", "cmakelists.txt", "verilator.vlt",
  "main.cf", "master.cf", "dovecot.conf", "10-ssl.conf", "10-auth.conf", "10-master.conf", "opendkim.conf",
  "imapd.conf", "cyrus.conf",
  "smb.conf", "krb5.conf",
  "exports", "nfs.conf", "fstab", "idmapd.conf",
  "saveconfig.json", "iscsid.conf", "targets.conf", "multipath.conf", "nvmet.json",
]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  if (BASENAMES.has(base)) return true;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext, fileLabel = "") {
  let src = String(text || "");
  const lower = String(ext || "").toLowerCase();
  const base = path.basename(String(fileLabel || "").toLowerCase());
  const isVhdl = lower === ".vhd" || lower === ".vhdl";
  const isM3u8 = lower === ".m3u8";
  const isMpd = lower === ".mpd";
  const isSieve = lower === ".sieve" || lower === ".siv";
  const isIniOrSmb = lower === ".ini" || lower === ".smb" || lower === ".krb5" || base === "smb.conf" || base === "krb5.conf";
  const isSlashLang = lower === ".v" || lower === ".sv" || lower === ".svh" || lower === ".vh" || lower === ".vlt" || lower === ".scad" || lower === ".js" || lower === ".mjs" || lower === ".cjs" || lower === ".ts" || lower === ".c" || lower === ".h" || lower === ".cpp" || lower === ".rs";
  const isHashLang = isSieve || lower === ".yml" || lower === ".yaml" || lower === ".sh" || lower === ".bash" || lower === ".py" || lower === ".fcmacro" || lower === ".toml" || lower === ".env" || lower === ".cf" || lower === ".conf" || lower === ".cfg" || lower === ".exports" || lower === ".fstab" || lower === ".gst" || lower === ".kicad_dru" || lower === ".mk" || lower === ".cmake" || lower === ".txt" || base === "makefile" || base === "cmakelists.txt" || base === "exports" || base === "fstab" || base === "dockerfile";

  if (isMpd) {
    src = src.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "));
  } else if (isSlashLang || isSieve) {
    src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  }

  return src.split(/\r?\n/).map((line) => {
    if (/^\s*#!/.test(line)) return line;
    if (isVhdl) return line.replace(/--.*$/, "");
    if (isM3u8) return /^\s*#(?!EXT)/i.test(line) ? "" : line;
    if (isIniOrSmb) return /^\s*[#;]/.test(line) ? "" : line.replace(/(^|\s)[#;].*$/, "$1");
    if (isSlashLang) return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
    if (isHashLang) return line.replace(/(^|\s)#(?![!{]).*$/, "$1");
    return line;
  });
}

export function scanText(rawText, fileLabel = "export_asset.py") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext, fileLabel);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };
  let fDraco = false, fQuant = false, fUri = false, fExt = false, fBloat = false;

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (!fDraco && /["']?(?:export_draco_mesh_compression_enable|export_apply)["']?\s*[:=]\s*false\b/i.test(code)) {
      fDraco = true;
      push("GLTF_DRACO_OR_APPLY_DISABLED", "HIGH", i, 0,
        "Blender glTF exporter disables Draco mesh compression or leaves modifiers unapplied (export_apply=False).",
        "Enable export_draco_mesh_compression_enable=True and export_apply=True for web-ready assets.");
    }
    if (!fQuant && (/["']?(?:export_draco_position_quantization|quantizePosition|export_draco_texcoord_quantization|quantizeTexcoord)["']?\s*[:=]\s*[0-9](?!\d)/i.test(code) || /["']?(?:export_draco_normal_quantization|quantizeNormal)["']?\s*[:=]\s*[0-7](?!\d)/i.test(code) || /["']?export_draco_mesh_compression_level["']?\s*[:=]\s*(?:1[1-9]|[2-9]\d)\b/i.test(code))) {
      fQuant = true;
      push("GLTF_BAD_DRACO_QUANTIZATION", "HIGH", i, 0,
        "Draco quantization bit depth is dangerously low (<10 pos/UV or <8 normal) or compression level exceeds 10.",
        "Keep position quantization >= 11 bits, UV >= 10 bits, normal >= 8 bits, and compression level 0..10.");
    }
    if (!fUri && (/["']?uri["']?\s*[:=]\s*["'](?:http:\/\/(?!localhost|127\.0\.0\.1)|\.\.\/)/i.test(code) || /["']?export_format["']?\s*[:=]\s*["']GLTF_SEPARATE["']/i.test(code) || /["']?export_image_format["']?\s*[:=]\s*["']NONE["']/i.test(code))) {
      fUri = true;
      push("GLTF_INSECURE_OR_SEPARATE_RAW_URI", "CRITICAL", i, 0,
        "glTF asset references insecure http:// or traversal ../ URIs, or exports unbundled raw GLTF_SEPARATE buffers.",
        "Package self-contained export_format='GLB' with WebP/KTX2 textures and HTTPS/relative URIs.");
    }
    if (!fExt && (/["']?mimeType["']?\s*[:=]\s*["']image\/(?:bmp|tiff|tga)["']/i.test(code) || /["']?export_yup["']?\s*[:=]\s*false\b/i.test(code))) {
      fExt = true;
      push("GLTF_UNDECLARED_EXT_OR_BAD_MIME", "HIGH", i, 0,
        "Asset violates glTF 2.0 right-handed Y-up convention (export_yup=False) or uses non-web BMP/TIFF textures.",
        "Set export_yup=True and encode textures as image/webp, image/ktx2, image/jpeg, or image/png.");
    }
    if (!fBloat && /["']?(?:export_unused_images|export_cameras|export_lights)["']?\s*[:=]\s*true\b/i.test(code)) {
      fBloat = true;
      push("GLTF_EDITOR_BLOAT_EXPORT", "HIGH", i, 0,
        "Exporter bundles unused images, scene cameras, or authoring lights into production runtime GLB payloads.",
        "Set export_unused_images=False, export_cameras=False, and export_lights=False.");
    }
  }
  if (!fExt && /extensionsUsed/.test(full) && /(?:KHR_draco_mesh_compression|KHR_texture_basisu)/.test(full) && !/extensionsRequired/.test(full)) {
    const idx = Math.max(0, lines.findIndex((l) => /extensionsUsed/.test(l)));
    push("GLTF_UNDECLARED_EXT_OR_BAD_MIME", "HIGH", idx, 0,
      "glTF declares Draco/BasisU in extensionsUsed without listing it in extensionsRequired.",
      "Mirror required decoder extensions in extensionsRequired so incompatible loaders fail loudly.");
  }
  return findings;
}
