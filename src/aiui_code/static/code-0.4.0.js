import ae, { openWebSocket as oe, fetchJson as U, notify as q, Markdown as pe, useThemeMode as Ie, useLiveData as ce, notifications as _e, registerLayout as Pe, registerPage as Te, registerCommand as Se } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as se } from "react/jsx-runtime";
import { createContext as qe, useContext as De, useState as u, useEffect as Y, useMemo as le, useRef as te, useCallback as ne } from "react";
const $e = qe(null);
function Ae() {
  return De($e);
}
function Ee({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e($e.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const P = "/api/plugins/code", D = {
  health: (t) => U(`${P}/health`, { signal: t }),
  engines: (t) => U(`${P}/engines`, { signal: t }),
  workspaces: (t) => U(`${P}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => U(`${P}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => U(`${P}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", c) => U(
    `${P}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: c }
  ),
  runs: (t, n) => {
    const c = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return U(`${P}/runs${c}`, { signal: n });
  },
  searchRuns: (t, n = 20, c) => U(
    `${P}/search?q=${encodeURIComponent(t)}&limit=${n}`,
    { signal: c }
  ),
  markRead: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/read`, {
    method: "POST",
    body: n === void 0 ? {} : { seq: n }
  }),
  updateRun: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}`, {
    method: "PATCH",
    body: n
  }),
  getRun: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}`,
    { signal: n }
  ),
  deleteRun: (t) => U(`${P}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => U(`${P}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => U(`${P}/runs`, { method: "POST", body: t }),
  listSubagents: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/subagents`, { signal: n }),
  spawnSubagent: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/subagents`,
    { method: "POST", body: n }
  ),
  setSubagentMode: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/subagents/mode`, {
    method: "POST",
    body: { subagent_mode: n }
  }),
  sendSubagentMessage: (t, n, c, h) => U(
    `${P}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/message`,
    {
      method: "POST",
      body: h === void 0 ? { text: c } : { text: c, background: h }
    }
  ),
  cancelSubagent: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/cancel`,
    { method: "POST", body: {} }
  ),
  sendMessage: (t, n, c = [], h) => U(`${P}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: h ? { text: n, line_comments: c, mode: h } : { text: n, line_comments: c }
  }),
  steer: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  listQueue: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/queue`,
    { signal: n }
  ),
  queueMessage: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/queue`,
    { method: "POST", body: { text: n } }
  ),
  removeQueuedMessage: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}`,
    { method: "DELETE" }
  ),
  promoteQueuedMessage: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/queue/${encodeURIComponent(n)}/promote`,
    { method: "POST", body: {} }
  ),
  setBusyMode: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/busy-mode`, {
    method: "POST",
    body: { busy_mode: n }
  }),
  interrupt: (t) => U(`${P}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => U(
    `${P}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => U(
    `${P}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => U(`${P}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, c = "") => U(`${P}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: c }
  }),
  checkpoints: (t, n) => U(`${P}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => U(
    `${P}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const c = t ? `?status=${encodeURIComponent(t)}` : "";
    return U(`${P}/approvals${c}`, { signal: n });
  },
  resolveApproval: (t, n, c = "once", h = "") => U(`${P}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: c, feedback: h }
  }),
  openRunSocket: (t, n = 0) => oe(`${P}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => oe(`${P}/ws/events`),
  openPtySocket: (t) => oe(`${P}/ws/pty/${encodeURIComponent(t)}`)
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
function de({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function ye({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function ue({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function xe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Le({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function he({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function me({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function Re({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function be({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function Ue({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function ge({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function ie({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function fe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Qe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...j(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Me({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...j(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: c, onSelectRun: h }) {
  const [p, f] = u({}), [$, C] = u(""), k = t.filter((l) => l.status === "pending"), x = n.filter((l) => l.mode === "plan" && l.status === "completed"), v = n.filter((l) => l.status === "failed"), O = k.length + x.length + v.length, S = async (l, R, T = "once") => {
    C(l);
    try {
      await D.resolveApproval(l, R, T, p[l] || ""), q(R ? "Action approved" : "Action denied", {
        description: T === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), c();
    } catch (I) {
      q("Approval update failed", { description: String(I), type: "error" });
    } finally {
      C("");
    }
  }, g = async (l) => {
    C(l);
    try {
      await D.sendMessage(l, "Plan approved — implement the approved plan now.", [], "safe"), q("Plan approved", { description: "Switched run to safe execution mode" }), c(), h(l);
    } catch (R) {
      q("Failed to start plan execution", { description: String(R), type: "error" });
    } finally {
      C("");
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
    t.length === 0 && x.length === 0 && v.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      x.map((l) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          l.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(l.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: $ === l.id,
            onClick: () => {
              g(l.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${l.id}`)),
      v.map((l) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            l.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(l.id), children: "Inspect run" })
        ] }),
        l.error && /* @__PURE__ */ e("p", { className: "ac-error", children: l.error })
      ] }, `failed-${l.id}`)),
      t.map((l) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${l.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: l.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: l.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(l.run_id), children: "Open run" })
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
              onChange: (R) => f((T) => ({ ...T, [l.id]: R.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: $ === l.id,
                onClick: () => {
                  S(l.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            l.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: $ === l.id,
                onClick: () => {
                  S(l.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: $ === l.id,
                onClick: () => {
                  S(l.id, !1, "once");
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
function Ge({
  workspaces: t,
  engines: n,
  defaultWorkspaceId: c,
  onClose: h,
  onCreate: p
}) {
  const [f, $] = u(c || t[0]?.id || ""), [C, k] = u(n.find((y) => y.available)?.id || "praisonai"), [x, v] = u(""), [O, S] = u("safe"), [g, l] = u(!0), [R, T] = u(""), [I, M] = u([]), [m, A] = u(""), [E, K] = u(!1), [w, d] = u("");
  Y(() => {
    if (!f) {
      M([]);
      return;
    }
    const y = new AbortController();
    return D.workspaceFiles(f, ".", y.signal).then((_) => M(_.files.slice(0, 60))).catch(() => M([])), () => y.abort();
  }, [f]);
  const F = m.trim() ? I.filter((y) => y.path.toLowerCase().includes(m.trim().toLowerCase())).slice(0, 8) : I.slice(0, 8), z = (y) => {
    const _ = `@${y}`;
    T((Z) => Z.includes(_) ? Z : Z ? `${Z}
${_} ` : `${_} `);
  }, W = async (y) => {
    if (y.preventDefault(), !(!f || !R.trim())) {
      K(!0), d("");
      try {
        await p({ workspace_id: f, prompt: R.trim(), engine: C, model: x.trim(), mode: O, worktree: g }), h();
      } catch (_) {
        d(_ instanceof Error ? _.message : String(_));
      } finally {
        K(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (y) => {
    W(y);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: h, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: f, onChange: (y) => $(y.target.value), children: t.map((y) => /* @__PURE__ */ a("option", { value: y.id, children: [
        y.name,
        " (",
        y.path,
        ")"
      ] }, y.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: C, onChange: (y) => k(y.target.value), children: n.map((y) => /* @__PURE__ */ a("option", { value: y.id, children: [
          y.label,
          " ",
          y.available ? "" : "(not installed)"
        ] }, y.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: O, onChange: (y) => S(y.target.value), children: [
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
          value: x,
          onChange: (y) => v(y.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: g, onChange: (y) => l(y.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    I.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: m,
          onChange: (y) => A(y.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: F.map((y) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => z(y.path),
          children: [
            "@",
            y.path,
            y.is_dir ? "/" : ""
          ]
        },
        y.path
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
          onChange: (y) => T(y.target.value)
        }
      )
    ] }),
    w && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: w }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: h, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: E || !R.trim(), children: E ? "Starting…" : "Start Run" })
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
    icon: fe,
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
  onCreate: h
}) {
  const [p, f] = u(c || t[0]?.id || ""), [$, C] = u(n.find((o) => o.available)?.id || "praisonai"), [k, x] = u("safe"), [v, O] = u("background"), [S, g] = u(!0), [l, R] = u(""), [T, I] = u(!1), [M, m] = u(!1), [A, E] = u([]), [K, w] = u(""), [d, F] = u(""), [z, W] = u(!1), [y, _] = u("");
  Y(() => {
    c && f(c);
  }, [c]), Y(() => {
    !p && t.length > 0 && f(t[0].id);
  }, [p, t]), Y(() => {
    if (!p) {
      E([]);
      return;
    }
    const o = new AbortController();
    return D.workspaceFiles(p, ".", o.signal).then((H) => E(H.files.slice(0, 60))).catch(() => E([])), () => o.abort();
  }, [p]);
  const Z = K.trim() ? A.filter((o) => o.path.toLowerCase().includes(K.trim().toLowerCase())).slice(0, 12) : A.slice(0, 12), ee = (o) => {
    const H = `@${o}`;
    F((X) => X.includes(H) ? X : X ? `${X}
${H} ` : `${H} `);
  }, G = async () => {
    if (!(!p || !d.trim() || z)) {
      W(!0), _("");
      try {
        await h({
          workspace_id: p,
          prompt: d.trim(),
          engine: $,
          model: l.trim(),
          mode: k,
          subagent_mode: v,
          worktree: S
        }), F("");
      } catch (o) {
        _(o instanceof Error ? o.message : String(o));
      } finally {
        W(!1);
      }
    }
  }, b = (o) => {
    o.preventDefault(), G();
  }, i = (o) => {
    (o.metaKey || o.ctrlKey) && o.key === "Enter" && (o.preventDefault(), G());
  }, N = t.find((o) => o.id === p);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e(xe, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: p,
            onChange: (o) => f(o.target.value),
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
            /* @__PURE__ */ e("input", { type: "checkbox", checked: S, onChange: (o) => g(o.target.checked) }),
            /* @__PURE__ */ e(Re, { size: 13 }),
            /* @__PURE__ */ e("span", { children: S ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: b, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: N ? `Plan, build, or fix in ${N.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: d,
          onChange: (o) => F(o.target.value),
          onKeyDown: i,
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
            value: K,
            onChange: (o) => w(o.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: Z.map((o) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => ee(o.path),
            children: [
              "@",
              o.path
            ]
          },
          o.path
        )) })
      ] }),
      T && /* @__PURE__ */ a("div", { className: "ac-advanced-row", children: [
        /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
          /* @__PURE__ */ e("span", { children: "Model" }),
          /* @__PURE__ */ e(
            "input",
            {
              type: "text",
              className: "ac-input ac-input-sm",
              placeholder: "Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
              value: l,
              onChange: (o) => R(o.target.value)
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
              value: v,
              onChange: (o) => O(o.target.value),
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
          A.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${M ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => m((o) => !o),
              children: /* @__PURE__ */ e(de, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: $,
              onChange: (o) => C(o.target.value),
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
              value: k,
              onChange: (o) => x(o.target.value),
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
              className: `ac-ghost-btn ${T ? "is-active" : ""}`,
              onClick: () => I((o) => !o),
              "aria-label": "Model and options",
              title: "Custom model and sub-agent options",
              children: [
                /* @__PURE__ */ e(Ke, { size: 13 }),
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
            "aria-label": z ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: z || !p || !d.trim(),
            children: /* @__PURE__ */ e(ge, { size: 16 })
          }
        )
      ] }),
      y && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: y })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Ze.map((o) => {
      const H = o.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            x(o.mode), F(o.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(H, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: o.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: o.subtitle })
            ] }),
            /* @__PURE__ */ e(Fe, { size: 14, className: "ac-starter-row-chev" })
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
  checkpoints: h,
  subagents: p = [],
  pendingApprovals: f,
  terminalEnabled: $,
  onOpenDiff: C,
  onOpenTerminal: k,
  onOpenInbox: x,
  onOpenSubagents: v,
  onDismiss: O
}) {
  const S = le(() => n.filter((m) => m.type === "message.user").map((m) => ({
    seq: m.seq,
    text: String(m.payload.text || "").trim().replace(/\s+/g, " ")
  })).filter((m) => m.text.length > 0), [n]), g = (t.branch || "main").replace(/^praisonai\//, ""), l = c?.files ?? [], R = c?.additions ?? t.additions ?? 0, T = c?.deletions ?? t.deletions ?? 0, I = c ? l.length : t.changed_files, M = (m) => {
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
          children: /* @__PURE__ */ e(ie, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-change-row", onClick: C, title: "Open full diff review", children: [
      /* @__PURE__ */ e(Re, { size: 13, className: "ac-overview-ico" }),
      /* @__PURE__ */ a("span", { className: "ac-overview-branch", children: [
        t.workspace_name,
        " · ",
        g
      ] }),
      R > 0 || T > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          R
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          T
        ] })
      ] }) : /* @__PURE__ */ e("span", { className: "ac-overview-muted", children: I > 0 ? `${I}f` : "Clean" })
    ] }),
    l.length > 0 && /* @__PURE__ */ a("div", { className: "ac-overview-files", children: [
      l.slice(0, 4).map((m) => /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-file", onClick: C, title: m.path, children: [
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
      l.length > 4 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-more", onClick: C, children: [
        "View all ",
        l.length,
        " files"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
    /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Outline" }),
      /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: C, children: [
        /* @__PURE__ */ e(me, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Review changes" }),
        I > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: I })
      ] }),
      v && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-overview-action ${p.some((m) => m.status === "running") ? "is-attention" : ""}`,
          onClick: v,
          children: [
            /* @__PURE__ */ e(fe, { size: 13, className: "ac-overview-ico" }),
            /* @__PURE__ */ e("span", { children: (() => {
              const m = p.filter((A) => A.status === "running").length;
              return m > 0 ? `${m} ${m === 1 ? "agent" : "agents"} working` : "Background Tasks";
            })() }),
            p.length > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: p.length })
          ]
        }
      ),
      $ && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: k, children: [
        /* @__PURE__ */ e(he, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Terminal" })
      ] }),
      f > 0 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action is-attention", onClick: x, children: [
        /* @__PURE__ */ e(ue, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Inbox" }),
        /* @__PURE__ */ e("span", { className: "ac-overview-count", children: f })
      ] })
    ] }),
    S.length > 0 && /* @__PURE__ */ a(se, { children: [
      /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
      /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
        /* @__PURE__ */ a("span", { className: "ac-overview-heading", children: [
          "Turns (",
          S.length,
          ")"
        ] }),
        /* @__PURE__ */ e("div", { className: "ac-overview-turns", children: S.slice(-6).map((m) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-overview-turn",
            title: m.text,
            onClick: () => M(m.seq),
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
      h.length > 0 && /* @__PURE__ */ a(se, { children: [
        /* @__PURE__ */ e("span", { children: "·" }),
        /* @__PURE__ */ a("span", { children: [
          h.length,
          " cp"
        ] })
      ] })
    ] })
  ] });
}
function et({ run: t, subagents: n, onRefresh: c, onClose: h }) {
  const p = t.subagent_mode === "foreground" ? "foreground" : "background", [f, $] = u("researcher"), [C, k] = u(""), [x, v] = u(!1), [O, S] = u(!1), [g, l] = u({}), [R, T] = u(null), [I, M] = u(null), m = n.filter((d) => d.status === "running").length, A = async (d) => {
    if (!(d === p || O)) {
      S(!0);
      try {
        await D.setSubagentMode(t.id, d), q(
          d === "background" ? "Sub-agents set to Background" : "Sub-agents set to Foreground",
          {
            description: d === "background" ? "Sub-agents run asynchronously so you can keep texting the main agent." : "Main agent waits for each sub-agent to finish inline."
          }
        ), c();
      } catch (F) {
        q("Could not switch sub-agent mode", { description: String(F), type: "error" });
      } finally {
        S(!1);
      }
    }
  }, E = async (d) => {
    if (d.preventDefault(), !(!C.trim() || x)) {
      v(!0);
      try {
        const F = await D.spawnSubagent(t.id, {
          name: f.trim() || "subagent",
          task: C.trim(),
          mode: p
        });
        k(""), M(F.subagent.id), q(`Sub-agent "${F.subagent.name}" started`, {
          description: p === "background" ? "Running in background — keep chatting with the main agent anytime." : "Completed in foreground."
        }), c();
      } catch (F) {
        q("Failed to start sub-agent", { description: String(F), type: "error" });
      } finally {
        v(!1);
      }
    }
  }, K = async (d, F) => {
    d.preventDefault();
    const z = (g[F.id] || "").trim();
    if (!(!z || R)) {
      T(F.id);
      try {
        await D.sendSubagentMessage(t.id, F.id, z, p === "background"), l((W) => ({ ...W, [F.id]: "" })), M(F.id), c();
      } catch (W) {
        q("Failed to message sub-agent", { description: String(W), type: "error" });
      } finally {
        T(null);
      }
    }
  }, w = async (d) => {
    try {
      await D.cancelSubagent(t.id, d), c();
    } catch (F) {
      q("Failed to stop sub-agent", { description: String(F), type: "error" });
    }
  };
  return /* @__PURE__ */ a("section", { className: "ac-subpanel", "data-testid": "subagents-panel", "aria-label": "Sub-agents", children: [
    /* @__PURE__ */ a("div", { className: "ac-subpanel-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-subpanel-title", children: [
        /* @__PURE__ */ e("span", { className: `ac-dot ${m > 0 ? "ac-dot-running" : "ac-dot-completed"}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("strong", { children: m > 0 ? `${m} ${m === 1 ? "sub-agent" : "sub-agents"} working` : `Sub-agents (${n.length})` }),
        /* @__PURE__ */ e("span", { className: "ac-subpanel-hint", children: p === "background" ? "Running in background — main agent stays free" : "Foreground — main agent waits inline" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-subpanel-controls", children: [
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Sub-agent execution mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${p === "background" ? "is-active" : ""}`,
              disabled: O,
              "aria-pressed": p === "background",
              onClick: () => {
                A("background");
              },
              children: "Background"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${p === "foreground" ? "is-active" : ""}`,
              disabled: O,
              "aria-pressed": p === "foreground",
              onClick: () => {
                A("foreground");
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
            onClick: h,
            children: /* @__PURE__ */ e(ie, { size: 13 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-subspawn-form", onSubmit: (d) => {
      E(d);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-name",
          "aria-label": "Sub-agent name",
          placeholder: "Role (e.g. researcher)",
          value: f,
          onChange: (d) => $(d.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-task",
          "aria-label": "Sub-agent task",
          placeholder: `Delegate a task to run in ${p}…`,
          value: C,
          onChange: (d) => k(d.target.value)
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "submit",
          className: "ac-btn ac-btn-primary ac-btn-xs",
          disabled: x || !C.trim(),
          children: [
            /* @__PURE__ */ e(de, { size: 12 }),
            /* @__PURE__ */ e("span", { children: x ? "Starting…" : "Start" })
          ]
        }
      )
    ] }),
    n.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-sublist", children: n.map((d) => {
      const F = I === d.id || d.status === "running";
      return /* @__PURE__ */ a("li", { className: "ac-subcard", "data-testid": `subagent-card-${d.id}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-subcard-row", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-subcard-toggle",
              onClick: () => M(F ? null : d.id),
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
        F && /* @__PURE__ */ a("div", { className: "ac-subcard-body", children: [
          d.error && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: d.error }),
          d.messages.length > 0 && /* @__PURE__ */ e("div", { className: "ac-subcard-messages", children: d.messages.map((z, W) => /* @__PURE__ */ a("div", { className: `ac-submsg ac-submsg-${z.role}`, children: [
            /* @__PURE__ */ e("span", { className: "ac-submsg-who", children: z.role === "user" ? z.sender || "you" : d.name }),
            /* @__PURE__ */ e("div", { className: "ac-submsg-text", children: z.role === "assistant" ? /* @__PURE__ */ e(pe, { children: z.content }) : z.content })
          ] }, W)) }),
          /* @__PURE__ */ a("form", { className: "ac-submsg-form", onSubmit: (z) => {
            K(z, d);
          }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                className: "ac-submsg-input",
                "aria-label": `Message sub-agent ${d.name}`,
                placeholder: `Send a message directly to ${d.name}…`,
                value: g[d.id] || "",
                onChange: (z) => l((W) => ({ ...W, [d.id]: z.target.value }))
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "submit",
                className: "ac-send-circle ac-send-circle-sm",
                "aria-label": `Send to ${d.name}`,
                disabled: R === d.id || !(g[d.id] || "").trim(),
                children: /* @__PURE__ */ e(ge, { size: 13 })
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
  const n = String(t.payload.tool || "action"), c = t.payload.arguments ?? {}, h = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const p = String(c.rel_dir || ".");
      return { title: `Listed files in ${p === "." || !p ? "workspace root" : p}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(c.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(c.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(c.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(c.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: h || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function Ne({
  run: t,
  events: n,
  subagents: c = [],
  queued: h = [],
  diff: p = null,
  checkpoints: f,
  pendingApprovals: $ = 0,
  terminalEnabled: C = !1,
  onRefresh: k,
  onOpenDiff: x,
  onOpenTerminal: v,
  onOpenInbox: O,
  sidebarOpen: S = !0,
  onToggleSidebar: g,
  inspectorOpen: l,
  onToggleInspector: R
}) {
  const [T, I] = u(""), [M, m] = u(!1), [A, E] = u(!1), [K, w] = u(!1), [d, F] = u(t.busy_mode === "queue" ? "queue" : "steer"), z = te(null), W = le(() => c.filter((s) => s.status === "running").length, [c]), y = K || W > 0;
  Y(() => {
    (t.busy_mode === "steer" || t.busy_mode === "queue") && F(t.busy_mode);
  }, [t.busy_mode]);
  const _ = le(() => {
    let s = -1;
    for (let r = n.length - 1; r >= 0; r--)
      if (n[r].type === "message.completed") {
        s = r;
        break;
      }
    const L = [];
    for (let r = s + 1; r < n.length; r++)
      n[r].type === "message.delta" && L.push(String(n[r].payload.text || ""));
    return L.join("");
  }, [n]);
  Y(() => {
    z.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, _]);
  const Z = async (s) => {
    const L = T.trim();
    if (!(!L || M)) {
      m(!0);
      try {
        if (t.status === "running")
          if ((s ?? d) === "queue")
            await D.queueMessage(t.id, L), q("Queued for next turn", { description: "Will run automatically when the current task finishes." });
          else {
            const B = await D.steer(t.id, L);
            q(B.injected_live ? "Steered agent live" : "Steering sent", { description: t.title });
          }
        else
          await D.sendMessage(t.id, L);
        I(""), k();
      } catch (r) {
        q("Failed to send", { description: String(r), type: "error" });
      } finally {
        m(!1);
      }
    }
  }, ee = async (s) => {
    s.preventDefault(), await Z();
  }, G = (s) => {
    s.key === "Enter" && s.altKey && t.status === "running" && (s.preventDefault(), Z(d === "steer" ? "queue" : "steer"));
  }, b = async (s) => {
    F(s);
    try {
      await D.setBusyMode(t.id, s), k();
    } catch (L) {
      q("Could not update mid-flight mode", { description: String(L), type: "error" });
    }
  }, i = async (s) => {
    try {
      await D.removeQueuedMessage(t.id, s), k();
    } catch (L) {
      q("Could not remove queued task", { description: String(L), type: "error" });
    }
  }, N = async (s) => {
    try {
      await D.promoteQueuedMessage(t.id, s), q("Promoted to live Steer", { description: "Sent directly to the active agent." }), k();
    } catch (L) {
      q("Could not promote queued task", { description: String(L), type: "error" });
    }
  }, o = async () => {
    m(!0);
    try {
      await D.retryRun(t.id), q("Retrying task", { description: t.title }), k();
    } catch (s) {
      q("Retry failed", { description: String(s), type: "error" });
    } finally {
      m(!1);
    }
  }, H = async () => {
    m(!0);
    try {
      await D.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), q("Plan approved", { description: "Switched task to safe execution mode" }), k();
    } catch (s) {
      q("Execution failed to start", { description: String(s), type: "error" });
    } finally {
      m(!1);
    }
  }, X = async () => {
    const s = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(s), q("CLI attach command copied", { description: s });
    } catch {
      q("CLI attach command", { description: s });
    }
  }, V = async () => {
    try {
      await D.interrupt(t.id), k();
    } catch (s) {
      q("Interrupt failed", { description: String(s), type: "error" });
    }
  }, J = async (s) => {
    if (window.confirm(`Restore files to checkpoint ${s}?`))
      try {
        await D.restoreCheckpoint(t.id, s), q("Checkpoint restored", { description: s }), k();
      } catch (L) {
        q("Restore failed", { description: String(L), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !S && g && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: g,
            children: /* @__PURE__ */ e(be, { size: 15 })
          }
        ),
        /* @__PURE__ */ e("span", { className: "ac-crumb-ws", children: t.workspace_name }),
        /* @__PURE__ */ e("span", { className: "ac-crumb-sep", "aria-hidden": "true", children: "/" }),
        /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("h3", { className: "ac-crumb-title", children: t.title })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-right", children: [
        (c.length > 0 || K) && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: `ac-bar-btn ${W > 0 ? "is-working" : y ? "is-active" : ""}`,
            "data-testid": "subagents-toggle-btn",
            title: "View or manage background sub-agents",
            onClick: () => w((s) => !s),
            children: [
              /* @__PURE__ */ e(
                "span",
                {
                  className: `ac-dot ${W > 0 ? "ac-dot-running" : "ac-dot-completed"}`,
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ e("span", { children: W > 0 ? `${W} ${W === 1 ? "agent" : "agents"} working` : `Background Tasks (${c.length})` })
            ]
          }
        ),
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: M,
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
              X();
            },
            children: [
              /* @__PURE__ */ e(Be, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        x && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: x, children: [
          /* @__PURE__ */ e(me, { size: 13 }),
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
            className: `ac-icon-btn ${l ? "is-active" : ""}`,
            "aria-label": l ? "Hide inspector panel" : "Show inspector panel",
            title: l ? "Hide inspector" : "Show inspector",
            onClick: R,
            children: /* @__PURE__ */ e(Ue, { size: 15 })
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
          t.subagent_mode === "foreground" && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Sub-agents: Foreground" }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
          f.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: f.slice(0, 3).map((s) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-undo-pill",
              title: `Restore ${s.message || s.id}`,
              onClick: () => {
                J(s.id);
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
            return /* @__PURE__ */ a("div", { id: `turn-${s.seq}`, className: "ac-prose-user", children: [
              s.payload.from_queue === !0 && /* @__PURE__ */ e("span", { className: "ac-queue-origin-pill", children: "From queue" }),
              /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(s.payload.text || "") })
            ] }, s.seq);
          if (s.type === "message.completed")
            return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(pe, { children: String(s.payload.text || "") }) }, s.seq);
          if (s.type === "step.thinking")
            return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
              /* @__PURE__ */ e("span", { children: String(s.payload.text || "Working…") })
            ] }, s.seq);
          if (s.type === "tool.call" || s.type === "tool.result") {
            const L = at(s);
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e(fe, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: L.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: L.title })
              ] }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: JSON.stringify(s.payload, null, 2) })
            ] }, s.seq);
          }
          if (s.type === "subagent.started" || s.type === "subagent.completed" || s.type === "subagent.failed") {
            const L = s.payload.subagent ?? {}, r = String(L.name || "sub-agent"), B = String(L.mode || "background"), Q = String(L.task || ""), re = s.type === "subagent.started" ? `Started ${B} sub-agent "${r}": ${Q}` : s.type === "subagent.completed" ? `Sub-agent "${r}" finished` : `Sub-agent "${r}" failed: ${String(s.payload.error || L.error || "error")}`;
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => w(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Sub-agent" }),
                  /* @__PURE__ */ e("span", { children: re })
                ]
              },
              s.seq
            );
          }
          if (s.type === "subagent.wakeup") {
            const L = String(s.payload.name || "sub-agent"), r = String(s.payload.status || "completed");
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => w(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Auto-wakeup" }),
                  /* @__PURE__ */ a("span", { children: [
                    "Synthesizing ",
                    r,
                    " result from sub-agent “",
                    L,
                    "”…"
                  ] })
                ]
              },
              s.seq
            );
          }
          if (s.type === "subagent.steered") {
            const L = Number(s.payload.forwarded_count || 0), r = Array.isArray(s.payload.names) ? s.payload.names.join(", ") : "", B = String(s.payload.text || "");
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => w(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Forwarded" }),
                  /* @__PURE__ */ a("span", { children: [
                    "Sent update to ",
                    L,
                    " running ",
                    L === 1 ? "sub-agent" : "sub-agents",
                    r ? ` (${r})` : "",
                    ": ",
                    B
                  ] })
                ]
              },
              s.seq
            );
          }
          if (s.type === "run.steered") {
            const L = s.payload.injected_live === !0;
            return /* @__PURE__ */ a("div", { className: "ac-banner", children: [
              /* @__PURE__ */ e("strong", { children: L ? "Steered live:" : "Steered:" }),
              " ",
              String(s.payload.instruction || "")
            ] }, s.seq);
          }
          return s.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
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
                  o();
                },
                children: "Retry Task"
              }
            )
          ] }, s.seq) : null;
        }),
        t.status === "running" && !_ && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        _ && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(pe, { children: _ }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: M,
              onClick: () => {
                H();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: z })
      ] }) }),
      !l && !A && x && /* @__PURE__ */ e(
        Ye,
        {
          run: t,
          events: n,
          diff: p,
          checkpoints: f,
          subagents: c,
          pendingApprovals: $,
          terminalEnabled: C,
          onOpenDiff: x,
          onOpenTerminal: v ?? x,
          onOpenInbox: O ?? x,
          onOpenSubagents: () => w(!0),
          onDismiss: () => E(!0)
        }
      )
    ] }),
    y && /* @__PURE__ */ e(
      et,
      {
        run: t,
        subagents: c,
        onRefresh: k,
        onClose: () => w(!1)
      }
    ),
    h.length > 0 && /* @__PURE__ */ a("section", { className: "ac-queue-strip", "data-testid": "queued-messages-bar", "aria-label": "Queued follow-up tasks", children: [
      /* @__PURE__ */ a("div", { className: "ac-queue-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Queued (",
          h.length,
          ")"
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-hint", children: "Waits for the current task to complete, then runs in order" })
      ] }),
      /* @__PURE__ */ e("ul", { className: "ac-queue-list", children: h.map((s, L) => /* @__PURE__ */ a("li", { className: "ac-queue-item", "data-testid": `queued-item-${s.id}`, children: [
        /* @__PURE__ */ a("span", { className: "ac-queue-idx", children: [
          "#",
          L + 1
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-queue-text", children: s.text }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-queue-act",
            title: "Send as live Steer right now",
            onClick: () => {
              N(s.id);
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
              i(s.id);
            },
            children: /* @__PURE__ */ e(ie, { size: 12 })
          }
        )
      ] }, s.id)) })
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
                b("steer");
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
                b("queue");
              },
              children: [
                "Queue",
                h.length > 0 ? ` (${h.length})` : ""
              ]
            }
          )
        ] }),
        t.status === "running" && /* @__PURE__ */ e("span", { className: "ac-composer-mode-hint", children: d === "steer" ? "Alt+Enter to Queue instead" : "Alt+Enter to Steer live instead" })
      ] }),
      /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (s) => {
        ee(s);
      }, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-thread-input",
            placeholder: t.status === "running" ? d === "queue" ? "Queue next question or task (waits for completion)…" : "Steer the agent live while it works…" : "Ask anything, follow up, or request a change…",
            value: T,
            onChange: (s) => I(s.target.value),
            onKeyDown: G
          }
        ),
        t.status === "running" && T.trim() && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs ac-alt-send",
            disabled: M,
            onClick: () => {
              Z(d === "steer" ? "queue" : "steer");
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
            disabled: M || !T.trim(),
            children: /* @__PURE__ */ e(ge, { size: 15 })
          }
        )
      ] })
    ] })
  ] });
}
const ke = ae.SDK_FEATURES?.includes("ws-hook") && typeof ae.useWebSocket == "function" ? ae.useWebSocket : null;
function ve(t, n = {}) {
  if (ke)
    return ke(t, n);
  const [c, h] = u("closed"), [p, f] = u(0), $ = te(null), C = te(n);
  C.current = n;
  const k = (n.enabled ?? !0) && !!t;
  Y(() => {
    if (!k || !t) {
      h("closed");
      return;
    }
    let S = !1;
    return h("connecting"), oe(t, C.current.protocols).then((g) => {
      if (S) {
        g.close();
        return;
      }
      $.current = g;
      const l = () => {
        S || (h("open"), C.current.onOpen?.(g));
      };
      g.addEventListener("open", l), g.addEventListener("message", (R) => {
        if (!S && (C.current.onMessage?.(R), C.current.onJson))
          try {
            C.current.onJson(JSON.parse(String(R.data)));
          } catch {
          }
      }), g.addEventListener("close", (R) => {
        $.current === g && ($.current = null), S || (h("closed"), C.current.onClose?.(R));
      }), g.readyState === 1 && l();
    }).catch(() => {
      S || h("closed");
    }), () => {
      S = !0, $.current?.close(), $.current = null;
    };
  }, [k, t, p]);
  const x = ne((S) => !$.current || $.current.readyState !== 1 ? !1 : ($.current.send(S), !0), []), v = ne((S) => x(JSON.stringify(S)), [x]), O = ne(() => f((S) => S + 1), []);
  return { status: c, connected: c === "open", send: x, sendJson: v, reconnect: O };
}
const nt = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, st = /\x1b\[[0-?]*[ -/]*[@-~]/g, it = /\x1b[@-Z\\-_]/g;
function ct(t) {
  return t.replace(nt, "").replace(st, "").replace(it, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function lt({ workspaceId: t, terminalEnabled: n, events: c }) {
  const [h, p] = u(""), [f, $] = u(""), C = te(null);
  Y(() => {
    p("");
  }, [n, t]);
  const { connected: k, sendJson: x } = ve(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (g) => {
        const l = ct(String(g.data));
        l && p((R) => (R + l).slice(-2e4));
      }
    }
  );
  Y(() => {
    C.current && (C.current.scrollTop = C.current.scrollHeight);
  }, [h]);
  const v = (g) => {
    g.preventDefault(), k && (x({ type: "input", data: `${f}
` }), $(""));
  }, O = () => {
    k && x({ type: "input", data: "" });
  }, S = c.filter((g) => g.type === "tool.call" || g.type === "tool.result");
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
              onClick: O,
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
      /* @__PURE__ */ e("pre", { ref: C, className: "ac-term-output", children: h || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: v, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: f,
            onChange: (g) => $(g.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !k, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: S.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : S.map((g) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      g.type,
      "] ",
      JSON.stringify(g.payload, null, 2)
    ] }, g.seq)) })
  ] });
}
function rt(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const c = Math.floor(n / 60);
  if (c < 60) return `${c}m`;
  const h = Math.floor(c / 60);
  if (h < 24) return `${h}h`;
  const p = Math.floor(h / 24);
  return p < 30 ? `${p}d` : `${Math.floor(p / 30)}mo`;
}
function ot({
  workspaces: t,
  runs: n,
  allowWebAdd: c,
  activeRunId: h,
  splitRunId: p,
  pendingApprovals: f,
  onSelectRun: $,
  onDeleteRun: C,
  onTogglePin: k,
  onNewRun: x,
  onAddWorkspace: v,
  onRemoveWorkspace: O,
  onOpenInbox: S,
  onOpenTerminal: g,
  onToggleCollapse: l
}) {
  const R = Ae(), [T, I] = u(!1), [M, m] = u(""), [A, E] = u(""), [K, w] = u(!1), [d, F] = u(null), [z, W] = u(""), _ = Ie() === "dark";
  Y(() => {
    const b = A.trim();
    if (!b) {
      F(null);
      return;
    }
    const i = new AbortController(), N = window.setTimeout(() => {
      D.searchRuns(b, 50, i.signal).then((o) => F(new Set(o.runs.map((H) => H.id)))).catch(() => {
      });
    }, 160);
    return () => {
      window.clearTimeout(N), i.abort();
    };
  }, [A]);
  const Z = () => {
    ae.SDK_FEATURES?.includes("theme-control") && typeof ae.toggleThemeMode == "function" ? ae.toggleThemeMode() : R?.toggleColorMode();
  }, ee = async () => {
    if (M.trim()) {
      W("");
      try {
        await v(M.trim()), m(""), I(!1);
      } catch (b) {
        W(b instanceof Error ? b.message : String(b));
      }
    }
  }, G = A.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-brand", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-brand-btn",
          onClick: () => x(t[0]?.id),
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
              R ? R.openPalette() : w((b) => !b);
            },
            children: /* @__PURE__ */ e(ye, { size: 15 })
          }
        ),
        l && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Collapse sidebar",
            title: "Collapse sidebar",
            onClick: l,
            children: /* @__PURE__ */ e(be, { size: 15 })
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
          onClick: () => x(t[0]?.id),
          disabled: t.length === 0,
          children: [
            /* @__PURE__ */ e(de, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${f > 0 ? "has-badge" : ""}`,
          onClick: S,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(ue, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            f > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: f })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: g,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(he, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      c && !T && /* @__PURE__ */ a(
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
      (K || n.length > 3) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(ye, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Search tasks & replies…",
            value: A,
            onChange: (b) => E(b.target.value),
            "aria-label": "Search tasks"
          }
        )
      ] }),
      c && T && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: M,
            autoFocus: !0,
            onChange: (b) => m(b.target.value),
            onKeyDown: (b) => {
              b.key === "Enter" && ee(), b.key === "Escape" && I(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            ee();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => I(!1), children: "Cancel" })
        ] }),
        z && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: z })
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
      t.map((b) => {
        const i = n.filter(
          (N) => N.workspace_id === b.id && (!G || (d !== null ? d.has(N.id) : N.title.toLowerCase().includes(G) || N.branch.toLowerCase().includes(G) || (N.preview || "").toLowerCase().includes(G)))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${b.path}${b.branch ? ` (${b.branch})` : ""} — Click to start a task`,
                onClick: () => x(b.id),
                children: [
                  /* @__PURE__ */ e(xe, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: b.name }),
                  b.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: b.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${b.name}`,
                  title: `New task in ${b.name}`,
                  onClick: () => x(b.id),
                  children: /* @__PURE__ */ e(de, { size: 13 })
                }
              ),
              c && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${b.name}`,
                  title: `Remove ${b.name}`,
                  onClick: () => {
                    O(b.id);
                  },
                  children: /* @__PURE__ */ e(ie, { size: 13 })
                }
              )
            ] })
          ] }),
          i.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: i.map((N) => {
            const o = N.id === h, H = N.id === p, X = rt(N.updated_at || N.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${o ? "is-active" : ""} ${H ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (V) => $(N.id, V.metaKey || V.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${N.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: N.title }),
                      N.unread && !o && /* @__PURE__ */ e(
                        "span",
                        {
                          className: "ac-unread-dot",
                          title: "Unread updates",
                          "aria-label": "Unread updates"
                        }
                      ),
                      N.is_pinned && /* @__PURE__ */ e("span", { className: "ac-pin-tag", title: "Pinned", children: "Pin" }),
                      (N.active_subagents ?? 0) > 0 && /* @__PURE__ */ a(
                        "span",
                        {
                          className: "ac-run-subbadge",
                          title: `${N.active_subagents} sub-agent(s) working in background`,
                          children: [
                            N.active_subagents,
                            " bg"
                          ]
                        }
                      ),
                      X && /* @__PURE__ */ e("span", { className: "ac-run-age", children: X })
                    ] }),
                    (N.additions > 0 || N.deletions > 0 || N.engine !== "praisonai") && /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { children: N.engine }),
                      (N.additions > 0 || N.deletions > 0) && /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
                        /* @__PURE__ */ a("span", { className: "ac-add", children: [
                          "+",
                          N.additions
                        ] }),
                        /* @__PURE__ */ a("span", { className: "ac-del", children: [
                          "-",
                          N.deletions
                        ] })
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ a("div", { className: "ac-run-hover-actions", children: [
                k && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: `ac-icon-btn ac-icon-btn-sm ${N.is_pinned ? "is-active" : ""}`,
                    "aria-label": N.is_pinned ? `Unpin ${N.title}` : `Pin ${N.title}`,
                    title: N.is_pinned ? "Unpin" : "Pin to top",
                    onClick: () => {
                      k(N);
                    },
                    children: /* @__PURE__ */ e("span", { style: { fontSize: 10, fontWeight: 600 }, children: "P" })
                  }
                ),
                h && h !== N.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Compare ${N.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => $(N.id, !0),
                    children: /* @__PURE__ */ e(We, { size: 13 })
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn ac-icon-btn-sm",
                    "aria-label": `Delete task ${N.title}`,
                    title: "Delete task",
                    onClick: () => {
                      C(N.id);
                    },
                    children: /* @__PURE__ */ e(ie, { size: 13 })
                  }
                )
              ] })
            ] }, N.id);
          }) })
        ] }, b.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: Z,
          "aria-pressed": _,
          "aria-label": _ ? "Switch to light theme" : "Switch to dark theme",
          title: _ ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            _ ? /* @__PURE__ */ e(Oe, { size: 14 }) : /* @__PURE__ */ e(ze, { size: 14 }),
            /* @__PURE__ */ e("span", { children: _ ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      R && /* @__PURE__ */ e(R.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const dt = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function ut(t) {
  if (!t) return [];
  const n = [];
  let c = 0, h = 0, p = !1;
  for (const f of t.split(`
`)) {
    const $ = dt.exec(f);
    if ($) {
      c = Number($[1]), h = Number($[2]), p = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: f });
      continue;
    }
    p && (f.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: h++, text: f.slice(1) }) : f.startsWith("-") ? n.push({ kind: "del", oldLine: c++, newLine: null, text: f.slice(1) }) : f.startsWith(" ") && n.push({ kind: "context", oldLine: c++, newLine: h++, text: f.slice(1) }));
  }
  return n;
}
function pt(t) {
  const n = [];
  let c = 0;
  for (; c < t.length; ) {
    const h = t[c];
    if (h.kind === "hunk" || h.kind === "context") {
      n.push({ left: h, right: h }), c++;
      continue;
    }
    const p = [], f = [];
    for (; c < t.length && t[c].kind === "del"; ) p.push(t[c++]);
    for (; c < t.length && t[c].kind === "add"; ) f.push(t[c++]);
    const $ = Math.max(p.length, f.length);
    for (let C = 0; C < $; C++)
      n.push({ left: p[C] ?? null, right: f[C] ?? null });
  }
  return n;
}
function ht({ run: t, diff: n, onRefresh: c, onCommentsSent: h }) {
  const [p, f] = u(""), [$, C] = u("unified"), [k, x] = u([]), [v, O] = u(null), [S, g] = u(""), [l, R] = u(""), [T, I] = u(""), [M, m] = u(null), [A, E] = u(!1), K = n?.files ?? [];
  Y(() => {
    K.length > 0 && !K.some((i) => i.path === p) && f(K[0].path);
  }, [K, p]);
  const w = K.find((i) => i.path === p) ?? K[0] ?? null, d = le(() => ut(w?.patch ?? ""), [w?.patch]), F = le(() => pt(d), [d]), z = () => {
    !v || !S.trim() || (x((i) => [
      ...i,
      {
        id: `${v.path}:${v.side}:${v.line}:${Date.now()}`,
        path: v.path,
        line: v.line,
        side: v.side,
        body: S.trim()
      }
    ]), g(""), O(null));
  }, W = async () => {
    if (!(k.length === 0 && !l.trim())) {
      E(!0);
      try {
        await D.sendMessage(t.id, l.trim(), k), x([]), R(""), q("Review feedback sent", { description: `Sent to ${t.title}` }), h();
      } catch (i) {
        q("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        E(!1);
      }
    }
  }, y = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), W());
  }, _ = async () => {
    if (T.trim()) {
      E(!0);
      try {
        const i = await D.commit(t.id, T.trim());
        I(""), q("Committed changes", { description: `Commit ${i.sha}` }), c();
      } catch (i) {
        q("Commit failed", { description: String(i), type: "error" });
      } finally {
        E(!1);
      }
    }
  }, Z = async () => {
    E(!0);
    try {
      const i = await D.mergeWorktree(t.id);
      q("Worktree merged", { description: `Merged ${i.branch}` }), c();
    } catch (i) {
      q("Merge failed", { description: String(i), type: "error" });
    } finally {
      E(!1);
    }
  }, ee = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      E(!0);
      try {
        await D.discardWorktree(t.id), q("Worktree discarded", { description: t.branch }), c();
      } catch (i) {
        q("Discard failed", { description: String(i), type: "error" });
      } finally {
        E(!1);
      }
    }
  }, G = async () => {
    E(!0);
    try {
      const i = await D.openshipReview(t.id);
      m({ kind: "Self-Review", data: i }), q("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || t.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      q("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      E(!1);
    }
  }, b = async () => {
    E(!0);
    try {
      const i = await D.openshipDraftPr(t.id, t.title);
      m({ kind: "Draft PR", data: i }), q("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      q("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          K.length,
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
            className: `ac-btn ac-btn-xs ${$ === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => C("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${$ === "split" ? "ac-btn-active" : ""}`,
            onClick: () => C("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: c, children: "Refresh" })
      ] })
    ] }),
    K.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${$ === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: K.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${w?.path === i.path ? "is-selected" : ""}`,
          onClick: () => f(i.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": w?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: w?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        $ === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: d.map((i, N) => {
          const o = i.newLine ?? i.oldLine, H = i.kind === "del" ? "old" : "new", X = k.filter(
            (V) => V.path === w?.path && V.line === o && V.side === H
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && w && o && O({ path: w.path, line: o, side: H });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            X.map((V) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: V.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => x((J) => J.filter((s) => s.id !== V.id)),
                  children: "Remove"
                }
              )
            ] }, V.id)),
            v && w && v.path === w.path && v.line === o && v.side === H && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${w.path}:${o}...`,
                  value: S,
                  autoFocus: !0,
                  onChange: (V) => g(V.target.value),
                  onKeyDown: (V) => {
                    V.key === "Enter" ? (V.preventDefault(), z()) : V.key === "Escape" && O(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: z, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => O(null), children: "Cancel" })
            ] })
          ] }, N);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: F.map((i, N) => {
          const o = i.left?.oldLine ?? null, H = i.right?.newLine ?? null, X = k.filter(
            (J) => J.path === w?.path && (J.side === "old" && o !== null && J.line === o || J.side === "new" && H !== null && J.line === H)
          ), V = !!(v && w && v.path === w.path) && (v?.side === "old" && o !== null && v.line === o || v?.side === "new" && H !== null && v.line === H);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
                  onClick: () => {
                    i.left && i.left.kind !== "hunk" && w && i.left.oldLine && O({ path: w.path, line: i.left.oldLine, side: "old" });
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
                    i.right && i.right.kind !== "hunk" && w && i.right.newLine && O({ path: w.path, line: i.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            X.map((J) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                J.side,
                ":",
                J.line,
                "] ",
                J.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => x((s) => s.filter((L) => L.id !== J.id)),
                  children: "Remove"
                }
              )
            ] }, J.id)),
            V && v && w && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${w.path}:${v.line} (${v.side})...`,
                  value: S,
                  autoFocus: !0,
                  onChange: (J) => g(J.target.value),
                  onKeyDown: (J) => {
                    J.key === "Enter" ? (J.preventDefault(), z()) : J.key === "Escape" && O(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: z, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => O(null), children: "Cancel" })
            ] })
          ] }, N);
        }) })
      ] })
    ] }),
    M && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          M.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(M.data, null, 2) })
    ] }),
    (k.length > 0 || K.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (k.length > 0 || K.length > 0) && /* @__PURE__ */ a(se, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: k.length > 0 ? `${k.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: l,
              onChange: (i) => R(i.target.value),
              onKeyDown: y
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: A || k.length === 0 && !l.trim(),
              onClick: () => {
                W();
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
              value: T,
              onChange: (i) => I(i.target.value),
              onKeyDown: (i) => {
                i.key === "Enter" && T.trim() && !A && (i.preventDefault(), _());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: A || !T.trim(),
              onClick: () => {
                _();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(se, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
            Z();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: A, onClick: () => {
            ee();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
          G();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
          b();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function we(t) {
  const [n, c] = u(null), [h, p] = u([]), [f, $] = u([]), [C, k] = u([]), [x, v] = u(null), [O, S] = u([]), g = ne(async () => {
    if (t)
      try {
        const [T, I, M] = await Promise.all([
          D.getRun(t),
          D.diff(t),
          D.checkpoints(t)
        ]);
        c(T.run), p(T.events), $(T.subagents ?? []), k(T.queued ?? []), v(I), S(M.checkpoints);
      } catch {
      }
  }, [t]), l = te(null), R = ne(() => {
    l.current === null && (l.current = setTimeout(() => {
      l.current = null, g();
    }, 150));
  }, [g]);
  return Y(() => {
    if (!t) {
      c(null), p([]), $([]), k([]), v(null), S([]);
      return;
    }
    return g(), () => {
      l.current !== null && (clearTimeout(l.current), l.current = null);
    };
  }, [g, t]), ve(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    ...typeof globalThis.__AIUI_SDK__ < "u" ? { cursorParam: "after_seq" } : {},
    onJson: (T) => {
      const I = T;
      if (!(!I || typeof I.seq != "number"))
        if (p((M) => M.some((m) => m.seq === I.seq) ? M : [...M, I]), I.type === "queue.updated") {
          const M = I.payload.queued;
          Array.isArray(M) && k(M), R();
        } else (I.type === "run.completed" || I.type === "run.failed" || I.type === "run.interrupted" || I.type === "run.retried" || I.type === "diff.updated" || I.type.startsWith("subagent.")) && R();
    }
  }), { run: n, events: h, subagents: f, queued: C, diff: x, checkpoints: O, refresh: g };
}
function mt() {
  const t = ce("code:workspaces", (r) => D.workspaces(r), { intervalMs: 2e4 }), n = ce("code:runs", (r) => D.runs(void 0, r), { intervalMs: 15e3 }), c = ce("code:engines", (r) => D.engines(r), { intervalMs: 6e4 }), h = ce("code:health", (r) => D.health(r), { intervalMs: 2e4 }), p = ce("code:approvals", (r) => D.approvals(void 0, r), { intervalMs: 15e3 }), f = t.data?.workspaces ?? [], $ = t.data?.allow_web_add ?? !1, C = n.data?.runs ?? [], k = c.data?.engines ?? [], x = p.data?.approvals ?? [], v = x.filter((r) => r.status === "pending").length + C.filter((r) => r.mode === "plan" && r.status === "completed" || r.status === "failed").length, O = h.data?.terminal_enabled ?? !1, [S, g] = u(""), [l, R] = u(""), [T, I] = u(0), [M, m] = u(""), [A, E] = u("diff"), [K, w] = u("thread"), [d, F] = u(null), [z, W] = u(!0), [y, _] = u(!1), Z = te({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: p.refresh
  });
  Z.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: p.refresh
  };
  const ee = te({}), G = ne((r) => {
    ee.current[r] || (ee.current[r] = setTimeout(() => {
      delete ee.current[r], Z.current[r]();
    }, 250));
  }, []);
  Y(() => {
    const r = ee.current;
    return () => {
      Object.values(r).forEach((B) => {
        B && clearTimeout(B);
      });
    };
  }, []), ve("/api/plugins/code/ws/events", {
    onJson: (r) => {
      const B = r;
      if (!(!B || typeof B.type != "string"))
        if (B.type === "approval.requested") {
          const Q = String(B.payload.tool_name || "tool");
          q("Approval required", { description: `${Q} requested in task ${B.run_id}` }), _e.push({
            title: `Approval needed: ${Q}`,
            type: "warning",
            category: "code-approval"
          }), G("approvals");
        } else if (B.type === "approval.resolved")
          G("approvals");
        else if (B.type === "ui.control") {
          const Q = B.payload;
          if (typeof Q.run_id == "string" && Q.run_id && (g(Q.run_id), w("thread")), Q.clear_split === !0 ? m("") : typeof Q.split_run_id == "string" && Q.split_run_id && m(Q.split_run_id), (Q.tab === "diff" || Q.tab === "inbox" || Q.tab === "terminal") && (E(Q.tab), _(!0), (Q.tab === "diff" || Q.tab === "inbox") && w(Q.tab)), Q.open_new_run === !0) {
            const re = typeof Q.workspace_id == "string" && Q.workspace_id ? Q.workspace_id : "";
            g(""), _(!1), re && R(re), w("thread");
          }
          (Q.refresh === !0 || Q.run_id || Q.split_run_id) && (G("workspaces"), G("runs"), G("approvals"));
        } else (B.type.startsWith("run.") || B.type.startsWith("subagent.") || B.type === "diff.updated") && G("runs");
    }
  }), Y(() => {
    const r = () => {
      g(""), m(""), _(!1), w("thread");
    }, B = () => {
      E("inbox"), _(!0), w("inbox");
    };
    return window.addEventListener("aiui-code:new-run", r), window.addEventListener("aiui-code:open-inbox", B), () => {
      window.removeEventListener("aiui-code:new-run", r), window.removeEventListener("aiui-code:open-inbox", B);
    };
  }, []);
  const b = we(S), i = we(M), N = (r, B) => {
    B && S && r !== S ? m((Q) => Q === r ? "" : r) : (g(r), M === r && m("")), w("thread"), D.markRead(r).then(() => n.refresh()).catch(() => {
    });
  }, o = async (r) => {
    await D.updateRun(r.id, { is_pinned: !r.is_pinned }), await n.refresh();
  }, H = async (r) => {
    await D.deleteRun(r), S === r && (g(""), _(!1)), M === r && m(""), await n.refresh();
  }, X = async (r) => {
    const B = await D.createRun(r);
    await n.refresh(), g(B.id), w("thread");
  }, V = async (r) => {
    await D.addWorkspace(r), await t.refresh();
  }, J = async (r) => {
    await D.removeWorkspace(r), await t.refresh();
  }, s = (r) => {
    g(""), m(""), _(!1), I((B) => B + 1), r && R(r), w("thread");
  }, L = [
    "ac-shell",
    `ac-mobile-${K}`,
    z ? "" : "ac-sidebar-collapsed",
    y ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: L, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((r) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${K === r ? "is-active" : ""}`,
        onClick: () => {
          w(r), (r === "diff" || r === "inbox") && (E(r), _(!0));
        },
        children: r === "runs" ? "Tasks" : r === "thread" ? "Chat" : r === "inbox" && v > 0 ? `Inbox (${v})` : r[0].toUpperCase() + r.slice(1)
      },
      r
    )) }),
    z && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      ot,
      {
        workspaces: f,
        runs: C,
        allowWebAdd: $,
        activeRunId: S,
        splitRunId: M,
        pendingApprovals: v,
        onSelectRun: N,
        onDeleteRun: H,
        onTogglePin: o,
        onNewRun: s,
        onAddWorkspace: V,
        onRemoveWorkspace: J,
        onOpenInbox: () => {
          E("inbox"), _(!0), w("inbox");
        },
        onOpenTerminal: () => {
          E("terminal"), _(!0), w("diff");
        },
        onToggleCollapse: () => W(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${M ? "is-split" : ""}`, children: [
      b.run ? /* @__PURE__ */ e(
        Ne,
        {
          run: b.run,
          events: b.events,
          subagents: b.subagents,
          queued: b.queued,
          diff: b.diff,
          checkpoints: b.checkpoints,
          pendingApprovals: v,
          terminalEnabled: O,
          sidebarOpen: z,
          onToggleSidebar: () => W((r) => !r),
          inspectorOpen: y,
          onToggleInspector: () => _((r) => !r),
          onRefresh: () => {
            b.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            E("diff"), _(!0), w("diff");
          },
          onOpenTerminal: () => {
            E("terminal"), _(!0), w("diff");
          },
          onOpenInbox: () => {
            E("inbox"), _(!0), w("inbox");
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
                onClick: () => W(!0),
                children: /* @__PURE__ */ e(be, { size: 15 })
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
                E("inbox"), _(!0);
              },
              children: [
                /* @__PURE__ */ e(ue, { size: 13 }),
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
            workspaces: f,
            engines: k,
            defaultWorkspaceId: l || f[0]?.id,
            onCreate: X
          },
          T
        )
      ] }),
      M && i.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            i.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => m(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          Ne,
          {
            run: i.run,
            events: i.events,
            subagents: i.subagents,
            queued: i.queued,
            checkpoints: i.checkpoints,
            onRefresh: () => {
              i.refresh(), n.refresh();
            }
          }
        )
      ] })
    ] }),
    y && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": A === "diff",
              className: `ac-tab ${A === "diff" ? "is-active" : ""}`,
              onClick: () => E("diff"),
              children: [
                /* @__PURE__ */ e(me, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  b.run ? ` (${b.run.changed_files})` : ""
                ] })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": A === "inbox",
              className: `ac-tab ${A === "inbox" ? "is-active" : ""}`,
              onClick: () => E("inbox"),
              children: [
                /* @__PURE__ */ e(ue, { size: 13 }),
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
              "aria-selected": A === "terminal",
              className: `ac-tab ${A === "terminal" ? "is-active" : ""}`,
              onClick: () => E("terminal"),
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
            onClick: () => _(!1),
            children: /* @__PURE__ */ e(ie, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        A === "diff" && b.run && /* @__PURE__ */ e(
          ht,
          {
            run: b.run,
            diff: b.diff,
            onRefresh: () => {
              b.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              b.refresh(), n.refresh();
            }
          }
        ),
        A === "diff" && !b.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        A === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: x,
            runs: C,
            onRefresh: () => {
              p.refresh(), n.refresh(), b.refresh();
            },
            onSelectRun: (r) => N(r, !1)
          }
        ),
        A === "terminal" && /* @__PURE__ */ e(
          lt,
          {
            workspaceId: b.run?.workspace_id ?? f[0]?.id ?? "",
            terminalEnabled: O,
            events: b.events
          }
        )
      ] })
    ] }),
    d !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: f,
        engines: k,
        defaultWorkspaceId: d || f[0]?.id,
        onClose: () => F(null),
        onCreate: X
      }
    )
  ] });
}
const Ce = "aiui-code-plugin-styles";
function bt() {
  if (typeof document > "u" || document.getElementById(Ce)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (h) => h.href === t
  )) return;
  const c = document.createElement("link");
  c.id = Ce, c.rel = "stylesheet", c.href = t, document.head.appendChild(c);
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
Se({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
Se({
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
