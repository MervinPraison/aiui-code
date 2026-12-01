import ee, { openWebSocket as le, fetchJson as U, notify as D, Markdown as de, useThemeMode as Re, useLiveData as ie, notifications as Ie, registerLayout as _e, registerPage as Te, registerCommand as Ce } from "@aiui/sdk";
import { jsx as e, jsxs as a, Fragment as ae } from "react/jsx-runtime";
import { createContext as Pe, useContext as De, useState as h, useEffect as X, useMemo as se, useRef as Y, useCallback as te } from "react";
const Se = Pe(null);
function Le() {
  return De(Se);
}
function Ae({ Outlet: t, chrome: n }) {
  return /* @__PURE__ */ e(Se.Provider, { value: n, children: /* @__PURE__ */ e("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: /* @__PURE__ */ e("main", { id: n.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) }) }) });
}
const z = "/api/plugins/code", F = {
  health: (t) => U(`${z}/health`, { signal: t }),
  engines: (t) => U(`${z}/engines`, { signal: t }),
  workspaces: (t) => U(`${z}/workspaces`, { signal: t }),
  addWorkspace: (t, n) => U(`${z}/workspaces`, {
    method: "POST",
    body: { path: t, name: n }
  }),
  removeWorkspace: (t) => U(`${z}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, n = ".", s) => U(
    `${z}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(n)}`,
    { signal: s }
  ),
  runs: (t, n) => {
    const s = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return U(`${z}/runs${s}`, { signal: n });
  },
  getRun: (t, n) => U(
    `${z}/runs/${encodeURIComponent(t)}`,
    { signal: n }
  ),
  deleteRun: (t) => U(`${z}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => U(`${z}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => U(`${z}/runs`, { method: "POST", body: t }),
  listSubagents: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/subagents`, { signal: n }),
  spawnSubagent: (t, n) => U(
    `${z}/runs/${encodeURIComponent(t)}/subagents`,
    { method: "POST", body: n }
  ),
  setSubagentMode: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/subagents/mode`, {
    method: "POST",
    body: { subagent_mode: n }
  }),
  sendSubagentMessage: (t, n, s, p) => U(
    `${z}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/message`,
    {
      method: "POST",
      body: p === void 0 ? { text: s } : { text: s, background: p }
    }
  ),
  cancelSubagent: (t, n) => U(
    `${z}/runs/${encodeURIComponent(t)}/subagents/${encodeURIComponent(n)}/cancel`,
    { method: "POST", body: {} }
  ),
  sendMessage: (t, n, s = [], p) => U(`${z}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: p ? { text: n, line_comments: s, mode: p } : { text: n, line_comments: s }
  }),
  steer: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: n }
  }),
  interrupt: (t) => U(`${z}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/diff`, { signal: n }),
  commit: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: n }
  }),
  mergeWorktree: (t) => U(
    `${z}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => U(
    `${z}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => U(`${z}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, n, s = "") => U(`${z}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: n, body: s }
  }),
  checkpoints: (t, n) => U(`${z}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: n }),
  restoreCheckpoint: (t, n) => U(
    `${z}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(n)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, n) => {
    const s = t ? `?status=${encodeURIComponent(t)}` : "";
    return U(`${z}/approvals${s}`, { signal: n });
  },
  resolveApproval: (t, n, s = "once", p = "") => U(`${z}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: n, scope: s, feedback: p }
  }),
  openRunSocket: (t, n = 0) => le(`${z}/ws/runs/${encodeURIComponent(t)}?after_seq=${n}`),
  openGlobalSocket: () => le(`${z}/ws/events`),
  openPtySocket: (t) => le(`${z}/ws/pty/${encodeURIComponent(t)}`)
};
function K(t = 15, n = {}) {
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
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) });
}
function ve({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ e("path", { d: "m20 20-3.5-3.5" })
  ] });
}
function oe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M4 13h4l2 3h4l2-3h4" }),
    /* @__PURE__ */ e("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" })
  ] });
}
function $e({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) });
}
function Ee({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
    /* @__PURE__ */ e("path", { d: "M12 11v6M9 14h6" })
  ] });
}
function he({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "m5 8 5 4-5 4M12 16h7" }) });
}
function ue({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ e("path", { d: "M14 2v6h6M12 11v4M10 13h4M10 17h4" })
  ] });
}
function xe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "6", cy: "6", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "18", cy: "8", r: "2.5" }),
    /* @__PURE__ */ e("circle", { cx: "6", cy: "18", r: "2.5" }),
    /* @__PURE__ */ e("path", { d: "M6 8.5v7M18 10.5c0 4-3 5.5-9.5 6" })
  ] });
}
function pe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M9 4v16" })
  ] });
}
function ze({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M15 4v16" })
  ] });
}
function Fe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ e("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  ] });
}
function Oe({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
}
function me({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M12 19V5M5 12l7-7 7 7" }) });
}
function We({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "m9 6 6 6-6 6" }) });
}
function ce({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) });
}
function Ue({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M12 4v16" })
  ] });
}
function qe({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function Be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 12h4M18 16h4" }) });
}
function be({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" }) });
}
function Ke({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("rect", { x: "8", y: "7", width: "8", height: "12", rx: "4" }),
    /* @__PURE__ */ e("path", { d: "M9 7V5a3 3 0 0 1 6 0v2M4 11h4M16 11h4M4 15h4M16 15h4M5 7l3 2M19 7l-3 2" })
  ] });
}
function He({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" }) });
}
function Je({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("path", { d: "m5 13 4 4L19 7" }) });
}
function je({ size: t, ...n }) {
  return /* @__PURE__ */ a("svg", { ...K(t, n), children: [
    /* @__PURE__ */ e("path", { d: "M21 12a9 9 0 1 1-2.64-6.36L21 8" }),
    /* @__PURE__ */ e("path", { d: "M21 3v5h-5" })
  ] });
}
function Me({ size: t, ...n }) {
  return /* @__PURE__ */ e("svg", { ...K(t, n), children: /* @__PURE__ */ e("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }) });
}
function Ve({ approvals: t, runs: n, onRefresh: s, onSelectRun: p }) {
  const [o, N] = h({}), [S, f] = h(""), w = t.filter((c) => c.status === "pending"), P = n.filter((c) => c.mode === "plan" && c.status === "completed"), v = n.filter((c) => c.status === "failed"), R = w.length + P.length + v.length, y = async (c, k, I = "once") => {
    f(c);
    try {
      await F.resolveApproval(c, k, I, o[c] || ""), D(k ? "Action approved" : "Action denied", {
        description: I === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), s();
    } catch (O) {
      D("Approval update failed", { description: String(O), type: "error" });
    } finally {
      f("");
    }
  }, b = async (c) => {
    f(c);
    try {
      await F.sendMessage(c, "Plan approved — implement the approved plan now.", [], "safe"), D("Plan approved", { description: "Switched run to safe execution mode" }), s(), p(c);
    } catch (k) {
      D("Failed to start plan execution", { description: String(k), type: "error" });
    } finally {
      f("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        R,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: s, children: "Refresh" })
    ] }),
    t.length === 0 && P.length === 0 && v.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      P.map((c) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          c.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(c.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: S === c.id,
            onClick: () => {
              b(c.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${c.id}`)),
      v.map((c) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            c.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(c.id), children: "Inspect run" })
        ] }),
        c.error && /* @__PURE__ */ e("p", { className: "ac-error", children: c.error })
      ] }, `failed-${c.id}`)),
      t.map((c) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${c.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: c.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(c.run_id), children: "Open run" })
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
              value: o[c.id] || "",
              onChange: (k) => N((I) => ({ ...I, [c.id]: k.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: S === c.id,
                onClick: () => {
                  y(c.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            c.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: S === c.id,
                onClick: () => {
                  y(c.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: S === c.id,
                onClick: () => {
                  y(c.id, !1, "once");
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
  defaultWorkspaceId: s,
  onClose: p,
  onCreate: o
}) {
  const [N, S] = h(s || t[0]?.id || ""), [f, w] = h(n.find((g) => g.available)?.id || "praisonai"), [P, v] = h(""), [R, y] = h("safe"), [b, c] = h(!0), [k, I] = h(""), [O, L] = h([]), [m, A] = h(""), [_, W] = h(!1), [C, d] = h("");
  X(() => {
    if (!N) {
      L([]);
      return;
    }
    const g = new AbortController();
    return F.workspaceFiles(N, ".", g.signal).then((T) => L(T.files.slice(0, 60))).catch(() => L([])), () => g.abort();
  }, [N]);
  const E = m.trim() ? O.filter((g) => g.path.toLowerCase().includes(m.trim().toLowerCase())).slice(0, 8) : O.slice(0, 8), M = (g) => {
    const T = `@${g}`;
    I(($) => $.includes(T) ? $ : $ ? `${$}
${T} ` : `${T} `);
  }, H = async (g) => {
    if (g.preventDefault(), !(!N || !k.trim())) {
      W(!0), d("");
      try {
        await o({ workspace_id: N, prompt: k.trim(), engine: f, model: P.trim(), mode: R, worktree: b }), p();
      } catch (T) {
        d(T instanceof Error ? T.message : String(T));
      } finally {
        W(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (g) => {
    H(g);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: p, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: N, onChange: (g) => S(g.target.value), children: t.map((g) => /* @__PURE__ */ a("option", { value: g.id, children: [
        g.name,
        " (",
        g.path,
        ")"
      ] }, g.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: f, onChange: (g) => w(g.target.value), children: n.map((g) => /* @__PURE__ */ a("option", { value: g.id, children: [
          g.label,
          " ",
          g.available ? "" : "(not installed)"
        ] }, g.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: R, onChange: (g) => y(g.target.value), children: [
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
          value: P,
          onChange: (g) => v(g.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: b, onChange: (g) => c(g.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    O.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: m,
          onChange: (g) => A(g.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: E.map((g) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => M(g.path),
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
          value: k,
          onChange: (g) => I(g.target.value)
        }
      )
    ] }),
    C && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: C }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: p, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: _ || !k.trim(), children: _ ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const Qe = [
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
    icon: Ke,
    title: "Debug an issue",
    subtitle: "Find root causes and fix tricky bugs",
    mode: "safe",
    prompt: "Review the core source files for potential bugs, edge cases, or security issues and explain how to fix them."
  },
  {
    id: "explore",
    icon: be,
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
  defaultWorkspaceId: s,
  onCreate: p
}) {
  const [o, N] = h(s || t[0]?.id || ""), [S, f] = h(n.find((r) => r.available)?.id || "praisonai"), [w, P] = h("safe"), [v, R] = h("background"), [y, b] = h(!0), [c, k] = h(""), [I, O] = h(!1), [L, m] = h(!1), [A, _] = h([]), [W, C] = h(""), [d, E] = h(""), [M, H] = h(!1), [g, T] = h("");
  X(() => {
    s && N(s);
  }, [s]), X(() => {
    !o && t.length > 0 && N(t[0].id);
  }, [o, t]), X(() => {
    if (!o) {
      _([]);
      return;
    }
    const r = new AbortController();
    return F.workspaceFiles(o, ".", r.signal).then((j) => _(j.files.slice(0, 60))).catch(() => _([])), () => r.abort();
  }, [o]);
  const $ = W.trim() ? A.filter((r) => r.path.toLowerCase().includes(W.trim().toLowerCase())).slice(0, 12) : A.slice(0, 12), Q = (r) => {
    const j = `@${r}`;
    E((Z) => Z.includes(j) ? Z : Z ? `${Z}
${j} ` : `${j} `);
  }, x = async () => {
    if (!(!o || !d.trim() || M)) {
      H(!0), T("");
      try {
        await p({
          workspace_id: o,
          prompt: d.trim(),
          engine: S,
          model: c.trim(),
          mode: w,
          subagent_mode: v,
          worktree: y
        }), E("");
      } catch (r) {
        T(r instanceof Error ? r.message : String(r));
      } finally {
        H(!1);
      }
    }
  }, l = (r) => {
    r.preventDefault(), x();
  }, i = (r) => {
    (r.metaKey || r.ctrlKey) && r.key === "Enter" && (r.preventDefault(), x());
  }, q = t.find((r) => r.id === o);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-context", children: [
      /* @__PURE__ */ a("label", { className: "ac-ghost-select-wrap", children: [
        /* @__PURE__ */ e($e, { size: 13 }),
        /* @__PURE__ */ e(
          "select",
          {
            className: "ac-ghost-select",
            "aria-label": "Workspace folder",
            value: o,
            onChange: (r) => N(r.target.value),
            disabled: t.length === 0,
            children: t.length === 0 ? /* @__PURE__ */ e("option", { value: "", children: "No folder added" }) : t.map((r) => /* @__PURE__ */ e("option", { value: r.id, children: r.name }, r.id))
          }
        )
      ] }),
      /* @__PURE__ */ a(
        "label",
        {
          className: "ac-ghost-toggle",
          title: "Runs in an isolated git worktree branch so your main files stay untouched until you merge.",
          children: [
            /* @__PURE__ */ e("input", { type: "checkbox", checked: y, onChange: (r) => b(r.target.checked) }),
            /* @__PURE__ */ e(xe, { size: 13 }),
            /* @__PURE__ */ e("span", { children: y ? "Isolated worktree" : "Direct workspace" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: l, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 3,
          placeholder: q ? `Plan, build, or fix in ${q.name} — @ for files, ⌘↵ to run` : "Add a project folder on the left to get started…",
          value: d,
          onChange: (r) => E(r.target.value),
          onKeyDown: i,
          disabled: t.length === 0
        }
      ),
      L && A.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: W,
            onChange: (r) => C(r.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: $.map((r) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => Q(r.path),
            children: [
              "@",
              r.path
            ]
          },
          r.path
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
            value: c,
            onChange: (r) => k(r.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          A.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-composer-icon-btn ${L ? "is-active" : ""}`,
              "aria-label": "Attach workspace files",
              title: "Reference @ files",
              onClick: () => m((r) => !r),
              children: /* @__PURE__ */ e(re, { size: 15 })
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "AI Engine",
              value: S,
              onChange: (r) => f(r.target.value),
              children: n.map((r) => /* @__PURE__ */ a("option", { value: r.id, children: [
                r.label.split(" (")[0],
                r.available ? "" : " (not installed)"
              ] }, r.id))
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-ghost-select",
              "aria-label": "Safety mode",
              value: w,
              onChange: (r) => P(r.target.value),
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
              onChange: (r) => R(r.target.value),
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
              onClick: () => O((r) => !r),
              "aria-label": "Model override",
              title: "Custom model",
              children: [
                /* @__PURE__ */ e(Be, { size: 13 }),
                /* @__PURE__ */ e("span", { children: c.trim() || "Model" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-send-circle",
            "aria-label": M ? "Starting task" : "Run Task",
            title: "Run Task (⌘+Enter)",
            disabled: M || !o || !d.trim(),
            children: /* @__PURE__ */ e(me, { size: 16 })
          }
        )
      ] }),
      g && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: g })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-starter-rows", "aria-label": "Quick starters", children: Qe.map((r) => {
      const j = r.icon;
      return /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-row",
          disabled: t.length === 0,
          onClick: () => {
            P(r.mode), E(r.prompt);
          },
          children: [
            /* @__PURE__ */ a("span", { className: "ac-starter-row-left", children: [
              /* @__PURE__ */ e(j, { size: 15, className: "ac-starter-row-icon" }),
              /* @__PURE__ */ e("strong", { children: r.title }),
              /* @__PURE__ */ e("span", { className: "ac-starter-row-sub", children: r.subtitle })
            ] }),
            /* @__PURE__ */ e(We, { size: 14, className: "ac-starter-row-chev" })
          ]
        },
        r.id
      );
    }) })
  ] }) });
}
function Xe({
  run: t,
  events: n,
  diff: s,
  checkpoints: p,
  subagents: o = [],
  pendingApprovals: N,
  terminalEnabled: S,
  onOpenDiff: f,
  onOpenTerminal: w,
  onOpenInbox: P,
  onOpenSubagents: v,
  onDismiss: R
}) {
  const y = se(() => n.filter((m) => m.type === "message.user").map((m) => ({
    seq: m.seq,
    text: String(m.payload.text || "").trim().replace(/\s+/g, " ")
  })).filter((m) => m.text.length > 0), [n]), b = (t.branch || "main").replace(/^praisonai\//, ""), c = s?.files ?? [], k = s?.additions ?? t.additions ?? 0, I = s?.deletions ?? t.deletions ?? 0, O = s ? c.length : t.changed_files, L = (m) => {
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
          onClick: R,
          children: /* @__PURE__ */ e(ce, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-change-row", onClick: f, title: "Open full diff review", children: [
      /* @__PURE__ */ e(xe, { size: 13, className: "ac-overview-ico" }),
      /* @__PURE__ */ a("span", { className: "ac-overview-branch", children: [
        t.workspace_name,
        " · ",
        b
      ] }),
      k > 0 || I > 0 ? /* @__PURE__ */ a("span", { className: "ac-meta-diff", children: [
        /* @__PURE__ */ a("span", { className: "ac-add", children: [
          "+",
          k
        ] }),
        /* @__PURE__ */ a("span", { className: "ac-del", children: [
          "-",
          I
        ] })
      ] }) : /* @__PURE__ */ e("span", { className: "ac-overview-muted", children: O > 0 ? `${O}f` : "Clean" })
    ] }),
    c.length > 0 && /* @__PURE__ */ a("div", { className: "ac-overview-files", children: [
      c.slice(0, 4).map((m) => /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-file", onClick: f, title: m.path, children: [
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
      c.length > 4 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-more", onClick: f, children: [
        "View all ",
        c.length,
        " files"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
    /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
      /* @__PURE__ */ e("span", { className: "ac-overview-heading", children: "Outline" }),
      /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: f, children: [
        /* @__PURE__ */ e(ue, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Review changes" }),
        O > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: O })
      ] }),
      v && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-overview-action ${o.some((m) => m.status === "running") ? "is-attention" : ""}`,
          onClick: v,
          children: [
            /* @__PURE__ */ e(be, { size: 13, className: "ac-overview-ico" }),
            /* @__PURE__ */ e("span", { children: o.filter((m) => m.status === "running").length > 0 ? `${o.filter((m) => m.status === "running").length} agents working` : "Sub-agents" }),
            o.length > 0 && /* @__PURE__ */ e("span", { className: "ac-overview-count", children: o.length })
          ]
        }
      ),
      S && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action", onClick: w, children: [
        /* @__PURE__ */ e(he, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Terminal" })
      ] }),
      N > 0 && /* @__PURE__ */ a("button", { type: "button", className: "ac-overview-action is-attention", onClick: P, children: [
        /* @__PURE__ */ e(oe, { size: 13, className: "ac-overview-ico" }),
        /* @__PURE__ */ e("span", { children: "Inbox" }),
        /* @__PURE__ */ e("span", { className: "ac-overview-count", children: N })
      ] })
    ] }),
    y.length > 0 && /* @__PURE__ */ a(ae, { children: [
      /* @__PURE__ */ e("div", { className: "ac-overview-divider" }),
      /* @__PURE__ */ a("div", { className: "ac-overview-section", children: [
        /* @__PURE__ */ a("span", { className: "ac-overview-heading", children: [
          "Turns (",
          y.length,
          ")"
        ] }),
        /* @__PURE__ */ e("div", { className: "ac-overview-turns", children: y.slice(-6).map((m) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-overview-turn",
            title: m.text,
            onClick: () => L(m.seq),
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
      p.length > 0 && /* @__PURE__ */ a(ae, { children: [
        /* @__PURE__ */ e("span", { children: "·" }),
        /* @__PURE__ */ a("span", { children: [
          p.length,
          " cp"
        ] })
      ] })
    ] })
  ] });
}
function Ye({ run: t, subagents: n, onRefresh: s, onClose: p }) {
  const o = t.subagent_mode === "foreground" ? "foreground" : "background", [N, S] = h("researcher"), [f, w] = h(""), [P, v] = h(!1), [R, y] = h(!1), [b, c] = h({}), [k, I] = h(null), [O, L] = h(null), m = n.filter((d) => d.status === "running").length, A = async (d) => {
    if (!(d === o || R)) {
      y(!0);
      try {
        await F.setSubagentMode(t.id, d), D(
          d === "background" ? "Sub-agents set to Background" : "Sub-agents set to Foreground",
          {
            description: d === "background" ? "Sub-agents run asynchronously so you can keep texting the main agent." : "Main agent waits for each sub-agent to finish inline."
          }
        ), s();
      } catch (E) {
        D("Could not switch sub-agent mode", { description: String(E), type: "error" });
      } finally {
        y(!1);
      }
    }
  }, _ = async (d) => {
    if (d.preventDefault(), !(!f.trim() || P)) {
      v(!0);
      try {
        const E = await F.spawnSubagent(t.id, {
          name: N.trim() || "subagent",
          task: f.trim(),
          mode: o
        });
        w(""), L(E.subagent.id), D(`Sub-agent "${E.subagent.name}" started`, {
          description: o === "background" ? "Running in background — keep chatting with the main agent anytime." : "Completed in foreground."
        }), s();
      } catch (E) {
        D("Failed to start sub-agent", { description: String(E), type: "error" });
      } finally {
        v(!1);
      }
    }
  }, W = async (d, E) => {
    d.preventDefault();
    const M = (b[E.id] || "").trim();
    if (!(!M || k)) {
      I(E.id);
      try {
        await F.sendSubagentMessage(t.id, E.id, M, o === "background"), c((H) => ({ ...H, [E.id]: "" })), L(E.id), s();
      } catch (H) {
        D("Failed to message sub-agent", { description: String(H), type: "error" });
      } finally {
        I(null);
      }
    }
  }, C = async (d) => {
    try {
      await F.cancelSubagent(t.id, d), s();
    } catch (E) {
      D("Failed to stop sub-agent", { description: String(E), type: "error" });
    }
  };
  return /* @__PURE__ */ a("section", { className: "ac-subpanel", "data-testid": "subagents-panel", "aria-label": "Sub-agents", children: [
    /* @__PURE__ */ a("div", { className: "ac-subpanel-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-subpanel-title", children: [
        /* @__PURE__ */ e("span", { className: `ac-dot ${m > 0 ? "ac-dot-running" : "ac-dot-completed"}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("strong", { children: m > 0 ? `${m} ${m === 1 ? "sub-agent" : "sub-agents"} working` : `Sub-agents (${n.length})` }),
        /* @__PURE__ */ e("span", { className: "ac-subpanel-hint", children: o === "background" ? "Running in background — main agent stays free" : "Foreground — main agent waits inline" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-subpanel-controls", children: [
        /* @__PURE__ */ a("div", { className: "ac-seg", role: "group", "aria-label": "Sub-agent execution mode", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-seg-btn ${o === "background" ? "is-active" : ""}`,
              disabled: R,
              "aria-pressed": o === "background",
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
              className: `ac-seg-btn ${o === "foreground" ? "is-active" : ""}`,
              disabled: R,
              "aria-pressed": o === "foreground",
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
            onClick: p,
            children: /* @__PURE__ */ e(ce, { size: 13 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-subspawn-form", onSubmit: (d) => {
      _(d);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-name",
          "aria-label": "Sub-agent name",
          placeholder: "Role (e.g. researcher)",
          value: N,
          onChange: (d) => S(d.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-subspawn-task",
          "aria-label": "Sub-agent task",
          placeholder: `Delegate a task to run in ${o}…`,
          value: f,
          onChange: (d) => w(d.target.value)
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "submit",
          className: "ac-btn ac-btn-primary ac-btn-xs",
          disabled: P || !f.trim(),
          children: [
            /* @__PURE__ */ e(re, { size: 12 }),
            /* @__PURE__ */ e("span", { children: P ? "Starting…" : "Start" })
          ]
        }
      )
    ] }),
    n.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-sublist", children: n.map((d) => {
      const E = O === d.id || d.status === "running";
      return /* @__PURE__ */ a("li", { className: "ac-subcard", "data-testid": `subagent-card-${d.id}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-subcard-row", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-subcard-toggle",
              onClick: () => L(E ? null : d.id),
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
                C(d.id);
              },
              children: [
                /* @__PURE__ */ e(Me, { size: 11 }),
                /* @__PURE__ */ e("span", { children: "Stop" })
              ]
            }
          )
        ] }),
        E && /* @__PURE__ */ a("div", { className: "ac-subcard-body", children: [
          d.error && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: d.error }),
          d.messages.length > 0 && /* @__PURE__ */ e("div", { className: "ac-subcard-messages", children: d.messages.map((M, H) => /* @__PURE__ */ a("div", { className: `ac-submsg ac-submsg-${M.role}`, children: [
            /* @__PURE__ */ e("span", { className: "ac-submsg-who", children: M.role === "user" ? M.sender || "you" : d.name }),
            /* @__PURE__ */ e("div", { className: "ac-submsg-text", children: M.role === "assistant" ? /* @__PURE__ */ e(de, { children: M.content }) : M.content })
          ] }, H)) }),
          /* @__PURE__ */ a("form", { className: "ac-submsg-form", onSubmit: (M) => {
            W(M, d);
          }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                className: "ac-submsg-input",
                "aria-label": `Message sub-agent ${d.name}`,
                placeholder: `Send a message directly to ${d.name}…`,
                value: b[d.id] || "",
                onChange: (M) => c((H) => ({ ...H, [d.id]: M.target.value }))
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "submit",
                className: "ac-send-circle ac-send-circle-sm",
                "aria-label": `Send to ${d.name}`,
                disabled: k === d.id || !(b[d.id] || "").trim(),
                children: /* @__PURE__ */ e(me, { size: 13 })
              }
            )
          ] })
        ] })
      ] }, d.id);
    }) })
  ] });
}
const et = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function tt(t) {
  const n = String(t.payload.tool || "action"), s = t.payload.arguments ?? {}, p = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (n === "list_workspace_files") {
      const o = String(s.rel_dir || ".");
      return { title: `Listed files in ${o === "." || !o ? "workspace root" : o}`, badge: "Inspect" };
    }
    return n === "read_workspace_file" ? { title: `Read ${String(s.path || "file")}`, badge: "Read" } : n === "search_workspace_files" ? { title: `Searched for "${String(s.query || "")}"`, badge: "Search" } : n === "write_workspace_file" ? { title: `Write ${String(s.path || "file")}`, badge: "Write" } : n === "edit_workspace_file" ? { title: `Edit ${String(s.path || "file")}`, badge: "Edit" } : { title: `Ran ${n}`, badge: "Tool" };
  }
  return { title: p || `${n} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function ye({
  run: t,
  events: n,
  subagents: s = [],
  diff: p = null,
  checkpoints: o,
  pendingApprovals: N = 0,
  terminalEnabled: S = !1,
  onRefresh: f,
  onOpenDiff: w,
  onOpenTerminal: P,
  onOpenInbox: v,
  sidebarOpen: R = !0,
  onToggleSidebar: y,
  inspectorOpen: b,
  onToggleInspector: c
}) {
  const [k, I] = h(""), [O, L] = h(!1), [m, A] = h(!1), [_, W] = h(!1), C = Y(null), d = se(() => s.filter((l) => l.status === "running").length, [s]), E = _ || d > 0, M = se(() => {
    let l = -1;
    for (let q = n.length - 1; q >= 0; q--)
      if (n[q].type === "message.completed") {
        l = q;
        break;
      }
    const i = [];
    for (let q = l + 1; q < n.length; q++)
      n[q].type === "message.delta" && i.push(String(n[q].payload.text || ""));
    return i.join("");
  }, [n]);
  X(() => {
    C.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [n.length, M]);
  const H = async (l) => {
    if (l.preventDefault(), !!k.trim()) {
      L(!0);
      try {
        t.status === "running" ? (await F.steer(t.id, k.trim()), D("Steering queued", { description: t.title })) : await F.sendMessage(t.id, k.trim()), I(""), f();
      } catch (i) {
        D("Failed to send", { description: String(i), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, g = async () => {
    L(!0);
    try {
      await F.retryRun(t.id), D("Retrying task", { description: t.title }), f();
    } catch (l) {
      D("Retry failed", { description: String(l), type: "error" });
    } finally {
      L(!1);
    }
  }, T = async () => {
    L(!0);
    try {
      await F.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), D("Plan approved", { description: "Switched task to safe execution mode" }), f();
    } catch (l) {
      D("Execution failed to start", { description: String(l), type: "error" });
    } finally {
      L(!1);
    }
  }, $ = async () => {
    const l = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(l), D("CLI attach command copied", { description: l });
    } catch {
      D("CLI attach command", { description: l });
    }
  }, Q = async () => {
    try {
      await F.interrupt(t.id), f();
    } catch (l) {
      D("Interrupt failed", { description: String(l), type: "error" });
    }
  }, x = async (l) => {
    if (window.confirm(`Restore files to checkpoint ${l}?`))
      try {
        await F.restoreCheckpoint(t.id, l), D("Checkpoint restored", { description: l }), f();
      } catch (i) {
        D("Restore failed", { description: String(i), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-canvas-bar", children: [
      /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", title: t.cwd, children: [
        !R && y && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show sidebar",
            title: "Show sidebar",
            onClick: y,
            children: /* @__PURE__ */ e(pe, { size: 15 })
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
            className: `ac-bar-btn ${d > 0 ? "is-working" : E ? "is-active" : ""}`,
            "data-testid": "subagents-toggle-btn",
            title: "View or spawn background/foreground sub-agents",
            onClick: () => W((l) => !l),
            children: [
              /* @__PURE__ */ e(
                "span",
                {
                  className: `ac-dot ${d > 0 ? "ac-dot-running" : "ac-dot-completed"}`,
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ e("span", { children: d > 0 ? `${d} ${d === 1 ? "agent" : "agents"} working` : s.length > 0 ? `Sub-agents (${s.length})` : "Sub-agents" })
            ]
          }
        ),
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-bar-btn",
            disabled: O,
            onClick: () => {
              g();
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
              $();
            },
            children: [
              /* @__PURE__ */ e(qe, { size: 13 }),
              /* @__PURE__ */ e("span", { children: "Copy CLI" })
            ]
          }
        ),
        w && /* @__PURE__ */ a("button", { type: "button", className: "ac-bar-btn", onClick: w, children: [
          /* @__PURE__ */ e(ue, { size: 13 }),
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
          Q();
        }, children: [
          /* @__PURE__ */ e(Me, { size: 12 }),
          /* @__PURE__ */ e("span", { children: "Stop" })
        ] }),
        c && /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-icon-btn ${b ? "is-active" : ""}`,
            "aria-label": b ? "Hide inspector panel" : "Show inspector panel",
            title: b ? "Hide inspector" : "Show inspector",
            onClick: c,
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
          /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: et[t.mode] ?? t.mode }),
          /* @__PURE__ */ a("span", { className: "ac-sub-tag", children: [
            "Sub-agents: ",
            t.subagent_mode === "foreground" ? "Foreground" : "Background"
          ] }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-sub-tag", children: "Isolated worktree" }),
          o.length > 0 && /* @__PURE__ */ e("span", { className: "ac-sub-snapshots", "aria-label": "Checkpoints", children: o.slice(0, 3).map((l) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-undo-pill",
              title: `Restore ${l.message || l.id}`,
              onClick: () => {
                x(l.id);
              },
              children: [
                "Undo ",
                l.id.slice(0, 7)
              ]
            },
            l.id
          )) })
        ] }),
        n.map((l) => {
          if (l.type === "message.user")
            return /* @__PURE__ */ e("div", { id: `turn-${l.seq}`, className: "ac-prose-user", children: /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(l.payload.text || "") }) }, l.seq);
          if (l.type === "message.completed")
            return /* @__PURE__ */ e("article", { className: "ac-prose-assistant", children: /* @__PURE__ */ e(de, { children: String(l.payload.text || "") }) }, l.seq);
          if (l.type === "step.thinking")
            return /* @__PURE__ */ a("div", { className: "ac-step-inline", children: [
              /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Status" }),
              /* @__PURE__ */ e("span", { children: String(l.payload.text || "Working…") })
            ] }, l.seq);
          if (l.type === "tool.call" || l.type === "tool.result") {
            const i = tt(l);
            return /* @__PURE__ */ a("details", { className: "ac-step-details", children: [
              /* @__PURE__ */ a("summary", { children: [
                /* @__PURE__ */ e(be, { size: 13, className: "ac-step-icon" }),
                /* @__PURE__ */ e("span", { className: "ac-step-tag", children: i.badge }),
                /* @__PURE__ */ e("span", { className: "ac-step-title", children: i.title })
              ] }),
              /* @__PURE__ */ e("pre", { className: "ac-pre ac-step-json", children: JSON.stringify(l.payload, null, 2) })
            ] }, l.seq);
          }
          if (l.type === "subagent.started" || l.type === "subagent.completed" || l.type === "subagent.failed") {
            const i = l.payload.subagent ?? {}, q = String(i.name || "sub-agent"), r = String(i.mode || "background"), j = String(i.task || ""), Z = l.type === "subagent.started" ? `Started ${r} sub-agent "${q}": ${j}` : l.type === "subagent.completed" ? `Sub-agent "${q}" finished` : `Sub-agent "${q}" failed: ${String(l.payload.error || i.error || "error")}`;
            return /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-step-inline ac-step-clickable",
                onClick: () => W(!0),
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-step-tag", children: "Sub-agent" }),
                  /* @__PURE__ */ e("span", { children: Z })
                ]
              },
              l.seq
            );
          }
          return l.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
            "Live guidance queued: ",
            String(l.payload.instruction || "")
          ] }, l.seq) : l.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error-card", role: "alert", children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ e("strong", { children: "Task could not complete" }),
              /* @__PURE__ */ e("p", { children: String(l.payload.error || "Unknown error") })
            ] }),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: O,
                onClick: () => {
                  g();
                },
                children: "Retry Task"
              }
            )
          ] }, l.seq) : null;
        }),
        t.status === "running" && !M && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
          /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
          /* @__PURE__ */ a("span", { children: [
            t.engine,
            " is working…"
          ] })
        ] }),
        M && /* @__PURE__ */ e("article", { className: "ac-prose-assistant is-streaming", "data-testid": "streaming-message", children: /* @__PURE__ */ e(de, { children: M }) }),
        t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
          /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: O,
              onClick: () => {
                T();
              },
              children: "Approve Plan & Execute"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { ref: C })
      ] }) }),
      !b && !m && w && /* @__PURE__ */ e(
        Xe,
        {
          run: t,
          events: n,
          diff: p,
          checkpoints: o,
          subagents: s,
          pendingApprovals: N,
          terminalEnabled: S,
          onOpenDiff: w,
          onOpenTerminal: P ?? w,
          onOpenInbox: v ?? w,
          onOpenSubagents: () => W(!0),
          onDismiss: () => A(!0)
        }
      )
    ] }),
    E && /* @__PURE__ */ e(
      Ye,
      {
        run: t,
        subagents: s,
        onRefresh: f,
        onClose: () => W(!1)
      }
    ),
    /* @__PURE__ */ e("div", { className: "ac-thread-composer-wrap", children: /* @__PURE__ */ a("form", { className: "ac-thread-composer", onSubmit: (l) => {
      H(l);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-thread-input",
          placeholder: t.status === "running" ? "Guide this agent mid-flight…" : "Ask anything, follow up, or request a change…",
          value: k,
          onChange: (l) => I(l.target.value)
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "submit",
          className: "ac-send-circle",
          "aria-label": t.status === "running" ? "Guide" : "Send",
          title: t.status === "running" ? "Send guidance" : "Send follow-up",
          disabled: O || !k.trim(),
          children: /* @__PURE__ */ e(me, { size: 15 })
        }
      )
    ] }) })
  ] });
}
const Ne = ee.SDK_FEATURES?.includes("ws-hook") && typeof ee.useWebSocket == "function" ? ee.useWebSocket : null;
function ge(t, n = {}) {
  if (Ne)
    return Ne(t, n);
  const [s, p] = h("closed"), [o, N] = h(0), S = Y(null), f = Y(n);
  f.current = n;
  const w = (n.enabled ?? !0) && !!t;
  X(() => {
    if (!w || !t) {
      p("closed");
      return;
    }
    let y = !1;
    return p("connecting"), le(t, f.current.protocols).then((b) => {
      if (y) {
        b.close();
        return;
      }
      S.current = b;
      const c = () => {
        y || (p("open"), f.current.onOpen?.(b));
      };
      b.addEventListener("open", c), b.addEventListener("message", (k) => {
        if (!y && (f.current.onMessage?.(k), f.current.onJson))
          try {
            f.current.onJson(JSON.parse(String(k.data)));
          } catch {
          }
      }), b.addEventListener("close", (k) => {
        S.current === b && (S.current = null), y || (p("closed"), f.current.onClose?.(k));
      }), b.readyState === 1 && c();
    }).catch(() => {
      y || p("closed");
    }), () => {
      y = !0, S.current?.close(), S.current = null;
    };
  }, [w, t, o]);
  const P = te((y) => !S.current || S.current.readyState !== 1 ? !1 : (S.current.send(y), !0), []), v = te((y) => P(JSON.stringify(y)), [P]), R = te(() => N((y) => y + 1), []);
  return { status: s, connected: s === "open", send: P, sendJson: v, reconnect: R };
}
const at = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, nt = /\x1b\[[0-?]*[ -/]*[@-~]/g, it = /\x1b[@-Z\\-_]/g;
function st(t) {
  return t.replace(at, "").replace(nt, "").replace(it, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function ct({ workspaceId: t, terminalEnabled: n, events: s }) {
  const [p, o] = h(""), [N, S] = h(""), f = Y(null);
  X(() => {
    o("");
  }, [n, t]);
  const { connected: w, sendJson: P } = ge(
    n && t ? `/api/plugins/code/ws/pty/${encodeURIComponent(t)}` : null,
    {
      enabled: n && !!t,
      reconnect: !1,
      onMessage: (b) => {
        const c = st(String(b.data));
        c && o((k) => (k + c).slice(-2e4));
      }
    }
  );
  X(() => {
    f.current && (f.current.scrollTop = f.current.scrollHeight);
  }, [p]);
  const v = (b) => {
    b.preventDefault(), w && (P({ type: "input", data: `${N}
` }), S(""));
  }, R = () => {
    w && P({ type: "input", data: "" });
  }, y = s.filter((b) => b.type === "tool.call" || b.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: n ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        n && /* @__PURE__ */ a(ae, { children: [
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
              onClick: () => o(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: n ? w ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    n ? /* @__PURE__ */ a(ae, { children: [
      /* @__PURE__ */ e("pre", { ref: f, className: "ac-term-output", children: p || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: v, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: N,
            onChange: (b) => S(b.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !w, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: y.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : y.map((b) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      b.type,
      "] ",
      JSON.stringify(b.payload, null, 2)
    ] }, b.seq)) })
  ] });
}
function lt(t) {
  if (!t) return "";
  const n = Math.max(0, Math.floor((Date.now() - Date.parse(t)) / 1e3));
  if (Number.isNaN(n)) return "";
  if (n < 60) return "now";
  const s = Math.floor(n / 60);
  if (s < 60) return `${s}m`;
  const p = Math.floor(s / 60);
  if (p < 24) return `${p}h`;
  const o = Math.floor(p / 24);
  return o < 30 ? `${o}d` : `${Math.floor(o / 30)}mo`;
}
function rt({
  workspaces: t,
  runs: n,
  allowWebAdd: s,
  activeRunId: p,
  splitRunId: o,
  pendingApprovals: N,
  onSelectRun: S,
  onDeleteRun: f,
  onNewRun: w,
  onAddWorkspace: P,
  onRemoveWorkspace: v,
  onOpenInbox: R,
  onOpenTerminal: y,
  onToggleCollapse: b
}) {
  const c = Le(), [k, I] = h(!1), [O, L] = h(""), [m, A] = h(""), [_, W] = h(!1), [C, d] = h(""), M = Re() === "dark", H = () => {
    ee.SDK_FEATURES?.includes("theme-control") && typeof ee.toggleThemeMode == "function" ? ee.toggleThemeMode() : c?.toggleColorMode();
  }, g = async () => {
    if (O.trim()) {
      d("");
      try {
        await P(O.trim()), L(""), I(!1);
      } catch ($) {
        d($ instanceof Error ? $.message : String($));
      }
    }
  }, T = m.trim().toLowerCase();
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
              c ? c.openPalette() : W(($) => !$);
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
            /* @__PURE__ */ e(re, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "New Task" })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-nav-item ${N > 0 ? "has-badge" : ""}`,
          onClick: R,
          "aria-label": "Agent Inbox",
          children: [
            /* @__PURE__ */ e(oe, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Inbox" }),
            N > 0 && /* @__PURE__ */ e("span", { className: "ac-nav-badge", children: N })
          ]
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: y,
          "aria-label": "Open Terminal",
          children: [
            /* @__PURE__ */ e(he, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Terminal" })
          ]
        }
      ),
      s && !k && /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-nav-item",
          onClick: () => I(!0),
          children: [
            /* @__PURE__ */ e(Ee, { size: 15 }),
            /* @__PURE__ */ e("span", { children: "Add Folder" })
          ]
        }
      ),
      (_ || n.length > 4) && /* @__PURE__ */ a("div", { className: "ac-filter-wrap", children: [
        /* @__PURE__ */ e(ve, { size: 13, className: "ac-filter-icon" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "search",
            className: "ac-filter-input",
            placeholder: "Filter tasks…",
            value: m,
            onChange: ($) => A($.target.value),
            "aria-label": "Filter tasks"
          }
        )
      ] }),
      s && k && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: O,
            autoFocus: !0,
            onChange: ($) => L($.target.value),
            onKeyDown: ($) => {
              $.key === "Enter" && g(), $.key === "Escape" && I(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            g();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => I(!1), children: "Cancel" })
        ] }),
        C && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: C })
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
      t.map(($) => {
        const Q = n.filter(
          (x) => x.workspace_id === $.id && (!T || x.title.toLowerCase().includes(T) || x.branch.toLowerCase().includes(T))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: "ac-ws-title-btn",
                title: `${$.path}${$.branch ? ` (${$.branch})` : ""} — Click to start a task`,
                onClick: () => w($.id),
                children: [
                  /* @__PURE__ */ e($e, { size: 14, className: "ac-ws-icon" }),
                  /* @__PURE__ */ e("span", { className: "ac-ws-name", children: $.name }),
                  $.branch && /* @__PURE__ */ e("span", { className: "ac-ws-branch", children: $.branch })
                ]
              }
            ),
            /* @__PURE__ */ a("div", { className: "ac-ws-actions", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `New task in ${$.name}`,
                  title: `New task in ${$.name}`,
                  onClick: () => w($.id),
                  children: /* @__PURE__ */ e(re, { size: 13 })
                }
              ),
              s && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn ac-icon-btn-sm",
                  "aria-label": `Remove workspace ${$.name}`,
                  title: `Remove ${$.name}`,
                  onClick: () => {
                    v($.id);
                  },
                  children: /* @__PURE__ */ e(ce, { size: 13 })
                }
              )
            ] })
          ] }),
          Q.length > 0 && /* @__PURE__ */ e("ul", { className: "ac-run-list", children: Q.map((x) => {
            const l = x.id === p, i = x.id === o, q = lt(x.updated_at || x.created_at);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${l ? "is-active" : ""} ${i ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (r) => S(x.id, r.metaKey || r.ctrlKey),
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
                      q && /* @__PURE__ */ e("span", { className: "ac-run-age", children: q })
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
                    onClick: () => S(x.id, !0),
                    children: /* @__PURE__ */ e(Ue, { size: 13 })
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
                      f(x.id);
                    },
                    children: /* @__PURE__ */ e(ce, { size: 13 })
                  }
                )
              ] })
            ] }, x.id);
          }) })
        ] }, $.id);
      })
    ] }),
    /* @__PURE__ */ a("footer", { className: "ac-sidebar-foot", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-foot-btn",
          onClick: H,
          "aria-pressed": M,
          "aria-label": M ? "Switch to light theme" : "Switch to dark theme",
          title: M ? "Switch to Light theme" : "Switch to Dark theme",
          children: [
            M ? /* @__PURE__ */ e(Oe, { size: 14 }) : /* @__PURE__ */ e(Fe, { size: 14 }),
            /* @__PURE__ */ e("span", { children: M ? "Dark" : "Light" })
          ]
        }
      ),
      /* @__PURE__ */ e("span", { className: "ac-foot-status", children: "Local" }),
      c && /* @__PURE__ */ e(c.Slot, { name: "header:right", className: "ac-topbar-slot" })
    ] })
  ] });
}
const ot = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function dt(t) {
  if (!t) return [];
  const n = [];
  let s = 0, p = 0, o = !1;
  for (const N of t.split(`
`)) {
    const S = ot.exec(N);
    if (S) {
      s = Number(S[1]), p = Number(S[2]), o = !0, n.push({ kind: "hunk", oldLine: null, newLine: null, text: N });
      continue;
    }
    o && (N.startsWith("+") ? n.push({ kind: "add", oldLine: null, newLine: p++, text: N.slice(1) }) : N.startsWith("-") ? n.push({ kind: "del", oldLine: s++, newLine: null, text: N.slice(1) }) : N.startsWith(" ") && n.push({ kind: "context", oldLine: s++, newLine: p++, text: N.slice(1) }));
  }
  return n;
}
function ht(t) {
  const n = [];
  let s = 0;
  for (; s < t.length; ) {
    const p = t[s];
    if (p.kind === "hunk" || p.kind === "context") {
      n.push({ left: p, right: p }), s++;
      continue;
    }
    const o = [], N = [];
    for (; s < t.length && t[s].kind === "del"; ) o.push(t[s++]);
    for (; s < t.length && t[s].kind === "add"; ) N.push(t[s++]);
    const S = Math.max(o.length, N.length);
    for (let f = 0; f < S; f++)
      n.push({ left: o[f] ?? null, right: N[f] ?? null });
  }
  return n;
}
function ut({ run: t, diff: n, onRefresh: s, onCommentsSent: p }) {
  const [o, N] = h(""), [S, f] = h("unified"), [w, P] = h([]), [v, R] = h(null), [y, b] = h(""), [c, k] = h(""), [I, O] = h(""), [L, m] = h(null), [A, _] = h(!1), W = n?.files ?? [];
  X(() => {
    W.length > 0 && !W.some((i) => i.path === o) && N(W[0].path);
  }, [W, o]);
  const C = W.find((i) => i.path === o) ?? W[0] ?? null, d = se(() => dt(C?.patch ?? ""), [C?.patch]), E = se(() => ht(d), [d]), M = () => {
    !v || !y.trim() || (P((i) => [
      ...i,
      {
        id: `${v.path}:${v.side}:${v.line}:${Date.now()}`,
        path: v.path,
        line: v.line,
        side: v.side,
        body: y.trim()
      }
    ]), b(""), R(null));
  }, H = async () => {
    if (!(w.length === 0 && !c.trim())) {
      _(!0);
      try {
        await F.sendMessage(t.id, c.trim(), w), P([]), k(""), D("Review feedback sent", { description: `Sent to ${t.title}` }), p();
      } catch (i) {
        D("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, g = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), H());
  }, T = async () => {
    if (I.trim()) {
      _(!0);
      try {
        const i = await F.commit(t.id, I.trim());
        O(""), D("Committed changes", { description: `Commit ${i.sha}` }), s();
      } catch (i) {
        D("Commit failed", { description: String(i), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, $ = async () => {
    _(!0);
    try {
      const i = await F.mergeWorktree(t.id);
      D("Worktree merged", { description: `Merged ${i.branch}` }), s();
    } catch (i) {
      D("Merge failed", { description: String(i), type: "error" });
    } finally {
      _(!1);
    }
  }, Q = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      _(!0);
      try {
        await F.discardWorktree(t.id), D("Worktree discarded", { description: t.branch }), s();
      } catch (i) {
        D("Discard failed", { description: String(i), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, x = async () => {
    _(!0);
    try {
      const i = await F.openshipReview(t.id);
      m({ kind: "Self-Review", data: i }), D("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || t.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      D("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      _(!1);
    }
  }, l = async () => {
    _(!0);
    try {
      const i = await F.openshipDraftPr(t.id, t.title);
      m({ kind: "Draft PR", data: i }), D("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      D("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      _(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          W.length,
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
            onClick: () => f("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${S === "split" ? "ac-btn-active" : ""}`,
            onClick: () => f("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: s, children: "Refresh" })
      ] })
    ] }),
    W.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${S === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: W.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${C?.path === i.path ? "is-selected" : ""}`,
          onClick: () => N(i.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": C?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: C?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        S === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: d.map((i, q) => {
          const r = i.newLine ?? i.oldLine, j = i.kind === "del" ? "old" : "new", Z = w.filter(
            (G) => G.path === C?.path && G.line === r && G.side === j
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && C && r && R({ path: C.path, line: r, side: j });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            Z.map((G) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: G.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => P((V) => V.filter((ne) => ne.id !== G.id)),
                  children: "Remove"
                }
              )
            ] }, G.id)),
            v && C && v.path === C.path && v.line === r && v.side === j && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${C.path}:${r}...`,
                  value: y,
                  autoFocus: !0,
                  onChange: (G) => b(G.target.value),
                  onKeyDown: (G) => {
                    G.key === "Enter" ? (G.preventDefault(), M()) : G.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: M, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, q);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: E.map((i, q) => {
          const r = i.left?.oldLine ?? null, j = i.right?.newLine ?? null, Z = w.filter(
            (V) => V.path === C?.path && (V.side === "old" && r !== null && V.line === r || V.side === "new" && j !== null && V.line === j)
          ), G = !!(v && C && v.path === C.path) && (v?.side === "old" && r !== null && v.line === r || v?.side === "new" && j !== null && v.line === j);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
                  onClick: () => {
                    i.left && i.left.kind !== "hunk" && C && i.left.oldLine && R({ path: C.path, line: i.left.oldLine, side: "old" });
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
                    i.right && i.right.kind !== "hunk" && C && i.right.newLine && R({ path: C.path, line: i.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: i.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            Z.map((V) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                V.side,
                ":",
                V.line,
                "] ",
                V.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => P((ne) => ne.filter((u) => u.id !== V.id)),
                  children: "Remove"
                }
              )
            ] }, V.id)),
            G && v && C && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${C.path}:${v.line} (${v.side})...`,
                  value: y,
                  autoFocus: !0,
                  onChange: (V) => b(V.target.value),
                  onKeyDown: (V) => {
                    V.key === "Enter" ? (V.preventDefault(), M()) : V.key === "Escape" && R(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: M, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => R(null), children: "Cancel" })
            ] })
          ] }, q);
        }) })
      ] })
    ] }),
    L && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          L.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(L.data, null, 2) })
    ] }),
    (w.length > 0 || W.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (w.length > 0 || W.length > 0) && /* @__PURE__ */ a(ae, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: w.length > 0 ? `${w.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: c,
              onChange: (i) => k(i.target.value),
              onKeyDown: g
            }
          ),
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: A || w.length === 0 && !c.trim(),
              onClick: () => {
                H();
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
              value: I,
              onChange: (i) => O(i.target.value),
              onKeyDown: (i) => {
                i.key === "Enter" && I.trim() && !A && (i.preventDefault(), T());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: A || !I.trim(),
              onClick: () => {
                T();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(ae, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
            $();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: A, onClick: () => {
            Q();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
          x();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: A, onClick: () => {
          l();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ke(t) {
  const [n, s] = h(null), [p, o] = h([]), [N, S] = h([]), [f, w] = h(null), [P, v] = h([]), R = te(async () => {
    if (t)
      try {
        const [c, k, I] = await Promise.all([
          F.getRun(t),
          F.diff(t),
          F.checkpoints(t)
        ]);
        s(c.run), o(c.events), S(c.subagents ?? []), w(k), v(I.checkpoints);
      } catch {
      }
  }, [t]), y = Y(null), b = te(() => {
    y.current === null && (y.current = setTimeout(() => {
      y.current = null, R();
    }, 150));
  }, [R]);
  return X(() => {
    if (!t) {
      s(null), o([]), S([]), w(null), v([]);
      return;
    }
    return R(), () => {
      y.current !== null && (clearTimeout(y.current), y.current = null);
    };
  }, [R, t]), ge(t ? `/api/plugins/code/ws/runs/${encodeURIComponent(t)}?after_seq=0` : null, {
    enabled: !!t,
    onJson: (c) => {
      const k = c;
      !k || typeof k.seq != "number" || (o((I) => I.some((O) => O.seq === k.seq) ? I : [...I, k]), (k.type === "run.completed" || k.type === "run.failed" || k.type === "run.interrupted" || k.type === "run.retried" || k.type === "diff.updated" || k.type.startsWith("subagent.")) && b());
    }
  }), { run: n, events: p, subagents: N, diff: f, checkpoints: P, refresh: R };
}
function pt() {
  const t = ie("code:workspaces", (u) => F.workspaces(u), { intervalMs: 2e4 }), n = ie("code:runs", (u) => F.runs(void 0, u), { intervalMs: 15e3 }), s = ie("code:engines", (u) => F.engines(u), { intervalMs: 6e4 }), p = ie("code:health", (u) => F.health(u), { intervalMs: 2e4 }), o = ie("code:approvals", (u) => F.approvals(void 0, u), { intervalMs: 15e3 }), N = t.data?.workspaces ?? [], S = t.data?.allow_web_add ?? !1, f = n.data?.runs ?? [], w = s.data?.engines ?? [], P = o.data?.approvals ?? [], v = P.filter((u) => u.status === "pending").length + f.filter((u) => u.mode === "plan" && u.status === "completed" || u.status === "failed").length, R = p.data?.terminal_enabled ?? !1, [y, b] = h(""), [c, k] = h(""), [I, O] = h(0), [L, m] = h(""), [A, _] = h("diff"), [W, C] = h("thread"), [d, E] = h(null), [M, H] = h(!0), [g, T] = h(!1), $ = Y({
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: o.refresh
  });
  $.current = {
    workspaces: t.refresh,
    runs: n.refresh,
    approvals: o.refresh
  };
  const Q = Y({}), x = te((u) => {
    Q.current[u] || (Q.current[u] = setTimeout(() => {
      delete Q.current[u], $.current[u]();
    }, 250));
  }, []);
  X(() => {
    const u = Q.current;
    return () => {
      Object.values(u).forEach((J) => {
        J && clearTimeout(J);
      });
    };
  }, []), ge("/api/plugins/code/ws/events", {
    onJson: (u) => {
      const J = u;
      if (!(!J || typeof J.type != "string"))
        if (J.type === "approval.requested") {
          const B = String(J.payload.tool_name || "tool");
          D("Approval required", { description: `${B} requested in task ${J.run_id}` }), Ie.push({
            title: `Approval needed: ${B}`,
            type: "warning",
            category: "code-approval"
          }), x("approvals");
        } else if (J.type === "approval.resolved")
          x("approvals");
        else if (J.type === "ui.control") {
          const B = J.payload;
          if (typeof B.run_id == "string" && B.run_id && (b(B.run_id), C("thread")), B.clear_split === !0 ? m("") : typeof B.split_run_id == "string" && B.split_run_id && m(B.split_run_id), (B.tab === "diff" || B.tab === "inbox" || B.tab === "terminal") && (_(B.tab), T(!0), (B.tab === "diff" || B.tab === "inbox") && C(B.tab)), B.open_new_run === !0) {
            const fe = typeof B.workspace_id == "string" && B.workspace_id ? B.workspace_id : "";
            b(""), T(!1), fe && k(fe), C("thread");
          }
          (B.refresh === !0 || B.run_id || B.split_run_id) && (x("workspaces"), x("runs"), x("approvals"));
        } else (J.type.startsWith("run.") || J.type.startsWith("subagent.") || J.type === "diff.updated") && x("runs");
    }
  }), X(() => {
    const u = () => {
      b(""), m(""), T(!1), C("thread");
    }, J = () => {
      _("inbox"), T(!0), C("inbox");
    };
    return window.addEventListener("aiui-code:new-run", u), window.addEventListener("aiui-code:open-inbox", J), () => {
      window.removeEventListener("aiui-code:new-run", u), window.removeEventListener("aiui-code:open-inbox", J);
    };
  }, []);
  const l = ke(y), i = ke(L), q = (u, J) => {
    J && y && u !== y ? m((B) => B === u ? "" : u) : (b(u), L === u && m("")), C("thread");
  }, r = async (u) => {
    await F.deleteRun(u), y === u && (b(""), T(!1)), L === u && m(""), await n.refresh();
  }, j = async (u) => {
    const J = await F.createRun(u);
    await n.refresh(), b(J.id), C("thread");
  }, Z = async (u) => {
    await F.addWorkspace(u), await t.refresh();
  }, G = async (u) => {
    await F.removeWorkspace(u), await t.refresh();
  }, V = (u) => {
    b(""), m(""), T(!1), O((J) => J + 1), u && k(u), C("thread");
  }, ne = [
    "ac-shell",
    `ac-mobile-${W}`,
    M ? "" : "ac-sidebar-collapsed",
    g ? "" : "ac-inspector-hidden"
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ a("div", { className: ne, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((u) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${W === u ? "is-active" : ""}`,
        onClick: () => {
          C(u), (u === "diff" || u === "inbox") && (_(u), T(!0));
        },
        children: u === "runs" ? "Tasks" : u === "thread" ? "Chat" : u === "inbox" && v > 0 ? `Inbox (${v})` : u[0].toUpperCase() + u.slice(1)
      },
      u
    )) }),
    M && /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      rt,
      {
        workspaces: N,
        runs: f,
        allowWebAdd: S,
        activeRunId: y,
        splitRunId: L,
        pendingApprovals: v,
        onSelectRun: q,
        onDeleteRun: r,
        onNewRun: V,
        onAddWorkspace: Z,
        onRemoveWorkspace: G,
        onOpenInbox: () => {
          _("inbox"), T(!0), C("inbox");
        },
        onOpenTerminal: () => {
          _("terminal"), T(!0), C("diff");
        },
        onToggleCollapse: () => H(!1)
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${L ? "is-split" : ""}`, children: [
      l.run ? /* @__PURE__ */ e(
        ye,
        {
          run: l.run,
          events: l.events,
          subagents: l.subagents,
          diff: l.diff,
          checkpoints: l.checkpoints,
          pendingApprovals: v,
          terminalEnabled: R,
          sidebarOpen: M,
          onToggleSidebar: () => H((u) => !u),
          inspectorOpen: g,
          onToggleInspector: () => T((u) => !u),
          onRefresh: () => {
            l.refresh(), n.refresh();
          },
          onOpenDiff: () => {
            _("diff"), T(!0), C("diff");
          },
          onOpenTerminal: () => {
            _("terminal"), T(!0), C("diff");
          },
          onOpenInbox: () => {
            _("inbox"), T(!0), C("inbox");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-welcome-shell", children: [
        /* @__PURE__ */ a("header", { className: "ac-canvas-bar ac-canvas-bar-minimal", children: [
          /* @__PURE__ */ a("div", { className: "ac-canvas-bar-left", children: [
            !M && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Show sidebar",
                title: "Show sidebar",
                onClick: () => H(!0),
                children: /* @__PURE__ */ e(pe, { size: 15 })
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
                _("inbox"), T(!0);
              },
              children: [
                /* @__PURE__ */ e(oe, { size: 13 }),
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
          Ze,
          {
            workspaces: N,
            engines: w,
            defaultWorkspaceId: c || N[0]?.id,
            onCreate: j
          },
          I
        )
      ] }),
      L && i.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Comparing: ",
            i.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-ghost ac-btn-xs", onClick: () => m(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ye,
          {
            run: i.run,
            events: i.events,
            subagents: i.subagents,
            checkpoints: i.checkpoints,
            onRefresh: () => {
              i.refresh(), n.refresh();
            }
          }
        )
      ] })
    ] }),
    g && /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
          /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": A === "diff",
              className: `ac-tab ${A === "diff" ? "is-active" : ""}`,
              onClick: () => _("diff"),
              children: [
                /* @__PURE__ */ e(ue, { size: 13 }),
                /* @__PURE__ */ a("span", { children: [
                  "Changes",
                  l.run ? ` (${l.run.changed_files})` : ""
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
              onClick: () => _("inbox"),
              children: [
                /* @__PURE__ */ e(oe, { size: 13 }),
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
              onClick: () => _("terminal"),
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
            onClick: () => T(!1),
            children: /* @__PURE__ */ e(ce, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        A === "diff" && l.run && /* @__PURE__ */ e(
          ut,
          {
            run: l.run,
            diff: l.diff,
            onRefresh: () => {
              l.refresh(), n.refresh();
            },
            onCommentsSent: () => {
              l.refresh(), n.refresh();
            }
          }
        ),
        A === "diff" && !l.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
          /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
          /* @__PURE__ */ e("p", { children: "Select or start a task to review line-by-line diffs, comment inline, commit, or merge." })
        ] }),
        A === "inbox" && /* @__PURE__ */ e(
          Ve,
          {
            approvals: P,
            runs: f,
            onRefresh: () => {
              o.refresh(), n.refresh(), l.refresh();
            },
            onSelectRun: (u) => q(u, !1)
          }
        ),
        A === "terminal" && /* @__PURE__ */ e(
          ct,
          {
            workspaceId: l.run?.workspace_id ?? N[0]?.id ?? "",
            terminalEnabled: R,
            events: l.events
          }
        )
      ] })
    ] }),
    d !== null && /* @__PURE__ */ e(
      Ge,
      {
        workspaces: N,
        engines: w,
        defaultWorkspaceId: d || N[0]?.id,
        onClose: () => E(null),
        onCreate: j
      }
    )
  ] });
}
const we = "aiui-code-plugin-styles";
function mt() {
  if (typeof document > "u" || document.getElementById(we)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (p) => p.href === t
  )) return;
  const s = document.createElement("link");
  s.id = we, s.rel = "stylesheet", s.href = t, document.head.appendChild(s);
}
mt();
_e(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  Ae
);
Te("code", pt);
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
  pt as default
};
