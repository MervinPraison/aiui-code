import se, { openWebSocket as ue, fetchJson as q, notify as P, Markdown as me, useThemeMode as Pe, useLiveData as oe, notifications as Ae, registerLayout as qe, registerPage as De, registerCommand as Re } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as le } from "react/jsx-runtime";
import { createContext as Le, useContext as Ee, useState as h, useEffect as ee, useMemo as de, useRef as ie, useCallback as ce } from "react";
const Me = Le(null);
function Ue() {
  return Ee(Me);
}
function ze({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(Me.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const _ = "/api/plugins/code", T = {
  health: (t) => q(`${_}/health`, { signal: t }),
  engines: (t) => q(`${_}/engines`, { signal: t }),
  workspaces: (t) => q(`${_}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => q(`${_}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => q(`${_}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", s) => q(
    `${_}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: s }
  ),
  runs: (t, n, s = !1) => {
    const d = new URLSearchParams();
    t && d.set("workspace_id", t), s && d.set("include_archived", "1");
    const p = d.toString() ? `?${d.toString()}` : "";
    return q(`${_}/runs${p}`, { signal: n });
  },
  getToolResult: (t, n, s) => q(
    `${_}/runs/${encodeURIComponent(t)}/tool-results/${n}`,
    { signal: s }
  ),
  searchRuns: (t, n = 20, s) => q(
    `${_}/search?q=${encodeURIComponent(t)}&limit=${n}`,
    { signal: s }
  ),
  markRead: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/read`, {
    method: "POST",
    body: n === void 0 ? {} : { seq: n }
  }),
  updateRun: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}`, {
    method: "PATCH",
    body: n
  }),
  getRun: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}`,
    { signal: n }
  ),
  deleteRun: (t) => q(`${_}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => q(`${_}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => q(`${_}/runs`, { method: "POST", body: t }),
  listSubagents: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/subagents`, { signal: n }),
  spawnSubagent: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/subagents`,
    { method: "POST", body: n }
  ),
  setSubagentMode: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/subagents/mode`, {
    method: "POST",
    body: { subagent_mode: n }
  }),
  sendSubagentMessage: (t, n, s, d) => q(
    `${_}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/message`,
    {
      method: "POST",
      body: d === void 0 ? { text: s } : { text: s, background: d }
    }
  ),
  cancelSubagent: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/cancel`,
    { method: "POST", body: {} }
  ),
  sendMessage: (t, n, s = [], d) => q(`${_}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: d ? { text: n, line_comments: s, mode: d } : { text: n, line_comments: s }
  }),
  steer: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  listQueue: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/queue`,
    { signal: n }
  ),
  queueMessage: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/queue`,
    { method: "POST", body: { text: n } }
  ),
  removeQueuedMessage: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}`,
    { method: "DELETE" }
  ),
  promoteQueuedMessage: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}/promote`,
    { method: "POST", body: {} }
  ),
  setBusyMode: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/busy-mode`, {
    method: "POST",
    body: { busy_mode: n }
  }),
  interrupt: (t) => q(`${_}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => q(
    `${_}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => q(
    `${_}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => q(`${_}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, s = "") => q(`${_}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: s }
  }),
  checkpoints: (t, n) => q(`${_}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => q(
    `${_}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const s = t ? `?status=${encodeURIComponent(t)}` : "";
    return q(`${_}/approvals${s}`, { signal: n });
  },
  resolveApproval: (t, n, s = "once", d = "") => q(`${_}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: s, feedback: d }
  }),
  openRunSocket: (t, n = 0) => ue(`${_}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => ue(`${_}/ws/events`),
  openPtySocket: (t) => ue(`${_}/ws/pty/${encodeURIComponent(t)}`)
};
function j(t = 15, n = {}) {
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
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function we({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function pe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function Ie({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function ge({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function _e({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function ve({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function re({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function Qe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function ye({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function Ve({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function Ge({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function Ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Te({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Xe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M12 17v5" }),
    /* @__PURE__ */ e("path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" })
  ] });
}
function Ye({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "2", y: "3", width: "20", height: "5", rx: "1" }),
    /* @__PURE__ */ e("path", { d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }),
    /* @__PURE__ */ e("path", { d: "M10 12h4" })
  ] });
}
function et({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "2", y: "3", width: "20", height: "5", rx: "1" }),
    /* @__PURE__ */ e("path", { d: "M4 8v11a2 2 0 0 0 2 2h2" }),
    /* @__PURE__ */ e("path", { d: "M20 8v11a2 2 0 0 1-2 2h-2" }),
    /* @__PURE__ */ e("path", { d: "m9 15 3-3 3 3" }),
    /* @__PURE__ */ e("path", { d: "M12 12v9" })
  ] });
}
function tt({ approvals: t, runs: n, onRefresh: s, onSelectRun: d }) {
  const [p, k] = h({}), [S, v] = h(""), w = t.filter((l) => l.status === "pending"), R = n.filter((l) => l.mode === "plan" && l.status === "completed"), C = n.filter((l) => l.status === "failed"), E = w.length + R.length + C.length, f = async (l, $, A = "once") => {
    v(l);
    try {
      await T.resolveApproval(l, $, A, p[l] || ""), P($ ? "Action approved" : "Action denied", {
        description: A === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), s();
    } catch (M) {
      P("Approval update failed", { description: String(M), type: "error" });
    } finally {
      v("");
    }
  }, y = async (l) => {
    v(l);
    try {
      await T.sendMessage(l, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched run to safe execution mode" }), s(), d(l);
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
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: s, children: "Refresh" })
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
              onChange: ($) => k((A) => ({ ...A, [l.id]: $.target.value }))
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
function at({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: s,
  onClose: d,
  onCreate: p
}) {
  const [k, S] = h(s || t[0]?.id || ""), [v, w] = h(n.find((g) => g.available)?.id || "praisonai"), [R, C] = h(""), [E, f] = h("safe"), [y, l] = h(!0), [$, A] = h(""), [M, I] = h([]), [b, z] = h(""), [L, D] = h(!1), [N, u] = h("");
  ee(() => {
    if (!k) {
      I([]);
      return;
    }
    const g = new AbortController();
    return T.workspaceFiles(k, ".", g.signal).then((B) => I(B.files.slice(0, 60))).catch(() => I([])), () => g.abort();
  }, [k]);
  const x = b.trim() ? M.filter((g) => g.path.toLowerCase().includes(b.trim().toLowerCase())).slice(0, 8) : M.slice(0, 8), F = (g) => {
    const B = `@${g}`;
    A((X) => X.includes(B) ? X : X ? `${X}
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
          onChange: (g) => z(g.target.value)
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
          onChange: (g) => A(g.target.value)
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
const nt = [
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
function it({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: s,
  onCreate: d
}) {
  const [p, k] = h(s || t[0]?.id || ""), [S, v] = h(n.find((i) => i.available)?.id || "praisonai"), [w, R] = h("safe"), [C, E] = h("background"), [f, y] = h(!0), [l, $] = h(""), [A, M] = h(!1), [I, b] = h(!1), [z, L] = h([]), [D, N] = h(""), [u, x] = h(""), [F, Z] = h(!1), [g, B] = h("");
  ee(() => {
    s && k(s);
  }, [s]), ee(() => {
    !p && t.length > 0 && k(t[0].id);
  }, [p, t]), ee(() => {
    if (!p) {
      L([]);
      return;
    }
    const i = new AbortController();
    return T.workspaceFiles(p, ".", i.signal).then((K) => L(K.files.slice(0, 60))).catch(() => L([])), () => i.abort();
  }, [p]);
  const X = D.trim() ? z.filter((i) => i.path.toLowerCase().includes(D.trim().toLowerCase())).slice(0, 12) : z.slice(0, 12), J = (i) => {
    const K = `@${i}`;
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
      } catch (i) {
        B(i instanceof Error ? i.message : String(i));
      } finally {
        Z(!1);
      }
    }
  }, te = (i) => {
    i.preventDefault(), Y();
  }, r = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), Y());
  }, O = t.find((i) => i.id === p);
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
            onChange: (i) => k(i.target.value),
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
            /* @__PURE__ */ e("input", { type: "checkbox", checked: f, onChange: (i) => y(i.target.checked) }),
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
          placeholder: O ? `Plan, build, or fix in ${O.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: u,
          onChange: (i) => x(i.target.value),
          onKeyDown: r,
          disabled: t.length === 0
        }
      ),
      I && z.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: D,
            onChange: (i) => N(i.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: X.map((i) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => J(i.path),
            children: [
              "@",
              i.path
            ]
          },
          i.path
        )) })
      ] }),
      A && /* @__PURE__ */ a("div", { className: "ac-advanced-row", children: [
        /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
          /* @__PURE__ */ e("span", { children: "Model" }),
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input ac-input-sm",
              placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
              value: l,
              onChange: (i) => $(i.target.value)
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
              onChange: (i) => E(i.target.value),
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
          z.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${I ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => b((i) => !i),
              children: /* @__PURE__ */ e(he, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: S,
              onChange: (i) => v(i.target.value),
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
              onChange: (i) => R(i.target.value),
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
              className: `ac-ghost-btn ${A ? "is-active" : ""}`,
              onClick: () => M((i) => !i),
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
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: nt.map((i) => {
      const K = i.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            R(i.mode), x(i.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(K, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: i.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: i.subtitle })
            ] }),
            /* @__PURE__ */ e(Ke, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        i.id
      );
    }) })
  ] }) });
}
function st({
  run: t,
  events: n,
  diff: s,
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
  })).filter((b) => b.text.length > 0), [n]), y = (t.branch || "main").replace(/^praisonai\//, ""), l = s?.files ?? [], $ = s?.additions ?? t.additions ?? 0, A = s?.deletions ?? t.deletions ?? 0, M = s ? l.length : t.changed_files, I = (b) => {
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
      $ > 0 || A > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          $
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          A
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
              const b = p.filter((z) => z.status === "running").length;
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
            onClick: () => I(b.seq),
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
function ct({ run: t, subagents: n, onRefresh: s, onClose: d }) {
  const p = t.subagent_mode === "foreground" ? "foreground" : "background", [k, S] = h("researcher"), [v, w] = h(""), [R, C] = h(!1), [E, f] = h(!1), [y, l] = h({}), [$, A] = h(null), [M, I] = h(null), b = n.filter((u) => u.status === "running").length, z = async (u) => {
    if (!(u === p || E)) {
      f(!0);
      try {
        await T.setSubagentMode(t.id, u), P(
          u === "background" ? "Sub-agents set to Background" : "Sub-agents set to Foreground",
          {
            description: u === "background" ? "Sub-agents run asynchronously so you can keep texting the main agent." : "Main agent waits for each sub-agent to finish inline."
          }
        ), s();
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
        const x = await T.spawnSubagent(t.id, {
          name: k.trim() || "subagent",
          task: v.trim(),
          mode: p
        });
        w(""), I(x.subagent.id), P(`Sub-agent "${x.subagent.name}" started`, {
          description: p === "background" ? "Running in background — keep chatting with the main agent anytime." : "Completed in foreground."
        }), s();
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
      A(x.id);
      try {
        await T.sendSubagentMessage(t.id, x.id, F, p === "background"), l((Z) => ({ ...Z, [x.id]: "" })), I(x.id), s();
      } catch (Z) {
        P("Failed to message sub-agent", { description: String(Z), type: "error" });
      } finally {
        A(null);
      }
    }
  }, N = async (u) => {
    try {
      await T.cancelSubagent(t.id, u), s();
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
                z("background");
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
              onClick: () => I(x ? null : u.id),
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
const lt = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function rt(t) {
  const n = String(t.payload.tool || "action"), s = t.payload.arguments ?? {}, d = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const p = String(s.rel_dir || ".");
      return { title: `Listed files in ${p === "." || !p ? "workspace root" : p}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(s.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(s.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(s.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(s.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: d || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function Ce({
  run: t,
  events: n,
  subagents: s = [],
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
  const [A, M] = h(""), [I, b] = h(!1), [z, L] = h(!1), [D, N] = h(!1), [u, x] = h(t.busy_mode === "queue" ? "queue" : "steer"), [F, Z] = h({}), g = ie(null), B = de(() => s.filter((c) => c.status === "running").length, [s]), X = D || B > 0;
  ee(() => {
    (t.busy_mode === "steer" || t.busy_mode === "queue") && x(t.busy_mode);
  }, [t.busy_mode]);
  const J = de(() => {
    let c = -1;
    for (let V = n.length - 1; V >= 0; V--)
      if (n[V].type === "message.completed") {
        c = V;
        break;
      }
    const U = [];
    for (let V = c + 1; V < n.length; V++)
      n[V].type === "message.delta" && U.push(String(n[V].payload.text || ""));
    return U.join("");
  }, [n]);
  ee(() => {
    g.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, J]);
  const Y = async (c) => {
    const U = A.trim();
    if (!(!U || I)) {
      b(!0);
      try {
        if (t.status === "running")
          if ((c ?? u) === "queue")
            await T.queueMessage(t.id, U), P("Queued for next turn", { description: "Will run automatically when the current task finishes." });
          else {
            const o = await T.steer(t.id, U);
            P(o.injected_live ? "Steered agent live" : "Steering sent", { description: t.title });
          }
        else
          await T.sendMessage(t.id, U);
        M(""), w();
      } catch (V) {
        P("Failed to send", { description: String(V), type: "error" });
      } finally {
        b(!1);
      }
    }
  }, te = async (c) => {
    c.preventDefault(), await Y();
  }, r = (c) => {
    c.key === "Enter" && c.altKey && t.status === "running" && (c.preventDefault(), Y(u === "steer" ? "queue" : "steer"));
  }, O = async (c) => {
    x(c);
    try {
      await T.setBusyMode(t.id, c), w();
    } catch (U) {
      P("Could not update mid-flight mode", { description: String(U), type: "error" });
    }
  }, i = async (c) => {
    try {
      await T.removeQueuedMessage(t.id, c), w();
    } catch (U) {
      P("Could not remove queued task", { description: String(U), type: "error" });
    }
  }, K = async (c) => {
    try {
      await T.promoteQueuedMessage(t.id, c), P("Promoted to live Steer", { description: "Sent directly to the active agent." }), w();
    } catch (U) {
      P("Could not promote queued task", { description: String(U), type: "error" });
    }
  }, m = async () => {
    b(!0);
    try {
      await T.retryRun(t.id), P("Retrying task", { description: t.title }), w();
    } catch (c) {
      P("Retry failed", { description: String(c), type: "error" });
    } finally {
      b(!1);
    }
  }, G = async () => {
    b(!0);
    try {
      await T.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched task to safe execution mode" }), w();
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
      await T.interrupt(t.id), w();
    } catch (c) {
      P("Interrupt failed", { description: String(c), type: "error" });
    }
  }, ne = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await T.restoreCheckpoint(t.id, c), P("Checkpoint restored", { description: c }), w();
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
        (s.length > 0 || D) && /* @__PURE__ */ a(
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
              /* @__PURE__ */ e("span", { children: B > 0 ? `${B} ${B === 1 ? "agent" : "agents"} working` : `Background Tasks (${s.length})` })
            ]
          }
        ),
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: I,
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
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: lt[t.mode] ?? t.mode }),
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
            const U = rt(c), V = c.type === "tool.result" && c.payload.offloaded === !0, o = F[c.seq];
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e(ye, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: U.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: U.title })
              ] }),
              V && o === void 0 && /* @__PURE__ */ e("div", { style: { margin: "6px 0" }, children: /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-ghost ac-btn-xs",
                  onClick: () => {
                    T.getToolResult(t.id, c.seq).then((H) => Z((W) => ({ ...W, [c.seq]: H.output }))).catch(() => {
                    });
                  },
                  children: "Load full output"
                }
              ) }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: o !== void 0 ? o : JSON.stringify(c.payload, null, 2) })
            ] }, c.seq);
          }
          if (c.type === "subagent.started" || c.type === "subagent.completed" || c.type === "subagent.failed") {
            const U = c.payload.subagent ?? {}, V = String(U.name || "sub-agent"), o = String(U.mode || "background"), H = String(U.task || ""), W = c.type === "subagent.started" ? `Started ${o} sub-agent "${V}": ${H}` : c.type === "subagent.completed" ? `Sub-agent "${V}" finished` : `Sub-agent "${V}" failed: ${String(c.payload.error || U.error || "error")}`;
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
            const U = String(c.payload.name || "sub-agent"), V = String(c.payload.status || "completed");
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
                    V,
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
            const U = Number(c.payload.forwarded_count || 0), V = Array.isArray(c.payload.names) ? c.payload.names.join(", ") : "", o = String(c.payload.text || "");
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
                    V ? ` (${V})` : "",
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
                disabled: I,
                onClick: () => {
                  m();
                },
                children: "Retry Task"
              }
            )
          ] }, c.seq) : null;
        }),
        t.status === "running" && !J && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        t.status === "interrupted" && /* @__PURE__ */ a("div", { className: "ac-banner ac-banner-interrupted", role: "status", children: [
          /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ e("strong", { children: "Task interrupted" }),
            /* @__PURE__ */ a("span", { children: [
              " — ",
              t.error || "Stopped before completion"
            ] })
          ] }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: I,
              onClick: () => {
                m();
              },
              children: "Retry Task"
            }
          )
        ] }),
        J && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(me, { children: J }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: I,
              onClick: () => {
                G();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: g })
      ] }) }),
      !l && !z && R && /* @__PURE__ */ e(
        st,
        {
          run: t,
          events: n,
          diff: p,
          checkpoints: k,
          subagents: s,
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
      ct,
      {
        run: t,
        subagents: s,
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
              i(c.id);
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
                O("steer");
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
                O("queue");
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
            value: A,
            onChange: (c) => M(c.target.value),
            onKeyDown: r
          }
        ),
        t.status === "running" && A.trim() && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs ac-alt-send",
            disabled: I,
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
            disabled: I || !A.trim(),
            children: /* @__PURE__ */ e(ve, { size: 15 })
          }
        )
      ] })
    ] })
  ] });
}
const Se = se.SDK_FEATURES?.includes("ws-hook") && typeof se.useWebSocket == "function" ? se.useWebSocket : null;
function Ne(t, n = {}) {
  if (Se)
    return Se(t, n);
  const [s, d] = h("closed"), [p, k] = h(0), S = ie(null), v = ie(n);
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
  return { status: s, connected: s === "open", send: R, sendJson: C, reconnect: E };
}
const ot = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, dt = /\x1b\[[0-?]*[ -/]*[@-~]/g, ut = /\x1b[@-Z\\-_]/g;
function ht(t) {
  return t.replace(ot, "").replace(dt, "").replace(ut, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function pt({ workspaceId: t, terminalEnabled: n, events: s }) {
  const [d, p] = h(""), [k, S] = h(""), v = ie(null);
  ee(() => {
    p("");
  }, [n, t]);
  const { connected: w, sendJson: R } = Ne(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (y) => {
        const l = ht(String(y.data));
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
  }, f = s.filter((y) => y.type === "tool.call" || y.type === "tool.result");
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
function mt(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const s = Math.floor(n / 60);
  if (s < 60) return `${s}m`;
  const d = Math.floor(s / 60);
  if (d < 24) return `${d}h`;
  const p = Math.floor(d / 24);
  return p < 30 ? `${p}d` : `${Math.floor(p / 30)}mo`;
}
function bt({
  workspaces: t,
  runs: n,
  allowWebAdd: s,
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
  onOpenTerminal: A,
  onToggleCollapse: M
}) {
  const I = Ue(), [b, z] = h(!1), [L, D] = h(""), [N, u] = h(""), [x, F] = h(!1), [Z, g] = h(null), [B, X] = h(""), Y = Pe() === "dark";
  ee(() => {
    const i = N.trim();
    if (!i) {
      g(null);
      return;
    }
    const K = new AbortController(), m = window.setTimeout(() => {
      T.searchRuns(i, 50, K.signal).then((G) => g(new Set(G.runs.map((Q) => Q.id)))).catch(() => {
      });
    }, 160);
    return () => {
      window.clearTimeout(m), K.abort();
    };
  }, [N]);
  const te = () => {
    se.SDK_FEATURES?.includes("theme-control") && typeof se.toggleThemeMode == "function" ? se.toggleThemeMode() : I?.toggleColorMode();
  }, r = async () => {
    if (L.trim()) {
      X("");
      try {
        await y(L.trim()), D(""), z(!1);
      } catch (i) {
        X(i instanceof Error ? i.message : String(i));
      }
    }
  }, O = N.trim().toLowerCase();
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
              I ? I.openPalette() : F((i) => !i);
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
          onClick: A,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(be, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      s && !b && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => z(!0),
          children: [
            /* @__PURE__ */ e(Oe, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (x || n.length > 0) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(we, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Search tasks & replies…",
            value: N,
            onChange: (i) => u(i.target.value),
            "aria-label": "Search tasks"
          }
        )
      ] }),
      s && b && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: L,
            autoFocus: !0,
            onChange: (i) => D(i.target.value),
            onKeyDown: (i) => {
              i.key === "Enter" && r(), i.key === "Escape" && z(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            r();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => z(!1), children: "Cancel" })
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
      t.map((i) => {
        const K = n.filter(
          (m) => m.workspace_id === i.id && (!O || (Z !== null ? Z.has(m.id) : m.title.toLowerCase().includes(O) || m.branch.toLowerCase().includes(O) || (m.preview || "").toLowerCase().includes(O)))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${i.path}${i.branch ? ` (${i.branch})` : ""} — Click to start a task`,
                onClick: () => f(i.id),
                children: [
                  /* @__PURE__ */ e(Ie, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: i.name }),
                  i.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: i.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${i.name}`,
                  title: `New task in ${i.name}`,
                  onClick: () => f(i.id),
                  children: /* @__PURE__ */ e(he, { size: 13 })
                }
              ),
              s && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${i.name}`,
                  title: `Remove ${i.name}`,
                  onClick: () => {
                    l(i.id);
                  },
                  children: /* @__PURE__ */ e(re, { size: 13 })
                }
              )
            ] })
          ] }),
          K.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: K.map((m) => {
            const G = m.id === d, Q = m.id === p, ae = mt(m.updated_at || m.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${G ? "is-active" : ""} ${Q ? "is-split" : ""} ${m.archived ? "is-archived" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (ne) => S(m.id, ne.metaKey || ne.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${m.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: m.title }),
                      m.unread && !G && /* @__PURE__ */ e(
                        "span",
                        {
                          className: "ac-unread-dot",
                          title: "Unread updates",
                          "aria-label": "Unread updates"
                        }
                      ),
                      m.is_pinned && /* @__PURE__ */ e("span", { className: "ac-pin-tag", title: "Pinned", children: "Pin" }),
                      m.archived && /* @__PURE__ */ e("span", { className: "ac-archived-tag", title: "Archived", children: "Archived" }),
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
                    children: /* @__PURE__ */ e(Xe, { size: 13 })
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
                    children: m.archived ? /* @__PURE__ */ e(et, { size: 13 }) : /* @__PURE__ */ e(Ye, { size: 13 })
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
        ] }, i.id);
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
      I && /* @__PURE__ */ e(I.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const gt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function ft(t) {
  if (!t) return [];
  const n = [];
  let s = 0, d = 0, p = !1;
  for (const k of t.split(`
`)) {
    const S = gt.exec(k);
    if (S) {
      s = Number(S[1]), d = Number(S[2]), p = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: k });
      continue;
    }
    p && (k.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: d++, text: k.slice(1) }) : k.startsWith("-") ? n.push({ kind: "del", oldLine: s++, newLine: null, text: k.slice(1) }) : k.startsWith(" ") && n.push({ kind: "context", oldLine: s++, newLine: d++, text: k.slice(1) }));
  }
  return n;
}
function vt(t) {
  const n = [];
  let s = 0;
  for (; s < t.length; ) {
    const d = t[s];
    if (d.kind === "hunk" || d.kind === "context") {
      n.push({ left: d, right: d }), s++;
      continue;
    }
    const p = [], k = [];
    for (; s < t.length && t[s].kind === "del"; ) p.push(t[s++]);
    for (; s < t.length && t[s].kind === "add"; ) k.push(t[s++]);
    const S = Math.max(p.length, k.length);
    for (let v = 0; v < S; v++)
      n.push({ left: p[v] ?? null, right: k[v] ?? null });
  }
  return n;
}
function yt({ run: t, diff: n, onRefresh: s, onCommentsSent: d }) {
  const [p, k] = h(""), [S, v] = h("unified"), [w, R] = h([]), [C, E] = h(null), [f, y] = h(""), [l, $] = h(""), [A, M] = h(""), [I, b] = h(null), [z, L] = h(!1), D = n?.files ?? [];
  ee(() => {
    D.length > 0 && !D.some((r) => r.path === p) && k(D[0].path);
  }, [D, p]);
  const N = D.find((r) => r.path === p) ?? D[0] ?? null, u = de(() => ft(N?.patch ?? ""), [N?.patch]), x = de(() => vt(u), [u]), F = () => {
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
        await T.sendMessage(t.id, l.trim(), w), R([]), $(""), P("Review feedback sent", { description: `Sent to ${t.title}` }), d();
      } catch (r) {
        P("Failed to send feedback", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, g = (r) => {
    (r.metaKey || r.ctrlKey) && r.key === "Enter" && (r.preventDefault(), Z());
  }, B = async () => {
    if (A.trim()) {
      L(!0);
      try {
        const r = await T.commit(t.id, A.trim());
        M(""), P("Committed changes", { description: `Commit ${r.sha}` }), s();
      } catch (r) {
        P("Commit failed", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, X = async () => {
    L(!0);
    try {
      const r = await T.mergeWorktree(t.id);
      P("Worktree merged", { description: `Merged ${r.branch}` }), s();
    } catch (r) {
      P("Merge failed", { description: String(r), type: "error" });
    } finally {
      L(!1);
    }
  }, J = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      L(!0);
      try {
        await T.discardWorktree(t.id), P("Worktree discarded", { description: t.branch }), s();
      } catch (r) {
        P("Discard failed", { description: String(r), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, Y = async () => {
    L(!0);
    try {
      const r = await T.openshipReview(t.id);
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
      const r = await T.openshipDraftPr(t.id, t.title);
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
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: s, children: "Refresh" })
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
        S === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: u.map((r, O) => {
          const i = r.newLine ?? r.oldLine, K = r.kind === "del" ? "old" : "new", m = w.filter(
            (G) => G.path === N?.path && G.line === i && G.side === K
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${r.kind}`,
                onClick: () => {
                  r.kind !== "hunk" && N && i && E({ path: N.path, line: i, side: K });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: r.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: r.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: r.text })
                ]
              }
            ),
            m.map((G) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: G.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => R((Q) => Q.filter((ae) => ae.id !== G.id)),
                  children: "Remove"
                }
              )
            ] }, G.id)),
            C && N && C.path === N.path && C.line === i && C.side === K && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${N.path}:${i}...`,
                  value: f,
                  autoFocus: !0,
                  onChange: (G) => y(G.target.value),
                  onKeyDown: (G) => {
                    G.key === "Enter" ? (G.preventDefault(), F()) : G.key === "Escape" && E(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: F, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => E(null), children: "Cancel" })
            ] })
          ] }, O);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: x.map((r, O) => {
          const i = r.left?.oldLine ?? null, K = r.right?.newLine ?? null, m = w.filter(
            (Q) => Q.path === N?.path && (Q.side === "old" && i !== null && Q.line === i || Q.side === "new" && K !== null && Q.line === K)
          ), G = !!(C && N && C.path === N.path) && (C?.side === "old" && i !== null && C.line === i || C?.side === "new" && K !== null && C.line === K);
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
            G && C && N && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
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
          ] }, O);
        }) })
      ] })
    ] }),
    I && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          I.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => b(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(I.data, null, 2) })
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
              disabled: z || w.length === 0 && !l.trim(),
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
              value: A,
              onChange: (r) => M(r.target.value),
              onKeyDown: (r) => {
                r.key === "Enter" && A.trim() && !z && (r.preventDefault(), B());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: z || !A.trim(),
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
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
            X();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: z, onClick: () => {
            J();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
          Y();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: z, onClick: () => {
          te();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function $e(t) {
  const [n, s] = h(null), [d, p] = h([]), [k, S] = h([]), [v, w] = h([]), [R, C] = h(null), [E, f] = h([]), y = ce(async () => {
    if (t)
      try {
        const [A, M, I] = await Promise.all([
          T.getRun(t),
          T.diff(t),
          T.checkpoints(t)
        ]);
        s(A.run), p(A.events), S(A.subagents ?? []), w(A.queued ?? []), C(M), f(I.checkpoints);
      } catch {
      }
  }, [t]), l = ie(null), $ = ce(() => {
    l.current === null && (l.current = setTimeout(() => {
      l.current = null, y();
    }, 150));
  }, [y]);
  return ee(() => {
    if (!t) {
      s(null), p([]), S([]), w([]), C(null), f([]);
      return;
    }
    return y(), () => {
      l.current !== null && (clearTimeout(l.current), l.current = null);
    };
  }, [y, t]), Ne(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    ...typeof globalThis.__AIUI_SDK__ < "u" ? { cursorParam: "after_seq" } : {},
    onJson: (A) => {
      const M = A;
      if (!(!M || typeof M.seq != "number"))
        if (p((I) => I.some((b) => b.seq === M.seq) ? I : [...I, M]), M.type === "queue.updated") {
          const I = M.payload.queued;
          Array.isArray(I) && w(I), $();
        } else (M.type === "run.completed" || M.type === "run.failed" || M.type === "run.interrupted" || M.type === "run.retried" || M.type === "diff.updated" || M.type.startsWith("subagent.")) && $();
    }
  }), { run: n, events: d, subagents: k, queued: v, diff: R, checkpoints: E, refresh: y };
}
function Nt() {
  const [t, n] = h(!1), s = oe("code:workspaces", (o) => T.workspaces(o), { intervalMs: 2e4 }), d = oe(
    t ? "code:runs:all" : "code:runs",
    (o) => T.runs(void 0, o, t),
    { intervalMs: 15e3 }
  ), p = oe("code:engines", (o) => T.engines(o), { intervalMs: 6e4 }), k = oe("code:health", (o) => T.health(o), { intervalMs: 2e4 }), S = oe("code:approvals", (o) => T.approvals(void 0, o), { intervalMs: 15e3 }), v = s.data?.workspaces ?? [], w = s.data?.allow_web_add ?? !1, R = d.data?.runs ?? [], C = p.data?.engines ?? [], E = S.data?.approvals ?? [], f = E.filter((o) => o.status === "pending").length + R.filter((o) => o.mode === "plan" && o.status === "completed" || o.status === "failed").length, y = k.data?.terminal_enabled ?? !1, [l, $] = h(""), [A, M] = h(""), [I, b] = h(0), [z, L] = h(""), [D, N] = h("diff"), [u, x] = h("thread"), [F, Z] = h(null), [g, B] = h(!0), [X, J] = h(!1), Y = ie({
    workspaces: s.refresh,
    runs: d.refresh,
    approvals: S.refresh
  });
  Y.current = {
    workspaces: s.refresh,
    runs: d.refresh,
    approvals: S.refresh
  };
  const te = ie({}), r = ce((o) => {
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
          P("Approval required", { description: `${W} requested in task ${H.run_id}` }), Ae.push({
            title: `Approval needed: ${W}`,
            type: "warning",
            category: "code-approval"
          }), r("approvals");
        } else if (H.type === "approval.resolved")
          r("approvals");
        else if (H.type === "ui.control") {
          const W = H.payload;
          if (typeof W.run_id == "string" && W.run_id && ($(W.run_id), x("thread")), W.clear_split === !0 ? L("") : typeof W.split_run_id == "string" && W.split_run_id && L(W.split_run_id), (W.tab === "diff" || W.tab === "inbox" || W.tab === "terminal") && (N(W.tab), J(!0), (W.tab === "diff" || W.tab === "inbox") && x(W.tab)), W.open_new_run === !0) {
            const ke = typeof W.workspace_id == "string" && W.workspace_id ? W.workspace_id : "";
            $(""), J(!1), ke && M(ke), x("thread");
          }
          (W.refresh === !0 || W.run_id || W.split_run_id) && (r("workspaces"), r("runs"), r("approvals"));
        } else (H.type.startsWith("run.") || H.type.startsWith("subagent.") || H.type === "diff.updated") && r("runs");
    }
  }), ee(() => {
    const o = () => {
      $(""), L(""), J(!1), x("thread");
    }, H = () => {
      N("inbox"), J(!0), x("inbox");
    };
    return window.addEventListener("aiui-code:new-run", o), window.addEventListener("aiui-code:open-inbox", H), () => {
      window.removeEventListener("aiui-code:new-run", o), window.removeEventListener("aiui-code:open-inbox", H);
    };
  }, []);
  const O = $e(l), i = $e(z), K = (o, H) => {
    H && l && o !== l ? L((W) => W === o ? "" : o) : ($(o), z === o && L("")), x("thread"), T.markRead(o).then(() => d.refresh()).catch(() => {
    });
  }, m = async (o) => {
    await T.updateRun(o.id, { is_pinned: !o.is_pinned }), await d.refresh();
  }, G = async (o) => {
    await T.updateRun(o.id, { archived: !o.archived }), !o.archived && l === o.id && ($(""), J(!1)), await d.refresh();
  }, Q = async (o) => {
    await T.deleteRun(o), l === o && ($(""), J(!1)), z === o && L(""), await d.refresh();
  }, ae = async (o) => {
    const H = await T.createRun(o);
    await d.refresh(), $(H.id), x("thread");
  }, ne = async (o) => {
    await T.addWorkspace(o), await s.refresh();
  }, c = async (o) => {
    await T.removeWorkspace(o), await s.refresh();
  }, U = (o) => {
    $(""), L(""), J(!1), b((H) => H + 1), o && M(o), x("thread");
  }, V = [
    "ac-shell",
    `ac-mobile-${u}`,
    g ? "" : "ac-sidebar-collapsed",
    X ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: V, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((o) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${u === o ? "is-active" : ""}`,
        onClick: () => {
          x(o), (o === "diff" || o === "inbox") && (N(o), J(!0));
        },
        children: o === "runs" ? "Tasks" : o === "thread" ? "Chat" : o === "inbox" && f > 0 ? `Inbox (${f})` : o[0].toUpperCase() + o.slice(1)
      },
      o
    )) }),
    g && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      bt,
      {
        workspaces: v,
        runs: R,
        allowWebAdd: w,
        activeRunId: l,
        splitRunId: z,
        pendingApprovals: f,
        onSelectRun: K,
        onDeleteRun: Q,
        onTogglePin: m,
        onToggleArchive: G,
        showArchived: t,
        onToggleShowArchived: () => n((o) => !o),
        onNewRun: U,
        onAddWorkspace: ne,
        onRemoveWorkspace: c,
        onOpenInbox: () => {
          N("inbox"), J(!0), x("inbox");
        },
        onOpenTerminal: () => {
          N("terminal"), J(!0), x("diff");
        },
        onToggleCollapse: () => B(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${z ? "is-split" : ""}`, children: [
      O.run ? /* @__PURE__ */ e(
        Ce,
        {
          run: O.run,
          events: O.events,
          subagents: O.subagents,
          queued: O.queued,
          diff: O.diff,
          checkpoints: O.checkpoints,
          pendingApprovals: f,
          terminalEnabled: y,
          sidebarOpen: g,
          onToggleSidebar: () => B((o) => !o),
          inspectorOpen: X,
          onToggleInspector: () => J((o) => !o),
          onRefresh: () => {
            O.refresh(), d.refresh();
          },
          onOpenDiff: () => {
            N("diff"), J(!0), x("diff");
          },
          onOpenTerminal: () => {
            N("terminal"), J(!0), x("diff");
          },
          onOpenInbox: () => {
            N("inbox"), J(!0), x("inbox");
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
                N("inbox"), J(!0);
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
          it,
          {
            workspaces: v,
            engines: C,
            defaultWorkspaceId: A || v[0]?.id,
            onCreate: ae
          },
          I
        )
      ] }),
      z && i.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            i.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => L(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          Ce,
          {
            run: i.run,
            events: i.events,
            subagents: i.subagents,
            queued: i.queued,
            checkpoints: i.checkpoints,
            onRefresh: () => {
              i.refresh(), d.refresh();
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
                  O.run ? ` (${O.run.changed_files})` : ""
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
            onClick: () => J(!1),
            children: /* @__PURE__ */ e(re, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        D === "diff" && O.run && /* @__PURE__ */ e(
          yt,
          {
            run: O.run,
            diff: O.diff,
            onRefresh: () => {
              O.refresh(), d.refresh();
            },
            onCommentsSent: () => {
              O.refresh(), d.refresh();
            }
          }
        ),
        D === "diff" && !O.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        D === "inbox" && /* @__PURE__ */ e(
          tt,
          {
            approvals: E,
            runs: R,
            onRefresh: () => {
              S.refresh(), d.refresh(), O.refresh();
            },
            onSelectRun: (o) => K(o, !1)
          }
        ),
        D === "terminal" && /* @__PURE__ */ e(
          pt,
          {
            workspaceId: O.run?.workspace_id ?? v[0]?.id ?? "",
            terminalEnabled: y,
            events: O.events
          }
        )
      ] })
    ] }),
    F !== null && /* @__PURE__ */ e(
      at,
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
function kt() {
  if (typeof document > "u" || document.getElementById(xe)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (d) => d.href === t
  )) return;
  const s = document.createElement("link");
  s.id = xe, s.rel = "stylesheet", s.href = t, document.head.appendChild(s);
}
kt();
qe(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  ze
);
De("code", Nt);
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
  Nt as default
};
