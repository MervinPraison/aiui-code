import Y, { openWebSocket as ie, fetchJson as E, notify as I, Markdown as ue, useThemeMode as $e, useLiveData as ne, notifications as Re, registerLayout as Me, registerPage as Ie, registerCommand as ye } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as se } from "react/jsx-runtime";
import { createContext as De, useContext as _e, useState as h, useEffect as V, useRef as X, useMemo as ce, useCallback as ee } from "react";
const Ne = De(null);
function Pe() {
  return _e(Ne);
}
function Le({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(Ne.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const _ = "/api/plugins/code", D = {
  health: (t) => E(`${_}/health`, { signal: t }),
  engines: (t) => E(`${_}/engines`, { signal: t }),
  workspaces: (t) => E(`${_}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => E(`${_}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => E(`${_}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", l) => E(
    `${_}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: l }
  ),
  runs: (t, n) => {
    const l = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return E(`${_}/runs${l}`, { signal: n });
  },
  getRun: (t, n) => E(`${_}/runs/${encodeURIComponent(t)}`, { signal: n }),
  deleteRun: (t) => E(`${_}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => E(`${_}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => E(`${_}/runs`, { method: "POST", body: t }),
  sendMessage: (t, n, l = [], d) => E(`${_}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: d ? { text: n, line_comments: l, mode: d } : { text: n, line_comments: l }
  }),
  steer: (t, n) => E(`${_}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  interrupt: (t) => E(`${_}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => E(`${_}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => E(`${_}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => E(
    `${_}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => E(
    `${_}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => E(`${_}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, l = "") => E(`${_}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: l }
  }),
  checkpoints: (t, n) => E(`${_}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => E(
    `${_}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const l = t ? `?status=${encodeURIComponent(t)}` : "";
    return E(`${_}/approvals${l}`, { signal: n });
  },
  resolveApproval: (t, n, l = "once", d = "") => E(`${_}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: l, feedback: d }
  }),
  openRunSocket: (t, n = 0) => ie(`${_}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => ie(`${_}/ws/events`),
  openPtySocket: (t) => ie(`${_}/ws/pty/${encodeURIComponent(t)}`)
};
function O(t = 15, n = {}) {
  return {
    width: t,
    height: t,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": !0,
    ...n
  };
}
function le({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function me({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function re({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Ae({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function Ce({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function we({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function Te({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function de({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function Ee({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function xe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function oe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function Ue({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function qe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function Se({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: l, onSelectRun: d }) {
  const [p, g] = h({}), [v, y] = h(""), k = t.filter((s) => s.status === "pending"), C = n.filter((s) => s.mode === "plan" && s.status === "completed"), u = n.filter((s) => s.status === "failed"), R = k.length + C.length + u.length, b = async (s, $, P = "once") => {
    y(s);
    try {
      await D.resolveApproval(s, $, P, p[s] || ""), I($ ? "Action approved" : "Action denied", {
        description: P === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), l();
    } catch (B) {
      I("Approval update failed", { description: String(B), type: "error" });
    } finally {
      y("");
    }
  }, o = async (s) => {
    y(s);
    try {
      await D.sendMessage(s, "Plan approved — implement the approved plan now.", [], "safe"), I("Plan approved", { description: "Switched run to safe execution mode" }), l(), d(s);
    } catch ($) {
      I("Failed to start plan execution", { description: String($), type: "error" });
    } finally {
      y("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        R,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: l, children: "Refresh" })
    ] }),
    t.length === 0 && C.length === 0 && u.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      C.map((s) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          s.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(s.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: v === s.id,
            onClick: () => {
              o(s.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${s.id}`)),
      u.map((s) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            s.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(s.id), children: "Inspect run" })
        ] }),
        s.error && /* @__PURE__ */ e("p", { className: "ac-error", children: s.error })
      ] }, `failed-${s.id}`)),
      t.map((s) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${s.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: s.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(s.run_id), children: "Open run" })
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(s.arguments, null, 2) }),
        s.diff_preview && /* @__PURE__ */ e("pre", { className: "ac-pre", children: s.diff_preview }),
        s.status === "pending" && /* @__PURE__ */ a("div", { className: "ac-approval-actions", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input",
              placeholder: "Optional steering note on deny…",
              value: p[s.id] || "",
              onChange: ($) => g((P) => ({ ...P, [s.id]: $.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: v === s.id,
                onClick: () => {
                  b(s.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            s.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: v === s.id,
                onClick: () => {
                  b(s.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: v === s.id,
                onClick: () => {
                  b(s.id, !1, "once");
                },
                children: "Deny"
              }
            )
          ] })
        ] })
      ] }, s.id))
    ] })
  ] });
}
function Ge({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: l,
  onClose: d,
  onCreate: p
}) {
  const [g, v] = h(l || t[0]?.id || ""), [y, k] = h(n.find((f) => f.available)?.id || "praisonai"), [C, u] = h(""), [R, b] = h("safe"), [o, s] = h(!0), [$, P] = h(""), [B, T] = h([]), [A, M] = h(""), [c, S] = h(!1), [m, j] = h("");
  V(() => {
    if (!g) {
      T([]);
      return;
    }
    const f = new AbortController();
    return D.workspaceFiles(g, ".", f.signal).then((x) => T(x.files.slice(0, 60))).catch(() => T([])), () => f.abort();
  }, [g]);
  const Z = A.trim() ? B.filter((f) => f.path.toLowerCase().includes(A.trim().toLowerCase())).slice(0, 8) : B.slice(0, 8), U = (f) => {
    const x = `@${f}`;
    P((N) => N.includes(x) ? N : N ? `${N}
${x} ` : `${x} `);
  }, H = async (f) => {
    if (f.preventDefault(), !(!g || !$.trim())) {
      S(!0), j("");
      try {
        await p({ workspace_id: g, prompt: $.trim(), engine: y, model: C.trim(), mode: R, worktree: o }), d();
      } catch (x) {
        j(x instanceof Error ? x.message : String(x));
      } finally {
        S(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (f) => {
    H(f);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: d, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: g, onChange: (f) => v(f.target.value), children: t.map((f) => /* @__PURE__ */ a("option", { value: f.id, children: [
        f.name,
        " (",
        f.path,
        ")"
      ] }, f.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: y, onChange: (f) => k(f.target.value), children: n.map((f) => /* @__PURE__ */ a("option", { value: f.id, children: [
          f.label,
          " ",
          f.available ? "" : "(not installed)"
        ] }, f.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: R, onChange: (f) => b(f.target.value), children: [
          /* @__PURE__ */ e("option", { value: "safe", children: "Safe (ask approval)" }),
          /* @__PURE__ */ e("option", { value: "plan", children: "Plan first" }),
          /* @__PURE__ */ e("option", { value: "auto", children: "Auto" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Model override (optional)" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "e.g. gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder",
          value: C,
          onChange: (f) => u(f.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: o, onChange: (f) => s(f.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    B.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: A,
          onChange: (f) => M(f.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: Z.map((f) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => U(f.path),
          children: [
            "@",
            f.path,
            f.is_dir ? "/" : ""
          ]
        },
        f.path
      )) })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Task prompt" }),
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-textarea",
          rows: 4,
          required: !0,
          autoFocus: !0,
          placeholder: "Describe the change, bug fix, or refactor...",
          value: $,
          onChange: (f) => P(f.target.value)
        }
      )
    ] }),
    m && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: m }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: d, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: c || !$.trim(), children: c ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const Qe = [
  {
    id: "plan",
    icon: Ke,
    title: "Start with a plan",
    subtitle: "Align on implementation before writing code",
    mode: "plan",
    prompt: "Inspect the repository structure and draft a clear implementation plan before making edits."
  },
  {
    id: "debug",
    icon: Be,
    title: "Debug an issue",
    subtitle: "Find root causes and fix tricky bugs",
    mode: "safe",
    prompt: "Review the core source files for potential bugs, edge cases, or security issues and explain how to fix them."
  },
  {
    id: "explore",
    icon: Se,
    title: "Explore this codebase",
    subtitle: "Map key files and explain how it works",
    mode: "safe",
    prompt: "List the main files in this folder and summarize how this project is organized."
  },
  {
    id: "tests",
    icon: Je,
    title: "Add unit tests",
    subtitle: "Draft focused tests for critical logic",
    mode: "safe",
    prompt: "Identify the most important untested functionality in this folder and add focused unit tests."
  }
];
function Ze({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: l,
  onCreate: d
}) {
  const [p, g] = h(l || t[0]?.id || ""), [v, y] = h(n.find((i) => i.available)?.id || "praisonai"), [k, C] = h("safe"), [u, R] = h(!0), [b, o] = h(""), [s, $] = h(!1), [P, B] = h(!1), [T, A] = h([]), [M, c] = h(""), [S, m] = h(""), [j, Z] = h(!1), [U, H] = h("");
  V(() => {
    l && g(l);
  }, [l]), V(() => {
    !p && t.length > 0 && g(t[0].id);
  }, [p, t]), V(() => {
    if (!p) {
      A([]);
      return;
    }
    const i = new AbortController();
    return D.workspaceFiles(p, ".", i.signal).then((K) => A(K.files.slice(0, 60))).catch(() => A([])), () => i.abort();
  }, [p]);
  const f = M.trim() ? T.filter((i) => i.path.toLowerCase().includes(M.trim().toLowerCase())).slice(0, 12) : T.slice(0, 12), x = (i) => {
    const K = `@${i}`;
    m((q) => q.includes(K) ? q : q ? `${q}
${K} ` : `${K} `);
  }, N = async () => {
    if (!(!p || !S.trim() || j)) {
      Z(!0), H("");
      try {
        await d({
          workspace_id: p,
          prompt: S.trim(),
          engine: v,
          model: b.trim(),
          mode: k,
          worktree: u
        }), m("");
      } catch (i) {
        H(i instanceof Error ? i.message : String(i));
      } finally {
        Z(!1);
      }
    }
  }, G = (i) => {
    i.preventDefault(), N();
  }, w = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), N());
  }, W = t.find((i) => i.id === p);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e(ke, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: p,
            onChange: (i) => g(i.target.value),
            disabled: t.length === 0,
            children: t.length === 0 ? /* @__PURE__ */ e("option", { value: "", children: "No folder added" }) : t.map((i) => /* @__PURE__ */ e("option", { value: i.id, children: i.name }, i.id))
          }
        )
      ] }),
      /* @__PURE__ */ a(
        "label",
        {
          className: "ac-ghost-toggle",
          title: "Runs in an isolated git worktree branch so your main files stay untouched until you merge.",
          children: [
            /* @__PURE__ */ e("input", { type: "checkbox", checked: u, onChange: (i) => R(i.target.checked) }),
            /* @__PURE__ */ e(Te, { size: 13 }),
            /* @__PURE__ */ e("span", { children: u ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: G, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: W ? `Plan, build, or fix in ${W.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: S,
          onChange: (i) => m(i.target.value),
          onKeyDown: w,
          disabled: t.length === 0
        }
      ),
      P && T.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: M,
            onChange: (i) => c(i.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: f.map((i) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => x(i.path),
            children: [
              "@",
              i.path
            ]
          },
          i.path
        )) })
      ] }),
      s && /* @__PURE__ */ e("div", { className: "ac-advanced-row", children: /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
        /* @__PURE__ */ e("span", { children: "Model" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
            value: b,
            onChange: (i) => o(i.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          T.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${P ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => B((i) => !i),
              children: /* @__PURE__ */ e(le, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: v,
              onChange: (i) => y(i.target.value),
              children: n.map((i) => /* @__PURE__ */ a("option", { value: i.id, children: [
                i.label.split(" (")[0],
                i.available ? "" : " (not installed)"
              ] }, i.id))
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "Safety mode",
              value: k,
              onChange: (i) => C(i.target.value),
              children: [
                /* @__PURE__ */ e("option", { value: "safe", children: "Ask before edits" }),
                /* @__PURE__ */ e("option", { value: "plan", children: "Plan only" }),
                /* @__PURE__ */ e("option", { value: "auto", children: "Auto-apply" })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: `ac-ghost-btn ${s ? "is-active" : ""}`,
              onClick: () => $((i) => !i),
              "aria-label": "Model override",
              title: "Custom model",
              children: [
                /* @__PURE__ */ e(qe, { size: 13 }),
                /* @__PURE__ */ e("span", { children: b.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": j ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: j || !p || !S.trim(),
            children: /* @__PURE__ */ e(xe, { size: 16 })
          }
        )
      ] }),
      U && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: U })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Qe.map((i) => {
      const K = i.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            C(i.mode), m(i.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(K, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: i.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: i.subtitle })
            ] }),
            /* @__PURE__ */ e(ze, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        i.id
      );
    }) })
  ] }) });
}
const Xe = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function Ye(t) {
  const n = String(t.payload.tool || "action"), l = t.payload.arguments ?? {}, d = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const p = String(l.rel_dir || ".");
      return { title: `Listed files in ${p === "." || !p ? "workspace root" : p}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(l.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(l.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(l.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(l.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: d || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function fe({
  run: t,
  events: n,
  checkpoints: l,
  onRefresh: d,
  onOpenDiff: p,
  sidebarOpen: g = !0,
  onToggleSidebar: v,
  inspectorOpen: y,
  onToggleInspector: k
}) {
  const [C, u] = h(""), [R, b] = h(!1), o = X(null), s = ce(() => {
    let c = -1;
    for (let m = n.length - 1; m >= 0; m--)
      if (n[m].type === "message.completed") {
        c = m;
        break;
      }
    const S = [];
    for (let m = c + 1; m < n.length; m++)
      n[m].type === "message.delta" && S.push(String(n[m].payload.text || ""));
    return S.join("");
  }, [n]);
  V(() => {
    o.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, s]);
  const $ = async (c) => {
    if (c.preventDefault(), !!C.trim()) {
      b(!0);
      try {
        t.status === "running" ? (await D.steer(t.id, C.trim()), I("Steering queued", { description: t.title })) : await D.sendMessage(t.id, C.trim()), u(""), d();
      } catch (S) {
        I("Failed to send", { description: String(S), type: "error" });
      } finally {
        b(!1);
      }
    }
  }, P = async () => {
    b(!0);
    try {
      await D.retryRun(t.id), I("Retrying task", { description: t.title }), d();
    } catch (c) {
      I("Retry failed", { description: String(c), type: "error" });
    } finally {
      b(!1);
    }
  }, B = async () => {
    b(!0);
    try {
      await D.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), I("Plan approved", { description: "Switched task to safe execution mode" }), d();
    } catch (c) {
      I("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      b(!1);
    }
  }, T = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), I("CLI attach command copied", { description: c });
    } catch {
      I("CLI attach command", { description: c });
    }
  }, A = async () => {
    try {
      await D.interrupt(t.id), d();
    } catch (c) {
      I("Interrupt failed", { description: String(c), type: "error" });
    }
  }, M = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await D.restoreCheckpoint(t.id, c), I("Checkpoint restored", { description: c }), d();
      } catch (S) {
        I("Restore failed", { description: String(S), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !g && v && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: v,
            children: /* @__PURE__ */ e(de, { size: 15 })
          }
        ),
        /* @__PURE__ */ e("span", { className: "ac-crumb-ws", children: t.workspace_name }),
        /* @__PURE__ */ e("span", { className: "ac-crumb-sep", "aria-hidden": "true", children: "/" }),
        /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("h3", { className: "ac-crumb-title", children: t.title })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-right", children: [
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: R,
            onClick: () => {
              P();
            },
            children: [
              /* @__PURE__ */ e(je, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Retry" })
            ]
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            title: "Copy terminal attach command for this task",
            onClick: () => {
              T();
            },
            children: [
              /* @__PURE__ */ e(Ue, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        p && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: p, children: [
          /* @__PURE__ */ e(we, { size: 13 }),
          /* @__PURE__ */ a("span", { children: [
            "Changes (",
            t.changed_files,
            ")"
          ] }),
          (t.additions > 0 || t.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
            /* @__PURE__ */ a("span", { className: "ac-add", children: [
              "+",
              t.additions
            ] }),
            /* @__PURE__ */ a("span", { className: "ac-del", children: [
              "-",
              t.deletions
            ] })
          ] })
        ] }),
        t.status === "running" && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn is-danger", onClick: () => {
          A();
        }, children: [
          /* @__PURE__ */ e(He, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        k && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${y ? "is-active" : ""}`,
            "aria-label": y ? "Hide inspector panel" : "Show inspector panel",
            title: y ? "Hide inspector" : "Show inspector",
            onClick: k,
            children: /* @__PURE__ */ e(Ee, { size: 15 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-events-scroll", children: /* @__PURE__ */ a("div", { className: "ac-events-inner", children: [
      /* @__PURE__ */ a("div", { className: "ac-run-subbar", children: [
        /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: t.engine }),
        t.branch && /* @__PURE__ */ e("span", { className: "ac-sub-tag ac-mono", children: t.branch.replace(/^praisonai\//, "") }),
        /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: Xe[t.mode] ?? t.mode }),
        t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
        l.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: l.slice(0, 3).map((c) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-undo-pill",
            title: `Restore ${c.message || c.id}`,
            onClick: () => {
              M(c.id);
            },
            children: [
              "Undo ",
              c.id.slice(0, 7)
            ]
          },
          c.id
        )) })
      ] }),
      n.map((c) => {
        if (c.type === "message.user")
          return /* @__PURE__ */ e("div", { className: "ac-prose-user", children: /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(c.payload.text || "") }) }, c.seq);
        if (c.type === "message.completed")
          return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(ue, { children: String(c.payload.text || "") }) }, c.seq);
        if (c.type === "step.thinking")
          return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
            /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
            /* @__PURE__ */ e("span", { children: String(c.payload.text || "Working…") })
          ] }, c.seq);
        if (c.type === "tool.call" || c.type === "tool.result") {
          const S = Ye(c);
          return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
            /* @__PURE__ */ a("summary", { children: [
              /* @__PURE__ */ e(Se, { size: 13, className: "ac-step-icon" }),
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: S.badge }),
              /* @__PURE__ */ e("span", { className: "ac-step-title", children: S.title })
            ] }),
            /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: JSON.stringify(c.payload, null, 2) })
          ] }, c.seq);
        }
        return c.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
          "Live guidance queued: ",
          String(c.payload.instruction || "")
        ] }, c.seq) : c.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
          /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ e("strong", { children: "Task could not complete" }),
            /* @__PURE__ */ e("p", { children: String(c.payload.error || "Unknown error") })
          ] }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: R,
              onClick: () => {
                P();
              },
              children: "Retry Task"
            }
          )
        ] }, c.seq) : null;
      }),
      t.status === "running" && !s && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
        /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
        /* @__PURE__ */ a("span", { children: [
          t.engine,
          " is working…"
        ] })
      ] }),
      s && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(ue, { children: s }) }),
      t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
        /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: R,
            onClick: () => {
              B();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { ref: o })
    ] }) }),
    /* @__PURE__ */ e("div", { className: "ac-thread-composer-wrap", children: /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (c) => {
      $(c);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-thread-input",
          placeholder: t.status === "running" ? "Guide this agent mid-flight…" : "Ask anything, follow up, or request a change…",
          value: C,
          onChange: (c) => u(c.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "submit",
          className: "ac-send-circle",
          "aria-label": t.status === "running" ? "Guide" : "Send",
          title: t.status === "running" ? "Send guidance" : "Send follow-up",
          disabled: R || !C.trim(),
          children: /* @__PURE__ */ e(xe, { size: 15 })
        }
      )
    ] }) })
  ] });
}
const be = Y.SDK_FEATURES?.includes("ws-hook") && typeof Y.useWebSocket == "function" ? Y.useWebSocket : null;
function he(t, n = {}) {
  if (be)
    return be(t, n);
  const [l, d] = h("closed"), [p, g] = h(0), v = X(null), y = X(n);
  y.current = n;
  const k = (n.enabled ?? !0) && !!t;
  V(() => {
    if (!k || !t) {
      d("closed");
      return;
    }
    let b = !1;
    return d("connecting"), ie(t, y.current.protocols).then((o) => {
      if (b) {
        o.close();
        return;
      }
      v.current = o;
      const s = () => {
        b || (d("open"), y.current.onOpen?.(o));
      };
      o.addEventListener("open", s), o.addEventListener("message", ($) => {
        if (!b && (y.current.onMessage?.($), y.current.onJson))
          try {
            y.current.onJson(JSON.parse(String($.data)));
          } catch {
          }
      }), o.addEventListener("close", ($) => {
        v.current === o && (v.current = null), b || (d("closed"), y.current.onClose?.($));
      }), o.readyState === 1 && s();
    }).catch(() => {
      b || d("closed");
    }), () => {
      b = !0, v.current?.close(), v.current = null;
    };
  }, [k, t, p]);
  const C = ee((b) => !v.current || v.current.readyState !== 1 ? !1 : (v.current.send(b), !0), []), u = ee((b) => C(JSON.stringify(b)), [C]), R = ee(() => g((b) => b + 1), []);
  return { status: l, connected: l === "open", send: C, sendJson: u, reconnect: R };
}
const et = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, tt = /\x1b\[[0-?]*[ -/]*[@-~]/g, at = /\x1b[@-Z\\-_]/g;
function nt(t) {
  return t.replace(et, "").replace(tt, "").replace(at, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function it({ workspaceId: t, terminalEnabled: n, events: l }) {
  const [d, p] = h(""), [g, v] = h(""), y = X(null);
  V(() => {
    p("");
  }, [n, t]);
  const { connected: k, sendJson: C } = he(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (o) => {
        const s = nt(String(o.data));
        s && p(($) => ($ + s).slice(-2e4));
      }
    }
  );
  V(() => {
    y.current && (y.current.scrollTop = y.current.scrollHeight);
  }, [d]);
  const u = (o) => {
    o.preventDefault(), k && (C({ type: "input", data: `${g}
` }), v(""));
  }, R = () => {
    k && C({ type: "input", data: "" });
  }, b = l.filter((o) => o.type === "tool.call" || o.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(se, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !k,
              title: "Send interrupt (Ctrl+C)",
              onClick: R,
              children: "Ctrl+C"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              onClick: () => p(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? k ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(se, { children: [
      /* @__PURE__ */ e("pre", { ref: y, className: "ac-term-output", children: d || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: u, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: g,
            onChange: (o) => v(o.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !k, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: b.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : b.map((o) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      o.type,
      "] ",
      JSON.stringify(o.payload, null, 2)
    ] }, o.seq)) })
  ] });
}
function st(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const l = Math.floor(n / 60);
  if (l < 60) return `${l}m`;
  const d = Math.floor(l / 60);
  if (d < 24) return `${d}h`;
  const p = Math.floor(d / 24);
  return p < 30 ? `${p}d` : `${Math.floor(p / 30)}mo`;
}
function ct({
  workspaces: t,
  runs: n,
  allowWebAdd: l,
  activeRunId: d,
  splitRunId: p,
  pendingApprovals: g,
  onSelectRun: v,
  onDeleteRun: y,
  onNewRun: k,
  onAddWorkspace: C,
  onRemoveWorkspace: u,
  onOpenInbox: R,
  onOpenTerminal: b,
  onToggleCollapse: o
}) {
  const s = Pe(), [$, P] = h(!1), [B, T] = h(""), [A, M] = h(""), [c, S] = h(!1), [m, j] = h(""), U = $e() === "dark", H = () => {
    Y.SDK_FEATURES?.includes("theme-control") && typeof Y.toggleThemeMode == "function" ? Y.toggleThemeMode() : s?.toggleColorMode();
  }, f = async () => {
    if (B.trim()) {
      j("");
      try {
        await C(B.trim()), T(""), P(!1);
      } catch (N) {
        j(N instanceof Error ? N.message : String(N));
      }
    }
  }, x = A.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => k(t[0]?.id),
          title: "PraisonAI Code — New Task",
          children: [
            /* @__PURE__ */ e("span", { className: "ac-logo-mark", "aria-hidden": "true", children: "P" }),
            /* @__PURE__ */ e("span", { className: "ac-brand-title", children: "Code" })
          ]
        }
      ),
      /* @__PURE__ */ a("div", { className: "ac-brand-actions", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Search or run a command",
            title: "Command palette (⌘K)",
            onClick: () => {
              s ? s.openPalette() : S((N) => !N);
            },
            children: /* @__PURE__ */ e(me, { size: 15 })
          }
        ),
        o && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Collapse sidebar",
            title: "Collapse sidebar",
            onClick: o,
            children: /* @__PURE__ */ e(de, { size: 15 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("nav", { className: "ac-sidebar-nav", "aria-label": "Primary actions", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item ac-nav-new",
          onClick: () => k(t[0]?.id),
          disabled: t.length === 0,
          children: [
            /* @__PURE__ */ e(le, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${g > 0 ? "has-badge" : ""}`,
          onClick: R,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(re, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            g > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: g })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: b,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(Ce, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      l && !$ && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => P(!0),
          children: [
            /* @__PURE__ */ e(Ae, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (c || n.length > 4) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(me, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Filter tasks…",
            value: A,
            onChange: (N) => M(N.target.value),
            "aria-label": "Filter tasks"
          }
        )
      ] }),
      l && $ && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: B,
            autoFocus: !0,
            onChange: (N) => T(N.target.value),
            onKeyDown: (N) => {
              N.key === "Enter" && f(), N.key === "Escape" && P(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            f();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => P(!1), children: "Cancel" })
        ] }),
        m && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: m })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      /* @__PURE__ */ e("div", { className: "ac-section-label", children: "Projects" }),
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty-sm", children: [
        "No folders yet. Click ",
        /* @__PURE__ */ e("strong", { children: "Add Folder" }),
        " or run ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        "."
      ] }),
      t.map((N) => {
        const G = n.filter(
          (w) => w.workspace_id === N.id && (!x || w.title.toLowerCase().includes(x) || w.branch.toLowerCase().includes(x))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${N.path}${N.branch ? ` (${N.branch})` : ""} — Click to start a task`,
                onClick: () => k(N.id),
                children: [
                  /* @__PURE__ */ e(ke, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: N.name }),
                  N.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: N.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${N.name}`,
                  title: `New task in ${N.name}`,
                  onClick: () => k(N.id),
                  children: /* @__PURE__ */ e(le, { size: 13 })
                }
              ),
              l && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${N.name}`,
                  title: `Remove ${N.name}`,
                  onClick: () => {
                    u(N.id);
                  },
                  children: /* @__PURE__ */ e(oe, { size: 13 })
                }
              )
            ] })
          ] }),
          G.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: G.map((w) => {
            const W = w.id === d, i = w.id === p, K = st(w.updated_at || w.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${W ? "is-active" : ""} ${i ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (q) => v(w.id, q.metaKey || q.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${w.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: w.title }),
                      K && /* @__PURE__ */ e("span", { className: "ac-run-age", children: K })
                    ] }),
                    (w.additions > 0 || w.deletions > 0 || w.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: w.engine }),
                      (w.additions > 0 || w.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          w.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          w.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                d && d !== w.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${w.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => v(w.id, !0),
                    children: /* @__PURE__ */ e(Fe, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${w.title}`,
                    title: "Delete task",
                    onClick: () => {
                      y(w.id);
                    },
                    children: /* @__PURE__ */ e(oe, { size: 13 })
                  }
                )
              ] })
            ] }, w.id);
          }) })
        ] }, N.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: H,
          "aria-pressed": U,
          "aria-label": U ? "Switch to light theme" : "Switch to dark theme",
          title: U ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            U ? /* @__PURE__ */ e(We, { size: 14 }) : /* @__PURE__ */ e(Oe, { size: 14 }),
            /* @__PURE__ */ e("span", { children: U ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      s && /* @__PURE__ */ e(s.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const lt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function rt(t) {
  if (!t) return [];
  const n = [];
  let l = 0, d = 0, p = !1;
  for (const g of t.split(`
`)) {
    const v = lt.exec(g);
    if (v) {
      l = Number(v[1]), d = Number(v[2]), p = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: g });
      continue;
    }
    p && (g.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: d++, text: g.slice(1) }) : g.startsWith("-") ? n.push({ kind: "del", oldLine: l++, newLine: null, text: g.slice(1) }) : g.startsWith(" ") && n.push({ kind: "context", oldLine: l++, newLine: d++, text: g.slice(1) }));
  }
  return n;
}
function ot(t) {
  const n = [];
  let l = 0;
  for (; l < t.length; ) {
    const d = t[l];
    if (d.kind === "hunk" || d.kind === "context") {
      n.push({ left: d, right: d }), l++;
      continue;
    }
    const p = [], g = [];
    for (; l < t.length && t[l].kind === "del"; ) p.push(t[l++]);
    for (; l < t.length && t[l].kind === "add"; ) g.push(t[l++]);
    const v = Math.max(p.length, g.length);
    for (let y = 0; y < v; y++)
      n.push({ left: p[y] ?? null, right: g[y] ?? null });
  }
  return n;
}
function dt({ run: t, diff: n, onRefresh: l, onCommentsSent: d }) {
  const [p, g] = h(""), [v, y] = h("unified"), [k, C] = h([]), [u, R] = h(null), [b, o] = h(""), [s, $] = h(""), [P, B] = h(""), [T, A] = h(null), [M, c] = h(!1), S = n?.files ?? [];
  V(() => {
    S.length > 0 && !S.some((i) => i.path === p) && g(S[0].path);
  }, [S, p]);
  const m = S.find((i) => i.path === p) ?? S[0] ?? null, j = ce(() => rt(m?.patch ?? ""), [m?.patch]), Z = ce(() => ot(j), [j]), U = () => {
    !u || !b.trim() || (C((i) => [
      ...i,
      {
        id: `${u.path}:${u.side}:${u.line}:${Date.now()}`,
        path: u.path,
        line: u.line,
        side: u.side,
        body: b.trim()
      }
    ]), o(""), R(null));
  }, H = async () => {
    if (!(k.length === 0 && !s.trim())) {
      c(!0);
      try {
        await D.sendMessage(t.id, s.trim(), k), C([]), $(""), I("Review feedback sent", { description: `Sent to ${t.title}` }), d();
      } catch (i) {
        I("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, f = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), H());
  }, x = async () => {
    if (P.trim()) {
      c(!0);
      try {
        const i = await D.commit(t.id, P.trim());
        B(""), I("Committed changes", { description: `Commit ${i.sha}` }), l();
      } catch (i) {
        I("Commit failed", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, N = async () => {
    c(!0);
    try {
      const i = await D.mergeWorktree(t.id);
      I("Worktree merged", { description: `Merged ${i.branch}` }), l();
    } catch (i) {
      I("Merge failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  }, G = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      c(!0);
      try {
        await D.discardWorktree(t.id), I("Worktree discarded", { description: t.branch }), l();
      } catch (i) {
        I("Discard failed", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, w = async () => {
    c(!0);
    try {
      const i = await D.openshipReview(t.id);
      A({ kind: "Self-Review", data: i }), I("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || t.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      I("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  }, W = async () => {
    c(!0);
    try {
      const i = await D.openshipDraftPr(t.id, t.title);
      A({ kind: "Draft PR", data: i }), I("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      I("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          S.length,
          ")"
        ] }),
        n && /* @__PURE__ */ a("span", { className: "ac-stat", children: [
          /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            n.additions
          ] }),
          " ",
          /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            n.deletions
          ] })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${v === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => y("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${v === "split" ? "ac-btn-active" : ""}`,
            onClick: () => y("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: l, children: "Refresh" })
      ] })
    ] }),
    S.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${v === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: S.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${m?.path === i.path ? "is-selected" : ""}`,
          onClick: () => g(i.path),
          children: [
            /* @__PURE__ */ e("span", { className: "ac-file-path", children: i.path }),
            /* @__PURE__ */ a("span", { className: "ac-file-counts", children: [
              /* @__PURE__ */ a("span", { className: "ac-add", children: [
                "+",
                i.additions
              ] }),
              " ",
              /* @__PURE__ */ a("span", { className: "ac-del", children: [
                "-",
                i.deletions
              ] })
            ] })
          ]
        }
      ) }, i.path)) }),
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": m?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: m?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        v === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: j.map((i, K) => {
          const q = i.newLine ?? i.oldLine, Q = i.kind === "del" ? "old" : "new", te = k.filter(
            (J) => J.path === m?.path && J.line === q && J.side === Q
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && m && q && R({ path: m.path, line: q, side: Q });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            te.map((J) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: J.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => C((F) => F.filter((ae) => ae.id !== J.id)),
                  children: "Remove"
                }
              )
            ] }, J.id)),
            u && m && u.path === m.path && u.line === q && u.side === Q && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${m.path}:${q}...`,
                  value: b,
                  autoFocus: !0,
                  onChange: (J) => o(J.target.value),
                  onKeyDown: (J) => {
                    J.key === "Enter" ? (J.preventDefault(), U()) : J.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: U, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, K);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: Z.map((i, K) => {
          const q = i.left?.oldLine ?? null, Q = i.right?.newLine ?? null, te = k.filter(
            (F) => F.path === m?.path && (F.side === "old" && q !== null && F.line === q || F.side === "new" && Q !== null && F.line === Q)
          ), J = !!(u && m && u.path === m.path) && (u?.side === "old" && q !== null && u.line === q || u?.side === "new" && Q !== null && u.line === Q);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
                  onClick: () => {
                    i.left && i.left.kind !== "hunk" && m && i.left.oldLine && R({ path: m.path, line: i.left.oldLine, side: "old" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.left?.oldLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.left?.text ?? "" })
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.right?.kind ?? "empty"}`,
                  onClick: () => {
                    i.right && i.right.kind !== "hunk" && m && i.right.newLine && R({ path: m.path, line: i.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            te.map((F) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                F.side,
                ":",
                F.line,
                "] ",
                F.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => C((ae) => ae.filter((r) => r.id !== F.id)),
                  children: "Remove"
                }
              )
            ] }, F.id)),
            J && u && m && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${m.path}:${u.line} (${u.side})...`,
                  value: b,
                  autoFocus: !0,
                  onChange: (F) => o(F.target.value),
                  onKeyDown: (F) => {
                    F.key === "Enter" ? (F.preventDefault(), U()) : F.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: U, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, K);
        }) })
      ] })
    ] }),
    T && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          T.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(T.data, null, 2) })
    ] }),
    (k.length > 0 || S.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (k.length > 0 || S.length > 0) && /* @__PURE__ */ a(se, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: k.length > 0 ? `${k.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: s,
              onChange: (i) => $(i.target.value),
              onKeyDown: f
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: M || k.length === 0 && !s.trim(),
              onClick: () => {
                H();
              },
              children: [
                "Send Review (",
                k.length,
                ")"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ a("div", { className: "ac-commit-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input",
              placeholder: "Commit message...",
              value: P,
              onChange: (i) => B(i.target.value),
              onKeyDown: (i) => {
                i.key === "Enter" && P.trim() && !M && (i.preventDefault(), x());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: M || !P.trim(),
              onClick: () => {
                x();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(se, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
            N();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: M, onClick: () => {
            G();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          w();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          W();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ge(t) {
  const [n, l] = h(null), [d, p] = h([]), [g, v] = h(null), [y, k] = h([]), C = ee(async () => {
    if (t)
      try {
        const [b, o, s] = await Promise.all([
          D.getRun(t),
          D.diff(t),
          D.checkpoints(t)
        ]);
        l(b.run), p(b.events), v(o), k(s.checkpoints);
      } catch {
      }
  }, [t]), u = X(null), R = ee(() => {
    u.current === null && (u.current = setTimeout(() => {
      u.current = null, C();
    }, 150));
  }, [C]);
  return V(() => {
    if (!t) {
      l(null), p([]), v(null), k([]);
      return;
    }
    return C(), () => {
      u.current !== null && (clearTimeout(u.current), u.current = null);
    };
  }, [C, t]), he(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    onJson: (b) => {
      const o = b;
      !o || typeof o.seq != "number" || (p((s) => s.some(($) => $.seq === o.seq) ? s : [...s, o]), (o.type === "run.completed" || o.type === "run.failed" || o.type === "run.interrupted" || o.type === "run.retried" || o.type === "diff.updated") && R());
    }
  }), { run: n, events: d, diff: g, checkpoints: y, refresh: C };
}
function ht() {
  const t = ne("code:workspaces", (r) => D.workspaces(r), { intervalMs: 2e4 }), n = ne("code:runs", (r) => D.runs(void 0, r), { intervalMs: 15e3 }), l = ne("code:engines", (r) => D.engines(r), { intervalMs: 6e4 }), d = ne("code:health", (r) => D.health(r), { intervalMs: 2e4 }), p = ne("code:approvals", (r) => D.approvals(void 0, r), { intervalMs: 15e3 }), g = t.data?.workspaces ?? [], v = t.data?.allow_web_add ?? !1, y = n.data?.runs ?? [], k = l.data?.engines ?? [], C = p.data?.approvals ?? [], u = C.filter((r) => r.status === "pending").length + y.filter((r) => r.mode === "plan" && r.status === "completed" || r.status === "failed").length, R = d.data?.terminal_enabled ?? !1, [b, o] = h(""), [s, $] = h(""), [P, B] = h(0), [T, A] = h(""), [M, c] = h("diff"), [S, m] = h("thread"), [j, Z] = h(null), [U, H] = h(!0), [f, x] = h(!1), N = X({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: p.refresh
  });
  N.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: p.refresh
  };
  const G = X({}), w = ee((r) => {
    G.current[r] || (G.current[r] = setTimeout(() => {
      delete G.current[r], N.current[r]();
    }, 250));
  }, []);
  V(() => {
    const r = G.current;
    return () => {
      Object.values(r).forEach((z) => {
        z && clearTimeout(z);
      });
    };
  }, []), he("/api/plugins/code/ws/events", {
    onJson: (r) => {
      const z = r;
      if (!(!z || typeof z.type != "string"))
        if (z.type === "approval.requested") {
          const L = String(z.payload.tool_name || "tool");
          I("Approval required", { description: `${L} requested in task ${z.run_id}` }), Re.push({
            title: `Approval needed: ${L}`,
            type: "warning",
            category: "code-approval"
          }), w("approvals");
        } else if (z.type === "approval.resolved")
          w("approvals");
        else if (z.type === "ui.control") {
          const L = z.payload;
          if (typeof L.run_id == "string" && L.run_id && (o(L.run_id), x(!0), m("thread")), L.clear_split === !0 ? A("") : typeof L.split_run_id == "string" && L.split_run_id && A(L.split_run_id), (L.tab === "diff" || L.tab === "inbox" || L.tab === "terminal") && (c(L.tab), x(!0), (L.tab === "diff" || L.tab === "inbox") && m(L.tab)), L.open_new_run === !0) {
            const pe = typeof L.workspace_id == "string" && L.workspace_id ? L.workspace_id : "";
            o(""), x(!1), pe && $(pe), m("thread");
          }
          (L.refresh === !0 || L.run_id || L.split_run_id) && (w("workspaces"), w("runs"), w("approvals"));
        } else (z.type.startsWith("run.") || z.type === "diff.updated") && w("runs");
    }
  }), V(() => {
    const r = () => {
      o(""), A(""), x(!1), m("thread");
    }, z = () => {
      c("inbox"), x(!0), m("inbox");
    };
    return window.addEventListener("aiui-code:new-run", r), window.addEventListener("aiui-code:open-inbox", z), () => {
      window.removeEventListener("aiui-code:new-run", r), window.removeEventListener("aiui-code:open-inbox", z);
    };
  }, []);
  const W = ge(b), i = ge(T), K = (r, z) => {
    z && b && r !== b ? A((L) => L === r ? "" : r) : (o(r), x(!0), T === r && A("")), m("thread");
  }, q = async (r) => {
    await D.deleteRun(r), b === r && (o(""), x(!1)), T === r && A(""), await n.refresh();
  }, Q = async (r) => {
    const z = await D.createRun(r);
    await n.refresh(), o(z.id), x(!0), m("thread");
  }, te = async (r) => {
    await D.addWorkspace(r), await t.refresh();
  }, J = async (r) => {
    await D.removeWorkspace(r), await t.refresh();
  }, F = (r) => {
    o(""), A(""), x(!1), B((z) => z + 1), r && $(r), m("thread");
  }, ae = [
    "ac-shell",
    `ac-mobile-${S}`,
    U ? "" : "ac-sidebar-collapsed",
    f ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: ae, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((r) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${S === r ? "is-active" : ""}`,
        onClick: () => {
          m(r), (r === "diff" || r === "inbox") && (c(r), x(!0));
        },
        children: r === "runs" ? "Tasks" : r === "thread" ? "Chat" : r === "inbox" && u > 0 ? `Inbox (${u})` : r[0].toUpperCase() + r.slice(1)
      },
      r
    )) }),
    U && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      ct,
      {
        workspaces: g,
        runs: y,
        allowWebAdd: v,
        activeRunId: b,
        splitRunId: T,
        pendingApprovals: u,
        onSelectRun: K,
        onDeleteRun: q,
        onNewRun: F,
        onAddWorkspace: te,
        onRemoveWorkspace: J,
        onOpenInbox: () => {
          c("inbox"), x(!0), m("inbox");
        },
        onOpenTerminal: () => {
          c("terminal"), x(!0), m("diff");
        },
        onToggleCollapse: () => H(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${T ? "is-split" : ""}`, children: [
      W.run ? /* @__PURE__ */ e(
        fe,
        {
          run: W.run,
          events: W.events,
          checkpoints: W.checkpoints,
          sidebarOpen: U,
          onToggleSidebar: () => H((r) => !r),
          inspectorOpen: f,
          onToggleInspector: () => x((r) => !r),
          onRefresh: () => {
            W.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            c("diff"), x(!0), m("diff");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !U && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => H(!0),
                children: /* @__PURE__ */ e(de, { size: 15 })
              }
            ),
            /* @__PURE__ */ e("span", { className: "ac-session-label", children: "New session" })
          ] }),
          /* @__PURE__ */ e("div", { className: "ac-canvas-bar-right", children: u > 0 && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-attention",
              onClick: () => {
                c("inbox"), x(!0);
              },
              children: [
                /* @__PURE__ */ e(re, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox (",
                  u,
                  ")"
                ] })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ e(
          Ze,
          {
            workspaces: g,
            engines: k,
            defaultWorkspaceId: s || g[0]?.id,
            onCreate: Q
          },
          P
        )
      ] }),
      T && i.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            i.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => A(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          fe,
          {
            run: i.run,
            events: i.events,
            checkpoints: i.checkpoints,
            onRefresh: () => {
              i.refresh(), n.refresh();
            }
          }
        )
      ] })
    ] }),
    f && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": M === "diff",
              className: `ac-tab ${M === "diff" ? "is-active" : ""}`,
              onClick: () => c("diff"),
              children: [
                /* @__PURE__ */ e(we, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  W.run ? ` (${W.run.changed_files})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": M === "inbox",
              className: `ac-tab ${M === "inbox" ? "is-active" : ""}`,
              onClick: () => c("inbox"),
              children: [
                /* @__PURE__ */ e(re, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox",
                  u > 0 ? ` (${u})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": M === "terminal",
              className: `ac-tab ${M === "terminal" ? "is-active" : ""}`,
              onClick: () => c("terminal"),
              children: [
                /* @__PURE__ */ e(Ce, { size: 13 }),
                /* @__PURE__ */ e("span", { children: "Terminal" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Hide right panel",
            title: "Close inspector",
            onClick: () => x(!1),
            children: /* @__PURE__ */ e(oe, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        M === "diff" && W.run && /* @__PURE__ */ e(
          dt,
          {
            run: W.run,
            diff: W.diff,
            onRefresh: () => {
              W.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              W.refresh(), n.refresh();
            }
          }
        ),
        M === "diff" && !W.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        M === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: C,
            runs: y,
            onRefresh: () => {
              p.refresh(), n.refresh(), W.refresh();
            },
            onSelectRun: (r) => K(r, !1)
          }
        ),
        M === "terminal" && /* @__PURE__ */ e(
          it,
          {
            workspaceId: W.run?.workspace_id ?? g[0]?.id ?? "",
            terminalEnabled: R,
            events: W.events
          }
        )
      ] })
    ] }),
    j !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: g,
        engines: k,
        defaultWorkspaceId: j || g[0]?.id,
        onClose: () => Z(null),
        onCreate: Q
      }
    )
  ] });
}
const ve = "aiui-code-plugin-styles";
function pt() {
  if (typeof document > "u" || document.getElementById(ve)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (d) => d.href === t
  )) return;
  const l = document.createElement("link");
  l.id = ve, l.rel = "stylesheet", l.href = t, document.head.appendChild(l);
}
pt();
Me(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Le
);
Ie("code", ht);
ye({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
ye({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  ht as default
};
