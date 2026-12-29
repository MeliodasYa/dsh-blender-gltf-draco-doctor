/**
 * dsh-blender-gltf-draco-doctor — Browser UI (Apple HIG Blender glTF & Draco Doctor Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-blender-gltf-draco-doctor",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-blender-gltf-draco-doctor-panel";
    const SIDE_ID = "dsh-blender-gltf-draco-doctor-side";
    const API_BASE = "/dsh-blender-gltf-draco-doctor/api";
    const STYLE_ID = "dsh-blender-gltf-draco-doctor-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Blender glTF & Draco Doctor",
        "subtitle": "GLB + Draco · Safe Quantization · Packed WebP · Y-Up & Required Exts · Zero Bloat",
        "auditTab": "glTF/Draco Issues",
        "guardTab": "Exporter Gen",
        "hits": "3D Issues",
        "scanBtn": "Audit glTF/Draco",
        "genBtn": "Generate GLB Exporter",
        "noScan": "Click Audit glTF/Draco to stop cracked Draco normals, bloated GLBs, and broken viewer extensions.",
        "cleanMsg": "GLB packaging, Draco quantization bounds, Y-up, applied modifiers, and lean exports are set."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Blender glTF / Draco 诊断",
        "subtitle": "GLB 压缩打包 · 安全量化位宽 · WebP 贴图 · Y-Up 与扩展声明 · 剔除场景冗余",
        "auditTab": "glTF 与压缩隐患",
        "guardTab": "GLB 导出脚本",
        "hits": "资产隐患",
        "scanBtn": "审计 glTF 管线",
        "genBtn": "生成优化导出脚本",
        "noScan": "点击「审计 glTF 管线」，防止 Draco 量化失真、未应用修改器与冗余灯光贴图膨胀。",
        "cleanMsg": "GLB 打包、安全 Draco 量化位宽、Y-Up 坐标系、WebP 贴图与精简导出均已就位！"
      }
    };

    const CSS = `
.bgd-root { --bgd-bg:#f5f5f7; --bgd-surface:#ffffff; --bgd-glass:rgba(255,255,255,0.78); --bgd-fill:rgba(118,118,128,0.12); --bgd-border:rgba(60,60,67,0.12); --bgd-text:#1d1d1f; --bgd-text-2:rgba(29,29,31,0.68); --bgd-blue:#0071e3; --bgd-green:#248a3d; --bgd-red:#d70015; --bgd-red-tint:rgba(255,59,48,0.14); --bgd-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --bgd-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--bgd-font); color:var(--bgd-text); background:var(--bgd-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .bgd-root,[data-theme="dark"] .bgd-root,[data-color-mode="dark"] .bgd-root { --bgd-bg:#000000; --bgd-surface:#1c1c1e; --bgd-glass:rgba(28,28,30,0.78); --bgd-fill:rgba(118,118,128,0.24); --bgd-border:rgba(255,255,255,0.12); --bgd-text:#f5f5f7; --bgd-text-2:rgba(245,245,247,0.70); --bgd-blue:#0a84ff; --bgd-green:#30d158; --bgd-red:#ff453a; --bgd-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .bgd-root { --bgd-bg:#000000; --bgd-surface:#1c1c1e; --bgd-glass:rgba(28,28,30,0.78); --bgd-fill:rgba(118,118,128,0.24); --bgd-border:rgba(255,255,255,0.12); --bgd-text:#f5f5f7; --bgd-text-2:rgba(245,245,247,0.70); --bgd-blue:#0a84ff; --bgd-green:#30d158; --bgd-red:#ff453a; --bgd-red-tint:rgba(255,69,58,0.18); } }
.bgd-num { font-variant-numeric:tabular-nums; }
.bgd-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--bgd-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--bgd-border); flex-wrap:wrap; }
.bgd-seg { display:inline-flex; padding:2px; gap:2px; background:var(--bgd-fill); border-radius:10px; }
.bgd-seg button { border:0; background:transparent; color:var(--bgd-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.bgd-seg button[aria-selected="true"] { background:var(--bgd-surface); color:var(--bgd-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.bgd-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--bgd-fill); color:var(--bgd-text); }
.bgd-btn-primary { background:var(--bgd-blue); color:#fff; }
.bgd-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.bgd-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.bgd-card { background:var(--bgd-surface); border:1px solid var(--bgd-border); border-radius:14px; padding:13px 15px; }
.bgd-kpi-label { font-size:11px; color:var(--bgd-text-2); font-weight:500; }
.bgd-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.bgd-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--bgd-border); background:var(--bgd-fill); cursor:pointer; }
.bgd-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.bgd-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--bgd-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--bgd-text); font-family:var(--bgd-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M12 4L19 12L12 20L5 12L12 4M5 12L19 12M12 4L12 20" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "bgd-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("assetName=hero_prop posBits=14 normalBits=10 uvBits=12 imageFormat=WEBP");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "bgd-root" },
        h("div", { className: "bgd-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--bgd-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "bgd-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "bgd-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "bgd-btn bgd-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "bgd-body" },
          h("div", { className: "bgd-bento bgd-num" },
            h("div", { className: "bgd-card" }, h("div", { className: "bgd-kpi-label" }, t.filesScanned), h("div", { className: "bgd-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "bgd-card" }, h("div", { className: "bgd-kpi-label" }, t.hits), h("div", { className: "bgd-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--bgd-red)" : "var(--bgd-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "bgd-card" }, h("div", { className: "bgd-kpi-label" }, t.critical), h("div", { className: "bgd-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--bgd-red)" : "var(--bgd-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "bgd-card" }, h("div", { className: "bgd-kpi-label" }, t.liveAlerts), h("div", { className: "bgd-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "bgd-card", style: { color: "var(--bgd-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "bgd-card", style: { color: "var(--bgd-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "bgd-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--bgd-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "bgd-badge", style: { background: "var(--bgd-red-tint)", color: "var(--bgd-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--bgd-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--bgd-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "bgd-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "bgd-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "bgd-btn bgd-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--bgd-mono)", fontSize: 11.5, background: "var(--bgd-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "bgd-pill bgd-num", onClick, title: "Open Blender glTF & Draco Doctor" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `GLTF · ${c} issues` : "GLTF · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 1253, label: () => "Blender glTF & Draco Doctor" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Blender glTF & Draco Doctor",
          guide: [{ id: "bgdguide", order: 1243, title: () => "Blender glTF & Draco Doctor", description: () => "Blender glTF 2.0 / GLB Packaging, Draco Quantization & Extension Auditor" }],
        }), "dsh-blender-gltf-draco-doctor: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-blender-gltf-draco-doctor-hdr", order: 1225 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
