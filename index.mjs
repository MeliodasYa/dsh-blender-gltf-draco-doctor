/**
 * dsh-blender-gltf-draco-doctor - Host Entry (Cordis plugin).
 */
import { ownerAdmission, sendJson } from "./server/auth.mjs";
import { createAuditService } from "./server/service.mjs";

export const name = "dsh-blender-gltf-draco-doctor";
const API_PREFIX = "/dsh-blender-gltf-draco-doctor/api";

export function apply(ctx) {
  const service = createAuditService({ ctx });

  ctx.on?.("fs/write-intent", (payload) => {
    try {
      const target = payload?.path || payload?.filePath || "";
      const content = payload?.content || payload?.new_content || "";
      if (target && content) service.observeWriteIntent(target, content);
    } catch {}
  });

  ctx.inject?.(["tools"], (toolCtx) => {
    const tools = toolCtx?.tools;
    if (!tools?.register) return;
    tools.register({
      name: "blender_gltf_draco_doctor_scan",
      description: "Scan Blender Python export scripts and .gltf manifests for disabled Draco/apply, low quantization bits, insecure/separate URIs, undeclared extensions/Y-up, and editor bloat.",
      parameters: { type: "object", properties: { cwd: { type: "string" }, files: { type: "array", items: { type: "string" } } } },
      output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: String(value) }] },
      async execute(args = {}) { return JSON.stringify(service.scanWorkspace(args), null, 2); },
    });
    tools.register({
      name: "blender_gltf_draco_doctor_generate_exporter",
      description: "Generate optimized Blender GLB+Draco exporter from 'assetName=hero_prop posBits=14 normalBits=10 uvBits=12 imageFormat=WEBP'.",
      parameters: { type: "object", properties: { input: { type: "string" } }, required: ["input"] },
      output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: String(value) }] },
      async execute(args = {}) { return JSON.stringify(service.generate(args), null, 2); },
    });
  });

  ctx.inject?.(["connection", "webServer"], (webCtx) => {
    const registerFn = () =>
      webCtx.webServer.register({
        kind: "prefix",
        path: API_PREFIX,
        auth: "required",
        handler: async (req, res, peer) => {
          const admission = ownerAdmission(webCtx.connection, req, peer);
          if (!admission.ok) { sendJson(res, admission.status, { ok: false, error: "unauthorized" }); return; }
          let url;
          try { url = new URL(req.url || "/", "http://localhost"); }
          catch { sendJson(res, 400, { ok: false, error: "invalid-url" }); return; }
          const route = url.pathname.slice(API_PREFIX.length) || "/";
          try { await service.handleHttp(req, res, { route, url, method: req.method || "GET" }); }
          catch (error) {
            ctx.logger?.warn?.(`[dsh-blender-gltf-draco-doctor] API error: ${String(error?.message || error)}`);
            sendJson(res, 500, { ok: false, error: "internal", message: String(error?.message || error) });
          }
        },
      });
    if (typeof webCtx.effect === "function") webCtx.effect(registerFn, "dsh-blender-gltf-draco-doctor: API routes");
    else registerFn();
  });
}

export default { name, apply };
