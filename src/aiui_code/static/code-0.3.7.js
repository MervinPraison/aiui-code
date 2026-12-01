import te, { openWebSocket as re, fetchJson as F, notify as q, Markdown as ue, useThemeMode as Ie, useLiveData as ie, notifications as _e, registerLayout as Pe, registerPage as Te, registerCommand as Ce } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as ne } from "react/jsx-runtime";
import { createContext as qe, useContext as De, useState as u, useEffect as X, useMemo as ce, useRef as ee, useCallback as ae } from "react";
const Se = qe(null);
function Ae() {
  return De(Se);
}
function Ee({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(Se.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const E = "/api/plugins/code", L = {
  health: (t) => F(`${E}/health`, { signal: t }),
  engines: (t) => F(`${E}/engines`, { signal: t }),
  workspaces: (t) => F(`${E}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => F(`${E}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => F(`${E}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", c) => F(
    `${E}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: c }
  ),
  runs: (t, n) => {
    const c = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return F(`${E}/runs${c}`, { signal: n });
  },
  getRun: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}`,
    { signal: n }
  ),
  deleteRun: (t) => F(`${E}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => F(`${E}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => F(`${E}/runs`, { method: "POST", body: t }),
  listSubagents: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/subagents`, { signal: n }),
  spawnSubagent: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/subagents`,
    { method: "POST", body: n }
  ),
  setSubagentMode: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/subagents/mode`, {
    method: "POST",
    body: { subagent_mode: n }
  }),
  sendSubagentMessage: (t, n, c, p) => F(
    `${E}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/message`,
    {
      method: "POST",
      body: p === void 0 ? { text: c } : { text: c, background: p }
    }
  ),
  cancelSubagent: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/cancel`,
    { method: "POST", body: {} }
  ),
  sendMessage: (t, n, c = [], p) => F(`${E}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: p ? { text: n, line_comments: c, mode: p } : { text: n, line_comments: c }
  }),
  steer: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  listQueue: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/queue`,
    { signal: n }
  ),
  queueMessage: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/queue`,
    { method: "POST", body: { text: n } }
  ),
  removeQueuedMessage: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}`,
    { method: "DELETE" }
  ),
  promoteQueuedMessage: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}/promote`,
    { method: "POST", body: {} }
  ),
  setBusyMode: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/busy-mode`, {
    method: "POST",
    body: { busy_mode: n }
  }),
  interrupt: (t) => F(`${E}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => F(
    `${E}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => F(
    `${E}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => F(`${E}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, c = "") => F(`${E}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: c }
  }),
  checkpoints: (t, n) => F(`${E}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => F(
    `${E}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const c = t ? `?status=${encodeURIComponent(t)}` : "";
    return F(`${E}/approvals${c}`, { signal: n });
  },
  resolveApproval: (t, n, c = "once", p = "") => F(`${E}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: c, feedback: p }
  }),
  openRunSocket: (t, n = 0) => re(`${E}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => re(`${E}/ws/events`),
  openPtySocket: (t) => re(`${E}/ws/pty/${encodeURIComponent(t)}`)
};
function H(t = 15, n = {}) {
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
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function ve({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function de({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function $e({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Le({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function he({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function pe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function xe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function me({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Ue({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function se({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function ge({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Qe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...H(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Me({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...H(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: c, onSelectRun: p }) {
  const [h, g] = u({}), [C, N] = u(""), y = t.filter((i) => i.status === "pending"), M = n.filter((i) => i.mode === "plan" && i.status === "completed"), v = n.filter((i) => i.status === "failed"), O = y.length + M.length + v.length, k = async (i, R, I = "once") => {
    N(i);
    try {
      await L.resolveApproval(i, R, I, h[i] || ""), q(R ? "Action approved" : "Action denied", {
        description: I === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), c();
    } catch (_) {
      q("Approval update failed", { description: String(_), type: "error" });
    } finally {
      N("");
    }
  }, b = async (i) => {
    N(i);
    try {
      await L.sendMessage(i, "Plan approved — implement the approved plan now.", [], "safe"), q("Plan approved", { description: "Switched run to safe execution mode" }), c(), p(i);
    } catch (R) {
      q("Failed to start plan execution", { description: String(R), type: "error" });
    } finally {
      N("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        O,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: c, children: "Refresh" })
    ] }),
    t.length === 0 && M.length === 0 && v.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      M.map((i) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          i.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(i.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: C === i.id,
            onClick: () => {
              b(i.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${i.id}`)),
      v.map((i) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            i.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(i.id), children: "Inspect run" })
        ] }),
        i.error && /* @__PURE__ */ e("p", { className: "ac-error", children: i.error })
      ] }, `failed-${i.id}`)),
      t.map((i) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${i.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: i.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(i.run_id), children: "Open run" })
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(i.arguments, null, 2) }),
        i.diff_preview && /* @__PURE__ */ e("pre", { className: "ac-pre", children: i.diff_preview }),
        i.status === "pending" && /* @__PURE__ */ a("div", { className: "ac-approval-actions", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input",
              placeholder: "Optional steering note on deny…",
              value: h[i.id] || "",
              onChange: (R) => g((I) => ({ ...I, [i.id]: R.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: C === i.id,
                onClick: () => {
                  k(i.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            i.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: C === i.id,
                onClick: () => {
                  k(i.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: C === i.id,
                onClick: () => {
                  k(i.id, !1, "once");
                },
                children: "Deny"
              }
            )
          ] })
        ] })
      ] }, i.id))
    ] })
  ] });
}
function Ge({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: c,
  onClose: p,
  onCreate: h
}) {
  const [g, C] = u(c || t[0]?.id || ""), [N, y] = u(n.find((f) => f.available)?.id || "praisonai"), [M, v] = u(""), [O, k] = u("safe"), [b, i] = u(!0), [R, I] = u(""), [_, $] = u([]), [m, z] = u(""), [D, Q] = u(!1), [w, d] = u("");
  X(() => {
    if (!g) {
      $([]);
      return;
    }
    const f = new AbortController();
    return L.workspaceFiles(g, ".", f.signal).then((P) => $(P.files.slice(0, 60))).catch(() => $([])), () => f.abort();
  }, [g]);
  const U = m.trim() ? _.filter((f) => f.path.toLowerCase().includes(m.trim().toLowerCase())).slice(0, 8) : _.slice(0, 8), A = (f) => {
    const P = `@${f}`;
    I((S) => S.includes(P) ? S : S ? `${S}
${P} ` : `${P} `);
  }, B = async (f) => {
    if (f.preventDefault(), !(!g || !R.trim())) {
      Q(!0), d("");
      try {
        await h({ workspace_id: g, prompt: R.trim(), engine: N, model: M.trim(), mode: O, worktree: b }), p();
      } catch (P) {
        d(P instanceof Error ? P.message : String(P));
      } finally {
        Q(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (f) => {
    B(f);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: p, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: g, onChange: (f) => C(f.target.value), children: t.map((f) => /* @__PURE__ */ a("option", { value: f.id, children: [
        f.name,
        " (",
        f.path,
        ")"
      ] }, f.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: N, onChange: (f) => y(f.target.value), children: n.map((f) => /* @__PURE__ */ a("option", { value: f.id, children: [
          f.label,
          " ",
          f.available ? "" : "(not installed)"
        ] }, f.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: O, onChange: (f) => k(f.target.value), children: [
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
          value: M,
          onChange: (f) => v(f.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: b, onChange: (f) => i(f.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    _.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: m,
          onChange: (f) => z(f.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: U.map((f) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => A(f.path),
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
          value: R,
          onChange: (f) => I(f.target.value)
        }
      )
    ] }),
    w && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: w }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: p, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: D || !R.trim(), children: D ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const Ze = [
  {
    id: "plan",
    icon: He,
    title: "Start with a plan",
    subtitle: "Align on implementation before writing code",
    mode: "plan",
    prompt: "Inspect the repository structure and draft a clear implementation plan before making edits."
  },
  {
    id: "debug",
    icon: Qe,
    title: "Debug an issue",
    subtitle: "Find root causes and fix tricky bugs",
    mode: "safe",
    prompt: "Review the core source files for potential bugs, edge cases, or security issues and explain how to fix them."
  },
  {
    id: "explore",
    icon: ge,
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
function Xe({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: c,
  onCreate: p
}) {
  const [h, g] = u(c || t[0]?.id || ""), [C, N] = u(n.find((o) => o.available)?.id || "praisonai"), [y, M] = u("safe"), [v, O] = u("background"), [k, b] = u(!0), [i, R] = u(""), [I, _] = u(!1), [$, m] = u(!1), [z, D] = u([]), [Q, w] = u(""), [d, U] = u(""), [A, B] = u(!1), [f, P] = u("");
  X(() => {
    c && g(c);
  }, [c]), X(() => {
    !h && t.length > 0 && g(t[0].id);
  }, [h, t]), X(() => {
    if (!h) {
      D([]);
      return;
    }
    const o = new AbortController();
    return L.workspaceFiles(h, ".", o.signal).then((J) => D(J.files.slice(0, 60))).catch(() => D([])), () => o.abort();
  }, [h]);
  const S = Q.trim() ? z.filter((o) => o.path.toLowerCase().includes(Q.trim().toLowerCase())).slice(0, 12) : z.slice(0, 12), Z = (o) => {
    const J = `@${o}`;
    U((Y) => Y.includes(J) ? Y : Y ? `${Y}
${J} ` : `${J} `);
  }, x = async () => {
    if (!(!h || !d.trim() || A)) {
      B(!0), P("");
      try {
        await p({
          workspace_id: h,
          prompt: d.trim(),
          engine: C,
          model: i.trim(),
          mode: y,
          subagent_mode: v,
          worktree: k
        }), U("");
      } catch (o) {
        P(o instanceof Error ? o.message : String(o));
      } finally {
        B(!1);
      }
    }
  }, K = (o) => {
    o.preventDefault(), x();
  }, l = (o) => {
    (o.metaKey || o.ctrlKey) && o.key === "Enter" && (o.preventDefault(), x());
  }, G = t.find((o) => o.id === h);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e($e, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: h,
            onChange: (o) => g(o.target.value),
            disabled: t.length === 0,
            children: t.length === 0 ? /* @__PURE__ */ e("option", { value: "", children: "No folder added" }) : t.map((o) => /* @__PURE__ */ e("option", { value: o.id, children: o.name }, o.id))
          }
        )
      ] }),
      /* @__PURE__ */ a(
        "label",
        {
          className: "ac-ghost-toggle",
          title: "Runs in an isolated git worktree branch so your main files stay untouched until you merge.",
          children: [
            /* @__PURE__ */ e("input", { type: "checkbox", checked: k, onChange: (o) => b(o.target.checked) }),
            /* @__PURE__ */ e(xe, { size: 13 }),
            /* @__PURE__ */ e("span", { children: k ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: K, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: G ? `Plan, build, or fix in ${G.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: d,
          onChange: (o) => U(o.target.value),
          onKeyDown: l,
          disabled: t.length === 0
        }
      ),
      $ && z.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: Q,
            onChange: (o) => w(o.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: S.map((o) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => Z(o.path),
            children: [
              "@",
              o.path
            ]
          },
          o.path
        )) })
      ] }),
      I && /* @__PURE__ */ e("div", { className: "ac-advanced-row", children: /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
        /* @__PURE__ */ e("span", { children: "Model" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
            value: i,
            onChange: (o) => R(o.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          z.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${$ ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => m((o) => !o),
              children: /* @__PURE__ */ e(oe, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: C,
              onChange: (o) => N(o.target.value),
              children: n.map((o) => /* @__PURE__ */ a("option", { value: o.id, children: [
                o.label.split(" (")[0],
                o.available ? "" : " (not installed)"
              ] }, o.id))
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "Safety mode",
              value: y,
              onChange: (o) => M(o.target.value),
              children: [
                /* @__PURE__ */ e("option", { value: "safe", children: "Ask before edits" }),
                /* @__PURE__ */ e("option", { value: "plan", children: "Plan only" }),
                /* @__PURE__ */ e("option", { value: "auto", children: "Auto-apply" })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "Sub-agent mode",
              title: "Background (default): sub-agents work asynchronously so you can keep chatting with the main agent",
              value: v,
              onChange: (o) => O(o.target.value),
              children: [
                /* @__PURE__ */ e("option", { value: "background", children: "Sub-agents: Background" }),
                /* @__PURE__ */ e("option", { value: "foreground", children: "Sub-agents: Foreground" })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: `ac-ghost-btn ${I ? "is-active" : ""}`,
              onClick: () => _((o) => !o),
              "aria-label": "Model override",
              title: "Custom model",
              children: [
                /* @__PURE__ */ e(Ke, { size: 13 }),
                /* @__PURE__ */ e("span", { children: i.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": A ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: A || !h || !d.trim(),
            children: /* @__PURE__ */ e(be, { size: 16 })
          }
        )
      ] }),
      f && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: f })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Ze.map((o) => {
      const J = o.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            M(o.mode), U(o.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(J, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: o.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: o.subtitle })
            ] }),
            /* @__PURE__ */ e(Ue, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        o.id
      );
    }) })
  ] }) });
}
function Ye({
  run: t,
  events: n,
  diff: c,
  checkpoints: p,
  subagents: h = [],
  pendingApprovals: g,
  terminalEnabled: C,
  onOpenDiff: N,
  onOpenTerminal: y,
  onOpenInbox: M,
  onOpenSubagents: v,
  onDismiss: O
}) {
  const k = ce(() => n.filter((m) => m.type === "message.user").map((m) => ({
    seq: m.seq,
    text: String(m.payload.text || "").trim().replace(/\s+/g, " ")
  })).filter((m) => m.text.length > 0), [n]), b = (t.branch || "main").replace(/^praisonai\//, ""), i = c?.files ?? [], R = c?.additions ?? t.additions ?? 0, I = c?.deletions ?? t.deletions ?? 0, _ = c ? i.length : t.changed_files, $ = (m) => {
    document.getElementById(`turn-${m}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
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
          onClick: O,
          children: /* @__PURE__ */ e(se, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-change-row", onClick: N, title: "Open full diff review", children: [
      /* @__PURE__ */ e(xe, { size: 13, className: "ac-overview-ico" }),
      /* @__PURE__ */ a("span", { className: "ac-overview-branch", children: [
        t.workspace_name,
        " · ",
        b
      ] }),
      R > 0 || I > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          R
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          I
        ] })
      ] }) : /* @__PURE__ */ e("span", { className: "ac-overview-muted", children: _ > 0 ? `${_}f` : "Clean" })
    ] }),
    i.length > 0 && /* @__PURE__ */ a("div", { className: "ac-overview-files", children: [
      i.slice(0, 4).map((m) => /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-file", onClick: N, title: m.path, children: [
        /* @__PURE__ */ e("span", { className: "ac-overview-file-name", children: m.path.split("/").pop() || m.path }),
        /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
          m.additions > 0 && /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            m.additions
          ] }),
          m.deletions > 0 && /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            m.deletions
          ] })
        ] })
      ] }, m.path)),
      i.length > 4 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-more", onClick: N, children: [
        "View all ",
        i.length,
        " files"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
    /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Outline" }),
      /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: N, children: [
        /* @__PURE__ */ e(pe, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Review changes" }),
        _ > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: _ })
      ] }),
      v && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-overview-action ${h.some((m) => m.status === "running") ? "is-attention" : ""}`,
          onClick: v,
          children: [
            /* @__PURE__ */ e(ge, { size: 13, className: "ac-overview-ico" }),
            /* @__PURE__ */ e("span", { children: (() => {
              const m = h.filter((z) => z.status === "running").length;
              return m > 0 ? `${m} ${m === 1 ? "agent" : "agents"} working` : "Sub-agents";
            })() }),
            h.length > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: h.length })
          ]
        }
      ),
      C && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: y, children: [
        /* @__PURE__ */ e(he, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Terminal" })
      ] }),
      g > 0 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action is-attention", onClick: M, children: [
        /* @__PURE__ */ e(de, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Inbox" }),
        /* @__PURE__ */ e("span", { className: "ac-overview-count", children: g })
      ] })
    ] }),
    k.length > 0 && /* @__PURE__ */ a(ne, { children: [
      /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
      /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
        /* @__PURE__ */ a("span", { className: "ac-overview-heading", children: [
          "Turns (",
          k.length,
          ")"
        ] }),
        /* @__PURE__ */ e("div", { className: "ac-overview-turns", children: k.slice(-6).map((m) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-overview-turn",
            title: m.text,
            onClick: () => $(m.seq),
            children: [
              /* @__PURE__ */ e("span", { className: "ac-overview-bullet", "aria-hidden": "true" }),
              /* @__PURE__ */ e("span", { className: "ac-overview-turn-text", children: m.text })
            ]
          },
          m.seq
        )) })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-overview-foot", children: [
      /* @__PURE__ */ e("span", { children: t.engine }),
      /* @__PURE__ */ e("span", { children: "·" }),
      /* @__PURE__ */ e("span", { children: t.status }),
      p.length > 0 && /* @__PURE__ */ a(ne, { children: [
        /* @__PURE__ */ e("span", { children: "·" }),
        /* @__PURE__ */ a("span", { children: [
          p.length,
          " cp"
        ] })
      ] })
    ] })
  ] });
}
function et({ run: t, subagents: n, onRefresh: c, onClose: p }) {
  const h = t.subagent_mode === "foreground" ? "foreground" : "background", [g, C] = u("researcher"), [N, y] = u(""), [M, v] = u(!1), [O, k] = u(!1), [b, i] = u({}), [R, I] = u(null), [_, $] = u(null), m = n.filter((d) => d.status === "running").length, z = async (d) => {
    if (!(d === h || O)) {
      k(!0);
      try {
        await L.setSubagentMode(t.id, d), q(
          d === "background" ? "Sub-agents set to Background" : "Sub-agents set to Foreground",
          {
            description: d === "background" ? "Sub-agents run asynchronously so you can keep texting the main agent." : "Main agent waits for each sub-agent to finish inline."
          }
        ), c();
      } catch (U) {
        q("Could not switch sub-agent mode", { description: String(U), type: "error" });
      } finally {
        k(!1);
      }
    }
  }, D = async (d) => {
    if (d.preventDefault(), !(!N.trim() || M)) {
      v(!0);
      try {
        const U = await L.spawnSubagent(t.id, {
          name: g.trim() || "subagent",
          task: N.trim(),
          mode: h
        });
        y(""), $(U.subagent.id), q(`Sub-agent "${U.subagent.name}" started`, {
          description: h === "background" ? "Running in background — keep chatting with the main agent anytime." : "Completed in foreground."
        }), c();
      } catch (U) {
        q("Failed to start sub-agent", { description: String(U), type: "error" });
      } finally {
        v(!1);
      }
    }
  }, Q = async (d, U) => {
    d.preventDefault();
    const A = (b[U.id] || "").trim();
    if (!(!A || R)) {
      I(U.id);
      try {
        await L.sendSubagentMessage(t.id, U.id, A, h === "background"), i((B) => ({ ...B, [U.id]: "" })), $(U.id), c();
      } catch (B) {
        q("Failed to message sub-agent", { description: String(B), type: "error" });
      } finally {
        I(null);
      }
    }
  }, w = async (d) => {
    try {
      await L.cancelSubagent(t.id, d), c();
    } catch (U) {
      q("Failed to stop sub-agent", { description: String(U), type: "error" });
    }
  };
  return /* @__PURE__ */ a("section", { className: "ac-subpanel", "data-testid": "subagents-panel", "aria-label": "Sub-agents", children: [
    /* @__PURE__ */ a("div", { className: "ac-subpanel-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-subpanel-title", children: [
        /* @__PURE__ */ e("span", { className: `ac-dot ${m > 0 ? "ac-dot-running" : "ac-dot-completed"}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("strong", { children: m > 0 ? `${m} ${m === 1 ? "sub-agent" : "sub-agents"} working` : `Sub-agents (${n.length})` }),
        /* @__PURE__ */ e("span", { className: "ac-subpanel-hint", children: h === "background" ? "Running in background — main agent stays free" : "Foreground — main agent waits inline" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-subpanel-controls", children: [
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Sub-agent execution mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${h === "background" ? "is-active" : ""}`,
              disabled: O,
              "aria-pressed": h === "background",
              onClick: () => {
                z("background");
              },
              children: "Background"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${h === "foreground" ? "is-active" : ""}`,
              disabled: O,
              "aria-pressed": h === "foreground",
              onClick: () => {
                z("foreground");
              },
              children: "Foreground"
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn ac-icon-btn-sm",
            "aria-label": "Hide sub-agents panel",
            title: "Hide sub-agents",
            onClick: p,
            children: /* @__PURE__ */ e(se, { size: 13 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-subspawn-form", onSubmit: (d) => {
      D(d);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-name",
          "aria-label": "Sub-agent name",
          placeholder: "Role (e.g. researcher)",
          value: g,
          onChange: (d) => C(d.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-task",
          "aria-label": "Sub-agent task",
          placeholder: `Delegate a task to run in ${h}…`,
          value: N,
          onChange: (d) => y(d.target.value)
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "submit",
          className: "ac-btn ac-btn-primary ac-btn-xs",
          disabled: M || !N.trim(),
          children: [
            /* @__PURE__ */ e(oe, { size: 12 }),
            /* @__PURE__ */ e("span", { children: M ? "Starting…" : "Start" })
          ]
        }
      )
    ] }),
    n.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-sublist", children: n.map((d) => {
      const U = _ === d.id || d.status === "running";
      return /* @__PURE__ */ a("li", { className: "ac-subcard", "data-testid": `subagent-card-${d.id}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-subcard-row", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-subcard-toggle",
              onClick: () => $(U ? null : d.id),
              children: [
                /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${d.status === "cancelled" ? "interrupted" : d.status}`, "aria-hidden": "true" }),
                /* @__PURE__ */ e("span", { className: "ac-subcard-name", children: d.name }),
                /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: d.mode }),
                /* @__PURE__ */ e("span", { className: "ac-subcard-task", children: d.task })
              ]
            }
          ),
          /* @__PURE__ */ e("span", { className: "ac-subcard-status", children: d.status }),
          d.status === "running" && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-danger",
              "aria-label": `Stop sub-agent ${d.name}`,
              onClick: () => {
                w(d.id);
              },
              children: [
                /* @__PURE__ */ e(Me, { size: 11 }),
                /* @__PURE__ */ e("span", { children: "Stop" })
              ]
            }
          )
        ] }),
        U && /* @__PURE__ */ a("div", { className: "ac-subcard-body", children: [
          d.error && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: d.error }),
          d.messages.length > 0 && /* @__PURE__ */ e("div", { className: "ac-subcard-messages", children: d.messages.map((A, B) => /* @__PURE__ */ a("div", { className: `ac-submsg ac-submsg-${A.role}`, children: [
            /* @__PURE__ */ e("span", { className: "ac-submsg-who", children: A.role === "user" ? A.sender || "you" : d.name }),
            /* @__PURE__ */ e("div", { className: "ac-submsg-text", children: A.role === "assistant" ? /* @__PURE__ */ e(ue, { children: A.content }) : A.content })
          ] }, B)) }),
          /* @__PURE__ */ a("form", { className: "ac-submsg-form", onSubmit: (A) => {
            Q(A, d);
          }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                className: "ac-submsg-input",
                "aria-label": `Message sub-agent ${d.name}`,
                placeholder: `Send a message directly to ${d.name}…`,
                value: b[d.id] || "",
                onChange: (A) => i((B) => ({ ...B, [d.id]: A.target.value }))
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "submit",
                className: "ac-send-circle ac-send-circle-sm",
                "aria-label": `Send to ${d.name}`,
                disabled: R === d.id || !(b[d.id] || "").trim(),
                children: /* @__PURE__ */ e(be, { size: 13 })
              }
            )
          ] })
        ] })
      ] }, d.id);
    }) })
  ] });
}
const tt = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function at(t) {
  const n = String(t.payload.tool || "action"), c = t.payload.arguments ?? {}, p = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const h = String(c.rel_dir || ".");
      return { title: `Listed files in ${h === "." || !h ? "workspace root" : h}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(c.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(c.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(c.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(c.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: p || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function ye({
  run: t,
  events: n,
  subagents: c = [],
  queued: p = [],
  diff: h = null,
  checkpoints: g,
  pendingApprovals: C = 0,
  terminalEnabled: N = !1,
  onRefresh: y,
  onOpenDiff: M,
  onOpenTerminal: v,
  onOpenInbox: O,
  sidebarOpen: k = !0,
  onToggleSidebar: b,
  inspectorOpen: i,
  onToggleInspector: R
}) {
  const [I, _] = u(""), [$, m] = u(!1), [z, D] = u(!1), [Q, w] = u(!1), [d, U] = u(t.busy_mode === "queue" ? "queue" : "steer"), A = ee(null), B = ce(() => c.filter((r) => r.status === "running").length, [c]), f = Q || B > 0;
  X(() => {
    (t.busy_mode === "steer" || t.busy_mode === "queue") && U(t.busy_mode);
  }, [t.busy_mode]);
  const P = ce(() => {
    let r = -1;
    for (let T = n.length - 1; T >= 0; T--)
      if (n[T].type === "message.completed") {
        r = T;
        break;
      }
    const s = [];
    for (let T = r + 1; T < n.length; T++)
      n[T].type === "message.delta" && s.push(String(n[T].payload.text || ""));
    return s.join("");
  }, [n]);
  X(() => {
    A.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, P]);
  const S = async (r) => {
    const s = I.trim();
    if (!(!s || $)) {
      m(!0);
      try {
        if (t.status === "running")
          if ((r ?? d) === "queue")
            await L.queueMessage(t.id, s), q("Queued for next turn", { description: "Will run automatically when the current task finishes." });
          else {
            const W = await L.steer(t.id, s);
            q(W.injected_live ? "Steered agent live" : "Steering sent", { description: t.title });
          }
        else
          await L.sendMessage(t.id, s);
        _(""), y();
      } catch (T) {
        q("Failed to send", { description: String(T), type: "error" });
      } finally {
        m(!1);
      }
    }
  }, Z = async (r) => {
    r.preventDefault(), await S();
  }, x = (r) => {
    r.key === "Enter" && r.altKey && t.status === "running" && (r.preventDefault(), S(d === "steer" ? "queue" : "steer"));
  }, K = async (r) => {
    U(r);
    try {
      await L.setBusyMode(t.id, r), y();
    } catch (s) {
      q("Could not update mid-flight mode", { description: String(s), type: "error" });
    }
  }, l = async (r) => {
    try {
      await L.removeQueuedMessage(t.id, r), y();
    } catch (s) {
      q("Could not remove queued task", { description: String(s), type: "error" });
    }
  }, G = async (r) => {
    try {
      await L.promoteQueuedMessage(t.id, r), q("Promoted to live Steer", { description: "Sent directly to the active agent." }), y();
    } catch (s) {
      q("Could not promote queued task", { description: String(s), type: "error" });
    }
  }, o = async () => {
    m(!0);
    try {
      await L.retryRun(t.id), q("Retrying task", { description: t.title }), y();
    } catch (r) {
      q("Retry failed", { description: String(r), type: "error" });
    } finally {
      m(!1);
    }
  }, J = async () => {
    m(!0);
    try {
      await L.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), q("Plan approved", { description: "Switched task to safe execution mode" }), y();
    } catch (r) {
      q("Execution failed to start", { description: String(r), type: "error" });
    } finally {
      m(!1);
    }
  }, Y = async () => {
    const r = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(r), q("CLI attach command copied", { description: r });
    } catch {
      q("CLI attach command", { description: r });
    }
  }, V = async () => {
    try {
      await L.interrupt(t.id), y();
    } catch (r) {
      q("Interrupt failed", { description: String(r), type: "error" });
    }
  }, j = async (r) => {
    if (window.confirm(`Restore files to checkpoint ${r}?`))
      try {
        await L.restoreCheckpoint(t.id, r), q("Checkpoint restored", { description: r }), y();
      } catch (s) {
        q("Restore failed", { description: String(s), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !k && b && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: b,
            children: /* @__PURE__ */ e(me, { size: 15 })
          }
        ),
        /* @__PURE__ */ e("span", { className: "ac-crumb-ws", children: t.workspace_name }),
        /* @__PURE__ */ e("span", { className: "ac-crumb-sep", "aria-hidden": "true", children: "/" }),
        /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("h3", { className: "ac-crumb-title", children: t.title })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-right", children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: `ac-bar-btn ${B > 0 ? "is-working" : f ? "is-active" : ""}`,
            "data-testid": "subagents-toggle-btn",
            title: "View or spawn background/foreground sub-agents",
            onClick: () => w((r) => !r),
            children: [
              /* @__PURE__ */ e(
                "span",
                {
                  className: `ac-dot ${B > 0 ? "ac-dot-running" : "ac-dot-completed"}`,
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ e("span", { children: B > 0 ? `${B} ${B === 1 ? "agent" : "agents"} working` : c.length > 0 ? `Sub-agents (${c.length})` : "Sub-agents" })
            ]
          }
        ),
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: $,
            onClick: () => {
              o();
            },
            children: [
              /* @__PURE__ */ e(Je, { size: 13 }),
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
              Y();
            },
            children: [
              /* @__PURE__ */ e(Be, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        M && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: M, children: [
          /* @__PURE__ */ e(pe, { size: 13 }),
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
          V();
        }, children: [
          /* @__PURE__ */ e(Me, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        R && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${i ? "is-active" : ""}`,
            "aria-label": i ? "Hide inspector panel" : "Show inspector panel",
            title: i ? "Hide inspector" : "Show inspector",
            onClick: R,
            children: /* @__PURE__ */ e(ze, { size: 15 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-thread-stage", children: [
      /* @__PURE__ */ e("div", { className: "ac-events-scroll", children: /* @__PURE__ */ a("div", { className: "ac-events-inner", children: [
        /* @__PURE__ */ a("div", { className: "ac-run-subbar", children: [
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: t.engine }),
          t.branch && /* @__PURE__ */ e("span", { className: "ac-sub-tag ac-mono", children: t.branch.replace(/^praisonai\//, "") }),
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: tt[t.mode] ?? t.mode }),
          /* @__PURE__ */ a("span", { className: "ac-sub-tag", children: [
            "Sub-agents: ",
            t.subagent_mode === "foreground" ? "Foreground" : "Background"
          ] }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
          g.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: g.slice(0, 3).map((r) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-undo-pill",
              title: `Restore ${r.message || r.id}`,
              onClick: () => {
                j(r.id);
              },
              children: [
                "Undo ",
                r.id.slice(0, 7)
              ]
            },
            r.id
          )) })
        ] }),
        n.map((r) => {
          if (r.type === "message.user")
            return /* @__PURE__ */ a("div", { id: `turn-${r.seq}`, className: "ac-prose-user", children: [
              r.payload.from_queue === !0 && /* @__PURE__ */ e("span", { className: "ac-queue-origin-pill", children: "From queue" }),
              /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(r.payload.text || "") })
            ] }, r.seq);
          if (r.type === "message.completed")
            return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(ue, { children: String(r.payload.text || "") }) }, r.seq);
          if (r.type === "step.thinking")
            return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
              /* @__PURE__ */ e("span", { children: String(r.payload.text || "Working…") })
            ] }, r.seq);
          if (r.type === "tool.call" || r.type === "tool.result") {
            const s = at(r);
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e(ge, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: s.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: s.title })
              ] }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: JSON.stringify(r.payload, null, 2) })
            ] }, r.seq);
          }
          if (r.type === "subagent.started" || r.type === "subagent.completed" || r.type === "subagent.failed") {
            const s = r.payload.subagent ?? {}, T = String(s.name || "sub-agent"), W = String(s.mode || "background"), le = String(s.task || ""), Re = r.type === "subagent.started" ? `Started ${W} sub-agent "${T}": ${le}` : r.type === "subagent.completed" ? `Sub-agent "${T}" finished` : `Sub-agent "${T}" failed: ${String(r.payload.error || s.error || "error")}`;
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => w(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Sub-agent" }),
                  /* @__PURE__ */ e("span", { children: Re })
                ]
              },
              r.seq
            );
          }
          if (r.type === "run.steered") {
            const s = r.payload.injected_live === !0;
            return /* @__PURE__ */ a("div", { className: "ac-banner", children: [
              /* @__PURE__ */ e("strong", { children: s ? "Steered live:" : "Steered:" }),
              " ",
              String(r.payload.instruction || "")
            ] }, r.seq);
          }
          return r.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("strong", { children: "Task could not complete" }),
              /* @__PURE__ */ e("p", { children: String(r.payload.error || "Unknown error") })
            ] }),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: $,
                onClick: () => {
                  o();
                },
                children: "Retry Task"
              }
            )
          ] }, r.seq) : null;
        }),
        t.status === "running" && !P && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        P && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(ue, { children: P }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: $,
              onClick: () => {
                J();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: A })
      ] }) }),
      !i && !z && M && /* @__PURE__ */ e(
        Ye,
        {
          run: t,
          events: n,
          diff: h,
          checkpoints: g,
          subagents: c,
          pendingApprovals: C,
          terminalEnabled: N,
          onOpenDiff: M,
          onOpenTerminal: v ?? M,
          onOpenInbox: O ?? M,
          onOpenSubagents: () => w(!0),
          onDismiss: () => D(!0)
        }
      )
    ] }),
    f && /* @__PURE__ */ e(
      et,
      {
        run: t,
        subagents: c,
        onRefresh: y,
        onClose: () => w(!1)
      }
    ),
    p.length > 0 && /* @__PURE__ */ a("section", { className: "ac-queue-strip", "data-testid": "queued-messages-bar", "aria-label": "Queued follow-up tasks", children: [
      /* @__PURE__ */ a("div", { className: "ac-queue-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Queued (",
          p.length,
          ")"
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-hint", children: "Waits for the current task to complete, then runs in order" })
      ] }),
      /* @__PURE__ */ e("ul", { className: "ac-queue-list", children: p.map((r, s) => /* @__PURE__ */ a("li", { className: "ac-queue-item", "data-testid": `queued-item-${r.id}`, children: [
        /* @__PURE__ */ a("span", { className: "ac-queue-idx", children: [
          "#",
          s + 1
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-text", children: r.text }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-queue-act",
            title: "Send as live Steer right now",
            onClick: () => {
              G(r.id);
            },
            children: "Steer now"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn ac-icon-btn-sm",
            "aria-label": "Remove queued task",
            title: "Remove from queue",
            onClick: () => {
              l(r.id);
            },
            children: /* @__PURE__ */ e(se, { size: 12 })
          }
        )
      ] }, r.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-thread-composer-wrap", children: [
      /* @__PURE__ */ a("div", { className: "ac-composer-mode-bar", "data-testid": "busy-mode-bar", children: [
        /* @__PURE__ */ e("span", { className: "ac-composer-mode-label", children: t.status === "running" ? "Agent is working:" : "While working:" }),
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Mid-flight message mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${d === "steer" ? "is-active" : ""}`,
              "aria-pressed": d === "steer",
              title: "Send information live to steer the agent while it works",
              onClick: () => {
                K("steer");
              },
              children: "Steer"
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${d === "queue" ? "is-active" : ""}`,
              "aria-pressed": d === "queue",
              title: "Queue the next question/task to wait until the current task finishes",
              onClick: () => {
                K("queue");
              },
              children: [
                "Queue",
                p.length > 0 ? ` (${p.length})` : ""
              ]
            }
          )
        ] }),
        t.status === "running" && /* @__PURE__ */ e("span", { className: "ac-composer-mode-hint", children: d === "steer" ? "Alt+Enter to Queue instead" : "Alt+Enter to Steer live instead" })
      ] }),
      /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (r) => {
        Z(r);
      }, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-thread-input",
            placeholder: t.status === "running" ? d === "queue" ? "Queue next question or task (waits for completion)…" : "Steer the agent live while it works…" : "Ask anything, follow up, or request a change…",
            value: I,
            onChange: (r) => _(r.target.value),
            onKeyDown: x
          }
        ),
        t.status === "running" && I.trim() && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs ac-alt-send",
            disabled: $,
            onClick: () => {
              S(d === "steer" ? "queue" : "steer");
            },
            children: d === "steer" ? "Queue" : "Steer"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": t.status === "running" ? d === "queue" ? "Queue" : "Steer" : "Send",
            title: t.status === "running" ? d === "queue" ? "Queue for next turn" : "Steer agent live" : "Send follow-up",
            disabled: $ || !I.trim(),
            children: /* @__PURE__ */ e(be, { size: 15 })
          }
        )
      ] })
    ] })
  ] });
}
const Ne = te.SDK_FEATURES?.includes("ws-hook") && typeof te.useWebSocket == "function" ? te.useWebSocket : null;
function fe(t, n = {}) {
  if (Ne)
    return Ne(t, n);
  const [c, p] = u("closed"), [h, g] = u(0), C = ee(null), N = ee(n);
  N.current = n;
  const y = (n.enabled ?? !0) && !!t;
  X(() => {
    if (!y || !t) {
      p("closed");
      return;
    }
    let k = !1;
    return p("connecting"), re(t, N.current.protocols).then((b) => {
      if (k) {
        b.close();
        return;
      }
      C.current = b;
      const i = () => {
        k || (p("open"), N.current.onOpen?.(b));
      };
      b.addEventListener("open", i), b.addEventListener("message", (R) => {
        if (!k && (N.current.onMessage?.(R), N.current.onJson))
          try {
            N.current.onJson(JSON.parse(String(R.data)));
          } catch {
          }
      }), b.addEventListener("close", (R) => {
        C.current === b && (C.current = null), k || (p("closed"), N.current.onClose?.(R));
      }), b.readyState === 1 && i();
    }).catch(() => {
      k || p("closed");
    }), () => {
      k = !0, C.current?.close(), C.current = null;
    };
  }, [y, t, h]);
  const M = ae((k) => !C.current || C.current.readyState !== 1 ? !1 : (C.current.send(k), !0), []), v = ae((k) => M(JSON.stringify(k)), [M]), O = ae(() => g((k) => k + 1), []);
  return { status: c, connected: c === "open", send: M, sendJson: v, reconnect: O };
}
const nt = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, st = /\x1b\[[0-?]*[ -/]*[@-~]/g, it = /\x1b[@-Z\\-_]/g;
function ct(t) {
  return t.replace(nt, "").replace(st, "").replace(it, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function lt({ workspaceId: t, terminalEnabled: n, events: c }) {
  const [p, h] = u(""), [g, C] = u(""), N = ee(null);
  X(() => {
    h("");
  }, [n, t]);
  const { connected: y, sendJson: M } = fe(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (b) => {
        const i = ct(String(b.data));
        i && h((R) => (R + i).slice(-2e4));
      }
    }
  );
  X(() => {
    N.current && (N.current.scrollTop = N.current.scrollHeight);
  }, [p]);
  const v = (b) => {
    b.preventDefault(), y && (M({ type: "input", data: `${g}
` }), C(""));
  }, O = () => {
    y && M({ type: "input", data: "" });
  }, k = c.filter((b) => b.type === "tool.call" || b.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(ne, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !y,
              title: "Send interrupt (Ctrl+C)",
              onClick: O,
              children: "Ctrl+C"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              onClick: () => h(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? y ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(ne, { children: [
      /* @__PURE__ */ e("pre", { ref: N, className: "ac-term-output", children: p || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: v, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: g,
            onChange: (b) => C(b.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !y, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: k.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : k.map((b) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      b.type,
      "] ",
      JSON.stringify(b.payload, null, 2)
    ] }, b.seq)) })
  ] });
}
function rt(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const c = Math.floor(n / 60);
  if (c < 60) return `${c}m`;
  const p = Math.floor(c / 60);
  if (p < 24) return `${p}h`;
  const h = Math.floor(p / 24);
  return h < 30 ? `${h}d` : `${Math.floor(h / 30)}mo`;
}
function ot({
  workspaces: t,
  runs: n,
  allowWebAdd: c,
  activeRunId: p,
  splitRunId: h,
  pendingApprovals: g,
  onSelectRun: C,
  onDeleteRun: N,
  onNewRun: y,
  onAddWorkspace: M,
  onRemoveWorkspace: v,
  onOpenInbox: O,
  onOpenTerminal: k,
  onToggleCollapse: b
}) {
  const i = Ae(), [R, I] = u(!1), [_, $] = u(""), [m, z] = u(""), [D, Q] = u(!1), [w, d] = u(""), A = Ie() === "dark", B = () => {
    te.SDK_FEATURES?.includes("theme-control") && typeof te.toggleThemeMode == "function" ? te.toggleThemeMode() : i?.toggleColorMode();
  }, f = async () => {
    if (_.trim()) {
      d("");
      try {
        await M(_.trim()), $(""), I(!1);
      } catch (S) {
        d(S instanceof Error ? S.message : String(S));
      }
    }
  }, P = m.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => y(t[0]?.id),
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
              i ? i.openPalette() : Q((S) => !S);
            },
            children: /* @__PURE__ */ e(ve, { size: 15 })
          }
        ),
        b && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Collapse sidebar",
            title: "Collapse sidebar",
            onClick: b,
            children: /* @__PURE__ */ e(me, { size: 15 })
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
          onClick: () => y(t[0]?.id),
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
          className: `ac-nav-item ${g > 0 ? "has-badge" : ""}`,
          onClick: O,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(de, { size: 15 }),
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
          onClick: k,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(he, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      c && !R && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => I(!0),
          children: [
            /* @__PURE__ */ e(Le, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (D || n.length > 4) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(ve, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Filter tasks…",
            value: m,
            onChange: (S) => z(S.target.value),
            "aria-label": "Filter tasks"
          }
        )
      ] }),
      c && R && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: _,
            autoFocus: !0,
            onChange: (S) => $(S.target.value),
            onKeyDown: (S) => {
              S.key === "Enter" && f(), S.key === "Escape" && I(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            f();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => I(!1), children: "Cancel" })
        ] }),
        w && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: w })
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
      t.map((S) => {
        const Z = n.filter(
          (x) => x.workspace_id === S.id && (!P || x.title.toLowerCase().includes(P) || x.branch.toLowerCase().includes(P))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${S.path}${S.branch ? ` (${S.branch})` : ""} — Click to start a task`,
                onClick: () => y(S.id),
                children: [
                  /* @__PURE__ */ e($e, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: S.name }),
                  S.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: S.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${S.name}`,
                  title: `New task in ${S.name}`,
                  onClick: () => y(S.id),
                  children: /* @__PURE__ */ e(oe, { size: 13 })
                }
              ),
              c && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${S.name}`,
                  title: `Remove ${S.name}`,
                  onClick: () => {
                    v(S.id);
                  },
                  children: /* @__PURE__ */ e(se, { size: 13 })
                }
              )
            ] })
          ] }),
          Z.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: Z.map((x) => {
            const K = x.id === p, l = x.id === h, G = rt(x.updated_at || x.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${K ? "is-active" : ""} ${l ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (o) => C(x.id, o.metaKey || o.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${x.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: x.title }),
                      (x.active_subagents ?? 0) > 0 && /* @__PURE__ */ a(
                        "span",
                        {
                          className: "ac-run-subbadge",
                          title: `${x.active_subagents} sub-agent(s) working in background`,
                          children: [
                            x.active_subagents,
                            " bg"
                          ]
                        }
                      ),
                      G && /* @__PURE__ */ e("span", { className: "ac-run-age", children: G })
                    ] }),
                    (x.additions > 0 || x.deletions > 0 || x.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: x.engine }),
                      (x.additions > 0 || x.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          x.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          x.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                p && p !== x.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${x.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => C(x.id, !0),
                    children: /* @__PURE__ */ e(We, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${x.title}`,
                    title: "Delete task",
                    onClick: () => {
                      N(x.id);
                    },
                    children: /* @__PURE__ */ e(se, { size: 13 })
                  }
                )
              ] })
            ] }, x.id);
          }) })
        ] }, S.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: B,
          "aria-pressed": A,
          "aria-label": A ? "Switch to light theme" : "Switch to dark theme",
          title: A ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            A ? /* @__PURE__ */ e(Fe, { size: 14 }) : /* @__PURE__ */ e(Oe, { size: 14 }),
            /* @__PURE__ */ e("span", { children: A ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      i && /* @__PURE__ */ e(i.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const dt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function ut(t) {
  if (!t) return [];
  const n = [];
  let c = 0, p = 0, h = !1;
  for (const g of t.split(`
`)) {
    const C = dt.exec(g);
    if (C) {
      c = Number(C[1]), p = Number(C[2]), h = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: g });
      continue;
    }
    h && (g.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: p++, text: g.slice(1) }) : g.startsWith("-") ? n.push({ kind: "del", oldLine: c++, newLine: null, text: g.slice(1) }) : g.startsWith(" ") && n.push({ kind: "context", oldLine: c++, newLine: p++, text: g.slice(1) }));
  }
  return n;
}
function ht(t) {
  const n = [];
  let c = 0;
  for (; c < t.length; ) {
    const p = t[c];
    if (p.kind === "hunk" || p.kind === "context") {
      n.push({ left: p, right: p }), c++;
      continue;
    }
    const h = [], g = [];
    for (; c < t.length && t[c].kind === "del"; ) h.push(t[c++]);
    for (; c < t.length && t[c].kind === "add"; ) g.push(t[c++]);
    const C = Math.max(h.length, g.length);
    for (let N = 0; N < C; N++)
      n.push({ left: h[N] ?? null, right: g[N] ?? null });
  }
  return n;
}
function pt({ run: t, diff: n, onRefresh: c, onCommentsSent: p }) {
  const [h, g] = u(""), [C, N] = u("unified"), [y, M] = u([]), [v, O] = u(null), [k, b] = u(""), [i, R] = u(""), [I, _] = u(""), [$, m] = u(null), [z, D] = u(!1), Q = n?.files ?? [];
  X(() => {
    Q.length > 0 && !Q.some((l) => l.path === h) && g(Q[0].path);
  }, [Q, h]);
  const w = Q.find((l) => l.path === h) ?? Q[0] ?? null, d = ce(() => ut(w?.patch ?? ""), [w?.patch]), U = ce(() => ht(d), [d]), A = () => {
    !v || !k.trim() || (M((l) => [
      ...l,
      {
        id: `${v.path}:${v.side}:${v.line}:${Date.now()}`,
        path: v.path,
        line: v.line,
        side: v.side,
        body: k.trim()
      }
    ]), b(""), O(null));
  }, B = async () => {
    if (!(y.length === 0 && !i.trim())) {
      D(!0);
      try {
        await L.sendMessage(t.id, i.trim(), y), M([]), R(""), q("Review feedback sent", { description: `Sent to ${t.title}` }), p();
      } catch (l) {
        q("Failed to send feedback", { description: String(l), type: "error" });
      } finally {
        D(!1);
      }
    }
  }, f = (l) => {
    (l.metaKey || l.ctrlKey) && l.key === "Enter" && (l.preventDefault(), B());
  }, P = async () => {
    if (I.trim()) {
      D(!0);
      try {
        const l = await L.commit(t.id, I.trim());
        _(""), q("Committed changes", { description: `Commit ${l.sha}` }), c();
      } catch (l) {
        q("Commit failed", { description: String(l), type: "error" });
      } finally {
        D(!1);
      }
    }
  }, S = async () => {
    D(!0);
    try {
      const l = await L.mergeWorktree(t.id);
      q("Worktree merged", { description: `Merged ${l.branch}` }), c();
    } catch (l) {
      q("Merge failed", { description: String(l), type: "error" });
    } finally {
      D(!1);
    }
  }, Z = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      D(!0);
      try {
        await L.discardWorktree(t.id), q("Worktree discarded", { description: t.branch }), c();
      } catch (l) {
        q("Discard failed", { description: String(l), type: "error" });
      } finally {
        D(!1);
      }
    }
  }, x = async () => {
    D(!0);
    try {
      const l = await L.openshipReview(t.id);
      m({ kind: "Self-Review", data: l }), q("OpenShip Self-Review", {
        description: l.available ? `Branch ${String(l.branch || t.branch)} checked` : String(l.error || "Unavailable")
      });
    } catch (l) {
      q("OpenShip Review failed", { description: String(l), type: "error" });
    } finally {
      D(!1);
    }
  }, K = async () => {
    D(!0);
    try {
      const l = await L.openshipDraftPr(t.id, t.title);
      m({ kind: "Draft PR", data: l }), q("OpenShip Draft PR", {
        description: String(l.url || l.error || l.result || "Draft PR requested")
      });
    } catch (l) {
      q("Draft PR failed", { description: String(l), type: "error" });
    } finally {
      D(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          Q.length,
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
            className: `ac-btn ac-btn-xs ${C === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => N("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${C === "split" ? "ac-btn-active" : ""}`,
            onClick: () => N("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: c, children: "Refresh" })
      ] })
    ] }),
    Q.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${C === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: Q.map((l) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${w?.path === l.path ? "is-selected" : ""}`,
          onClick: () => g(l.path),
          children: [
            /* @__PURE__ */ e("span", { className: "ac-file-path", children: l.path }),
            /* @__PURE__ */ a("span", { className: "ac-file-counts", children: [
              /* @__PURE__ */ a("span", { className: "ac-add", children: [
                "+",
                l.additions
              ] }),
              " ",
              /* @__PURE__ */ a("span", { className: "ac-del", children: [
                "-",
                l.deletions
              ] })
            ] })
          ]
        }
      ) }, l.path)) }),
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": w?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: w?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        C === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: d.map((l, G) => {
          const o = l.newLine ?? l.oldLine, J = l.kind === "del" ? "old" : "new", Y = y.filter(
            (V) => V.path === w?.path && V.line === o && V.side === J
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${l.kind}`,
                onClick: () => {
                  l.kind !== "hunk" && w && o && O({ path: w.path, line: o, side: J });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: l.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: l.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: l.text })
                ]
              }
            ),
            Y.map((V) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: V.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => M((j) => j.filter((r) => r.id !== V.id)),
                  children: "Remove"
                }
              )
            ] }, V.id)),
            v && w && v.path === w.path && v.line === o && v.side === J && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${w.path}:${o}...`,
                  value: k,
                  autoFocus: !0,
                  onChange: (V) => b(V.target.value),
                  onKeyDown: (V) => {
                    V.key === "Enter" ? (V.preventDefault(), A()) : V.key === "Escape" && O(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: A, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => O(null), children: "Cancel" })
            ] })
          ] }, G);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: U.map((l, G) => {
          const o = l.left?.oldLine ?? null, J = l.right?.newLine ?? null, Y = y.filter(
            (j) => j.path === w?.path && (j.side === "old" && o !== null && j.line === o || j.side === "new" && J !== null && j.line === J)
          ), V = !!(v && w && v.path === w.path) && (v?.side === "old" && o !== null && v.line === o || v?.side === "new" && J !== null && v.line === J);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${l.left?.kind ?? "empty"}`,
                  onClick: () => {
                    l.left && l.left.kind !== "hunk" && w && l.left.oldLine && O({ path: w.path, line: l.left.oldLine, side: "old" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: l.left?.oldLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: l.left?.text ?? "" })
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${l.right?.kind ?? "empty"}`,
                  onClick: () => {
                    l.right && l.right.kind !== "hunk" && w && l.right.newLine && O({ path: w.path, line: l.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: l.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: l.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            Y.map((j) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                j.side,
                ":",
                j.line,
                "] ",
                j.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => M((r) => r.filter((s) => s.id !== j.id)),
                  children: "Remove"
                }
              )
            ] }, j.id)),
            V && v && w && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${w.path}:${v.line} (${v.side})...`,
                  value: k,
                  autoFocus: !0,
                  onChange: (j) => b(j.target.value),
                  onKeyDown: (j) => {
                    j.key === "Enter" ? (j.preventDefault(), A()) : j.key === "Escape" && O(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: A, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => O(null), children: "Cancel" })
            ] })
          ] }, G);
        }) })
      ] })
    ] }),
    $ && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          $.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify($.data, null, 2) })
    ] }),
    (y.length > 0 || Q.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (y.length > 0 || Q.length > 0) && /* @__PURE__ */ a(ne, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: y.length > 0 ? `${y.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: i,
              onChange: (l) => R(l.target.value),
              onKeyDown: f
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: z || y.length === 0 && !i.trim(),
              onClick: () => {
                B();
              },
              children: [
                "Send Review (",
                y.length,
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
              value: I,
              onChange: (l) => _(l.target.value),
              onKeyDown: (l) => {
                l.key === "Enter" && I.trim() && !z && (l.preventDefault(), P());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: z || !I.trim(),
              onClick: () => {
                P();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(ne, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
            S();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: z, onClick: () => {
            Z();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
          x();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
          K();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ke(t) {
  const [n, c] = u(null), [p, h] = u([]), [g, C] = u([]), [N, y] = u([]), [M, v] = u(null), [O, k] = u([]), b = ae(async () => {
    if (t)
      try {
        const [I, _, $] = await Promise.all([
          L.getRun(t),
          L.diff(t),
          L.checkpoints(t)
        ]);
        c(I.run), h(I.events), C(I.subagents ?? []), y(I.queued ?? []), v(_), k($.checkpoints);
      } catch {
      }
  }, [t]), i = ee(null), R = ae(() => {
    i.current === null && (i.current = setTimeout(() => {
      i.current = null, b();
    }, 150));
  }, [b]);
  return X(() => {
    if (!t) {
      c(null), h([]), C([]), y([]), v(null), k([]);
      return;
    }
    return b(), () => {
      i.current !== null && (clearTimeout(i.current), i.current = null);
    };
  }, [b, t]), fe(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    ...typeof globalThis.__AIUI_SDK__ < "u" ? { cursorParam: "after_seq" } : {},
    onJson: (I) => {
      const _ = I;
      if (!(!_ || typeof _.seq != "number"))
        if (h(($) => $.some((m) => m.seq === _.seq) ? $ : [...$, _]), _.type === "queue.updated") {
          const $ = _.payload.queued;
          Array.isArray($) && y($), R();
        } else (_.type === "run.completed" || _.type === "run.failed" || _.type === "run.interrupted" || _.type === "run.retried" || _.type === "diff.updated" || _.type.startsWith("subagent.")) && R();
    }
  }), { run: n, events: p, subagents: g, queued: N, diff: M, checkpoints: O, refresh: b };
}
function mt() {
  const t = ie("code:workspaces", (s) => L.workspaces(s), { intervalMs: 2e4 }), n = ie("code:runs", (s) => L.runs(void 0, s), { intervalMs: 15e3 }), c = ie("code:engines", (s) => L.engines(s), { intervalMs: 6e4 }), p = ie("code:health", (s) => L.health(s), { intervalMs: 2e4 }), h = ie("code:approvals", (s) => L.approvals(void 0, s), { intervalMs: 15e3 }), g = t.data?.workspaces ?? [], C = t.data?.allow_web_add ?? !1, N = n.data?.runs ?? [], y = c.data?.engines ?? [], M = h.data?.approvals ?? [], v = M.filter((s) => s.status === "pending").length + N.filter((s) => s.mode === "plan" && s.status === "completed" || s.status === "failed").length, O = p.data?.terminal_enabled ?? !1, [k, b] = u(""), [i, R] = u(""), [I, _] = u(0), [$, m] = u(""), [z, D] = u("diff"), [Q, w] = u("thread"), [d, U] = u(null), [A, B] = u(!0), [f, P] = u(!1), S = ee({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: h.refresh
  });
  S.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: h.refresh
  };
  const Z = ee({}), x = ae((s) => {
    Z.current[s] || (Z.current[s] = setTimeout(() => {
      delete Z.current[s], S.current[s]();
    }, 250));
  }, []);
  X(() => {
    const s = Z.current;
    return () => {
      Object.values(s).forEach((T) => {
        T && clearTimeout(T);
      });
    };
  }, []), fe("/api/plugins/code/ws/events", {
    onJson: (s) => {
      const T = s;
      if (!(!T || typeof T.type != "string"))
        if (T.type === "approval.requested") {
          const W = String(T.payload.tool_name || "tool");
          q("Approval required", { description: `${W} requested in task ${T.run_id}` }), _e.push({
            title: `Approval needed: ${W}`,
            type: "warning",
            category: "code-approval"
          }), x("approvals");
        } else if (T.type === "approval.resolved")
          x("approvals");
        else if (T.type === "ui.control") {
          const W = T.payload;
          if (typeof W.run_id == "string" && W.run_id && (b(W.run_id), w("thread")), W.clear_split === !0 ? m("") : typeof W.split_run_id == "string" && W.split_run_id && m(W.split_run_id), (W.tab === "diff" || W.tab === "inbox" || W.tab === "terminal") && (D(W.tab), P(!0), (W.tab === "diff" || W.tab === "inbox") && w(W.tab)), W.open_new_run === !0) {
            const le = typeof W.workspace_id == "string" && W.workspace_id ? W.workspace_id : "";
            b(""), P(!1), le && R(le), w("thread");
          }
          (W.refresh === !0 || W.run_id || W.split_run_id) && (x("workspaces"), x("runs"), x("approvals"));
        } else (T.type.startsWith("run.") || T.type.startsWith("subagent.") || T.type === "diff.updated") && x("runs");
    }
  }), X(() => {
    const s = () => {
      b(""), m(""), P(!1), w("thread");
    }, T = () => {
      D("inbox"), P(!0), w("inbox");
    };
    return window.addEventListener("aiui-code:new-run", s), window.addEventListener("aiui-code:open-inbox", T), () => {
      window.removeEventListener("aiui-code:new-run", s), window.removeEventListener("aiui-code:open-inbox", T);
    };
  }, []);
  const K = ke(k), l = ke($), G = (s, T) => {
    T && k && s !== k ? m((W) => W === s ? "" : s) : (b(s), $ === s && m("")), w("thread");
  }, o = async (s) => {
    await L.deleteRun(s), k === s && (b(""), P(!1)), $ === s && m(""), await n.refresh();
  }, J = async (s) => {
    const T = await L.createRun(s);
    await n.refresh(), b(T.id), w("thread");
  }, Y = async (s) => {
    await L.addWorkspace(s), await t.refresh();
  }, V = async (s) => {
    await L.removeWorkspace(s), await t.refresh();
  }, j = (s) => {
    b(""), m(""), P(!1), _((T) => T + 1), s && R(s), w("thread");
  }, r = [
    "ac-shell",
    `ac-mobile-${Q}`,
    A ? "" : "ac-sidebar-collapsed",
    f ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: r, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((s) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${Q === s ? "is-active" : ""}`,
        onClick: () => {
          w(s), (s === "diff" || s === "inbox") && (D(s), P(!0));
        },
        children: s === "runs" ? "Tasks" : s === "thread" ? "Chat" : s === "inbox" && v > 0 ? `Inbox (${v})` : s[0].toUpperCase() + s.slice(1)
      },
      s
    )) }),
    A && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      ot,
      {
        workspaces: g,
        runs: N,
        allowWebAdd: C,
        activeRunId: k,
        splitRunId: $,
        pendingApprovals: v,
        onSelectRun: G,
        onDeleteRun: o,
        onNewRun: j,
        onAddWorkspace: Y,
        onRemoveWorkspace: V,
        onOpenInbox: () => {
          D("inbox"), P(!0), w("inbox");
        },
        onOpenTerminal: () => {
          D("terminal"), P(!0), w("diff");
        },
        onToggleCollapse: () => B(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${$ ? "is-split" : ""}`, children: [
      K.run ? /* @__PURE__ */ e(
        ye,
        {
          run: K.run,
          events: K.events,
          subagents: K.subagents,
          queued: K.queued,
          diff: K.diff,
          checkpoints: K.checkpoints,
          pendingApprovals: v,
          terminalEnabled: O,
          sidebarOpen: A,
          onToggleSidebar: () => B((s) => !s),
          inspectorOpen: f,
          onToggleInspector: () => P((s) => !s),
          onRefresh: () => {
            K.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            D("diff"), P(!0), w("diff");
          },
          onOpenTerminal: () => {
            D("terminal"), P(!0), w("diff");
          },
          onOpenInbox: () => {
            D("inbox"), P(!0), w("inbox");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !A && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => B(!0),
                children: /* @__PURE__ */ e(me, { size: 15 })
              }
            ),
            /* @__PURE__ */ e("span", { className: "ac-session-label", children: "New session" })
          ] }),
          /* @__PURE__ */ e("div", { className: "ac-canvas-bar-right", children: v > 0 && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-attention",
              onClick: () => {
                D("inbox"), P(!0);
              },
              children: [
                /* @__PURE__ */ e(de, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox (",
                  v,
                  ")"
                ] })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ e(
          Xe,
          {
            workspaces: g,
            engines: y,
            defaultWorkspaceId: i || g[0]?.id,
            onCreate: J
          },
          I
        )
      ] }),
      $ && l.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            l.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => m(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ye,
          {
            run: l.run,
            events: l.events,
            subagents: l.subagents,
            queued: l.queued,
            checkpoints: l.checkpoints,
            onRefresh: () => {
              l.refresh(), n.refresh();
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
              "aria-selected": z === "diff",
              className: `ac-tab ${z === "diff" ? "is-active" : ""}`,
              onClick: () => D("diff"),
              children: [
                /* @__PURE__ */ e(pe, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  K.run ? ` (${K.run.changed_files})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": z === "inbox",
              className: `ac-tab ${z === "inbox" ? "is-active" : ""}`,
              onClick: () => D("inbox"),
              children: [
                /* @__PURE__ */ e(de, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox",
                  v > 0 ? ` (${v})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": z === "terminal",
              className: `ac-tab ${z === "terminal" ? "is-active" : ""}`,
              onClick: () => D("terminal"),
              children: [
                /* @__PURE__ */ e(he, { size: 13 }),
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
            onClick: () => P(!1),
            children: /* @__PURE__ */ e(se, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        z === "diff" && K.run && /* @__PURE__ */ e(
          pt,
          {
            run: K.run,
            diff: K.diff,
            onRefresh: () => {
              K.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              K.refresh(), n.refresh();
            }
          }
        ),
        z === "diff" && !K.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        z === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: M,
            runs: N,
            onRefresh: () => {
              h.refresh(), n.refresh(), K.refresh();
            },
            onSelectRun: (s) => G(s, !1)
          }
        ),
        z === "terminal" && /* @__PURE__ */ e(
          lt,
          {
            workspaceId: K.run?.workspace_id ?? g[0]?.id ?? "",
            terminalEnabled: O,
            events: K.events
          }
        )
      ] })
    ] }),
    d !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: g,
        engines: y,
        defaultWorkspaceId: d || g[0]?.id,
        onClose: () => U(null),
        onCreate: J
      }
    )
  ] });
}
const we = "aiui-code-plugin-styles";
function bt() {
  if (typeof document > "u" || document.getElementById(we)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (p) => p.href === t
  )) return;
  const c = document.createElement("link");
  c.id = we, c.rel = "stylesheet", c.href = t, document.head.appendChild(c);
}
bt();
Pe(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Ee
);
Te("code", mt);
Ce({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
Ce({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  mt as default
};
