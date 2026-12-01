import { openWebSocket as ce, fetchJson as T, notify as L, Markdown as ue, useLiveData as ae, notifications as $e, registerLayout as Me, registerPage as Re, registerCommand as ve } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as ie } from "react/jsx-runtime";
import { createContext as Ie, useContext as De, useState as d, useEffect as V, useRef as se, useMemo as le, useCallback as Le } from "react";
const ye = Ie(null);
function _e() {
  return De(ye);
}
function Pe({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(ye.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const _ = "/api/plugins/code", M = {
  health: (t) => T(`${_}/health`, { signal: t }),
  engines: (t) => T(`${_}/engines`, { signal: t }),
  workspaces: (t) => T(`${_}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => T(`${_}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => T(`${_}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", r) => T(
    `${_}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: r }
  ),
  runs: (t, n) => {
    const r = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return T(`${_}/runs${r}`, { signal: n });
  },
  getRun: (t, n) => T(`${_}/runs/${encodeURIComponent(t)}`, { signal: n }),
  deleteRun: (t) => T(`${_}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => T(`${_}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => T(`${_}/runs`, { method: "POST", body: t }),
  sendMessage: (t, n, r = [], f) => T(`${_}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: f ? { text: n, line_comments: r, mode: f } : { text: n, line_comments: r }
  }),
  steer: (t, n) => T(`${_}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  interrupt: (t) => T(`${_}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => T(`${_}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => T(`${_}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => T(
    `${_}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => T(
    `${_}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => T(`${_}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, r = "") => T(`${_}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: r }
  }),
  checkpoints: (t, n) => T(`${_}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => T(
    `${_}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const r = t ? `?status=${encodeURIComponent(t)}` : "";
    return T(`${_}/approvals${r}`, { signal: n });
  },
  resolveApproval: (t, n, r = "once", f = "") => T(`${_}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: r, feedback: f }
  }),
  openRunSocket: (t, n = 0) => ce(`${_}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => ce(`${_}/ws/events`),
  openPtySocket: (t) => ce(`${_}/ws/pty/${encodeURIComponent(t)}`)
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
function re({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function me({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function oe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function Ne({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Ae({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function Ce({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function Ee({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function he({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function Te({ size: t, ...n }) {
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
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function we({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function de({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function We({ size: t, ...n }) {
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
function xe({ size: t, ...n }) {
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
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: r, onSelectRun: f }) {
  const [m, b] = d({}), [w, C] = d(""), N = t.filter((s) => s.status === "pending"), y = n.filter((s) => s.mode === "plan" && s.status === "completed"), h = n.filter((s) => s.status === "failed"), S = N.length + y.length + h.length, v = async (s, $, k = "once") => {
    C(s);
    try {
      await M.resolveApproval(s, $, k, m[s] || ""), L($ ? "Action approved" : "Action denied", {
        description: k === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), r();
    } catch (P) {
      L("Approval update failed", { description: String(P), type: "error" });
    } finally {
      C("");
    }
  }, R = async (s) => {
    C(s);
    try {
      await M.sendMessage(s, "Plan approved — implement the approved plan now.", [], "safe"), L("Plan approved", { description: "Switched run to safe execution mode" }), r(), f(s);
    } catch ($) {
      L("Failed to start plan execution", { description: String($), type: "error" });
    } finally {
      C("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        S,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
    ] }),
    t.length === 0 && y.length === 0 && h.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      y.map((s) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          s.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => f(s.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: w === s.id,
            onClick: () => {
              R(s.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${s.id}`)),
      h.map((s) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            s.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => f(s.id), children: "Inspect run" })
        ] }),
        s.error && /* @__PURE__ */ e("p", { className: "ac-error", children: s.error })
      ] }, `failed-${s.id}`)),
      t.map((s) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${s.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: s.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => f(s.run_id), children: "Open run" })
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
              value: m[s.id] || "",
              onChange: ($) => b((k) => ({ ...k, [s.id]: $.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: w === s.id,
                onClick: () => {
                  v(s.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            s.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: w === s.id,
                onClick: () => {
                  v(s.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: w === s.id,
                onClick: () => {
                  v(s.id, !1, "once");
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
  defaultWorkspaceId: r,
  onClose: f,
  onCreate: m
}) {
  const [b, w] = d(r || t[0]?.id || ""), [C, N] = d(n.find((u) => u.available)?.id || "praisonai"), [y, h] = d(""), [S, v] = d("safe"), [R, s] = d(!0), [$, k] = d(""), [P, I] = d([]), [A, D] = d(""), [c, x] = d(!1), [p, q] = d("");
  V(() => {
    if (!b) {
      I([]);
      return;
    }
    const u = new AbortController();
    return M.workspaceFiles(b, ".", u.signal).then((o) => I(o.files.slice(0, 60))).catch(() => I([])), () => u.abort();
  }, [b]);
  const j = A.trim() ? P.filter((u) => u.path.toLowerCase().includes(A.trim().toLowerCase())).slice(0, 8) : P.slice(0, 8), z = (u) => {
    const o = `@${u}`;
    k((B) => B.includes(o) ? B : B ? `${B}
${o} ` : `${o} `);
  }, H = async (u) => {
    if (u.preventDefault(), !(!b || !$.trim())) {
      x(!0), q("");
      try {
        await m({ workspace_id: b, prompt: $.trim(), engine: C, model: y.trim(), mode: S, worktree: R }), f();
      } catch (o) {
        q(o instanceof Error ? o.message : String(o));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (u) => {
    H(u);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: f, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: b, onChange: (u) => w(u.target.value), children: t.map((u) => /* @__PURE__ */ a("option", { value: u.id, children: [
        u.name,
        " (",
        u.path,
        ")"
      ] }, u.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: C, onChange: (u) => N(u.target.value), children: n.map((u) => /* @__PURE__ */ a("option", { value: u.id, children: [
          u.label,
          " ",
          u.available ? "" : "(not installed)"
        ] }, u.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: S, onChange: (u) => v(u.target.value), children: [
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
          value: y,
          onChange: (u) => h(u.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: R, onChange: (u) => s(u.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    P.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: A,
          onChange: (u) => D(u.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: j.map((u) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => z(u.path),
          children: [
            "@",
            u.path,
            u.is_dir ? "/" : ""
          ]
        },
        u.path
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
          onChange: (u) => k(u.target.value)
        }
      )
    ] }),
    p && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: p }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: f, children: "Cancel" }),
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
    icon: xe,
    title: "Explore this codebase",
    subtitle: "Map key files and explain how it works",
    mode: "safe",
    prompt: "List the main files in this folder and summarize how this project is organized."
  },
  {
    id: "tests",
    icon: je,
    title: "Add unit tests",
    subtitle: "Draft focused tests for critical logic",
    mode: "safe",
    prompt: "Identify the most important untested functionality in this folder and add focused unit tests."
  }
];
function Ze({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: r,
  onCreate: f
}) {
  const [m, b] = d(r || t[0]?.id || ""), [w, C] = d(n.find((i) => i.available)?.id || "praisonai"), [N, y] = d("safe"), [h, S] = d(!0), [v, R] = d(""), [s, $] = d(!1), [k, P] = d(!1), [I, A] = d([]), [D, c] = d(""), [x, p] = d(""), [q, j] = d(!1), [z, H] = d("");
  V(() => {
    r && b(r);
  }, [r]), V(() => {
    !m && t.length > 0 && b(t[0].id);
  }, [m, t]), V(() => {
    if (!m) {
      A([]);
      return;
    }
    const i = new AbortController();
    return M.workspaceFiles(m, ".", i.signal).then((F) => A(F.files.slice(0, 60))).catch(() => A([])), () => i.abort();
  }, [m]);
  const u = D.trim() ? I.filter((i) => i.path.toLowerCase().includes(D.trim().toLowerCase())).slice(0, 12) : I.slice(0, 12), o = (i) => {
    const F = `@${i}`;
    p((W) => W.includes(F) ? W : W ? `${W}
${F} ` : `${F} `);
  }, B = async () => {
    if (!(!m || !x.trim() || q)) {
      j(!0), H("");
      try {
        await f({
          workspace_id: m,
          prompt: x.trim(),
          engine: w,
          model: v.trim(),
          mode: N,
          worktree: h
        }), p("");
      } catch (i) {
        H(i instanceof Error ? i.message : String(i));
      } finally {
        j(!1);
      }
    }
  }, g = (i) => {
    i.preventDefault(), B();
  }, J = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), B());
  }, Z = t.find((i) => i.id === m);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e(Ne, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: m,
            onChange: (i) => b(i.target.value),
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
            /* @__PURE__ */ e("input", { type: "checkbox", checked: h, onChange: (i) => S(i.target.checked) }),
            /* @__PURE__ */ e(Ee, { size: 13 }),
            /* @__PURE__ */ e("span", { children: h ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: g, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: Z ? `Plan, build, or fix in ${Z.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: x,
          onChange: (i) => p(i.target.value),
          onKeyDown: J,
          disabled: t.length === 0
        }
      ),
      k && I.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: D,
            onChange: (i) => c(i.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: u.map((i) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => o(i.path),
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
            value: v,
            onChange: (i) => R(i.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          I.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${k ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => P((i) => !i),
              children: /* @__PURE__ */ e(re, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: w,
              onChange: (i) => C(i.target.value),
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
              value: N,
              onChange: (i) => y(i.target.value),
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
                /* @__PURE__ */ e("span", { children: v.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": q ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: q || !m || !x.trim(),
            children: /* @__PURE__ */ e(we, { size: 16 })
          }
        )
      ] }),
      z && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: z })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Qe.map((i) => {
      const F = i.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            y(i.mode), p(i.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(F, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: i.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: i.subtitle })
            ] }),
            /* @__PURE__ */ e(Fe, { size: 14, className: "ac-starter-row-chev" })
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
  const n = String(t.payload.tool || "action"), r = t.payload.arguments ?? {}, f = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const m = String(r.rel_dir || ".");
      return { title: `Listed files in ${m === "." || !m ? "workspace root" : m}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(r.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(r.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(r.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(r.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: f || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function fe({
  run: t,
  events: n,
  checkpoints: r,
  onRefresh: f,
  onOpenDiff: m,
  sidebarOpen: b = !0,
  onToggleSidebar: w,
  inspectorOpen: C,
  onToggleInspector: N
}) {
  const [y, h] = d(""), [S, v] = d(!1), R = se(null), s = le(() => {
    let c = -1;
    for (let p = n.length - 1; p >= 0; p--)
      if (n[p].type === "message.completed") {
        c = p;
        break;
      }
    const x = [];
    for (let p = c + 1; p < n.length; p++)
      n[p].type === "message.delta" && x.push(String(n[p].payload.text || ""));
    return x.join("");
  }, [n]);
  V(() => {
    R.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, s]);
  const $ = async (c) => {
    if (c.preventDefault(), !!y.trim()) {
      v(!0);
      try {
        t.status === "running" ? (await M.steer(t.id, y.trim()), L("Steering queued", { description: t.title })) : await M.sendMessage(t.id, y.trim()), h(""), f();
      } catch (x) {
        L("Failed to send", { description: String(x), type: "error" });
      } finally {
        v(!1);
      }
    }
  }, k = async () => {
    v(!0);
    try {
      await M.retryRun(t.id), L("Retrying task", { description: t.title }), f();
    } catch (c) {
      L("Retry failed", { description: String(c), type: "error" });
    } finally {
      v(!1);
    }
  }, P = async () => {
    v(!0);
    try {
      await M.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), L("Plan approved", { description: "Switched task to safe execution mode" }), f();
    } catch (c) {
      L("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      v(!1);
    }
  }, I = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), L("CLI attach command copied", { description: c });
    } catch {
      L("CLI attach command", { description: c });
    }
  }, A = async () => {
    try {
      await M.interrupt(t.id), f();
    } catch (c) {
      L("Interrupt failed", { description: String(c), type: "error" });
    }
  }, D = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await M.restoreCheckpoint(t.id, c), L("Checkpoint restored", { description: c }), f();
      } catch (x) {
        L("Restore failed", { description: String(x), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !b && w && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: w,
            children: /* @__PURE__ */ e(he, { size: 15 })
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
            disabled: S,
            onClick: () => {
              k();
            },
            children: [
              /* @__PURE__ */ e(He, { size: 13 }),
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
              I();
            },
            children: [
              /* @__PURE__ */ e(Ue, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        m && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: m, children: [
          /* @__PURE__ */ e(Ce, { size: 13 }),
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
          /* @__PURE__ */ e(Je, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        N && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${C ? "is-active" : ""}`,
            "aria-label": C ? "Hide inspector panel" : "Show inspector panel",
            title: C ? "Hide inspector" : "Show inspector",
            onClick: N,
            children: /* @__PURE__ */ e(Te, { size: 15 })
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
        r.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: r.slice(0, 3).map((c) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-undo-pill",
            title: `Restore ${c.message || c.id}`,
            onClick: () => {
              D(c.id);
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
          const x = Ye(c);
          return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
            /* @__PURE__ */ a("summary", { children: [
              /* @__PURE__ */ e(xe, { size: 13, className: "ac-step-icon" }),
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: x.badge }),
              /* @__PURE__ */ e("span", { className: "ac-step-title", children: x.title })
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
              disabled: S,
              onClick: () => {
                k();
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
            disabled: S,
            onClick: () => {
              P();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { ref: R })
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
          value: y,
          onChange: (c) => h(c.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "submit",
          className: "ac-send-circle",
          "aria-label": t.status === "running" ? "Guide" : "Send",
          title: t.status === "running" ? "Send guidance" : "Send follow-up",
          disabled: S || !y.trim(),
          children: /* @__PURE__ */ e(we, { size: 15 })
        }
      )
    ] }) })
  ] });
}
const et = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, tt = /\x1b\[[0-?]*[ -/]*[@-~]/g, at = /\x1b[@-Z\\-_]/g;
function nt(t) {
  return t.replace(et, "").replace(tt, "").replace(at, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function it({ workspaceId: t, terminalEnabled: n, events: r }) {
  const [f, m] = d(""), [b, w] = d(""), [C, N] = d(!1), y = se(null), h = se(null);
  V(() => {
    if (m(""), N(!1), !n || !t) return;
    let s = !1;
    return M.openPtySocket(t).then(($) => {
      if (s) {
        $.close();
        return;
      }
      y.current = $, N(!0), $.addEventListener("message", (k) => {
        const P = nt(String(k.data));
        P && m((I) => (I + P).slice(-2e4));
      }), $.addEventListener("close", () => N(!1));
    }).catch(() => N(!1)), () => {
      s = !0, y.current?.close(), y.current = null;
    };
  }, [n, t]), V(() => {
    h.current && (h.current.scrollTop = h.current.scrollHeight);
  }, [f]);
  const S = (s) => {
    s.preventDefault(), !(!y.current || !C) && (y.current.send(JSON.stringify({ type: "input", data: `${b}
` })), w(""));
  }, v = () => {
    !y.current || !C || y.current.send(JSON.stringify({ type: "input", data: "" }));
  }, R = r.filter((s) => s.type === "tool.call" || s.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(ie, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !C,
              title: "Send interrupt (Ctrl+C)",
              onClick: v,
              children: "Ctrl+C"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              onClick: () => m(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? C ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(ie, { children: [
      /* @__PURE__ */ e("pre", { ref: h, className: "ac-term-output", children: f || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: S, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: b,
            onChange: (s) => w(s.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !C, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: R.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : R.map((s) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      s.type,
      "] ",
      JSON.stringify(s.payload, null, 2)
    ] }, s.seq)) })
  ] });
}
function ne() {
  if (typeof document > "u") return !0;
  const t = document.documentElement;
  return t.classList.contains("dark") ? !0 : t.classList.contains("light") ? !1 : t.dataset.theme !== "light";
}
function st(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const r = Math.floor(n / 60);
  if (r < 60) return `${r}m`;
  const f = Math.floor(r / 60);
  if (f < 24) return `${f}h`;
  const m = Math.floor(f / 24);
  return m < 30 ? `${m}d` : `${Math.floor(m / 30)}mo`;
}
function ct({
  workspaces: t,
  runs: n,
  allowWebAdd: r,
  activeRunId: f,
  splitRunId: m,
  pendingApprovals: b,
  onSelectRun: w,
  onDeleteRun: C,
  onNewRun: N,
  onAddWorkspace: y,
  onRemoveWorkspace: h,
  onOpenInbox: S,
  onOpenTerminal: v,
  onToggleCollapse: R
}) {
  const s = _e(), [$, k] = d(!1), [P, I] = d(""), [A, D] = d(""), [c, x] = d(!1), [p, q] = d(""), [j, z] = d(ne);
  V(() => {
    z(ne());
    const o = new MutationObserver(() => z(ne()));
    return o.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme"] }), () => o.disconnect();
  }, []);
  const H = async () => {
    if (P.trim()) {
      q("");
      try {
        await y(P.trim()), I(""), k(!1);
      } catch (o) {
        q(o instanceof Error ? o.message : String(o));
      }
    }
  }, u = A.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => N(t[0]?.id),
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
              s ? s.openPalette() : x((o) => !o);
            },
            children: /* @__PURE__ */ e(me, { size: 15 })
          }
        ),
        R && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Collapse sidebar",
            title: "Collapse sidebar",
            onClick: R,
            children: /* @__PURE__ */ e(he, { size: 15 })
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
          onClick: () => N(t[0]?.id),
          disabled: t.length === 0,
          children: [
            /* @__PURE__ */ e(re, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${b > 0 ? "has-badge" : ""}`,
          onClick: S,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(oe, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            b > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: b })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: v,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(ke, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      r && !$ && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => k(!0),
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
            onChange: (o) => D(o.target.value),
            "aria-label": "Filter tasks"
          }
        )
      ] }),
      r && $ && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: P,
            autoFocus: !0,
            onChange: (o) => I(o.target.value),
            onKeyDown: (o) => {
              o.key === "Enter" && H(), o.key === "Escape" && k(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            H();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => k(!1), children: "Cancel" })
        ] }),
        p && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: p })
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
      t.map((o) => {
        const B = n.filter(
          (g) => g.workspace_id === o.id && (!u || g.title.toLowerCase().includes(u) || g.branch.toLowerCase().includes(u))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${o.path}${o.branch ? ` (${o.branch})` : ""} — Click to start a task`,
                onClick: () => N(o.id),
                children: [
                  /* @__PURE__ */ e(Ne, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: o.name }),
                  o.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: o.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${o.name}`,
                  title: `New task in ${o.name}`,
                  onClick: () => N(o.id),
                  children: /* @__PURE__ */ e(re, { size: 13 })
                }
              ),
              r && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${o.name}`,
                  title: `Remove ${o.name}`,
                  onClick: () => {
                    h(o.id);
                  },
                  children: /* @__PURE__ */ e(de, { size: 13 })
                }
              )
            ] })
          ] }),
          B.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: B.map((g) => {
            const J = g.id === f, Z = g.id === m, i = st(g.updated_at || g.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${J ? "is-active" : ""} ${Z ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (F) => w(g.id, F.metaKey || F.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${g.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: g.title }),
                      i && /* @__PURE__ */ e("span", { className: "ac-run-age", children: i })
                    ] }),
                    (g.additions > 0 || g.deletions > 0 || g.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: g.engine }),
                      (g.additions > 0 || g.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          g.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          g.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                f && f !== g.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${g.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => w(g.id, !0),
                    children: /* @__PURE__ */ e(We, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${g.title}`,
                    title: "Delete task",
                    onClick: () => {
                      C(g.id);
                    },
                    children: /* @__PURE__ */ e(de, { size: 13 })
                  }
                )
              ] })
            ] }, g.id);
          }) })
        ] }, o.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      s && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: () => {
            s.toggleColorMode(), z(ne());
          },
          "aria-pressed": j,
          "aria-label": j ? "Switch to light theme" : "Switch to dark theme",
          title: j ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            j ? /* @__PURE__ */ e(ze, { size: 14 }) : /* @__PURE__ */ e(Oe, { size: 14 }),
            /* @__PURE__ */ e("span", { children: j ? "Dark" : "Light" })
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
  let r = 0, f = 0, m = !1;
  for (const b of t.split(`
`)) {
    const w = lt.exec(b);
    if (w) {
      r = Number(w[1]), f = Number(w[2]), m = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: b });
      continue;
    }
    m && (b.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: f++, text: b.slice(1) }) : b.startsWith("-") ? n.push({ kind: "del", oldLine: r++, newLine: null, text: b.slice(1) }) : b.startsWith(" ") && n.push({ kind: "context", oldLine: r++, newLine: f++, text: b.slice(1) }));
  }
  return n;
}
function ot(t) {
  const n = [];
  let r = 0;
  for (; r < t.length; ) {
    const f = t[r];
    if (f.kind === "hunk" || f.kind === "context") {
      n.push({ left: f, right: f }), r++;
      continue;
    }
    const m = [], b = [];
    for (; r < t.length && t[r].kind === "del"; ) m.push(t[r++]);
    for (; r < t.length && t[r].kind === "add"; ) b.push(t[r++]);
    const w = Math.max(m.length, b.length);
    for (let C = 0; C < w; C++)
      n.push({ left: m[C] ?? null, right: b[C] ?? null });
  }
  return n;
}
function dt({ run: t, diff: n, onRefresh: r, onCommentsSent: f }) {
  const [m, b] = d(""), [w, C] = d("unified"), [N, y] = d([]), [h, S] = d(null), [v, R] = d(""), [s, $] = d(""), [k, P] = d(""), [I, A] = d(null), [D, c] = d(!1), x = n?.files ?? [];
  V(() => {
    x.length > 0 && !x.some((i) => i.path === m) && b(x[0].path);
  }, [x, m]);
  const p = x.find((i) => i.path === m) ?? x[0] ?? null, q = le(() => rt(p?.patch ?? ""), [p?.patch]), j = le(() => ot(q), [q]), z = () => {
    !h || !v.trim() || (y((i) => [
      ...i,
      {
        id: `${h.path}:${h.side}:${h.line}:${Date.now()}`,
        path: h.path,
        line: h.line,
        side: h.side,
        body: v.trim()
      }
    ]), R(""), S(null));
  }, H = async () => {
    if (!(N.length === 0 && !s.trim())) {
      c(!0);
      try {
        await M.sendMessage(t.id, s.trim(), N), y([]), $(""), L("Review feedback sent", { description: `Sent to ${t.title}` }), f();
      } catch (i) {
        L("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, u = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), H());
  }, o = async () => {
    if (k.trim()) {
      c(!0);
      try {
        const i = await M.commit(t.id, k.trim());
        P(""), L("Committed changes", { description: `Commit ${i.sha}` }), r();
      } catch (i) {
        L("Commit failed", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, B = async () => {
    c(!0);
    try {
      const i = await M.mergeWorktree(t.id);
      L("Worktree merged", { description: `Merged ${i.branch}` }), r();
    } catch (i) {
      L("Merge failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  }, g = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      c(!0);
      try {
        await M.discardWorktree(t.id), L("Worktree discarded", { description: t.branch }), r();
      } catch (i) {
        L("Discard failed", { description: String(i), type: "error" });
      } finally {
        c(!1);
      }
    }
  }, J = async () => {
    c(!0);
    try {
      const i = await M.openshipReview(t.id);
      A({ kind: "Self-Review", data: i }), L("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || t.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      L("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  }, Z = async () => {
    c(!0);
    try {
      const i = await M.openshipDraftPr(t.id, t.title);
      A({ kind: "Draft PR", data: i }), L("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      L("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          x.length,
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
            className: `ac-btn ac-btn-xs ${w === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => C("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${w === "split" ? "ac-btn-active" : ""}`,
            onClick: () => C("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
      ] })
    ] }),
    x.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${w === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: x.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${p?.path === i.path ? "is-selected" : ""}`,
          onClick: () => b(i.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": p?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: p?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        w === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: q.map((i, F) => {
          const W = i.newLine ?? i.oldLine, Q = i.kind === "del" ? "old" : "new", te = N.filter(
            (U) => U.path === p?.path && U.line === W && U.side === Q
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && p && W && S({ path: p.path, line: W, side: Q });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            te.map((U) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: U.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => y((l) => l.filter((K) => K.id !== U.id)),
                  children: "Remove"
                }
              )
            ] }, U.id)),
            h && p && h.path === p.path && h.line === W && h.side === Q && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${p.path}:${W}...`,
                  value: v,
                  autoFocus: !0,
                  onChange: (U) => R(U.target.value),
                  onKeyDown: (U) => {
                    U.key === "Enter" ? (U.preventDefault(), z()) : U.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: z, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, F);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: j.map((i, F) => {
          const W = i.left?.oldLine ?? null, Q = i.right?.newLine ?? null, te = N.filter(
            (l) => l.path === p?.path && (l.side === "old" && W !== null && l.line === W || l.side === "new" && Q !== null && l.line === Q)
          ), U = !!(h && p && h.path === p.path) && (h?.side === "old" && W !== null && h.line === W || h?.side === "new" && Q !== null && h.line === Q);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
                  onClick: () => {
                    i.left && i.left.kind !== "hunk" && p && i.left.oldLine && S({ path: p.path, line: i.left.oldLine, side: "old" });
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
                    i.right && i.right.kind !== "hunk" && p && i.right.newLine && S({ path: p.path, line: i.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            te.map((l) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                l.side,
                ":",
                l.line,
                "] ",
                l.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => y((K) => K.filter((X) => X.id !== l.id)),
                  children: "Remove"
                }
              )
            ] }, l.id)),
            U && h && p && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${p.path}:${h.line} (${h.side})...`,
                  value: v,
                  autoFocus: !0,
                  onChange: (l) => R(l.target.value),
                  onKeyDown: (l) => {
                    l.key === "Enter" ? (l.preventDefault(), z()) : l.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: z, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, F);
        }) })
      ] })
    ] }),
    I && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          I.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(I.data, null, 2) })
    ] }),
    (N.length > 0 || x.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (N.length > 0 || x.length > 0) && /* @__PURE__ */ a(ie, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: N.length > 0 ? `${N.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: s,
              onChange: (i) => $(i.target.value),
              onKeyDown: u
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: D || N.length === 0 && !s.trim(),
              onClick: () => {
                H();
              },
              children: [
                "Send Review (",
                N.length,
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
              value: k,
              onChange: (i) => P(i.target.value),
              onKeyDown: (i) => {
                i.key === "Enter" && k.trim() && !D && (i.preventDefault(), o());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: D || !k.trim(),
              onClick: () => {
                o();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(ie, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: D, onClick: () => {
            B();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: D, onClick: () => {
            g();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: D, onClick: () => {
          J();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: D, onClick: () => {
          Z();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function be(t) {
  const [n, r] = d(null), [f, m] = d([]), [b, w] = d(null), [C, N] = d([]), y = Le(async () => {
    if (t)
      try {
        const [h, S, v] = await Promise.all([
          M.getRun(t),
          M.diff(t),
          M.checkpoints(t)
        ]);
        r(h.run), m(h.events), w(S), N(v.checkpoints);
      } catch {
      }
  }, [t]);
  return V(() => {
    if (!t) {
      r(null), m([]), w(null), N([]);
      return;
    }
    y();
    let h = !1, S = null, v = null;
    const R = () => {
      v === null && (v = setTimeout(() => {
        v = null, h || y();
      }, 150));
    };
    return M.openRunSocket(t, 0).then((s) => {
      if (h) {
        s.close();
        return;
      }
      S = s, s.addEventListener("message", ($) => {
        try {
          const k = JSON.parse(String($.data));
          m((P) => P.some((I) => I.seq === k.seq) ? P : [...P, k]), (k.type === "run.completed" || k.type === "run.failed" || k.type === "run.interrupted" || k.type === "run.retried" || k.type === "diff.updated") && R();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      h = !0, v !== null && clearTimeout(v), S?.close();
    };
  }, [y, t]), { run: n, events: f, diff: b, checkpoints: C, refresh: y };
}
function ht() {
  const t = ae("code:workspaces", (l) => M.workspaces(l), { intervalMs: 2e4 }), n = ae("code:runs", (l) => M.runs(void 0, l), { intervalMs: 15e3 }), r = ae("code:engines", (l) => M.engines(l), { intervalMs: 6e4 }), f = ae("code:health", (l) => M.health(l), { intervalMs: 2e4 }), m = ae("code:approvals", (l) => M.approvals(void 0, l), { intervalMs: 15e3 }), b = t.data?.workspaces ?? [], w = t.data?.allow_web_add ?? !1, C = n.data?.runs ?? [], N = r.data?.engines ?? [], y = m.data?.approvals ?? [], h = y.filter((l) => l.status === "pending").length + C.filter((l) => l.mode === "plan" && l.status === "completed" || l.status === "failed").length, S = f.data?.terminal_enabled ?? !1, [v, R] = d(""), [s, $] = d(""), [k, P] = d(0), [I, A] = d(""), [D, c] = d("diff"), [x, p] = d("thread"), [q, j] = d(null), [z, H] = d(!0), [u, o] = d(!1), B = se({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: m.refresh
  });
  B.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: m.refresh
  }, V(() => {
    let l = !1, K = null;
    const X = {}, ee = (G) => {
      X[G] || (X[G] = setTimeout(() => {
        delete X[G], l || B.current[G]();
      }, 250));
    };
    return M.openGlobalSocket().then((G) => {
      if (l) {
        G.close();
        return;
      }
      K = G, G.addEventListener("message", (Se) => {
        try {
          const Y = JSON.parse(String(Se.data));
          if (Y.type === "approval.requested") {
            const E = String(Y.payload.tool_name || "tool");
            L("Approval required", { description: `${E} requested in task ${Y.run_id}` }), $e.push({
              title: `Approval needed: ${E}`,
              type: "warning",
              category: "code-approval"
            }), ee("approvals");
          } else if (Y.type === "approval.resolved")
            ee("approvals");
          else if (Y.type === "ui.control") {
            const E = Y.payload;
            if (typeof E.run_id == "string" && E.run_id && (R(E.run_id), o(!0), p("thread")), E.clear_split === !0 ? A("") : typeof E.split_run_id == "string" && E.split_run_id && A(E.split_run_id), (E.tab === "diff" || E.tab === "inbox" || E.tab === "terminal") && (c(E.tab), o(!0), (E.tab === "diff" || E.tab === "inbox") && p(E.tab)), E.open_new_run === !0) {
              const pe = typeof E.workspace_id == "string" && E.workspace_id ? E.workspace_id : "";
              R(""), o(!1), pe && $(pe), p("thread");
            }
            (E.refresh === !0 || E.run_id || E.split_run_id) && (ee("workspaces"), ee("runs"), ee("approvals"));
          } else (Y.type.startsWith("run.") || Y.type === "diff.updated") && ee("runs");
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      l = !0, Object.values(X).forEach((G) => {
        G && clearTimeout(G);
      }), K?.close();
    };
  }, []), V(() => {
    const l = () => {
      R(""), A(""), o(!1), p("thread");
    }, K = () => {
      c("inbox"), o(!0), p("inbox");
    };
    return window.addEventListener("aiui-code:new-run", l), window.addEventListener("aiui-code:open-inbox", K), () => {
      window.removeEventListener("aiui-code:new-run", l), window.removeEventListener("aiui-code:open-inbox", K);
    };
  }, []);
  const g = be(v), J = be(I), Z = (l, K) => {
    K && v && l !== v ? A((X) => X === l ? "" : l) : (R(l), o(!0), I === l && A("")), p("thread");
  }, i = async (l) => {
    await M.deleteRun(l), v === l && (R(""), o(!1)), I === l && A(""), await n.refresh();
  }, F = async (l) => {
    const K = await M.createRun(l);
    await n.refresh(), R(K.id), o(!0), p("thread");
  }, W = async (l) => {
    await M.addWorkspace(l), await t.refresh();
  }, Q = async (l) => {
    await M.removeWorkspace(l), await t.refresh();
  }, te = (l) => {
    R(""), A(""), o(!1), P((K) => K + 1), l && $(l), p("thread");
  }, U = [
    "ac-shell",
    `ac-mobile-${x}`,
    z ? "" : "ac-sidebar-collapsed",
    u ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: U, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((l) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${x === l ? "is-active" : ""}`,
        onClick: () => {
          p(l), (l === "diff" || l === "inbox") && (c(l), o(!0));
        },
        children: l === "runs" ? "Tasks" : l === "thread" ? "Chat" : l === "inbox" && h > 0 ? `Inbox (${h})` : l[0].toUpperCase() + l.slice(1)
      },
      l
    )) }),
    z && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      ct,
      {
        workspaces: b,
        runs: C,
        allowWebAdd: w,
        activeRunId: v,
        splitRunId: I,
        pendingApprovals: h,
        onSelectRun: Z,
        onDeleteRun: i,
        onNewRun: te,
        onAddWorkspace: W,
        onRemoveWorkspace: Q,
        onOpenInbox: () => {
          c("inbox"), o(!0), p("inbox");
        },
        onOpenTerminal: () => {
          c("terminal"), o(!0), p("diff");
        },
        onToggleCollapse: () => H(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${I ? "is-split" : ""}`, children: [
      g.run ? /* @__PURE__ */ e(
        fe,
        {
          run: g.run,
          events: g.events,
          checkpoints: g.checkpoints,
          sidebarOpen: z,
          onToggleSidebar: () => H((l) => !l),
          inspectorOpen: u,
          onToggleInspector: () => o((l) => !l),
          onRefresh: () => {
            g.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            c("diff"), o(!0), p("diff");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !z && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => H(!0),
                children: /* @__PURE__ */ e(he, { size: 15 })
              }
            ),
            /* @__PURE__ */ e("span", { className: "ac-session-label", children: "New session" })
          ] }),
          /* @__PURE__ */ e("div", { className: "ac-canvas-bar-right", children: h > 0 && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-attention",
              onClick: () => {
                c("inbox"), o(!0);
              },
              children: [
                /* @__PURE__ */ e(oe, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox (",
                  h,
                  ")"
                ] })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ e(
          Ze,
          {
            workspaces: b,
            engines: N,
            defaultWorkspaceId: s || b[0]?.id,
            onCreate: F
          },
          k
        )
      ] }),
      I && J.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            J.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => A(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          fe,
          {
            run: J.run,
            events: J.events,
            checkpoints: J.checkpoints,
            onRefresh: () => {
              J.refresh(), n.refresh();
            }
          }
        )
      ] })
    ] }),
    u && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": D === "diff",
              className: `ac-tab ${D === "diff" ? "is-active" : ""}`,
              onClick: () => c("diff"),
              children: [
                /* @__PURE__ */ e(Ce, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  g.run ? ` (${g.run.changed_files})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": D === "inbox",
              className: `ac-tab ${D === "inbox" ? "is-active" : ""}`,
              onClick: () => c("inbox"),
              children: [
                /* @__PURE__ */ e(oe, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox",
                  h > 0 ? ` (${h})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": D === "terminal",
              className: `ac-tab ${D === "terminal" ? "is-active" : ""}`,
              onClick: () => c("terminal"),
              children: [
                /* @__PURE__ */ e(ke, { size: 13 }),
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
            onClick: () => o(!1),
            children: /* @__PURE__ */ e(de, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        D === "diff" && g.run && /* @__PURE__ */ e(
          dt,
          {
            run: g.run,
            diff: g.diff,
            onRefresh: () => {
              g.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              g.refresh(), n.refresh();
            }
          }
        ),
        D === "diff" && !g.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        D === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: y,
            runs: C,
            onRefresh: () => {
              m.refresh(), n.refresh(), g.refresh();
            },
            onSelectRun: (l) => Z(l, !1)
          }
        ),
        D === "terminal" && /* @__PURE__ */ e(
          it,
          {
            workspaceId: g.run?.workspace_id ?? b[0]?.id ?? "",
            terminalEnabled: S,
            events: g.events
          }
        )
      ] })
    ] }),
    q !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: b,
        engines: N,
        defaultWorkspaceId: q || b[0]?.id,
        onClose: () => j(null),
        onCreate: F
      }
    )
  ] });
}
const ge = "aiui-code-plugin-styles";
function pt() {
  if (typeof document > "u" || document.getElementById(ge)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (f) => f.href === t
  )) return;
  const r = document.createElement("link");
  r.id = ge, r.rel = "stylesheet", r.href = t, document.head.appendChild(r);
}
pt();
Me(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Pe
);
Re("code", ht);
ve({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
ve({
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
