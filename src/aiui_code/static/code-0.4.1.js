import ie, { openWebSocket as ue, fetchJson as A, notify as P, Markdown as me, useThemeMode as Pe, useLiveData as oe, notifications as qe, registerLayout as Ae, registerPage as De, registerCommand as Re } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as le } from "react/jsx-runtime";
import { createContext as Le, useContext as Ee, useState as h, useEffect as ee, useMemo as de, useRef as se, useCallback as ce } from "react";
const Me = Le(null);
function Ue() {
  return Ee(Me);
}
function Oe({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(Me.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const I = "/api/plugins/code", _ = {
  health: (t) => A(`${I}/health`, { signal: t }),
  engines: (t) => A(`${I}/engines`, { signal: t }),
  workspaces: (t) => A(`${I}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => A(`${I}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => A(`${I}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", i) => A(
    `${I}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: i }
  ),
  runs: (t, n, i = !1) => {
    const d = new URLSearchParams();
    t && d.set("workspace_id", t), i && d.set("include_archived", "1");
    const p = d.toString() ? `?${d.toString()}` : "";
    return A(`${I}/runs${p}`, { signal: n });
  },
  getToolResult: (t, n, i) => A(
    `${I}/runs/${encodeURIComponent(t)}/tool-results/${n}`,
    { signal: i }
  ),
  searchRuns: (t, n = 20, i) => A(
    `${I}/search?q=${encodeURIComponent(t)}&limit=${n}`,
    { signal: i }
  ),
  markRead: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/read`, {
    method: "POST",
    body: n === void 0 ? {} : { seq: n }
  }),
  updateRun: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}`, {
    method: "PATCH",
    body: n
  }),
  getRun: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}`,
    { signal: n }
  ),
  deleteRun: (t) => A(`${I}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => A(`${I}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => A(`${I}/runs`, { method: "POST", body: t }),
  listSubagents: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/subagents`, { signal: n }),
  spawnSubagent: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/subagents`,
    { method: "POST", body: n }
  ),
  setSubagentMode: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/subagents/mode`, {
    method: "POST",
    body: { subagent_mode: n }
  }),
  sendSubagentMessage: (t, n, i, d) => A(
    `${I}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/message`,
    {
      method: "POST",
      body: d === void 0 ? { text: i } : { text: i, background: d }
    }
  ),
  cancelSubagent: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/cancel`,
    { method: "POST", body: {} }
  ),
  sendMessage: (t, n, i = [], d) => A(`${I}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: d ? { text: n, line_comments: i, mode: d } : { text: n, line_comments: i }
  }),
  steer: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  listQueue: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/queue`,
    { signal: n }
  ),
  queueMessage: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/queue`,
    { method: "POST", body: { text: n } }
  ),
  removeQueuedMessage: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}`,
    { method: "DELETE" }
  ),
  promoteQueuedMessage: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}/promote`,
    { method: "POST", body: {} }
  ),
  setBusyMode: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/busy-mode`, {
    method: "POST",
    body: { busy_mode: n }
  }),
  interrupt: (t) => A(`${I}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => A(
    `${I}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => A(
    `${I}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => A(`${I}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, i = "") => A(`${I}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: i }
  }),
  checkpoints: (t, n) => A(`${I}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => A(
    `${I}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const i = t ? `?status=${encodeURIComponent(t)}` : "";
    return A(`${I}/approvals${i}`, { signal: n });
  },
  resolveApproval: (t, n, i = "once", d = "") => A(`${I}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: i, feedback: d }
  }),
  openRunSocket: (t, n = 0) => ue(`${I}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => ue(`${I}/ws/events`),
  openPtySocket: (t) => ue(`${I}/ws/pty/${encodeURIComponent(t)}`)
};
function G(t = 15, n = {}) {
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
function he({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function we({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function pe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function Ie({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function ge({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function _e({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function ve({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function re({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function Qe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function ye({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function Ve({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function Ge({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function Ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...G(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Te({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...G(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Xe({ approvals: t, runs: n, onRefresh: i, onSelectRun: d }) {
  const [p, k] = h({}), [S, v] = h(""), w = t.filter((l) => l.status === "pending"), R = n.filter((l) => l.mode === "plan" && l.status === "completed"), C = n.filter((l) => l.status === "failed"), E = w.length + R.length + C.length, f = async (l, $, q = "once") => {
    v(l);
    try {
      await _.resolveApproval(l, $, q, p[l] || ""), P($ ? "Action approved" : "Action denied", {
        description: q === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), i();
    } catch (M) {
      P("Approval update failed", { description: String(M), type: "error" });
    } finally {
      v("");
    }
  }, y = async (l) => {
    v(l);
    try {
      await _.sendMessage(l, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched run to safe execution mode" }), i(), d(l);
    } catch ($) {
      P("Failed to start plan execution", { description: String($), type: "error" });
    } finally {
      v("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        E,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: i, children: "Refresh" })
    ] }),
    t.length === 0 && R.length === 0 && C.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      R.map((l) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          l.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(l.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: S === l.id,
            onClick: () => {
              y(l.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${l.id}`)),
      C.map((l) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            l.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(l.id), children: "Inspect run" })
        ] }),
        l.error && /* @__PURE__ */ e("p", { className: "ac-error", children: l.error })
      ] }, `failed-${l.id}`)),
      t.map((l) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${l.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: l.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => d(l.run_id), children: "Open run" })
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(l.arguments, null, 2) }),
        l.diff_preview && /* @__PURE__ */ e("pre", { className: "ac-pre", children: l.diff_preview }),
        l.status === "pending" && /* @__PURE__ */ a("div", { className: "ac-approval-actions", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input",
              placeholder: "Optional steering note on deny…",
              value: p[l.id] || "",
              onChange: ($) => k((q) => ({ ...q, [l.id]: $.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: S === l.id,
                onClick: () => {
                  f(l.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            l.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: S === l.id,
                onClick: () => {
                  f(l.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: S === l.id,
                onClick: () => {
                  f(l.id, !1, "once");
                },
                children: "Deny"
              }
            )
          ] })
        ] })
      ] }, l.id))
    ] })
  ] });
}
function Ye({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: i,
  onClose: d,
  onCreate: p
}) {
  const [k, S] = h(i || t[0]?.id || ""), [v, w] = h(n.find((g) => g.available)?.id || "praisonai"), [R, C] = h(""), [E, f] = h("safe"), [y, l] = h(!0), [$, q] = h(""), [M, T] = h([]), [b, O] = h(""), [L, D] = h(!1), [N, u] = h("");
  ee(() => {
    if (!k) {
      T([]);
      return;
    }
    const g = new AbortController();
    return _.workspaceFiles(k, ".", g.signal).then((B) => T(B.files.slice(0, 60))).catch(() => T([])), () => g.abort();
  }, [k]);
  const x = b.trim() ? M.filter((g) => g.path.toLowerCase().includes(b.trim().toLowerCase())).slice(0, 8) : M.slice(0, 8), F = (g) => {
    const B = `@${g}`;
    q((X) => X.includes(B) ? X : X ? `${X}
${B} ` : `${B} `);
  }, Z = async (g) => {
    if (g.preventDefault(), !(!k || !$.trim())) {
      D(!0), u("");
      try {
        await p({ workspace_id: k, prompt: $.trim(), engine: v, model: R.trim(), mode: E, worktree: y }), d();
      } catch (B) {
        u(B instanceof Error ? B.message : String(B));
      } finally {
        D(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (g) => {
    Z(g);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: d, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: k, onChange: (g) => S(g.target.value), children: t.map((g) => /* @__PURE__ */ a("option", { value: g.id, children: [
        g.name,
        " (",
        g.path,
        ")"
      ] }, g.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: v, onChange: (g) => w(g.target.value), children: n.map((g) => /* @__PURE__ */ a("option", { value: g.id, children: [
          g.label,
          " ",
          g.available ? "" : "(not installed)"
        ] }, g.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: E, onChange: (g) => f(g.target.value), children: [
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
          value: R,
          onChange: (g) => C(g.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: y, onChange: (g) => l(g.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    M.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: b,
          onChange: (g) => O(g.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: x.map((g) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => F(g.path),
          children: [
            "@",
            g.path,
            g.is_dir ? "/" : ""
          ]
        },
        g.path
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
          onChange: (g) => q(g.target.value)
        }
      )
    ] }),
    N && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: N }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: d, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: L || !$.trim(), children: L ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const et = [
  {
    id: "plan",
    icon: Ve,
    title: "Start with a plan",
    subtitle: "Align on implementation before writing code",
    mode: "plan",
    prompt: "Inspect the repository structure and draft a clear implementation plan before making edits."
  },
  {
    id: "debug",
    icon: Je,
    title: "Debug an issue",
    subtitle: "Find root causes and fix tricky bugs",
    mode: "safe",
    prompt: "Review the core source files for potential bugs, edge cases, or security issues and explain how to fix them."
  },
  {
    id: "explore",
    icon: ye,
    title: "Explore this codebase",
    subtitle: "Map key files and explain how it works",
    mode: "safe",
    prompt: "List the main files in this folder and summarize how this project is organized."
  },
  {
    id: "tests",
    icon: Ge,
    title: "Add unit tests",
    subtitle: "Draft focused tests for critical logic",
    mode: "safe",
    prompt: "Identify the most important untested functionality in this folder and add focused unit tests."
  }
];
function tt({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: i,
  onCreate: d
}) {
  const [p, k] = h(i || t[0]?.id || ""), [S, v] = h(n.find((s) => s.available)?.id || "praisonai"), [w, R] = h("safe"), [C, E] = h("background"), [f, y] = h(!0), [l, $] = h(""), [q, M] = h(!1), [T, b] = h(!1), [O, L] = h([]), [D, N] = h(""), [u, x] = h(""), [F, Z] = h(!1), [g, B] = h("");
  ee(() => {
    i && k(i);
  }, [i]), ee(() => {
    !p && t.length > 0 && k(t[0].id);
  }, [p, t]), ee(() => {
    if (!p) {
      L([]);
      return;
    }
    const s = new AbortController();
    return _.workspaceFiles(p, ".", s.signal).then((K) => L(K.files.slice(0, 60))).catch(() => L([])), () => s.abort();
  }, [p]);
  const X = D.trim() ? O.filter((s) => s.path.toLowerCase().includes(D.trim().toLowerCase())).slice(0, 12) : O.slice(0, 12), j = (s) => {
    const K = `@${s}`;
    x((m) => m.includes(K) ? m : m ? `${m}
${K} ` : `${K} `);
  }, Y = async () => {
    if (!(!p || !u.trim() || F)) {
      Z(!0), B("");
      try {
        await d({
          workspace_id: p,
          prompt: u.trim(),
          engine: S,
          model: l.trim(),
          mode: w,
          subagent_mode: C,
          worktree: f
        }), x("");
      } catch (s) {
        B(s instanceof Error ? s.message : String(s));
      } finally {
        Z(!1);
      }
    }
  }, te = (s) => {
    s.preventDefault(), Y();
  }, r = (s) => {
    (s.metaKey || s.ctrlKey) && s.key === "Enter" && (s.preventDefault(), Y());
  }, z = t.find((s) => s.id === p);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e(Ie, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: p,
            onChange: (s) => k(s.target.value),
            disabled: t.length === 0,
            children: t.length === 0 ? /* @__PURE__ */ e("option", { value: "", children: "No folder added" }) : t.map((s) => /* @__PURE__ */ e("option", { value: s.id, children: s.name }, s.id))
          }
        )
      ] }),
      /* @__PURE__ */ a(
        "label",
        {
          className: "ac-ghost-toggle",
          title: "Runs in an isolated git worktree branch so your main files stay untouched until you merge.",
          children: [
            /* @__PURE__ */ e("input", { type: "checkbox", checked: f, onChange: (s) => y(s.target.checked) }),
            /* @__PURE__ */ e(_e, { size: 13 }),
            /* @__PURE__ */ e("span", { children: f ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: te, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: z ? `Plan, build, or fix in ${z.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: u,
          onChange: (s) => x(s.target.value),
          onKeyDown: r,
          disabled: t.length === 0
        }
      ),
      T && O.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: D,
            onChange: (s) => N(s.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: X.map((s) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => j(s.path),
            children: [
              "@",
              s.path
            ]
          },
          s.path
        )) })
      ] }),
      q && /* @__PURE__ */ a("div", { className: "ac-advanced-row", children: [
        /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
          /* @__PURE__ */ e("span", { children: "Model" }),
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input ac-input-sm",
              placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
              value: l,
              onChange: (s) => $(s.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
          /* @__PURE__ */ e("span", { children: "Sub-agents" }),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-input ac-input-sm",
              "aria-label": "Sub-agent mode",
              title: "Background (default): sub-agents work asynchronously so you can keep chatting with the main agent",
              value: C,
              onChange: (s) => E(s.target.value),
              children: [
                /* @__PURE__ */ e("option", { value: "background", children: "Background (default)" }),
                /* @__PURE__ */ e("option", { value: "foreground", children: "Foreground (wait inline)" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          O.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${T ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => b((s) => !s),
              children: /* @__PURE__ */ e(he, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: S,
              onChange: (s) => v(s.target.value),
              children: n.map((s) => /* @__PURE__ */ a("option", { value: s.id, children: [
                s.label.split(" (")[0],
                s.available ? "" : " (not installed)"
              ] }, s.id))
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "Safety mode",
              value: w,
              onChange: (s) => R(s.target.value),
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
              className: `ac-ghost-btn ${q ? "is-active" : ""}`,
              onClick: () => M((s) => !s),
              "aria-label": "Model and options",
              title: "Custom model and sub-agent options",
              children: [
                /* @__PURE__ */ e(je, { size: 13 }),
                /* @__PURE__ */ e("span", { children: l.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": F ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: F || !p || !u.trim(),
            children: /* @__PURE__ */ e(ve, { size: 16 })
          }
        )
      ] }),
      g && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: g })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: et.map((s) => {
      const K = s.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            R(s.mode), x(s.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(K, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: s.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: s.subtitle })
            ] }),
            /* @__PURE__ */ e(Ke, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        s.id
      );
    }) })
  ] }) });
}
function at({
  run: t,
  events: n,
  diff: i,
  checkpoints: d,
  subagents: p = [],
  pendingApprovals: k,
  terminalEnabled: S,
  onOpenDiff: v,
  onOpenTerminal: w,
  onOpenInbox: R,
  onOpenSubagents: C,
  onDismiss: E
}) {
  const f = de(() => n.filter((b) => b.type === "message.user").map((b) => ({
    seq: b.seq,
    text: String(b.payload.text || "").trim().replace(/\s+/g, " ")
  })).filter((b) => b.text.length > 0), [n]), y = (t.branch || "main").replace(/^praisonai\//, ""), l = i?.files ?? [], $ = i?.additions ?? t.additions ?? 0, q = i?.deletions ?? t.deletions ?? 0, M = i ? l.length : t.changed_files, T = (b) => {
    document.getElementById(`turn-${b}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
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
          onClick: E,
          children: /* @__PURE__ */ e(re, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-change-row", onClick: v, title: "Open full diff review", children: [
      /* @__PURE__ */ e(_e, { size: 13, className: "ac-overview-ico" }),
      /* @__PURE__ */ a("span", { className: "ac-overview-branch", children: [
        t.workspace_name,
        " · ",
        y
      ] }),
      $ > 0 || q > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          $
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          q
        ] })
      ] }) : /* @__PURE__ */ e("span", { className: "ac-overview-muted", children: M > 0 ? `${M}f` : "Clean" })
    ] }),
    l.length > 0 && /* @__PURE__ */ a("div", { className: "ac-overview-files", children: [
      l.slice(0, 4).map((b) => /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-file", onClick: v, title: b.path, children: [
        /* @__PURE__ */ e("span", { className: "ac-overview-file-name", children: b.path.split("/").pop() || b.path }),
        /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
          b.additions > 0 && /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            b.additions
          ] }),
          b.deletions > 0 && /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            b.deletions
          ] })
        ] })
      ] }, b.path)),
      l.length > 4 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-more", onClick: v, children: [
        "View all ",
        l.length,
        " files"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
    /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Outline" }),
      /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: v, children: [
        /* @__PURE__ */ e(ge, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Review changes" }),
        M > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: M })
      ] }),
      C && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-overview-action ${p.some((b) => b.status === "running") ? "is-attention" : ""}`,
          onClick: C,
          children: [
            /* @__PURE__ */ e(ye, { size: 13, className: "ac-overview-ico" }),
            /* @__PURE__ */ e("span", { children: (() => {
              const b = p.filter((O) => O.status === "running").length;
              return b > 0 ? `${b} ${b === 1 ? "agent" : "agents"} working` : "Background Tasks";
            })() }),
            p.length > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: p.length })
          ]
        }
      ),
      S && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: w, children: [
        /* @__PURE__ */ e(be, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Terminal" })
      ] }),
      k > 0 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action is-attention", onClick: R, children: [
        /* @__PURE__ */ e(pe, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Inbox" }),
        /* @__PURE__ */ e("span", { className: "ac-overview-count", children: k })
      ] })
    ] }),
    f.length > 0 && /* @__PURE__ */ a(le, { children: [
      /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
      /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
        /* @__PURE__ */ a("span", { className: "ac-overview-heading", children: [
          "Turns (",
          f.length,
          ")"
        ] }),
        /* @__PURE__ */ e("div", { className: "ac-overview-turns", children: f.slice(-6).map((b) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-overview-turn",
            title: b.text,
            onClick: () => T(b.seq),
            children: [
              /* @__PURE__ */ e("span", { className: "ac-overview-bullet", "aria-hidden": "true" }),
              /* @__PURE__ */ e("span", { className: "ac-overview-turn-text", children: b.text })
            ]
          },
          b.seq
        )) })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-overview-foot", children: [
      /* @__PURE__ */ e("span", { children: t.engine }),
      /* @__PURE__ */ e("span", { children: "·" }),
      /* @__PURE__ */ e("span", { children: t.status }),
      d.length > 0 && /* @__PURE__ */ a(le, { children: [
        /* @__PURE__ */ e("span", { children: "·" }),
        /* @__PURE__ */ a("span", { children: [
          d.length,
          " cp"
        ] })
      ] })
    ] })
  ] });
}
function nt({ run: t, subagents: n, onRefresh: i, onClose: d }) {
  const p = t.subagent_mode === "foreground" ? "foreground" : "background", [k, S] = h("researcher"), [v, w] = h(""), [R, C] = h(!1), [E, f] = h(!1), [y, l] = h({}), [$, q] = h(null), [M, T] = h(null), b = n.filter((u) => u.status === "running").length, O = async (u) => {
    if (!(u === p || E)) {
      f(!0);
      try {
        await _.setSubagentMode(t.id, u), P(
          u === "background" ? "Sub-agents set to Background" : "Sub-agents set to Foreground",
          {
            description: u === "background" ? "Sub-agents run asynchronously so you can keep texting the main agent." : "Main agent waits for each sub-agent to finish inline."
          }
        ), i();
      } catch (x) {
        P("Could not switch sub-agent mode", { description: String(x), type: "error" });
      } finally {
        f(!1);
      }
    }
  }, L = async (u) => {
    if (u.preventDefault(), !(!v.trim() || R)) {
      C(!0);
      try {
        const x = await _.spawnSubagent(t.id, {
          name: k.trim() || "subagent",
          task: v.trim(),
          mode: p
        });
        w(""), T(x.subagent.id), P(`Sub-agent "${x.subagent.name}" started`, {
          description: p === "background" ? "Running in background — keep chatting with the main agent anytime." : "Completed in foreground."
        }), i();
      } catch (x) {
        P("Failed to start sub-agent", { description: String(x), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, D = async (u, x) => {
    u.preventDefault();
    const F = (y[x.id] || "").trim();
    if (!(!F || $)) {
      q(x.id);
      try {
        await _.sendSubagentMessage(t.id, x.id, F, p === "background"), l((Z) => ({ ...Z, [x.id]: "" })), T(x.id), i();
      } catch (Z) {
        P("Failed to message sub-agent", { description: String(Z), type: "error" });
      } finally {
        q(null);
      }
    }
  }, N = async (u) => {
    try {
      await _.cancelSubagent(t.id, u), i();
    } catch (x) {
      P("Failed to stop sub-agent", { description: String(x), type: "error" });
    }
  };
  return /* @__PURE__ */ a("section", { className: "ac-subpanel", "data-testid": "subagents-panel", "aria-label": "Sub-agents", children: [
    /* @__PURE__ */ a("div", { className: "ac-subpanel-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-subpanel-title", children: [
        /* @__PURE__ */ e("span", { className: `ac-dot ${b > 0 ? "ac-dot-running" : "ac-dot-completed"}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("strong", { children: b > 0 ? `${b} ${b === 1 ? "sub-agent" : "sub-agents"} working` : `Sub-agents (${n.length})` }),
        /* @__PURE__ */ e("span", { className: "ac-subpanel-hint", children: p === "background" ? "Running in background — main agent stays free" : "Foreground — main agent waits inline" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-subpanel-controls", children: [
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Sub-agent execution mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${p === "background" ? "is-active" : ""}`,
              disabled: E,
              "aria-pressed": p === "background",
              onClick: () => {
                O("background");
              },
              children: "Background"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${p === "foreground" ? "is-active" : ""}`,
              disabled: E,
              "aria-pressed": p === "foreground",
              onClick: () => {
                O("foreground");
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
            onClick: d,
            children: /* @__PURE__ */ e(re, { size: 13 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-subspawn-form", onSubmit: (u) => {
      L(u);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-name",
          "aria-label": "Sub-agent name",
          placeholder: "Role (e.g. researcher)",
          value: k,
          onChange: (u) => S(u.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-task",
          "aria-label": "Sub-agent task",
          placeholder: `Delegate a task to run in ${p}…`,
          value: v,
          onChange: (u) => w(u.target.value)
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "submit",
          className: "ac-btn ac-btn-primary ac-btn-xs",
          disabled: R || !v.trim(),
          children: [
            /* @__PURE__ */ e(he, { size: 12 }),
            /* @__PURE__ */ e("span", { children: R ? "Starting…" : "Start" })
          ]
        }
      )
    ] }),
    n.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-sublist", children: n.map((u) => {
      const x = M === u.id || u.status === "running";
      return /* @__PURE__ */ a("li", { className: "ac-subcard", "data-testid": `subagent-card-${u.id}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-subcard-row", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-subcard-toggle",
              onClick: () => T(x ? null : u.id),
              children: [
                /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${u.status === "cancelled" ? "interrupted" : u.status}`, "aria-hidden": "true" }),
                /* @__PURE__ */ e("span", { className: "ac-subcard-name", children: u.name }),
                /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: u.mode }),
                /* @__PURE__ */ e("span", { className: "ac-subcard-task", children: u.task })
              ]
            }
          ),
          /* @__PURE__ */ e("span", { className: "ac-subcard-status", children: u.status }),
          u.status === "running" && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-danger",
              "aria-label": `Stop sub-agent ${u.name}`,
              onClick: () => {
                N(u.id);
              },
              children: [
                /* @__PURE__ */ e(Te, { size: 11 }),
                /* @__PURE__ */ e("span", { children: "Stop" })
              ]
            }
          )
        ] }),
        x && /* @__PURE__ */ a("div", { className: "ac-subcard-body", children: [
          u.error && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: u.error }),
          u.messages.length > 0 && /* @__PURE__ */ e("div", { className: "ac-subcard-messages", children: u.messages.map((F, Z) => /* @__PURE__ */ a("div", { className: `ac-submsg ac-submsg-${F.role}`, children: [
            /* @__PURE__ */ e("span", { className: "ac-submsg-who", children: F.role === "user" ? F.sender || "you" : u.name }),
            /* @__PURE__ */ e("div", { className: "ac-submsg-text", children: F.role === "assistant" ? /* @__PURE__ */ e(me, { children: F.content }) : F.content })
          ] }, Z)) }),
          /* @__PURE__ */ a("form", { className: "ac-submsg-form", onSubmit: (F) => {
            D(F, u);
          }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                className: "ac-submsg-input",
                "aria-label": `Message sub-agent ${u.name}`,
                placeholder: `Send a message directly to ${u.name}…`,
                value: y[u.id] || "",
                onChange: (F) => l((Z) => ({ ...Z, [u.id]: F.target.value }))
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "submit",
                className: "ac-send-circle ac-send-circle-sm",
                "aria-label": `Send to ${u.name}`,
                disabled: $ === u.id || !(y[u.id] || "").trim(),
                children: /* @__PURE__ */ e(ve, { size: 13 })
              }
            )
          ] })
        ] })
      ] }, u.id);
    }) })
  ] });
}
const st = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function it(t) {
  const n = String(t.payload.tool || "action"), i = t.payload.arguments ?? {}, d = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const p = String(i.rel_dir || ".");
      return { title: `Listed files in ${p === "." || !p ? "workspace root" : p}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(i.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(i.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(i.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(i.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: d || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function Ce({
  run: t,
  events: n,
  subagents: i = [],
  queued: d = [],
  diff: p = null,
  checkpoints: k,
  pendingApprovals: S = 0,
  terminalEnabled: v = !1,
  onRefresh: w,
  onOpenDiff: R,
  onOpenTerminal: C,
  onOpenInbox: E,
  sidebarOpen: f = !0,
  onToggleSidebar: y,
  inspectorOpen: l,
  onToggleInspector: $
}) {
  const [q, M] = h(""), [T, b] = h(!1), [O, L] = h(!1), [D, N] = h(!1), [u, x] = h(t.busy_mode === "queue" ? "queue" : "steer"), [F, Z] = h({}), g = se(null), B = de(() => i.filter((c) => c.status === "running").length, [i]), X = D || B > 0;
  ee(() => {
    (t.busy_mode === "steer" || t.busy_mode === "queue") && x(t.busy_mode);
  }, [t.busy_mode]);
  const j = de(() => {
    let c = -1;
    for (let J = n.length - 1; J >= 0; J--)
      if (n[J].type === "message.completed") {
        c = J;
        break;
      }
    const U = [];
    for (let J = c + 1; J < n.length; J++)
      n[J].type === "message.delta" && U.push(String(n[J].payload.text || ""));
    return U.join("");
  }, [n]);
  ee(() => {
    g.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, j]);
  const Y = async (c) => {
    const U = q.trim();
    if (!(!U || T)) {
      b(!0);
      try {
        if (t.status === "running")
          if ((c ?? u) === "queue")
            await _.queueMessage(t.id, U), P("Queued for next turn", { description: "Will run automatically when the current task finishes." });
          else {
            const o = await _.steer(t.id, U);
            P(o.injected_live ? "Steered agent live" : "Steering sent", { description: t.title });
          }
        else
          await _.sendMessage(t.id, U);
        M(""), w();
      } catch (J) {
        P("Failed to send", { description: String(J), type: "error" });
      } finally {
        b(!1);
      }
    }
  }, te = async (c) => {
    c.preventDefault(), await Y();
  }, r = (c) => {
    c.key === "Enter" && c.altKey && t.status === "running" && (c.preventDefault(), Y(u === "steer" ? "queue" : "steer"));
  }, z = async (c) => {
    x(c);
    try {
      await _.setBusyMode(t.id, c), w();
    } catch (U) {
      P("Could not update mid-flight mode", { description: String(U), type: "error" });
    }
  }, s = async (c) => {
    try {
      await _.removeQueuedMessage(t.id, c), w();
    } catch (U) {
      P("Could not remove queued task", { description: String(U), type: "error" });
    }
  }, K = async (c) => {
    try {
      await _.promoteQueuedMessage(t.id, c), P("Promoted to live Steer", { description: "Sent directly to the active agent." }), w();
    } catch (U) {
      P("Could not promote queued task", { description: String(U), type: "error" });
    }
  }, m = async () => {
    b(!0);
    try {
      await _.retryRun(t.id), P("Retrying task", { description: t.title }), w();
    } catch (c) {
      P("Retry failed", { description: String(c), type: "error" });
    } finally {
      b(!1);
    }
  }, V = async () => {
    b(!0);
    try {
      await _.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched task to safe execution mode" }), w();
    } catch (c) {
      P("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      b(!1);
    }
  }, Q = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), P("CLI attach command copied", { description: c });
    } catch {
      P("CLI attach command", { description: c });
    }
  }, ae = async () => {
    try {
      await _.interrupt(t.id), w();
    } catch (c) {
      P("Interrupt failed", { description: String(c), type: "error" });
    }
  }, ne = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await _.restoreCheckpoint(t.id, c), P("Checkpoint restored", { description: c }), w();
      } catch (U) {
        P("Restore failed", { description: String(U), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !f && y && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: y,
            children: /* @__PURE__ */ e(fe, { size: 15 })
          }
        ),
        /* @__PURE__ */ e("span", { className: "ac-crumb-ws", children: t.workspace_name }),
        /* @__PURE__ */ e("span", { className: "ac-crumb-sep", "aria-hidden": "true", children: "/" }),
        /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("h3", { className: "ac-crumb-title", children: t.title })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-right", children: [
        (i.length > 0 || D) && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: `ac-bar-btn ${B > 0 ? "is-working" : X ? "is-active" : ""}`,
            "data-testid": "subagents-toggle-btn",
            title: "View or manage background sub-agents",
            onClick: () => N((c) => !c),
            children: [
              /* @__PURE__ */ e(
                "span",
                {
                  className: `ac-dot ${B > 0 ? "ac-dot-running" : "ac-dot-completed"}`,
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ e("span", { children: B > 0 ? `${B} ${B === 1 ? "agent" : "agents"} working` : `Background Tasks (${i.length})` })
            ]
          }
        ),
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: T,
            onClick: () => {
              m();
            },
            children: [
              /* @__PURE__ */ e(Ze, { size: 13 }),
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
              Q();
            },
            children: [
              /* @__PURE__ */ e(He, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        R && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: R, children: [
          /* @__PURE__ */ e(ge, { size: 13 }),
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
          ae();
        }, children: [
          /* @__PURE__ */ e(Te, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        $ && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${l ? "is-active" : ""}`,
            "aria-label": l ? "Hide inspector panel" : "Show inspector panel",
            title: l ? "Hide inspector" : "Show inspector",
            onClick: $,
            children: /* @__PURE__ */ e(Fe, { size: 15 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-thread-stage", children: [
      /* @__PURE__ */ e("div", { className: "ac-events-scroll", children: /* @__PURE__ */ a("div", { className: "ac-events-inner", children: [
        /* @__PURE__ */ a("div", { className: "ac-run-subbar", children: [
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: t.engine }),
          t.branch && /* @__PURE__ */ e("span", { className: "ac-sub-tag ac-mono", children: t.branch.replace(/^praisonai\//, "") }),
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: st[t.mode] ?? t.mode }),
          t.subagent_mode === "foreground" && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Sub-agents: Foreground" }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
          k.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: k.slice(0, 3).map((c) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-undo-pill",
              title: `Restore ${c.message || c.id}`,
              onClick: () => {
                ne(c.id);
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
            return /* @__PURE__ */ a("div", { id: `turn-${c.seq}`, className: "ac-prose-user", children: [
              c.payload.from_queue === !0 && /* @__PURE__ */ e("span", { className: "ac-queue-origin-pill", children: "From queue" }),
              /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(c.payload.text || "") })
            ] }, c.seq);
          if (c.type === "message.completed")
            return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(me, { children: String(c.payload.text || "") }) }, c.seq);
          if (c.type === "step.thinking")
            return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
              /* @__PURE__ */ e("span", { children: String(c.payload.text || "Working…") })
            ] }, c.seq);
          if (c.type === "tool.call" || c.type === "tool.result") {
            const U = it(c), J = c.type === "tool.result" && c.payload.offloaded === !0, o = F[c.seq];
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e(ye, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: U.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: U.title })
              ] }),
              J && o === void 0 && /* @__PURE__ */ e("div", { style: { margin: "6px 0" }, children: /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-ghost ac-btn-xs",
                  onClick: () => {
                    _.getToolResult(t.id, c.seq).then((H) => Z((W) => ({ ...W, [c.seq]: H.output }))).catch(() => {
                    });
                  },
                  children: "Load full output"
                }
              ) }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: o !== void 0 ? o : JSON.stringify(c.payload, null, 2) })
            ] }, c.seq);
          }
          if (c.type === "subagent.started" || c.type === "subagent.completed" || c.type === "subagent.failed") {
            const U = c.payload.subagent ?? {}, J = String(U.name || "sub-agent"), o = String(U.mode || "background"), H = String(U.task || ""), W = c.type === "subagent.started" ? `Started ${o} sub-agent "${J}": ${H}` : c.type === "subagent.completed" ? `Sub-agent "${J}" finished` : `Sub-agent "${J}" failed: ${String(c.payload.error || U.error || "error")}`;
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => N(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Sub-agent" }),
                  /* @__PURE__ */ e("span", { children: W })
                ]
              },
              c.seq
            );
          }
          if (c.type === "subagent.wakeup") {
            const U = String(c.payload.name || "sub-agent"), J = String(c.payload.status || "completed");
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => N(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Auto-wakeup" }),
                  /* @__PURE__ */ a("span", { children: [
                    "Synthesizing ",
                    J,
                    " result from sub-agent “",
                    U,
                    "”…"
                  ] })
                ]
              },
              c.seq
            );
          }
          if (c.type === "subagent.steered") {
            const U = Number(c.payload.forwarded_count || 0), J = Array.isArray(c.payload.names) ? c.payload.names.join(", ") : "", o = String(c.payload.text || "");
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => N(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Forwarded" }),
                  /* @__PURE__ */ a("span", { children: [
                    "Sent update to ",
                    U,
                    " running ",
                    U === 1 ? "sub-agent" : "sub-agents",
                    J ? ` (${J})` : "",
                    ": ",
                    o
                  ] })
                ]
              },
              c.seq
            );
          }
          if (c.type === "run.steered") {
            const U = c.payload.injected_live === !0;
            return /* @__PURE__ */ a("div", { className: "ac-banner", children: [
              /* @__PURE__ */ e("strong", { children: U ? "Steered live:" : "Steered:" }),
              " ",
              String(c.payload.instruction || "")
            ] }, c.seq);
          }
          return c.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("strong", { children: "Task could not complete" }),
              /* @__PURE__ */ e("p", { children: String(c.payload.error || "Unknown error") })
            ] }),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: T,
                onClick: () => {
                  m();
                },
                children: "Retry Task"
              }
            )
          ] }, c.seq) : null;
        }),
        t.status === "running" && !j && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        j && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(me, { children: j }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: T,
              onClick: () => {
                V();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: g })
      ] }) }),
      !l && !O && R && /* @__PURE__ */ e(
        at,
        {
          run: t,
          events: n,
          diff: p,
          checkpoints: k,
          subagents: i,
          pendingApprovals: S,
          terminalEnabled: v,
          onOpenDiff: R,
          onOpenTerminal: C ?? R,
          onOpenInbox: E ?? R,
          onOpenSubagents: () => N(!0),
          onDismiss: () => L(!0)
        }
      )
    ] }),
    X && /* @__PURE__ */ e(
      nt,
      {
        run: t,
        subagents: i,
        onRefresh: w,
        onClose: () => N(!1)
      }
    ),
    d.length > 0 && /* @__PURE__ */ a("section", { className: "ac-queue-strip", "data-testid": "queued-messages-bar", "aria-label": "Queued follow-up tasks", children: [
      /* @__PURE__ */ a("div", { className: "ac-queue-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Queued (",
          d.length,
          ")"
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-hint", children: "Waits for the current task to complete, then runs in order" })
      ] }),
      /* @__PURE__ */ e("ul", { className: "ac-queue-list", children: d.map((c, U) => /* @__PURE__ */ a("li", { className: "ac-queue-item", "data-testid": `queued-item-${c.id}`, children: [
        /* @__PURE__ */ a("span", { className: "ac-queue-idx", children: [
          "#",
          U + 1
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-text", children: c.text }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-queue-act",
            title: "Send as live Steer right now",
            onClick: () => {
              K(c.id);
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
              s(c.id);
            },
            children: /* @__PURE__ */ e(re, { size: 12 })
          }
        )
      ] }, c.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-thread-composer-wrap", children: [
      /* @__PURE__ */ a("div", { className: "ac-composer-mode-bar", "data-testid": "busy-mode-bar", children: [
        /* @__PURE__ */ e("span", { className: "ac-composer-mode-label", children: t.status === "running" ? "Agent is working:" : "While working:" }),
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Mid-flight message mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${u === "steer" ? "is-active" : ""}`,
              "aria-pressed": u === "steer",
              title: "Send information live to steer the agent while it works",
              onClick: () => {
                z("steer");
              },
              children: "Steer"
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${u === "queue" ? "is-active" : ""}`,
              "aria-pressed": u === "queue",
              title: "Queue the next question/task to wait until the current task finishes",
              onClick: () => {
                z("queue");
              },
              children: [
                "Queue",
                d.length > 0 ? ` (${d.length})` : ""
              ]
            }
          )
        ] }),
        t.status === "running" && /* @__PURE__ */ e("span", { className: "ac-composer-mode-hint", children: u === "steer" ? "Alt+Enter to Queue instead" : "Alt+Enter to Steer live instead" })
      ] }),
      /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (c) => {
        te(c);
      }, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-thread-input",
            placeholder: t.status === "running" ? u === "queue" ? "Queue next question or task (waits for completion)…" : "Steer the agent live while it works…" : "Ask anything, follow up, or request a change…",
            value: q,
            onChange: (c) => M(c.target.value),
            onKeyDown: r
          }
        ),
        t.status === "running" && q.trim() && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs ac-alt-send",
            disabled: T,
            onClick: () => {
              Y(u === "steer" ? "queue" : "steer");
            },
            children: u === "steer" ? "Queue" : "Steer"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": t.status === "running" ? u === "queue" ? "Queue" : "Steer" : "Send",
            title: t.status === "running" ? u === "queue" ? "Queue for next turn" : "Steer agent live" : "Send follow-up",
            disabled: T || !q.trim(),
            children: /* @__PURE__ */ e(ve, { size: 15 })
          }
        )
      ] })
    ] })
  ] });
}
const Se = ie.SDK_FEATURES?.includes("ws-hook") && typeof ie.useWebSocket == "function" ? ie.useWebSocket : null;
function Ne(t, n = {}) {
  if (Se)
    return Se(t, n);
  const [i, d] = h("closed"), [p, k] = h(0), S = se(null), v = se(n);
  v.current = n;
  const w = (n.enabled ?? !0) && !!t;
  ee(() => {
    if (!w || !t) {
      d("closed");
      return;
    }
    let f = !1;
    return d("connecting"), ue(t, v.current.protocols).then((y) => {
      if (f) {
        y.close();
        return;
      }
      S.current = y;
      const l = () => {
        f || (d("open"), v.current.onOpen?.(y));
      };
      y.addEventListener("open", l), y.addEventListener("message", ($) => {
        if (!f && (v.current.onMessage?.($), v.current.onJson))
          try {
            v.current.onJson(JSON.parse(String($.data)));
          } catch {
          }
      }), y.addEventListener("close", ($) => {
        S.current === y && (S.current = null), f || (d("closed"), v.current.onClose?.($));
      }), y.readyState === 1 && l();
    }).catch(() => {
      f || d("closed");
    }), () => {
      f = !0, S.current?.close(), S.current = null;
    };
  }, [w, t, p]);
  const R = ce((f) => !S.current || S.current.readyState !== 1 ? !1 : (S.current.send(f), !0), []), C = ce((f) => R(JSON.stringify(f)), [R]), E = ce(() => k((f) => f + 1), []);
  return { status: i, connected: i === "open", send: R, sendJson: C, reconnect: E };
}
const ct = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, lt = /\x1b\[[0-?]*[ -/]*[@-~]/g, rt = /\x1b[@-Z\\-_]/g;
function ot(t) {
  return t.replace(ct, "").replace(lt, "").replace(rt, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function dt({ workspaceId: t, terminalEnabled: n, events: i }) {
  const [d, p] = h(""), [k, S] = h(""), v = se(null);
  ee(() => {
    p("");
  }, [n, t]);
  const { connected: w, sendJson: R } = Ne(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (y) => {
        const l = ot(String(y.data));
        l && p(($) => ($ + l).slice(-2e4));
      }
    }
  );
  ee(() => {
    v.current && (v.current.scrollTop = v.current.scrollHeight);
  }, [d]);
  const C = (y) => {
    y.preventDefault(), w && (R({ type: "input", data: `${k}
` }), S(""));
  }, E = () => {
    w && R({ type: "input", data: "" });
  }, f = i.filter((y) => y.type === "tool.call" || y.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(le, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !w,
              title: "Send interrupt (Ctrl+C)",
              onClick: E,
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
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? w ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(le, { children: [
      /* @__PURE__ */ e("pre", { ref: v, className: "ac-term-output", children: d || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: C, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: k,
            onChange: (y) => S(y.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !w, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: f.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : f.map((y) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      y.type,
      "] ",
      JSON.stringify(y.payload, null, 2)
    ] }, y.seq)) })
  ] });
}
function ut(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const i = Math.floor(n / 60);
  if (i < 60) return `${i}m`;
  const d = Math.floor(i / 60);
  if (d < 24) return `${d}h`;
  const p = Math.floor(d / 24);
  return p < 30 ? `${p}d` : `${Math.floor(p / 30)}mo`;
}
function ht({
  workspaces: t,
  runs: n,
  allowWebAdd: i,
  activeRunId: d,
  splitRunId: p,
  pendingApprovals: k,
  onSelectRun: S,
  onDeleteRun: v,
  onTogglePin: w,
  onToggleArchive: R,
  showArchived: C = !1,
  onToggleShowArchived: E,
  onNewRun: f,
  onAddWorkspace: y,
  onRemoveWorkspace: l,
  onOpenInbox: $,
  onOpenTerminal: q,
  onToggleCollapse: M
}) {
  const T = Ue(), [b, O] = h(!1), [L, D] = h(""), [N, u] = h(""), [x, F] = h(!1), [Z, g] = h(null), [B, X] = h(""), Y = Pe() === "dark";
  ee(() => {
    const s = N.trim();
    if (!s) {
      g(null);
      return;
    }
    const K = new AbortController(), m = window.setTimeout(() => {
      _.searchRuns(s, 50, K.signal).then((V) => g(new Set(V.runs.map((Q) => Q.id)))).catch(() => {
      });
    }, 160);
    return () => {
      window.clearTimeout(m), K.abort();
    };
  }, [N]);
  const te = () => {
    ie.SDK_FEATURES?.includes("theme-control") && typeof ie.toggleThemeMode == "function" ? ie.toggleThemeMode() : T?.toggleColorMode();
  }, r = async () => {
    if (L.trim()) {
      X("");
      try {
        await y(L.trim()), D(""), O(!1);
      } catch (s) {
        X(s instanceof Error ? s.message : String(s));
      }
    }
  }, z = N.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => f(t[0]?.id),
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
              T ? T.openPalette() : F((s) => !s);
            },
            children: /* @__PURE__ */ e(we, { size: 15 })
          }
        ),
        M && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Collapse sidebar",
            title: "Collapse sidebar",
            onClick: M,
            children: /* @__PURE__ */ e(fe, { size: 15 })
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
          onClick: () => f(t[0]?.id),
          disabled: t.length === 0,
          children: [
            /* @__PURE__ */ e(he, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${k > 0 ? "has-badge" : ""}`,
          onClick: $,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(pe, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            k > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: k })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: q,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(be, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      i && !b && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => O(!0),
          children: [
            /* @__PURE__ */ e(ze, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (x || n.length > 3) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(we, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Search tasks & replies…",
            value: N,
            onChange: (s) => u(s.target.value),
            "aria-label": "Search tasks"
          }
        )
      ] }),
      i && b && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: L,
            autoFocus: !0,
            onChange: (s) => D(s.target.value),
            onKeyDown: (s) => {
              s.key === "Enter" && r(), s.key === "Escape" && O(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            r();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => O(!1), children: "Cancel" })
        ] }),
        B && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: B })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      /* @__PURE__ */ a("div", { className: "ac-section-label", style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e("span", { children: "Projects" }),
        E && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs",
            style: { fontSize: 10, padding: "1px 5px" },
            onClick: E,
            title: C ? "Hide archived tasks" : "Show archived tasks",
            children: C ? "Hide archived" : "Archived"
          }
        )
      ] }),
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty-sm", children: [
        "No folders yet. Click ",
        /* @__PURE__ */ e("strong", { children: "Add Folder" }),
        " or run ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        "."
      ] }),
      t.map((s) => {
        const K = n.filter(
          (m) => m.workspace_id === s.id && (!z || (Z !== null ? Z.has(m.id) : m.title.toLowerCase().includes(z) || m.branch.toLowerCase().includes(z) || (m.preview || "").toLowerCase().includes(z)))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${s.path}${s.branch ? ` (${s.branch})` : ""} — Click to start a task`,
                onClick: () => f(s.id),
                children: [
                  /* @__PURE__ */ e(Ie, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: s.name }),
                  s.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: s.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${s.name}`,
                  title: `New task in ${s.name}`,
                  onClick: () => f(s.id),
                  children: /* @__PURE__ */ e(he, { size: 13 })
                }
              ),
              i && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${s.name}`,
                  title: `Remove ${s.name}`,
                  onClick: () => {
                    l(s.id);
                  },
                  children: /* @__PURE__ */ e(re, { size: 13 })
                }
              )
            ] })
          ] }),
          K.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: K.map((m) => {
            const V = m.id === d, Q = m.id === p, ae = ut(m.updated_at || m.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${V ? "is-active" : ""} ${Q ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (ne) => S(m.id, ne.metaKey || ne.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${m.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: m.title }),
                      m.unread && !V && /* @__PURE__ */ e(
                        "span",
                        {
                          className: "ac-unread-dot",
                          title: "Unread updates",
                          "aria-label": "Unread updates"
                        }
                      ),
                      m.is_pinned && /* @__PURE__ */ e("span", { className: "ac-pin-tag", title: "Pinned", children: "Pin" }),
                      (m.active_subagents ?? 0) > 0 && /* @__PURE__ */ a(
                        "span",
                        {
                          className: "ac-run-subbadge",
                          title: `${m.active_subagents} sub-agent(s) working in background`,
                          children: [
                            m.active_subagents,
                            " bg"
                          ]
                        }
                      ),
                      ae && /* @__PURE__ */ e("span", { className: "ac-run-age", children: ae })
                    ] }),
                    (m.additions > 0 || m.deletions > 0 || m.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: m.engine }),
                      (m.additions > 0 || m.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          m.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          m.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                w && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: `ac-icon-btn ac-icon-btn-sm ${m.is_pinned ? "is-active" : ""}`,
                    "aria-label": m.is_pinned ? `Unpin ${m.title}` : `Pin ${m.title}`,
                    title: m.is_pinned ? "Unpin" : "Pin to top",
                    onClick: () => {
                      w(m);
                    },
                    children: /* @__PURE__ */ e("span", { style: { fontSize: 10, fontWeight: 600 }, children: "P" })
                  }
                ),
                R && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: `ac-icon-btn ac-icon-btn-sm ${m.archived ? "is-active" : ""}`,
                    "aria-label": m.archived ? `Unarchive ${m.title}` : `Archive ${m.title}`,
                    title: m.archived ? "Restore from archive" : "Archive task",
                    onClick: () => {
                      R(m);
                    },
                    children: /* @__PURE__ */ e("span", { style: { fontSize: 10, fontWeight: 600 }, children: "A" })
                  }
                ),
                d && d !== m.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${m.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => S(m.id, !0),
                    children: /* @__PURE__ */ e(Qe, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${m.title}`,
                    title: "Delete task",
                    onClick: () => {
                      v(m.id);
                    },
                    children: /* @__PURE__ */ e(re, { size: 13 })
                  }
                )
              ] })
            ] }, m.id);
          }) })
        ] }, s.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: te,
          "aria-pressed": Y,
          "aria-label": Y ? "Switch to light theme" : "Switch to dark theme",
          title: Y ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            Y ? /* @__PURE__ */ e(Be, { size: 14 }) : /* @__PURE__ */ e(We, { size: 14 }),
            /* @__PURE__ */ e("span", { children: Y ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      T && /* @__PURE__ */ e(T.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const pt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function mt(t) {
  if (!t) return [];
  const n = [];
  let i = 0, d = 0, p = !1;
  for (const k of t.split(`
`)) {
    const S = pt.exec(k);
    if (S) {
      i = Number(S[1]), d = Number(S[2]), p = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: k });
      continue;
    }
    p && (k.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: d++, text: k.slice(1) }) : k.startsWith("-") ? n.push({ kind: "del", oldLine: i++, newLine: null, text: k.slice(1) }) : k.startsWith(" ") && n.push({ kind: "context", oldLine: i++, newLine: d++, text: k.slice(1) }));
  }
  return n;
}
function bt(t) {
  const n = [];
  let i = 0;
  for (; i < t.length; ) {
    const d = t[i];
    if (d.kind === "hunk" || d.kind === "context") {
      n.push({ left: d, right: d }), i++;
      continue;
    }
    const p = [], k = [];
    for (; i < t.length && t[i].kind === "del"; ) p.push(t[i++]);
    for (; i < t.length && t[i].kind === "add"; ) k.push(t[i++]);
    const S = Math.max(p.length, k.length);
    for (let v = 0; v < S; v++)
      n.push({ left: p[v] ?? null, right: k[v] ?? null });
  }
  return n;
}
function gt({ run: t, diff: n, onRefresh: i, onCommentsSent: d }) {
  const [p, k] = h(""), [S, v] = h("unified"), [w, R] = h([]), [C, E] = h(null), [f, y] = h(""), [l, $] = h(""), [q, M] = h(""), [T, b] = h(null), [O, L] = h(!1), D = n?.files ?? [];
  ee(() => {
    D.length > 0 && !D.some((r) => r.path === p) && k(D[0].path);
  }, [D, p]);
  const N = D.find((r) => r.path === p) ?? D[0] ?? null, u = de(() => mt(N?.patch ?? ""), [N?.patch]), x = de(() => bt(u), [u]), F = () => {
    !C || !f.trim() || (R((r) => [
      ...r,
      {
        id: `${C.path}:${C.side}:${C.line}:${Date.now()}`,
        path: C.path,
        line: C.line,
        side: C.side,
        body: f.trim()
      }
    ]), y(""), E(null));
  }, Z = async () => {
    if (!(w.length === 0 && !l.trim())) {
      L(!0);
      try {
        await _.sendMessage(t.id, l.trim(), w), R([]), $(""), P("Review feedback sent", { description: `Sent to ${t.title}` }), d();
      } catch (r) {
        P("Failed to send feedback", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, g = (r) => {
    (r.metaKey || r.ctrlKey) && r.key === "Enter" && (r.preventDefault(), Z());
  }, B = async () => {
    if (q.trim()) {
      L(!0);
      try {
        const r = await _.commit(t.id, q.trim());
        M(""), P("Committed changes", { description: `Commit ${r.sha}` }), i();
      } catch (r) {
        P("Commit failed", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, X = async () => {
    L(!0);
    try {
      const r = await _.mergeWorktree(t.id);
      P("Worktree merged", { description: `Merged ${r.branch}` }), i();
    } catch (r) {
      P("Merge failed", { description: String(r), type: "error" });
    } finally {
      L(!1);
    }
  }, j = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      L(!0);
      try {
        await _.discardWorktree(t.id), P("Worktree discarded", { description: t.branch }), i();
      } catch (r) {
        P("Discard failed", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, Y = async () => {
    L(!0);
    try {
      const r = await _.openshipReview(t.id);
      b({ kind: "Self-Review", data: r }), P("OpenShip Self-Review", {
        description: r.available ? `Branch ${String(r.branch || t.branch)} checked` : String(r.error || "Unavailable")
      });
    } catch (r) {
      P("OpenShip Review failed", { description: String(r), type: "error" });
    } finally {
      L(!1);
    }
  }, te = async () => {
    L(!0);
    try {
      const r = await _.openshipDraftPr(t.id, t.title);
      b({ kind: "Draft PR", data: r }), P("OpenShip Draft PR", {
        description: String(r.url || r.error || r.result || "Draft PR requested")
      });
    } catch (r) {
      P("Draft PR failed", { description: String(r), type: "error" });
    } finally {
      L(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          D.length,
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
            className: `ac-btn ac-btn-xs ${S === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => v("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${S === "split" ? "ac-btn-active" : ""}`,
            onClick: () => v("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: i, children: "Refresh" })
      ] })
    ] }),
    D.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${S === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: D.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${N?.path === r.path ? "is-selected" : ""}`,
          onClick: () => k(r.path),
          children: [
            /* @__PURE__ */ e("span", { className: "ac-file-path", children: r.path }),
            /* @__PURE__ */ a("span", { className: "ac-file-counts", children: [
              /* @__PURE__ */ a("span", { className: "ac-add", children: [
                "+",
                r.additions
              ] }),
              " ",
              /* @__PURE__ */ a("span", { className: "ac-del", children: [
                "-",
                r.deletions
              ] })
            ] })
          ]
        }
      ) }, r.path)) }),
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": N?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: N?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        S === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: u.map((r, z) => {
          const s = r.newLine ?? r.oldLine, K = r.kind === "del" ? "old" : "new", m = w.filter(
            (V) => V.path === N?.path && V.line === s && V.side === K
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${r.kind}`,
                onClick: () => {
                  r.kind !== "hunk" && N && s && E({ path: N.path, line: s, side: K });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: r.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: r.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: r.text })
                ]
              }
            ),
            m.map((V) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: V.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => R((Q) => Q.filter((ae) => ae.id !== V.id)),
                  children: "Remove"
                }
              )
            ] }, V.id)),
            C && N && C.path === N.path && C.line === s && C.side === K && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${N.path}:${s}...`,
                  value: f,
                  autoFocus: !0,
                  onChange: (V) => y(V.target.value),
                  onKeyDown: (V) => {
                    V.key === "Enter" ? (V.preventDefault(), F()) : V.key === "Escape" && E(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: F, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => E(null), children: "Cancel" })
            ] })
          ] }, z);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: x.map((r, z) => {
          const s = r.left?.oldLine ?? null, K = r.right?.newLine ?? null, m = w.filter(
            (Q) => Q.path === N?.path && (Q.side === "old" && s !== null && Q.line === s || Q.side === "new" && K !== null && Q.line === K)
          ), V = !!(C && N && C.path === N.path) && (C?.side === "old" && s !== null && C.line === s || C?.side === "new" && K !== null && C.line === K);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${r.left?.kind ?? "empty"}`,
                  onClick: () => {
                    r.left && r.left.kind !== "hunk" && N && r.left.oldLine && E({ path: N.path, line: r.left.oldLine, side: "old" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: r.left?.oldLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: r.left?.text ?? "" })
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${r.right?.kind ?? "empty"}`,
                  onClick: () => {
                    r.right && r.right.kind !== "hunk" && N && r.right.newLine && E({ path: N.path, line: r.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: r.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: r.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            m.map((Q) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                Q.side,
                ":",
                Q.line,
                "] ",
                Q.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => R((ae) => ae.filter((ne) => ne.id !== Q.id)),
                  children: "Remove"
                }
              )
            ] }, Q.id)),
            V && C && N && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${N.path}:${C.line} (${C.side})...`,
                  value: f,
                  autoFocus: !0,
                  onChange: (Q) => y(Q.target.value),
                  onKeyDown: (Q) => {
                    Q.key === "Enter" ? (Q.preventDefault(), F()) : Q.key === "Escape" && E(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: F, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => E(null), children: "Cancel" })
            ] })
          ] }, z);
        }) })
      ] })
    ] }),
    T && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          T.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => b(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(T.data, null, 2) })
    ] }),
    (w.length > 0 || D.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (w.length > 0 || D.length > 0) && /* @__PURE__ */ a(le, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: w.length > 0 ? `${w.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: l,
              onChange: (r) => $(r.target.value),
              onKeyDown: g
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: O || w.length === 0 && !l.trim(),
              onClick: () => {
                Z();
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
              value: q,
              onChange: (r) => M(r.target.value),
              onKeyDown: (r) => {
                r.key === "Enter" && q.trim() && !O && (r.preventDefault(), B());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: O || !q.trim(),
              onClick: () => {
                B();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(le, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: O, onClick: () => {
            X();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: O, onClick: () => {
            j();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: O, onClick: () => {
          Y();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: O, onClick: () => {
          te();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function $e(t) {
  const [n, i] = h(null), [d, p] = h([]), [k, S] = h([]), [v, w] = h([]), [R, C] = h(null), [E, f] = h([]), y = ce(async () => {
    if (t)
      try {
        const [q, M, T] = await Promise.all([
          _.getRun(t),
          _.diff(t),
          _.checkpoints(t)
        ]);
        i(q.run), p(q.events), S(q.subagents ?? []), w(q.queued ?? []), C(M), f(T.checkpoints);
      } catch {
      }
  }, [t]), l = se(null), $ = ce(() => {
    l.current === null && (l.current = setTimeout(() => {
      l.current = null, y();
    }, 150));
  }, [y]);
  return ee(() => {
    if (!t) {
      i(null), p([]), S([]), w([]), C(null), f([]);
      return;
    }
    return y(), () => {
      l.current !== null && (clearTimeout(l.current), l.current = null);
    };
  }, [y, t]), Ne(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    ...typeof globalThis.__AIUI_SDK__ < "u" ? { cursorParam: "after_seq" } : {},
    onJson: (q) => {
      const M = q;
      if (!(!M || typeof M.seq != "number"))
        if (p((T) => T.some((b) => b.seq === M.seq) ? T : [...T, M]), M.type === "queue.updated") {
          const T = M.payload.queued;
          Array.isArray(T) && w(T), $();
        } else (M.type === "run.completed" || M.type === "run.failed" || M.type === "run.interrupted" || M.type === "run.retried" || M.type === "diff.updated" || M.type.startsWith("subagent.")) && $();
    }
  }), { run: n, events: d, subagents: k, queued: v, diff: R, checkpoints: E, refresh: y };
}
function ft() {
  const [t, n] = h(!1), i = oe("code:workspaces", (o) => _.workspaces(o), { intervalMs: 2e4 }), d = oe(
    t ? "code:runs:all" : "code:runs",
    (o) => _.runs(void 0, o, t),
    { intervalMs: 15e3 }
  ), p = oe("code:engines", (o) => _.engines(o), { intervalMs: 6e4 }), k = oe("code:health", (o) => _.health(o), { intervalMs: 2e4 }), S = oe("code:approvals", (o) => _.approvals(void 0, o), { intervalMs: 15e3 }), v = i.data?.workspaces ?? [], w = i.data?.allow_web_add ?? !1, R = d.data?.runs ?? [], C = p.data?.engines ?? [], E = S.data?.approvals ?? [], f = E.filter((o) => o.status === "pending").length + R.filter((o) => o.mode === "plan" && o.status === "completed" || o.status === "failed").length, y = k.data?.terminal_enabled ?? !1, [l, $] = h(""), [q, M] = h(""), [T, b] = h(0), [O, L] = h(""), [D, N] = h("diff"), [u, x] = h("thread"), [F, Z] = h(null), [g, B] = h(!0), [X, j] = h(!1), Y = se({
    workspaces: i.refresh,
    runs: d.refresh,
    approvals: S.refresh
  });
  Y.current = {
    workspaces: i.refresh,
    runs: d.refresh,
    approvals: S.refresh
  };
  const te = se({}), r = ce((o) => {
    te.current[o] || (te.current[o] = setTimeout(() => {
      delete te.current[o], Y.current[o]();
    }, 250));
  }, []);
  ee(() => {
    const o = te.current;
    return () => {
      Object.values(o).forEach((H) => {
        H && clearTimeout(H);
      });
    };
  }, []), Ne("/api/plugins/code/ws/events", {
    onJson: (o) => {
      const H = o;
      if (!(!H || typeof H.type != "string"))
        if (H.type === "approval.requested") {
          const W = String(H.payload.tool_name || "tool");
          P("Approval required", { description: `${W} requested in task ${H.run_id}` }), qe.push({
            title: `Approval needed: ${W}`,
            type: "warning",
            category: "code-approval"
          }), r("approvals");
        } else if (H.type === "approval.resolved")
          r("approvals");
        else if (H.type === "ui.control") {
          const W = H.payload;
          if (typeof W.run_id == "string" && W.run_id && ($(W.run_id), x("thread")), W.clear_split === !0 ? L("") : typeof W.split_run_id == "string" && W.split_run_id && L(W.split_run_id), (W.tab === "diff" || W.tab === "inbox" || W.tab === "terminal") && (N(W.tab), j(!0), (W.tab === "diff" || W.tab === "inbox") && x(W.tab)), W.open_new_run === !0) {
            const ke = typeof W.workspace_id == "string" && W.workspace_id ? W.workspace_id : "";
            $(""), j(!1), ke && M(ke), x("thread");
          }
          (W.refresh === !0 || W.run_id || W.split_run_id) && (r("workspaces"), r("runs"), r("approvals"));
        } else (H.type.startsWith("run.") || H.type.startsWith("subagent.") || H.type === "diff.updated") && r("runs");
    }
  }), ee(() => {
    const o = () => {
      $(""), L(""), j(!1), x("thread");
    }, H = () => {
      N("inbox"), j(!0), x("inbox");
    };
    return window.addEventListener("aiui-code:new-run", o), window.addEventListener("aiui-code:open-inbox", H), () => {
      window.removeEventListener("aiui-code:new-run", o), window.removeEventListener("aiui-code:open-inbox", H);
    };
  }, []);
  const z = $e(l), s = $e(O), K = (o, H) => {
    H && l && o !== l ? L((W) => W === o ? "" : o) : ($(o), O === o && L("")), x("thread"), _.markRead(o).then(() => d.refresh()).catch(() => {
    });
  }, m = async (o) => {
    await _.updateRun(o.id, { is_pinned: !o.is_pinned }), await d.refresh();
  }, V = async (o) => {
    await _.updateRun(o.id, { archived: !o.archived }), !o.archived && l === o.id && ($(""), j(!1)), await d.refresh();
  }, Q = async (o) => {
    await _.deleteRun(o), l === o && ($(""), j(!1)), O === o && L(""), await d.refresh();
  }, ae = async (o) => {
    const H = await _.createRun(o);
    await d.refresh(), $(H.id), x("thread");
  }, ne = async (o) => {
    await _.addWorkspace(o), await i.refresh();
  }, c = async (o) => {
    await _.removeWorkspace(o), await i.refresh();
  }, U = (o) => {
    $(""), L(""), j(!1), b((H) => H + 1), o && M(o), x("thread");
  }, J = [
    "ac-shell",
    `ac-mobile-${u}`,
    g ? "" : "ac-sidebar-collapsed",
    X ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: J, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((o) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${u === o ? "is-active" : ""}`,
        onClick: () => {
          x(o), (o === "diff" || o === "inbox") && (N(o), j(!0));
        },
        children: o === "runs" ? "Tasks" : o === "thread" ? "Chat" : o === "inbox" && f > 0 ? `Inbox (${f})` : o[0].toUpperCase() + o.slice(1)
      },
      o
    )) }),
    g && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      ht,
      {
        workspaces: v,
        runs: R,
        allowWebAdd: w,
        activeRunId: l,
        splitRunId: O,
        pendingApprovals: f,
        onSelectRun: K,
        onDeleteRun: Q,
        onTogglePin: m,
        onToggleArchive: V,
        showArchived: t,
        onToggleShowArchived: () => n((o) => !o),
        onNewRun: U,
        onAddWorkspace: ne,
        onRemoveWorkspace: c,
        onOpenInbox: () => {
          N("inbox"), j(!0), x("inbox");
        },
        onOpenTerminal: () => {
          N("terminal"), j(!0), x("diff");
        },
        onToggleCollapse: () => B(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${O ? "is-split" : ""}`, children: [
      z.run ? /* @__PURE__ */ e(
        Ce,
        {
          run: z.run,
          events: z.events,
          subagents: z.subagents,
          queued: z.queued,
          diff: z.diff,
          checkpoints: z.checkpoints,
          pendingApprovals: f,
          terminalEnabled: y,
          sidebarOpen: g,
          onToggleSidebar: () => B((o) => !o),
          inspectorOpen: X,
          onToggleInspector: () => j((o) => !o),
          onRefresh: () => {
            z.refresh(), d.refresh();
          },
          onOpenDiff: () => {
            N("diff"), j(!0), x("diff");
          },
          onOpenTerminal: () => {
            N("terminal"), j(!0), x("diff");
          },
          onOpenInbox: () => {
            N("inbox"), j(!0), x("inbox");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !g && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => B(!0),
                children: /* @__PURE__ */ e(fe, { size: 15 })
              }
            ),
            /* @__PURE__ */ e("span", { className: "ac-session-label", children: "New session" })
          ] }),
          /* @__PURE__ */ e("div", { className: "ac-canvas-bar-right", children: f > 0 && /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-bar-btn is-attention",
              onClick: () => {
                N("inbox"), j(!0);
              },
              children: [
                /* @__PURE__ */ e(pe, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox (",
                  f,
                  ")"
                ] })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ e(
          tt,
          {
            workspaces: v,
            engines: C,
            defaultWorkspaceId: q || v[0]?.id,
            onCreate: ae
          },
          T
        )
      ] }),
      O && s.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            s.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => L(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          Ce,
          {
            run: s.run,
            events: s.events,
            subagents: s.subagents,
            queued: s.queued,
            checkpoints: s.checkpoints,
            onRefresh: () => {
              s.refresh(), d.refresh();
            }
          }
        )
      ] })
    ] }),
    X && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": D === "diff",
              className: `ac-tab ${D === "diff" ? "is-active" : ""}`,
              onClick: () => N("diff"),
              children: [
                /* @__PURE__ */ e(ge, { size: 13 }),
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
              "aria-selected": D === "inbox",
              className: `ac-tab ${D === "inbox" ? "is-active" : ""}`,
              onClick: () => N("inbox"),
              children: [
                /* @__PURE__ */ e(pe, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Inbox",
                  f > 0 ? ` (${f})` : ""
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
              onClick: () => N("terminal"),
              children: [
                /* @__PURE__ */ e(be, { size: 13 }),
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
            onClick: () => j(!1),
            children: /* @__PURE__ */ e(re, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        D === "diff" && z.run && /* @__PURE__ */ e(
          gt,
          {
            run: z.run,
            diff: z.diff,
            onRefresh: () => {
              z.refresh(), d.refresh();
            },
            onCommentsSent: () => {
              z.refresh(), d.refresh();
            }
          }
        ),
        D === "diff" && !z.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        D === "inbox" && /* @__PURE__ */ e(
          Xe,
          {
            approvals: E,
            runs: R,
            onRefresh: () => {
              S.refresh(), d.refresh(), z.refresh();
            },
            onSelectRun: (o) => K(o, !1)
          }
        ),
        D === "terminal" && /* @__PURE__ */ e(
          dt,
          {
            workspaceId: z.run?.workspace_id ?? v[0]?.id ?? "",
            terminalEnabled: y,
            events: z.events
          }
        )
      ] })
    ] }),
    F !== null && /* @__PURE__ */ e(
      Ye,
      {
        workspaces: v,
        engines: C,
        defaultWorkspaceId: F || v[0]?.id,
        onClose: () => Z(null),
        onCreate: ae
      }
    )
  ] });
}
const xe = "aiui-code-plugin-styles";
function vt() {
  if (typeof document > "u" || document.getElementById(xe)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (d) => d.href === t
  )) return;
  const i = document.createElement("link");
  i.id = xe, i.rel = "stylesheet", i.href = t, document.head.appendChild(i);
}
vt();
Ae(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Oe
);
De("code", ft);
Re({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
Re({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  ft as default
};
