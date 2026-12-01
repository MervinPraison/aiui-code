import Y, { openWebSocket as se, fetchJson as F, notify as _, Markdown as be, useThemeMode as Re, useLiveData as ie, notifications as Me, registerLayout as Ie, registerPage as _e, registerCommand as ke } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as te } from "react/jsx-runtime";
import { createContext as Te, useContext as De, useState as p, useEffect as V, useMemo as ce, useRef as X, useCallback as ee } from "react";
const we = Te(null);
function Le() {
  return De(we);
}
function Pe({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(we.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const D = "/api/plugins/code", T = {
  health: (t) => F(`${D}/health`, { signal: t }),
  engines: (t) => F(`${D}/engines`, { signal: t }),
  workspaces: (t) => F(`${D}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => F(`${D}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => F(`${D}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", l) => F(
    `${D}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: l }
  ),
  runs: (t, n) => {
    const l = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return F(`${D}/runs${l}`, { signal: n });
  },
  getRun: (t, n) => F(`${D}/runs/${encodeURIComponent(t)}`, { signal: n }),
  deleteRun: (t) => F(`${D}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => F(`${D}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => F(`${D}/runs`, { method: "POST", body: t }),
  sendMessage: (t, n, l = [], d) => F(`${D}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: d ? { text: n, line_comments: l, mode: d } : { text: n, line_comments: l }
  }),
  steer: (t, n) => F(`${D}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  interrupt: (t) => F(`${D}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => F(`${D}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => F(`${D}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => F(
    `${D}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => F(
    `${D}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => F(`${D}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, l = "") => F(`${D}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: l }
  }),
  checkpoints: (t, n) => F(`${D}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => F(
    `${D}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const l = t ? `?status=${encodeURIComponent(t)}` : "";
    return F(`${D}/approvals${l}`, { signal: n });
  },
  resolveApproval: (t, n, l = "once", d = "") => F(`${D}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: l, feedback: d }
  }),
  openRunSocket: (t, n = 0) => se(`${D}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => se(`${D}/ws/events`),
  openPtySocket: (t) => se(`${D}/ws/pty/${encodeURIComponent(t)}`)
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
function oe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function le({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function Ce({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Ae({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function de({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function he({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function xe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function pe({ size: t, ...n }) {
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
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function Se({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function re({ size: t, ...n }) {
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
function $e({ size: t, ...n }) {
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
function He({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...O(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...O(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: l, onSelectRun: d }) {
  const [u, v] = p({}), [b, y] = p(""), w = t.filter((c) => c.status === "pending"), S = n.filter((c) => c.mode === "plan" && c.status === "completed"), h = n.filter((c) => c.status === "failed"), R = w.length + S.length + h.length, m = async (c, C, M = "once") => {
    y(c);
    try {
      await T.resolveApproval(c, C, M, u[c] || ""), _(C ? "Action approved" : "Action denied", {
        description: M === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), l();
    } catch (N) {
      _("Approval update failed", { description: String(N), type: "error" });
    } finally {
      y("");
    }
  }, o = async (c) => {
    y(c);
    try {
      await T.sendMessage(c, "Plan approved — implement the approved plan now.", [], "safe"), _("Plan approved", { description: "Switched run to safe execution mode" }), l(), d(c);
    } catch (C) {
      _("Failed to start plan execution", { description: String(C), type: "error" });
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
    t.length === 0 && S.length === 0 && h.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      S.map((c) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          c.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(c.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: b === c.id,
            onClick: () => {
              o(c.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${c.id}`)),
      h.map((c) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            c.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(c.id), children: "Inspect run" })
        ] }),
        c.error && /* @__PURE__ */ e("p", { className: "ac-error", children: c.error })
      ] }, `failed-${c.id}`)),
      t.map((c) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${c.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: c.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(c.run_id), children: "Open run" })
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(c.arguments, null, 2) }),
        c.diff_preview && /* @__PURE__ */ e("pre", { className: "ac-pre", children: c.diff_preview }),
        c.status === "pending" && /* @__PURE__ */ a("div", { className: "ac-approval-actions", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input",
              placeholder: "Optional steering note on deny…",
              value: u[c.id] || "",
              onChange: (C) => v((M) => ({ ...M, [c.id]: C.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: b === c.id,
                onClick: () => {
                  m(c.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            c.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: b === c.id,
                onClick: () => {
                  m(c.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: b === c.id,
                onClick: () => {
                  m(c.id, !1, "once");
                },
                children: "Deny"
              }
            )
          ] })
        ] })
      ] }, c.id))
    ] })
  ] });
}
function Ge({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: l,
  onClose: d,
  onCreate: u
}) {
  const [v, b] = p(l || t[0]?.id || ""), [y, w] = p(n.find((s) => s.available)?.id || "praisonai"), [S, h] = p(""), [R, m] = p("safe"), [o, c] = p(!0), [C, M] = p(""), [N, A] = p([]), [E, I] = p(""), [x, L] = p(!1), [g, K] = p("");
  V(() => {
    if (!v) {
      A([]);
      return;
    }
    const s = new AbortController();
    return T.workspaceFiles(v, ".", s.signal).then((k) => A(k.files.slice(0, 60))).catch(() => A([])), () => s.abort();
  }, [v]);
  const G = E.trim() ? N.filter((s) => s.path.toLowerCase().includes(E.trim().toLowerCase())).slice(0, 8) : N.slice(0, 8), W = (s) => {
    const k = `@${s}`;
    M((f) => f.includes(k) ? f : f ? `${f}
${k} ` : `${k} `);
  }, j = async (s) => {
    if (s.preventDefault(), !(!v || !C.trim())) {
      L(!0), K("");
      try {
        await u({ workspace_id: v, prompt: C.trim(), engine: y, model: S.trim(), mode: R, worktree: o }), d();
      } catch (k) {
        K(k instanceof Error ? k.message : String(k));
      } finally {
        L(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (s) => {
    j(s);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: d, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: v, onChange: (s) => b(s.target.value), children: t.map((s) => /* @__PURE__ */ a("option", { value: s.id, children: [
        s.name,
        " (",
        s.path,
        ")"
      ] }, s.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: y, onChange: (s) => w(s.target.value), children: n.map((s) => /* @__PURE__ */ a("option", { value: s.id, children: [
          s.label,
          " ",
          s.available ? "" : "(not installed)"
        ] }, s.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: R, onChange: (s) => m(s.target.value), children: [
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
          value: S,
          onChange: (s) => h(s.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: o, onChange: (s) => c(s.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    N.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: E,
          onChange: (s) => I(s.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: G.map((s) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => W(s.path),
          children: [
            "@",
            s.path,
            s.is_dir ? "/" : ""
          ]
        },
        s.path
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
          value: C,
          onChange: (s) => M(s.target.value)
        }
      )
    ] }),
    g && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: g }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: d, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: x || !C.trim(), children: x ? "Starting…" : "Start Run" })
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
    icon: $e,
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
  const [u, v] = p(l || t[0]?.id || ""), [b, y] = p(n.find((i) => i.available)?.id || "praisonai"), [w, S] = p("safe"), [h, R] = p(!0), [m, o] = p(""), [c, C] = p(!1), [M, N] = p(!1), [A, E] = p([]), [I, x] = p(""), [L, g] = p(""), [K, G] = p(!1), [W, j] = p("");
  V(() => {
    l && v(l);
  }, [l]), V(() => {
    !u && t.length > 0 && v(t[0].id);
  }, [u, t]), V(() => {
    if (!u) {
      E([]);
      return;
    }
    const i = new AbortController();
    return T.workspaceFiles(u, ".", i.signal).then((J) => E(J.files.slice(0, 60))).catch(() => E([])), () => i.abort();
  }, [u]);
  const s = I.trim() ? A.filter((i) => i.path.toLowerCase().includes(I.trim().toLowerCase())).slice(0, 12) : A.slice(0, 12), k = (i) => {
    const J = `@${i}`;
    g((B) => B.includes(J) ? B : B ? `${B}
${J} ` : `${J} `);
  }, f = async () => {
    if (!(!u || !L.trim() || K)) {
      G(!0), j("");
      try {
        await d({
          workspace_id: u,
          prompt: L.trim(),
          engine: b,
          model: m.trim(),
          mode: w,
          worktree: h
        }), g("");
      } catch (i) {
        j(i instanceof Error ? i.message : String(i));
      } finally {
        G(!1);
      }
    }
  }, Q = (i) => {
    i.preventDefault(), f();
  }, $ = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), f());
  }, z = t.find((i) => i.id === u);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e(Ce, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: u,
            onChange: (i) => v(i.target.value),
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
            /* @__PURE__ */ e("input", { type: "checkbox", checked: h, onChange: (i) => R(i.target.checked) }),
            /* @__PURE__ */ e(xe, { size: 13 }),
            /* @__PURE__ */ e("span", { children: h ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: Q, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: z ? `Plan, build, or fix in ${z.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: L,
          onChange: (i) => g(i.target.value),
          onKeyDown: $,
          disabled: t.length === 0
        }
      ),
      M && A.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: I,
            onChange: (i) => x(i.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: s.map((i) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => k(i.path),
            children: [
              "@",
              i.path
            ]
          },
          i.path
        )) })
      ] }),
      c && /* @__PURE__ */ e("div", { className: "ac-advanced-row", children: /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
        /* @__PURE__ */ e("span", { children: "Model" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
            value: m,
            onChange: (i) => o(i.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          A.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${M ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => N((i) => !i),
              children: /* @__PURE__ */ e(oe, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: b,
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
              value: w,
              onChange: (i) => S(i.target.value),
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
              className: `ac-ghost-btn ${c ? "is-active" : ""}`,
              onClick: () => C((i) => !i),
              "aria-label": "Model override",
              title: "Custom model",
              children: [
                /* @__PURE__ */ e(qe, { size: 13 }),
                /* @__PURE__ */ e("span", { children: m.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": K ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: K || !u || !L.trim(),
            children: /* @__PURE__ */ e(Se, { size: 16 })
          }
        )
      ] }),
      W && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: W })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Qe.map((i) => {
      const J = i.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            S(i.mode), g(i.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(J, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: i.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: i.subtitle })
            ] }),
            /* @__PURE__ */ e(Oe, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        i.id
      );
    }) })
  ] }) });
}
function Xe({
  run: t,
  events: n,
  diff: l,
  checkpoints: d,
  pendingApprovals: u,
  terminalEnabled: v,
  onOpenDiff: b,
  onOpenTerminal: y,
  onOpenInbox: w,
  onDismiss: S
}) {
  const h = ce(() => n.filter((N) => N.type === "message.user").map((N) => ({
    seq: N.seq,
    text: String(N.payload.text || "").trim().replace(/\s+/g, " ")
  })).filter((N) => N.text.length > 0), [n]), R = (t.branch || "main").replace(/^praisonai\//, ""), m = l?.files ?? [], o = l?.additions ?? t.additions ?? 0, c = l?.deletions ?? t.deletions ?? 0, C = l ? m.length : t.changed_files, M = (N) => {
    document.getElementById(`turn-${N}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return /* @__PURE__ */ a("aside", { className: "ac-overview-card", "data-testid": "run-overview-card", "aria-label": "Task outline and overview", children: [
    /* @__PURE__ */ a("div", { className: "ac-overview-head", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Changes" }),
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          className: "ac-overview-close",
          "aria-label": "Hide outline card",
          title: "Hide outline",
          onClick: S,
          children: /* @__PURE__ */ e(re, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-change-row", onClick: b, title: "Open full diff review", children: [
      /* @__PURE__ */ e(xe, { size: 13, className: "ac-overview-ico" }),
      /* @__PURE__ */ a("span", { className: "ac-overview-branch", children: [
        t.workspace_name,
        " · ",
        R
      ] }),
      o > 0 || c > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          o
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          c
        ] })
      ] }) : /* @__PURE__ */ e("span", { className: "ac-overview-muted", children: C > 0 ? `${C}f` : "Clean" })
    ] }),
    m.length > 0 && /* @__PURE__ */ a("div", { className: "ac-overview-files", children: [
      m.slice(0, 4).map((N) => /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-file", onClick: b, title: N.path, children: [
        /* @__PURE__ */ e("span", { className: "ac-overview-file-name", children: N.path.split("/").pop() || N.path }),
        /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
          N.additions > 0 && /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            N.additions
          ] }),
          N.deletions > 0 && /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            N.deletions
          ] })
        ] })
      ] }, N.path)),
      m.length > 4 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-more", onClick: b, children: [
        "View all ",
        m.length,
        " files"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
    /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Outline" }),
      /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: b, children: [
        /* @__PURE__ */ e(he, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Review changes" }),
        C > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: C })
      ] }),
      v && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: y, children: [
        /* @__PURE__ */ e(de, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Terminal" })
      ] }),
      u > 0 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action is-attention", onClick: w, children: [
        /* @__PURE__ */ e(le, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Inbox" }),
        /* @__PURE__ */ e("span", { className: "ac-overview-count", children: u })
      ] })
    ] }),
    h.length > 0 && /* @__PURE__ */ a(te, { children: [
      /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
      /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
        /* @__PURE__ */ a("span", { className: "ac-overview-heading", children: [
          "Turns (",
          h.length,
          ")"
        ] }),
        /* @__PURE__ */ e("div", { className: "ac-overview-turns", children: h.slice(-6).map((N) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-overview-turn",
            title: N.text,
            onClick: () => M(N.seq),
            children: [
              /* @__PURE__ */ e("span", { className: "ac-overview-bullet", "aria-hidden": "true" }),
              /* @__PURE__ */ e("span", { className: "ac-overview-turn-text", children: N.text })
            ]
          },
          N.seq
        )) })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-overview-foot", children: [
      /* @__PURE__ */ e("span", { children: t.engine }),
      /* @__PURE__ */ e("span", { children: "·" }),
      /* @__PURE__ */ e("span", { children: t.status }),
      d.length > 0 && /* @__PURE__ */ a(te, { children: [
        /* @__PURE__ */ e("span", { children: "·" }),
        /* @__PURE__ */ a("span", { children: [
          d.length,
          " cp"
        ] })
      ] })
    ] })
  ] });
}
const Ye = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function et(t) {
  const n = String(t.payload.tool || "action"), l = t.payload.arguments ?? {}, d = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const u = String(l.rel_dir || ".");
      return { title: `Listed files in ${u === "." || !u ? "workspace root" : u}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(l.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(l.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(l.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(l.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: d || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function ve({
  run: t,
  events: n,
  diff: l = null,
  checkpoints: d,
  pendingApprovals: u = 0,
  terminalEnabled: v = !1,
  onRefresh: b,
  onOpenDiff: y,
  onOpenTerminal: w,
  onOpenInbox: S,
  sidebarOpen: h = !0,
  onToggleSidebar: R,
  inspectorOpen: m,
  onToggleInspector: o
}) {
  const [c, C] = p(""), [M, N] = p(!1), [A, E] = p(!1), I = X(null), x = ce(() => {
    let s = -1;
    for (let f = n.length - 1; f >= 0; f--)
      if (n[f].type === "message.completed") {
        s = f;
        break;
      }
    const k = [];
    for (let f = s + 1; f < n.length; f++)
      n[f].type === "message.delta" && k.push(String(n[f].payload.text || ""));
    return k.join("");
  }, [n]);
  V(() => {
    I.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, x]);
  const L = async (s) => {
    if (s.preventDefault(), !!c.trim()) {
      N(!0);
      try {
        t.status === "running" ? (await T.steer(t.id, c.trim()), _("Steering queued", { description: t.title })) : await T.sendMessage(t.id, c.trim()), C(""), b();
      } catch (k) {
        _("Failed to send", { description: String(k), type: "error" });
      } finally {
        N(!1);
      }
    }
  }, g = async () => {
    N(!0);
    try {
      await T.retryRun(t.id), _("Retrying task", { description: t.title }), b();
    } catch (s) {
      _("Retry failed", { description: String(s), type: "error" });
    } finally {
      N(!1);
    }
  }, K = async () => {
    N(!0);
    try {
      await T.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), _("Plan approved", { description: "Switched task to safe execution mode" }), b();
    } catch (s) {
      _("Execution failed to start", { description: String(s), type: "error" });
    } finally {
      N(!1);
    }
  }, G = async () => {
    const s = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(s), _("CLI attach command copied", { description: s });
    } catch {
      _("CLI attach command", { description: s });
    }
  }, W = async () => {
    try {
      await T.interrupt(t.id), b();
    } catch (s) {
      _("Interrupt failed", { description: String(s), type: "error" });
    }
  }, j = async (s) => {
    if (window.confirm(`Restore files to checkpoint ${s}?`))
      try {
        await T.restoreCheckpoint(t.id, s), _("Checkpoint restored", { description: s }), b();
      } catch (k) {
        _("Restore failed", { description: String(k), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !h && R && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: R,
            children: /* @__PURE__ */ e(pe, { size: 15 })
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
            disabled: M,
            onClick: () => {
              g();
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
              G();
            },
            children: [
              /* @__PURE__ */ e(Ue, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        y && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: y, children: [
          /* @__PURE__ */ e(he, { size: 13 }),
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
          W();
        }, children: [
          /* @__PURE__ */ e(je, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        o && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${m ? "is-active" : ""}`,
            "aria-label": m ? "Hide inspector panel" : "Show inspector panel",
            title: m ? "Hide inspector" : "Show inspector",
            onClick: o,
            children: /* @__PURE__ */ e(Ee, { size: 15 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-thread-stage", children: [
      /* @__PURE__ */ e("div", { className: "ac-events-scroll", children: /* @__PURE__ */ a("div", { className: "ac-events-inner", children: [
        /* @__PURE__ */ a("div", { className: "ac-run-subbar", children: [
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: t.engine }),
          t.branch && /* @__PURE__ */ e("span", { className: "ac-sub-tag ac-mono", children: t.branch.replace(/^praisonai\//, "") }),
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: Ye[t.mode] ?? t.mode }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
          d.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: d.slice(0, 3).map((s) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-undo-pill",
              title: `Restore ${s.message || s.id}`,
              onClick: () => {
                j(s.id);
              },
              children: [
                "Undo ",
                s.id.slice(0, 7)
              ]
            },
            s.id
          )) })
        ] }),
        n.map((s) => {
          if (s.type === "message.user")
            return /* @__PURE__ */ e("div", { id: `turn-${s.seq}`, className: "ac-prose-user", children: /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(s.payload.text || "") }) }, s.seq);
          if (s.type === "message.completed")
            return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(be, { children: String(s.payload.text || "") }) }, s.seq);
          if (s.type === "step.thinking")
            return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
              /* @__PURE__ */ e("span", { children: String(s.payload.text || "Working…") })
            ] }, s.seq);
          if (s.type === "tool.call" || s.type === "tool.result") {
            const k = et(s);
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e($e, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: k.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: k.title })
              ] }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: JSON.stringify(s.payload, null, 2) })
            ] }, s.seq);
          }
          return s.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
            "Live guidance queued: ",
            String(s.payload.instruction || "")
          ] }, s.seq) : s.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("strong", { children: "Task could not complete" }),
              /* @__PURE__ */ e("p", { children: String(s.payload.error || "Unknown error") })
            ] }),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: M,
                onClick: () => {
                  g();
                },
                children: "Retry Task"
              }
            )
          ] }, s.seq) : null;
        }),
        t.status === "running" && !x && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        x && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(be, { children: x }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: M,
              onClick: () => {
                K();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: I })
      ] }) }),
      !m && !A && y && /* @__PURE__ */ e(
        Xe,
        {
          run: t,
          events: n,
          diff: l,
          checkpoints: d,
          pendingApprovals: u,
          terminalEnabled: v,
          onOpenDiff: y,
          onOpenTerminal: w ?? y,
          onOpenInbox: S ?? y,
          onDismiss: () => E(!0)
        }
      )
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-thread-composer-wrap", children: /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (s) => {
      L(s);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-thread-input",
          placeholder: t.status === "running" ? "Guide this agent mid-flight…" : "Ask anything, follow up, or request a change…",
          value: c,
          onChange: (s) => C(s.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "submit",
          className: "ac-send-circle",
          "aria-label": t.status === "running" ? "Guide" : "Send",
          title: t.status === "running" ? "Send guidance" : "Send follow-up",
          disabled: M || !c.trim(),
          children: /* @__PURE__ */ e(Se, { size: 15 })
        }
      )
    ] }) })
  ] });
}
const ge = Y.SDK_FEATURES?.includes("ws-hook") && typeof Y.useWebSocket == "function" ? Y.useWebSocket : null;
function ue(t, n = {}) {
  if (ge)
    return ge(t, n);
  const [l, d] = p("closed"), [u, v] = p(0), b = X(null), y = X(n);
  y.current = n;
  const w = (n.enabled ?? !0) && !!t;
  V(() => {
    if (!w || !t) {
      d("closed");
      return;
    }
    let m = !1;
    return d("connecting"), se(t, y.current.protocols).then((o) => {
      if (m) {
        o.close();
        return;
      }
      b.current = o;
      const c = () => {
        m || (d("open"), y.current.onOpen?.(o));
      };
      o.addEventListener("open", c), o.addEventListener("message", (C) => {
        if (!m && (y.current.onMessage?.(C), y.current.onJson))
          try {
            y.current.onJson(JSON.parse(String(C.data)));
          } catch {
          }
      }), o.addEventListener("close", (C) => {
        b.current === o && (b.current = null), m || (d("closed"), y.current.onClose?.(C));
      }), o.readyState === 1 && c();
    }).catch(() => {
      m || d("closed");
    }), () => {
      m = !0, b.current?.close(), b.current = null;
    };
  }, [w, t, u]);
  const S = ee((m) => !b.current || b.current.readyState !== 1 ? !1 : (b.current.send(m), !0), []), h = ee((m) => S(JSON.stringify(m)), [S]), R = ee(() => v((m) => m + 1), []);
  return { status: l, connected: l === "open", send: S, sendJson: h, reconnect: R };
}
const tt = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, at = /\x1b\[[0-?]*[ -/]*[@-~]/g, nt = /\x1b[@-Z\\-_]/g;
function it(t) {
  return t.replace(tt, "").replace(at, "").replace(nt, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function st({ workspaceId: t, terminalEnabled: n, events: l }) {
  const [d, u] = p(""), [v, b] = p(""), y = X(null);
  V(() => {
    u("");
  }, [n, t]);
  const { connected: w, sendJson: S } = ue(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (o) => {
        const c = it(String(o.data));
        c && u((C) => (C + c).slice(-2e4));
      }
    }
  );
  V(() => {
    y.current && (y.current.scrollTop = y.current.scrollHeight);
  }, [d]);
  const h = (o) => {
    o.preventDefault(), w && (S({ type: "input", data: `${v}
` }), b(""));
  }, R = () => {
    w && S({ type: "input", data: "" });
  }, m = l.filter((o) => o.type === "tool.call" || o.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(te, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !w,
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
              onClick: () => u(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? w ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(te, { children: [
      /* @__PURE__ */ e("pre", { ref: y, className: "ac-term-output", children: d || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: h, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: v,
            onChange: (o) => b(o.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !w, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: m.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : m.map((o) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      o.type,
      "] ",
      JSON.stringify(o.payload, null, 2)
    ] }, o.seq)) })
  ] });
}
function ct(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const l = Math.floor(n / 60);
  if (l < 60) return `${l}m`;
  const d = Math.floor(l / 60);
  if (d < 24) return `${d}h`;
  const u = Math.floor(d / 24);
  return u < 30 ? `${u}d` : `${Math.floor(u / 30)}mo`;
}
function lt({
  workspaces: t,
  runs: n,
  allowWebAdd: l,
  activeRunId: d,
  splitRunId: u,
  pendingApprovals: v,
  onSelectRun: b,
  onDeleteRun: y,
  onNewRun: w,
  onAddWorkspace: S,
  onRemoveWorkspace: h,
  onOpenInbox: R,
  onOpenTerminal: m,
  onToggleCollapse: o
}) {
  const c = Le(), [C, M] = p(!1), [N, A] = p(""), [E, I] = p(""), [x, L] = p(!1), [g, K] = p(""), W = Re() === "dark", j = () => {
    Y.SDK_FEATURES?.includes("theme-control") && typeof Y.toggleThemeMode == "function" ? Y.toggleThemeMode() : c?.toggleColorMode();
  }, s = async () => {
    if (N.trim()) {
      K("");
      try {
        await S(N.trim()), A(""), M(!1);
      } catch (f) {
        K(f instanceof Error ? f.message : String(f));
      }
    }
  }, k = E.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => w(t[0]?.id),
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
              c ? c.openPalette() : L((f) => !f);
            },
            children: /* @__PURE__ */ e(fe, { size: 15 })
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
            children: /* @__PURE__ */ e(pe, { size: 15 })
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
          onClick: () => w(t[0]?.id),
          disabled: t.length === 0,
          children: [
            /* @__PURE__ */ e(oe, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${v > 0 ? "has-badge" : ""}`,
          onClick: R,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(le, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            v > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: v })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: m,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(de, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      l && !C && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => M(!0),
          children: [
            /* @__PURE__ */ e(Ae, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (x || n.length > 4) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(fe, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Filter tasks…",
            value: E,
            onChange: (f) => I(f.target.value),
            "aria-label": "Filter tasks"
          }
        )
      ] }),
      l && C && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: N,
            autoFocus: !0,
            onChange: (f) => A(f.target.value),
            onKeyDown: (f) => {
              f.key === "Enter" && s(), f.key === "Escape" && M(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            s();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => M(!1), children: "Cancel" })
        ] }),
        g && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: g })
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
      t.map((f) => {
        const Q = n.filter(
          ($) => $.workspace_id === f.id && (!k || $.title.toLowerCase().includes(k) || $.branch.toLowerCase().includes(k))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${f.path}${f.branch ? ` (${f.branch})` : ""} — Click to start a task`,
                onClick: () => w(f.id),
                children: [
                  /* @__PURE__ */ e(Ce, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: f.name }),
                  f.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: f.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${f.name}`,
                  title: `New task in ${f.name}`,
                  onClick: () => w(f.id),
                  children: /* @__PURE__ */ e(oe, { size: 13 })
                }
              ),
              l && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${f.name}`,
                  title: `Remove ${f.name}`,
                  onClick: () => {
                    h(f.id);
                  },
                  children: /* @__PURE__ */ e(re, { size: 13 })
                }
              )
            ] })
          ] }),
          Q.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: Q.map(($) => {
            const z = $.id === d, i = $.id === u, J = ct($.updated_at || $.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${z ? "is-active" : ""} ${i ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (B) => b($.id, B.metaKey || B.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${$.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: $.title }),
                      J && /* @__PURE__ */ e("span", { className: "ac-run-age", children: J })
                    ] }),
                    ($.additions > 0 || $.deletions > 0 || $.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: $.engine }),
                      ($.additions > 0 || $.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          $.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          $.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                d && d !== $.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${$.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => b($.id, !0),
                    children: /* @__PURE__ */ e(We, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${$.title}`,
                    title: "Delete task",
                    onClick: () => {
                      y($.id);
                    },
                    children: /* @__PURE__ */ e(re, { size: 13 })
                  }
                )
              ] })
            ] }, $.id);
          }) })
        ] }, f.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: j,
          "aria-pressed": W,
          "aria-label": W ? "Switch to light theme" : "Switch to dark theme",
          title: W ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            W ? /* @__PURE__ */ e(Fe, { size: 14 }) : /* @__PURE__ */ e(ze, { size: 14 }),
            /* @__PURE__ */ e("span", { children: W ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      c && /* @__PURE__ */ e(c.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const rt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function ot(t) {
  if (!t) return [];
  const n = [];
  let l = 0, d = 0, u = !1;
  for (const v of t.split(`
`)) {
    const b = rt.exec(v);
    if (b) {
      l = Number(b[1]), d = Number(b[2]), u = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: v });
      continue;
    }
    u && (v.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: d++, text: v.slice(1) }) : v.startsWith("-") ? n.push({ kind: "del", oldLine: l++, newLine: null, text: v.slice(1) }) : v.startsWith(" ") && n.push({ kind: "context", oldLine: l++, newLine: d++, text: v.slice(1) }));
  }
  return n;
}
function dt(t) {
  const n = [];
  let l = 0;
  for (; l < t.length; ) {
    const d = t[l];
    if (d.kind === "hunk" || d.kind === "context") {
      n.push({ left: d, right: d }), l++;
      continue;
    }
    const u = [], v = [];
    for (; l < t.length && t[l].kind === "del"; ) u.push(t[l++]);
    for (; l < t.length && t[l].kind === "add"; ) v.push(t[l++]);
    const b = Math.max(u.length, v.length);
    for (let y = 0; y < b; y++)
      n.push({ left: u[y] ?? null, right: v[y] ?? null });
  }
  return n;
}
function ht({ run: t, diff: n, onRefresh: l, onCommentsSent: d }) {
  const [u, v] = p(""), [b, y] = p("unified"), [w, S] = p([]), [h, R] = p(null), [m, o] = p(""), [c, C] = p(""), [M, N] = p(""), [A, E] = p(null), [I, x] = p(!1), L = n?.files ?? [];
  V(() => {
    L.length > 0 && !L.some((i) => i.path === u) && v(L[0].path);
  }, [L, u]);
  const g = L.find((i) => i.path === u) ?? L[0] ?? null, K = ce(() => ot(g?.patch ?? ""), [g?.patch]), G = ce(() => dt(K), [K]), W = () => {
    !h || !m.trim() || (S((i) => [
      ...i,
      {
        id: `${h.path}:${h.side}:${h.line}:${Date.now()}`,
        path: h.path,
        line: h.line,
        side: h.side,
        body: m.trim()
      }
    ]), o(""), R(null));
  }, j = async () => {
    if (!(w.length === 0 && !c.trim())) {
      x(!0);
      try {
        await T.sendMessage(t.id, c.trim(), w), S([]), C(""), _("Review feedback sent", { description: `Sent to ${t.title}` }), d();
      } catch (i) {
        _("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        x(!1);
      }
    }
  }, s = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), j());
  }, k = async () => {
    if (M.trim()) {
      x(!0);
      try {
        const i = await T.commit(t.id, M.trim());
        N(""), _("Committed changes", { description: `Commit ${i.sha}` }), l();
      } catch (i) {
        _("Commit failed", { description: String(i), type: "error" });
      } finally {
        x(!1);
      }
    }
  }, f = async () => {
    x(!0);
    try {
      const i = await T.mergeWorktree(t.id);
      _("Worktree merged", { description: `Merged ${i.branch}` }), l();
    } catch (i) {
      _("Merge failed", { description: String(i), type: "error" });
    } finally {
      x(!1);
    }
  }, Q = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      x(!0);
      try {
        await T.discardWorktree(t.id), _("Worktree discarded", { description: t.branch }), l();
      } catch (i) {
        _("Discard failed", { description: String(i), type: "error" });
      } finally {
        x(!1);
      }
    }
  }, $ = async () => {
    x(!0);
    try {
      const i = await T.openshipReview(t.id);
      E({ kind: "Self-Review", data: i }), _("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || t.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      _("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      x(!1);
    }
  }, z = async () => {
    x(!0);
    try {
      const i = await T.openshipDraftPr(t.id, t.title);
      E({ kind: "Draft PR", data: i }), _("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      _("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      x(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          L.length,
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
            className: `ac-btn ac-btn-xs ${b === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => y("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${b === "split" ? "ac-btn-active" : ""}`,
            onClick: () => y("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: l, children: "Refresh" })
      ] })
    ] }),
    L.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${b === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: L.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${g?.path === i.path ? "is-selected" : ""}`,
          onClick: () => v(i.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": g?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: g?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        b === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: K.map((i, J) => {
          const B = i.newLine ?? i.oldLine, Z = i.kind === "del" ? "old" : "new", ae = w.filter(
            (H) => H.path === g?.path && H.line === B && H.side === Z
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && g && B && R({ path: g.path, line: B, side: Z });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            ae.map((H) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: H.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => S((q) => q.filter((ne) => ne.id !== H.id)),
                  children: "Remove"
                }
              )
            ] }, H.id)),
            h && g && h.path === g.path && h.line === B && h.side === Z && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${g.path}:${B}...`,
                  value: m,
                  autoFocus: !0,
                  onChange: (H) => o(H.target.value),
                  onKeyDown: (H) => {
                    H.key === "Enter" ? (H.preventDefault(), W()) : H.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: W, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, J);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: G.map((i, J) => {
          const B = i.left?.oldLine ?? null, Z = i.right?.newLine ?? null, ae = w.filter(
            (q) => q.path === g?.path && (q.side === "old" && B !== null && q.line === B || q.side === "new" && Z !== null && q.line === Z)
          ), H = !!(h && g && h.path === g.path) && (h?.side === "old" && B !== null && h.line === B || h?.side === "new" && Z !== null && h.line === Z);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
                  onClick: () => {
                    i.left && i.left.kind !== "hunk" && g && i.left.oldLine && R({ path: g.path, line: i.left.oldLine, side: "old" });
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
                    i.right && i.right.kind !== "hunk" && g && i.right.newLine && R({ path: g.path, line: i.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            ae.map((q) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                q.side,
                ":",
                q.line,
                "] ",
                q.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => S((ne) => ne.filter((r) => r.id !== q.id)),
                  children: "Remove"
                }
              )
            ] }, q.id)),
            H && h && g && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${g.path}:${h.line} (${h.side})...`,
                  value: m,
                  autoFocus: !0,
                  onChange: (q) => o(q.target.value),
                  onKeyDown: (q) => {
                    q.key === "Enter" ? (q.preventDefault(), W()) : q.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: W, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, J);
        }) })
      ] })
    ] }),
    A && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          A.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => E(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(A.data, null, 2) })
    ] }),
    (w.length > 0 || L.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (w.length > 0 || L.length > 0) && /* @__PURE__ */ a(te, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: w.length > 0 ? `${w.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: c,
              onChange: (i) => C(i.target.value),
              onKeyDown: s
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: I || w.length === 0 && !c.trim(),
              onClick: () => {
                j();
              },
              children: [
                "Send Review (",
                w.length,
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
              value: M,
              onChange: (i) => N(i.target.value),
              onKeyDown: (i) => {
                i.key === "Enter" && M.trim() && !I && (i.preventDefault(), k());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: I || !M.trim(),
              onClick: () => {
                k();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(te, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: I, onClick: () => {
            f();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: I, onClick: () => {
            Q();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: I, onClick: () => {
          $();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: I, onClick: () => {
          z();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ye(t) {
  const [n, l] = p(null), [d, u] = p([]), [v, b] = p(null), [y, w] = p([]), S = ee(async () => {
    if (t)
      try {
        const [m, o, c] = await Promise.all([
          T.getRun(t),
          T.diff(t),
          T.checkpoints(t)
        ]);
        l(m.run), u(m.events), b(o), w(c.checkpoints);
      } catch {
      }
  }, [t]), h = X(null), R = ee(() => {
    h.current === null && (h.current = setTimeout(() => {
      h.current = null, S();
    }, 150));
  }, [S]);
  return V(() => {
    if (!t) {
      l(null), u([]), b(null), w([]);
      return;
    }
    return S(), () => {
      h.current !== null && (clearTimeout(h.current), h.current = null);
    };
  }, [S, t]), ue(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    onJson: (m) => {
      const o = m;
      !o || typeof o.seq != "number" || (u((c) => c.some((C) => C.seq === o.seq) ? c : [...c, o]), (o.type === "run.completed" || o.type === "run.failed" || o.type === "run.interrupted" || o.type === "run.retried" || o.type === "diff.updated") && R());
    }
  }), { run: n, events: d, diff: v, checkpoints: y, refresh: S };
}
function pt() {
  const t = ie("code:workspaces", (r) => T.workspaces(r), { intervalMs: 2e4 }), n = ie("code:runs", (r) => T.runs(void 0, r), { intervalMs: 15e3 }), l = ie("code:engines", (r) => T.engines(r), { intervalMs: 6e4 }), d = ie("code:health", (r) => T.health(r), { intervalMs: 2e4 }), u = ie("code:approvals", (r) => T.approvals(void 0, r), { intervalMs: 15e3 }), v = t.data?.workspaces ?? [], b = t.data?.allow_web_add ?? !1, y = n.data?.runs ?? [], w = l.data?.engines ?? [], S = u.data?.approvals ?? [], h = S.filter((r) => r.status === "pending").length + y.filter((r) => r.mode === "plan" && r.status === "completed" || r.status === "failed").length, R = d.data?.terminal_enabled ?? !1, [m, o] = p(""), [c, C] = p(""), [M, N] = p(0), [A, E] = p(""), [I, x] = p("diff"), [L, g] = p("thread"), [K, G] = p(null), [W, j] = p(!0), [s, k] = p(!1), f = X({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: u.refresh
  });
  f.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: u.refresh
  };
  const Q = X({}), $ = ee((r) => {
    Q.current[r] || (Q.current[r] = setTimeout(() => {
      delete Q.current[r], f.current[r]();
    }, 250));
  }, []);
  V(() => {
    const r = Q.current;
    return () => {
      Object.values(r).forEach((U) => {
        U && clearTimeout(U);
      });
    };
  }, []), ue("/api/plugins/code/ws/events", {
    onJson: (r) => {
      const U = r;
      if (!(!U || typeof U.type != "string"))
        if (U.type === "approval.requested") {
          const P = String(U.payload.tool_name || "tool");
          _("Approval required", { description: `${P} requested in task ${U.run_id}` }), Me.push({
            title: `Approval needed: ${P}`,
            type: "warning",
            category: "code-approval"
          }), $("approvals");
        } else if (U.type === "approval.resolved")
          $("approvals");
        else if (U.type === "ui.control") {
          const P = U.payload;
          if (typeof P.run_id == "string" && P.run_id && (o(P.run_id), g("thread")), P.clear_split === !0 ? E("") : typeof P.split_run_id == "string" && P.split_run_id && E(P.split_run_id), (P.tab === "diff" || P.tab === "inbox" || P.tab === "terminal") && (x(P.tab), k(!0), (P.tab === "diff" || P.tab === "inbox") && g(P.tab)), P.open_new_run === !0) {
            const me = typeof P.workspace_id == "string" && P.workspace_id ? P.workspace_id : "";
            o(""), k(!1), me && C(me), g("thread");
          }
          (P.refresh === !0 || P.run_id || P.split_run_id) && ($("workspaces"), $("runs"), $("approvals"));
        } else (U.type.startsWith("run.") || U.type === "diff.updated") && $("runs");
    }
  }), V(() => {
    const r = () => {
      o(""), E(""), k(!1), g("thread");
    }, U = () => {
      x("inbox"), k(!0), g("inbox");
    };
    return window.addEventListener("aiui-code:new-run", r), window.addEventListener("aiui-code:open-inbox", U), () => {
      window.removeEventListener("aiui-code:new-run", r), window.removeEventListener("aiui-code:open-inbox", U);
    };
  }, []);
  const z = ye(m), i = ye(A), J = (r, U) => {
    U && m && r !== m ? E((P) => P === r ? "" : r) : (o(r), A === r && E("")), g("thread");
  }, B = async (r) => {
    await T.deleteRun(r), m === r && (o(""), k(!1)), A === r && E(""), await n.refresh();
  }, Z = async (r) => {
    const U = await T.createRun(r);
    await n.refresh(), o(U.id), g("thread");
  }, ae = async (r) => {
    await T.addWorkspace(r), await t.refresh();
  }, H = async (r) => {
    await T.removeWorkspace(r), await t.refresh();
  }, q = (r) => {
    o(""), E(""), k(!1), N((U) => U + 1), r && C(r), g("thread");
  }, ne = [
    "ac-shell",
    `ac-mobile-${L}`,
    W ? "" : "ac-sidebar-collapsed",
    s ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: ne, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((r) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${L === r ? "is-active" : ""}`,
        onClick: () => {
          g(r), (r === "diff" || r === "inbox") && (x(r), k(!0));
        },
        children: r === "runs" ? "Tasks" : r === "thread" ? "Chat" : r === "inbox" && h > 0 ? `Inbox (${h})` : r[0].toUpperCase() + r.slice(1)
      },
      r
    )) }),
    W && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      lt,
      {
        workspaces: v,
        runs: y,
        allowWebAdd: b,
        activeRunId: m,
        splitRunId: A,
        pendingApprovals: h,
        onSelectRun: J,
        onDeleteRun: B,
        onNewRun: q,
        onAddWorkspace: ae,
        onRemoveWorkspace: H,
        onOpenInbox: () => {
          x("inbox"), k(!0), g("inbox");
        },
        onOpenTerminal: () => {
          x("terminal"), k(!0), g("diff");
        },
        onToggleCollapse: () => j(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${A ? "is-split" : ""}`, children: [
      z.run ? /* @__PURE__ */ e(
        ve,
        {
          run: z.run,
          events: z.events,
          diff: z.diff,
          checkpoints: z.checkpoints,
          pendingApprovals: h,
          terminalEnabled: R,
          sidebarOpen: W,
          onToggleSidebar: () => j((r) => !r),
          inspectorOpen: s,
          onToggleInspector: () => k((r) => !r),
          onRefresh: () => {
            z.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            x("diff"), k(!0), g("diff");
          },
          onOpenTerminal: () => {
            x("terminal"), k(!0), g("diff");
          },
          onOpenInbox: () => {
            x("inbox"), k(!0), g("inbox");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !W && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => j(!0),
                children: /* @__PURE__ */ e(pe, { size: 15 })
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
                x("inbox"), k(!0);
              },
              children: [
                /* @__PURE__ */ e(le, { size: 13 }),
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
            workspaces: v,
            engines: w,
            defaultWorkspaceId: c || v[0]?.id,
            onCreate: Z
          },
          M
        )
      ] }),
      A && i.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            i.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => E(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ve,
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
    s && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": I === "diff",
              className: `ac-tab ${I === "diff" ? "is-active" : ""}`,
              onClick: () => x("diff"),
              children: [
                /* @__PURE__ */ e(he, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  z.run ? ` (${z.run.changed_files})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": I === "inbox",
              className: `ac-tab ${I === "inbox" ? "is-active" : ""}`,
              onClick: () => x("inbox"),
              children: [
                /* @__PURE__ */ e(le, { size: 13 }),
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
              "aria-selected": I === "terminal",
              className: `ac-tab ${I === "terminal" ? "is-active" : ""}`,
              onClick: () => x("terminal"),
              children: [
                /* @__PURE__ */ e(de, { size: 13 }),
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
            onClick: () => k(!1),
            children: /* @__PURE__ */ e(re, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        I === "diff" && z.run && /* @__PURE__ */ e(
          ht,
          {
            run: z.run,
            diff: z.diff,
            onRefresh: () => {
              z.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              z.refresh(), n.refresh();
            }
          }
        ),
        I === "diff" && !z.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        I === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: S,
            runs: y,
            onRefresh: () => {
              u.refresh(), n.refresh(), z.refresh();
            },
            onSelectRun: (r) => J(r, !1)
          }
        ),
        I === "terminal" && /* @__PURE__ */ e(
          st,
          {
            workspaceId: z.run?.workspace_id ?? v[0]?.id ?? "",
            terminalEnabled: R,
            events: z.events
          }
        )
      ] })
    ] }),
    K !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: v,
        engines: w,
        defaultWorkspaceId: K || v[0]?.id,
        onClose: () => G(null),
        onCreate: Z
      }
    )
  ] });
}
const Ne = "aiui-code-plugin-styles";
function ut() {
  if (typeof document > "u" || document.getElementById(Ne)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (d) => d.href === t
  )) return;
  const l = document.createElement("link");
  l.id = Ne, l.rel = "stylesheet", l.href = t, document.head.appendChild(l);
}
ut();
Ie(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Pe
);
_e("code", pt);
ke({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
ke({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  pt as default
};
