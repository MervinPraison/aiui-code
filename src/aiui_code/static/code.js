import { openWebSocket as X, fetchJson as F, notify as P, Markdown as te, useLiveData as V, notifications as le, registerLayout as re, registerPage as oe, registerCommand as se } from "@aiui/sdk";
import { jsxs as a, jsx as e, Fragment as Z } from "react/jsx-runtime";
import { useState as p, useEffect as J, useRef as Y, useMemo as ee, useCallback as de } from "react";
function pe({ Outlet: t, chrome: i }) {
  return /* @__PURE__ */ a("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: [
    /* @__PURE__ */ a("header", { className: "ac-topbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-topbar-left", children: [
        /* @__PURE__ */ e("span", { className: "ac-logo-mark", "aria-hidden": "true", children: "P" }),
        /* @__PURE__ */ e("span", { className: "ac-topbar-title", children: i.siteTitle || "PraisonAI Code" }),
        /* @__PURE__ */ e("span", { className: "ac-topbar-pill", children: "Local Workspace" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-topbar-right", children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-topbar-search",
            onClick: () => i.openPalette(),
            "aria-label": "Search or run a command",
            children: [
              /* @__PURE__ */ e("span", { children: "Search or run a command…" }),
              /* @__PURE__ */ e("kbd", { className: "ac-kbd", children: "⌘K" })
            ]
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-ghost ac-btn-xs",
            onClick: () => i.toggleColorMode(),
            "aria-label": "Toggle light and dark theme",
            title: "Switch light / dark theme",
            children: "Theme"
          }
        ),
        /* @__PURE__ */ e(i.Slot, { name: "header:right", className: "ac-topbar-slot" })
      ] })
    ] }),
    /* @__PURE__ */ e("main", { id: i.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) })
  ] });
}
const I = "/api/plugins/code", D = {
  health: (t) => F(`${I}/health`, { signal: t }),
  engines: (t) => F(`${I}/engines`, { signal: t }),
  workspaces: (t) => F(`${I}/workspaces`, { signal: t }),
  addWorkspace: (t, i) => F(`${I}/workspaces`, {
    method: "POST",
    body: { path: t, name: i }
  }),
  removeWorkspace: (t) => F(`${I}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, i = ".", r) => F(
    `${I}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(i)}`,
    { signal: r }
  ),
  runs: (t, i) => {
    const r = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return F(`${I}/runs${r}`, { signal: i });
  },
  getRun: (t, i) => F(`${I}/runs/${encodeURIComponent(t)}`, { signal: i }),
  deleteRun: (t) => F(`${I}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => F(`${I}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => F(`${I}/runs`, { method: "POST", body: t }),
  sendMessage: (t, i, r = [], u) => F(`${I}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: u ? { text: i, line_comments: r, mode: u } : { text: i, line_comments: r }
  }),
  steer: (t, i) => F(`${I}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: i }
  }),
  interrupt: (t) => F(`${I}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, i) => F(`${I}/runs/${encodeURIComponent(t)}/diff`, { signal: i }),
  commit: (t, i) => F(`${I}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: i }
  }),
  mergeWorktree: (t) => F(
    `${I}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => F(
    `${I}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => F(`${I}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, i, r = "") => F(`${I}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: i, body: r }
  }),
  checkpoints: (t, i) => F(`${I}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: i }),
  restoreCheckpoint: (t, i) => F(
    `${I}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(i)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, i) => {
    const r = t ? `?status=${encodeURIComponent(t)}` : "";
    return F(`${I}/approvals${r}`, { signal: i });
  },
  resolveApproval: (t, i, r = "once", u = "") => F(`${I}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: i, scope: r, feedback: u }
  }),
  openRunSocket: (t, i = 0) => X(`${I}/ws/runs/${encodeURIComponent(t)}?after_seq=${i}`),
  openGlobalSocket: () => X(`${I}/ws/events`),
  openPtySocket: (t) => X(`${I}/ws/pty/${encodeURIComponent(t)}`)
};
function he({ approvals: t, runs: i, onRefresh: r, onSelectRun: u }) {
  const [m, h] = p({}), [w, v] = p(""), y = t.filter((s) => s.status === "pending"), k = i.filter((s) => s.mode === "plan" && s.status === "completed"), d = i.filter((s) => s.status === "failed"), A = y.length + k.length + d.length, S = async (s, $, _ = "once") => {
    v(s);
    try {
      await D.resolveApproval(s, $, _, m[s] || ""), P($ ? "Action approved" : "Action denied", {
        description: _ === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), r();
    } catch (c) {
      P("Approval update failed", { description: String(c), type: "error" });
    } finally {
      v("");
    }
  }, L = async (s) => {
    v(s);
    try {
      await D.sendMessage(s, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched run to safe execution mode" }), r(), u(s);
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
        A,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
    ] }),
    t.length === 0 && k.length === 0 && d.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      k.map((s) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          s.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => u(s.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: w === s.id,
            onClick: () => {
              L(s.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${s.id}`)),
      d.map((s) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            s.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => u(s.id), children: "Inspect run" })
        ] }),
        s.error && /* @__PURE__ */ e("p", { className: "ac-error", children: s.error })
      ] }, `failed-${s.id}`)),
      t.map((s) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${s.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: s.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => u(s.run_id), children: "Open run" })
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
              onChange: ($) => h((_) => ({ ..._, [s.id]: $.target.value }))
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
                  S(s.id, !0, "once");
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
                  S(s.id, !0, "always");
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
                  S(s.id, !1, "once");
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
function me({
  workspaces: t,
  engines: i,
  defaultWorkspaceId: r,
  onClose: u,
  onCreate: m
}) {
  const [h, w] = p(r || t[0]?.id || ""), [v, y] = p(i.find((o) => o.available)?.id || "praisonai"), [k, d] = p(""), [A, S] = p("safe"), [L, s] = p(!0), [$, _] = p(""), [c, N] = p([]), [x, M] = p(""), [C, b] = p(!1), [R, g] = p("");
  J(() => {
    if (!h) {
      N([]);
      return;
    }
    const o = new AbortController();
    return D.workspaceFiles(h, ".", o.signal).then((q) => N(q.files.slice(0, 60))).catch(() => N([])), () => o.abort();
  }, [h]);
  const U = x.trim() ? c.filter((o) => o.path.toLowerCase().includes(x.trim().toLowerCase())).slice(0, 8) : c.slice(0, 8), O = (o) => {
    const q = `@${o}`;
    _((B) => B.includes(q) ? B : B ? `${B}
${q} ` : `${q} `);
  }, E = async (o) => {
    if (o.preventDefault(), !(!h || !$.trim())) {
      b(!0), g("");
      try {
        await m({ workspace_id: h, prompt: $.trim(), engine: v, model: k.trim(), mode: A, worktree: L }), u();
      } catch (q) {
        g(q instanceof Error ? q.message : String(q));
      } finally {
        b(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (o) => {
    E(o);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: u, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: h, onChange: (o) => w(o.target.value), children: t.map((o) => /* @__PURE__ */ a("option", { value: o.id, children: [
        o.name,
        " (",
        o.path,
        ")"
      ] }, o.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: v, onChange: (o) => y(o.target.value), children: i.map((o) => /* @__PURE__ */ a("option", { value: o.id, children: [
          o.label,
          " ",
          o.available ? "" : "(not installed)"
        ] }, o.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: A, onChange: (o) => S(o.target.value), children: [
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
          value: k,
          onChange: (o) => d(o.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: L, onChange: (o) => s(o.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    c.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: x,
          onChange: (o) => M(o.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: U.map((o) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => O(o.path),
          children: [
            "@",
            o.path,
            o.is_dir ? "/" : ""
          ]
        },
        o.path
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
          onChange: (o) => _(o.target.value)
        }
      )
    ] }),
    R && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: R }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: u, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: C || !$.trim(), children: C ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const ue = [
  {
    title: "Explore this folder",
    subtitle: "Map out key files and explain the structure",
    prompt: "List the main files in this folder and summarize how this project is organized."
  },
  {
    title: "Find potential bugs",
    subtitle: "Inspect key code for edge cases & issues",
    prompt: "Review the core source files for potential bugs, security issues, or edge cases and summarize your findings."
  },
  {
    title: "Review recent changes",
    subtitle: "Audit git status and suggest improvements",
    prompt: "Inspect the current repository files and suggest the highest-impact improvements."
  },
  {
    title: "Add unit tests",
    subtitle: "Draft focused tests for untested logic",
    prompt: "Identify the most important untested functionality in this folder and propose focused unit tests."
  }
];
function be({
  workspaces: t,
  engines: i,
  defaultWorkspaceId: r,
  onCreate: u
}) {
  const [m, h] = p(r || t[0]?.id || ""), [w, v] = p(i.find((n) => n.available)?.id || "praisonai"), [y, k] = p("safe"), [d, A] = p(!0), [S, L] = p(""), [s, $] = p(!1), [_, c] = p(!1), [N, x] = p([]), [M, C] = p(""), [b, R] = p(""), [g, U] = p(!1), [O, E] = p("");
  J(() => {
    r && t.some((n) => n.id === r) ? h(r) : !m && t.length > 0 && h(t[0].id);
  }, [r, m, t]), J(() => {
    if (!m) {
      x([]);
      return;
    }
    const n = new AbortController();
    return D.workspaceFiles(m, ".", n.signal).then((l) => x(l.files.slice(0, 60))).catch(() => x([])), () => n.abort();
  }, [m]);
  const o = M.trim() ? N.filter((n) => n.path.toLowerCase().includes(M.trim().toLowerCase())).slice(0, 10) : N.slice(0, 10), q = (n) => {
    const l = `@${n}`;
    R((T) => T.includes(l) ? T : T ? `${T}
${l} ` : `${l} `);
  }, B = async () => {
    if (!(!m || !b.trim() || g)) {
      U(!0), E("");
      try {
        await u({
          workspace_id: m,
          prompt: b.trim(),
          engine: w,
          model: S.trim(),
          mode: y,
          worktree: d
        }), R("");
      } catch (n) {
        E(n instanceof Error ? n.message : String(n));
      } finally {
        U(!1);
      }
    }
  }, j = (n) => {
    n.preventDefault(), B();
  }, z = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), B());
  }, H = t.find((n) => n.id === m);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-head", children: [
      /* @__PURE__ */ e("h1", { children: "What would you like to work on?" }),
      /* @__PURE__ */ e("p", { className: "ac-welcome-sub", children: "Describe your task in plain English. Changes run in a safe copy by default so your main files stay protected." })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: j, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 4,
          placeholder: H ? `Ask the agent to inspect, fix, or build in ${H.name}… (⌘+Enter to run)` : "Add a workspace folder on the left to get started…",
          value: b,
          onChange: (n) => R(n.target.value),
          onKeyDown: z,
          disabled: t.length === 0
        }
      ),
      _ && N.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: M,
            onChange: (n) => C(n.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: o.map((n) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => q(n.path),
            children: [
              "@",
              n.path
            ]
          },
          n.path
        )) })
      ] }),
      s && /* @__PURE__ */ e("div", { className: "ac-advanced-row", children: /* @__PURE__ */ a("label", { className: "ac-inline-label", children: [
        /* @__PURE__ */ e("span", { children: "Model override" }),
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Default (or e.g. gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)",
            value: S,
            onChange: (n) => L(n.target.value)
          }
        )
      ] }) }),
      /* @__PURE__ */ a("div", { className: "ac-prompt-bar", children: [
        /* @__PURE__ */ a("div", { className: "ac-prompt-controls", children: [
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-select-pill",
              "aria-label": "Workspace folder",
              value: m,
              onChange: (n) => h(n.target.value),
              disabled: t.length === 0,
              children: t.map((n) => /* @__PURE__ */ a("option", { value: n.id, children: [
                "Folder: ",
                n.name
              ] }, n.id))
            }
          ),
          /* @__PURE__ */ e(
            "select",
            {
              className: "ac-select-pill",
              "aria-label": "AI Engine",
              value: w,
              onChange: (n) => v(n.target.value),
              children: i.map((n) => /* @__PURE__ */ a("option", { value: n.id, children: [
                n.label.split(" (")[0],
                n.available ? "" : " (not installed)"
              ] }, n.id))
            }
          ),
          /* @__PURE__ */ a(
            "select",
            {
              className: "ac-select-pill",
              "aria-label": "Safety mode",
              value: y,
              onChange: (n) => k(n.target.value),
              children: [
                /* @__PURE__ */ e("option", { value: "safe", children: "Ask before edits" }),
                /* @__PURE__ */ e("option", { value: "plan", children: "Plan only (read-only)" }),
                /* @__PURE__ */ e("option", { value: "auto", children: "Auto-apply edits" })
              ]
            }
          ),
          /* @__PURE__ */ a(
            "label",
            {
              className: "ac-toggle-pill",
              title: "Runs in an isolated git worktree branch so your main files stay untouched until you merge.",
              children: [
                /* @__PURE__ */ e("input", { type: "checkbox", checked: d, onChange: (n) => A(n.target.checked) }),
                /* @__PURE__ */ e("span", { children: "Isolated copy" })
              ]
            }
          ),
          N.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-pill-btn ${_ ? "is-active" : ""}`,
              onClick: () => c((n) => !n),
              children: "@ Files"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-pill-btn ${s ? "is-active" : ""}`,
              onClick: () => $((n) => !n),
              children: "Model"
            }
          )
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "submit",
            className: "ac-btn ac-btn-primary ac-run-cta",
            disabled: g || !m || !b.trim(),
            children: g ? "Starting…" : "Run Task"
          }
        )
      ] }),
      O && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: O })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-starters", children: [
      /* @__PURE__ */ e("div", { className: "ac-starters-label", children: "Quick starters" }),
      /* @__PURE__ */ e("div", { className: "ac-starter-grid", children: ue.map((n) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-card",
          disabled: t.length === 0,
          onClick: () => R(n.prompt),
          children: [
            /* @__PURE__ */ e("strong", { children: n.title }),
            /* @__PURE__ */ e("span", { children: n.subtitle })
          ]
        },
        n.title
      )) })
    ] })
  ] }) });
}
const fe = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function ge(t) {
  const i = String(t.payload.tool || "action"), r = t.payload.arguments ?? {}, u = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (i === "list_workspace_files") {
      const m = String(r.rel_dir || ".");
      return { title: `Listed files in ${m === "." || !m ? "workspace root" : m}`, badge: "Inspect" };
    }
    return i === "read_workspace_file" ? { title: `Read ${String(r.path || "file")}`, badge: "Read" } : i === "search_workspace_files" ? { title: `Searched for "${String(r.query || "")}"`, badge: "Search" } : i === "write_workspace_file" ? { title: `Write ${String(r.path || "file")}`, badge: "Write" } : i === "edit_workspace_file" ? { title: `Edit ${String(r.path || "file")}`, badge: "Edit" } : { title: `Ran ${i}`, badge: "Tool" };
  }
  return { title: u || `${i} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function ae({ run: t, events: i, checkpoints: r, onRefresh: u, onOpenDiff: m }) {
  const [h, w] = p(""), [v, y] = p(!1), k = Y(null), d = ee(() => {
    let c = -1;
    for (let x = i.length - 1; x >= 0; x--)
      if (i[x].type === "message.completed") {
        c = x;
        break;
      }
    const N = [];
    for (let x = c + 1; x < i.length; x++)
      i[x].type === "message.delta" && N.push(String(i[x].payload.text || ""));
    return N.join("");
  }, [i]);
  J(() => {
    k.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [i.length, d]);
  const A = async (c) => {
    if (c.preventDefault(), !!h.trim()) {
      y(!0);
      try {
        t.status === "running" ? (await D.steer(t.id, h.trim()), P("Steering queued", { description: t.title })) : await D.sendMessage(t.id, h.trim()), w(""), u();
      } catch (N) {
        P("Failed to send", { description: String(N), type: "error" });
      } finally {
        y(!1);
      }
    }
  }, S = async () => {
    y(!0);
    try {
      await D.retryRun(t.id), P("Retrying task", { description: t.title }), u();
    } catch (c) {
      P("Retry failed", { description: String(c), type: "error" });
    } finally {
      y(!1);
    }
  }, L = async () => {
    y(!0);
    try {
      await D.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched task to safe execution mode" }), u();
    } catch (c) {
      P("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      y(!1);
    }
  }, s = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), P("CLI attach command copied", { description: c });
    } catch {
      P("CLI attach command", { description: c });
    }
  }, $ = async () => {
    try {
      await D.interrupt(t.id), u();
    } catch (c) {
      P("Interrupt failed", { description: String(c), type: "error" });
    }
  }, _ = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await D.restoreCheckpoint(t.id, c), P("Checkpoint restored", { description: c }), u();
      } catch (N) {
        P("Restore failed", { description: String(N), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-thread-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-thread-info", title: t.cwd, children: [
        /* @__PURE__ */ a("div", { className: "ac-thread-title-row", children: [
          /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
          /* @__PURE__ */ e("h3", { children: t.title })
        ] }),
        /* @__PURE__ */ a("div", { className: "ac-thread-chips", children: [
          /* @__PURE__ */ e("span", { className: "ac-chip", children: t.workspace_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: t.engine }),
          t.branch && /* @__PURE__ */ e("span", { className: "ac-chip ac-chip-mono", children: t.branch.replace(/^praisonai\//, "") }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: fe[t.mode] ?? t.mode }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-chip", children: "Isolated copy" })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", disabled: v, onClick: () => {
          S();
        }, children: "Retry" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-xs",
            title: "Copy terminal attach command for this task",
            onClick: () => {
              s();
            },
            children: "Copy CLI"
          }
        ),
        m && /* @__PURE__ */ a("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: m, children: [
          "Changes (",
          t.changed_files,
          ")"
        ] }),
        t.status === "running" && /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger ac-btn-xs", onClick: () => {
          $();
        }, children: "Stop" })
      ] })
    ] }),
    r.length > 0 && /* @__PURE__ */ a("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ e("span", { className: "ac-muted", children: "Saved snapshots:" }),
      r.slice(0, 5).map((c) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${c.message || c.id}`,
          onClick: () => {
            _(c.id);
          },
          children: [
            "Undo to ",
            c.id.slice(0, 8)
          ]
        },
        c.id
      ))
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-events", children: [
      i.map((c) => {
        if (c.type === "message.user")
          return /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-user", children: [
            /* @__PURE__ */ e("div", { className: "ac-msg-label", children: "You" }),
            /* @__PURE__ */ e("div", { className: "ac-user-text", children: String(c.payload.text || "") })
          ] }, c.seq);
        if (c.type === "message.completed")
          return /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant", children: [
            /* @__PURE__ */ e("div", { className: "ac-msg-label", children: t.engine }),
            /* @__PURE__ */ e(te, { children: String(c.payload.text || "") })
          ] }, c.seq);
        if (c.type === "step.thinking")
          return /* @__PURE__ */ e("details", { className: "ac-step", children: /* @__PURE__ */ a("summary", { children: [
            /* @__PURE__ */ e("span", { className: "ac-step-badge", children: "Status" }),
            /* @__PURE__ */ e("span", { children: String(c.payload.text || "Working…") })
          ] }) }, c.seq);
        if (c.type === "tool.call" || c.type === "tool.result") {
          const N = ge(c);
          return /* @__PURE__ */ a("details", { className: "ac-step", children: [
            /* @__PURE__ */ a("summary", { children: [
              /* @__PURE__ */ e("span", { className: "ac-step-badge", children: N.badge }),
              /* @__PURE__ */ e("span", { children: N.title })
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
              disabled: v,
              onClick: () => {
                S();
              },
              children: "Retry Task"
            }
          )
        ] }, c.seq) : null;
      }),
      t.status === "running" && !d && /* @__PURE__ */ a("div", { className: "ac-working-pill", role: "status", children: [
        /* @__PURE__ */ e("span", { className: "ac-dot ac-dot-running", "aria-hidden": "true" }),
        /* @__PURE__ */ a("span", { children: [
          t.engine,
          " is working…"
        ] })
      ] }),
      d && /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant ac-msg-streaming", "data-testid": "streaming-message", children: [
        /* @__PURE__ */ a("div", { className: "ac-msg-label", children: [
          t.engine,
          " · responding…"
        ] }),
        /* @__PURE__ */ e(te, { children: d })
      ] }),
      t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
        /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: v,
            onClick: () => {
              L();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { ref: k })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: (c) => {
      A(c);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: t.status === "running" ? "Guide this agent mid-flight…" : "Ask a follow-up or request a change…",
          value: h,
          onChange: (c) => w(c.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: v || !h.trim(), children: t.status === "running" ? "Guide" : "Send" })
    ] })
  ] });
}
function ye({ workspaceId: t, terminalEnabled: i, events: r }) {
  const [u, m] = p(""), [h, w] = p(""), [v, y] = p(!1), k = Y(null), d = Y(null);
  J(() => {
    if (m(""), y(!1), !i || !t) return;
    let s = !1;
    return D.openPtySocket(t).then(($) => {
      if (s) {
        $.close();
        return;
      }
      k.current = $, y(!0), $.addEventListener("message", (_) => {
        m((c) => (c + String(_.data)).slice(-2e4));
      }), $.addEventListener("close", () => y(!1));
    }).catch(() => y(!1)), () => {
      s = !0, k.current?.close(), k.current = null;
    };
  }, [i, t]), J(() => {
    d.current && (d.current.scrollTop = d.current.scrollHeight);
  }, [u]);
  const A = (s) => {
    s.preventDefault(), !(!k.current || !v) && (k.current.send(JSON.stringify({ type: "input", data: `${h}
` })), w(""));
  }, S = () => {
    !k.current || !v || k.current.send(JSON.stringify({ type: "input", data: "" }));
  }, L = r.filter((s) => s.type === "tool.call" || s.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: i ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        i && /* @__PURE__ */ a(Z, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !v,
              title: "Send interrupt (Ctrl+C)",
              onClick: S,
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
        /* @__PURE__ */ e("span", { className: "ac-chip", children: i ? v ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    i ? /* @__PURE__ */ a(Z, { children: [
      /* @__PURE__ */ e("pre", { ref: d, className: "ac-term-output", children: u || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: A, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: h,
            onChange: (s) => w(s.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !v, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: L.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : L.map((s) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      s.type,
      "] ",
      JSON.stringify(s.payload, null, 2)
    ] }, s.seq)) })
  ] });
}
const ve = {
  running: "Running",
  completed: "Done",
  failed: "Failed",
  interrupted: "Stopped"
};
function Ne(t) {
  return t ? t.replace(/^praisonai\//, "") : "";
}
function ke({
  workspaces: t,
  runs: i,
  allowWebAdd: r,
  activeRunId: u,
  splitRunId: m,
  pendingApprovals: h,
  onSelectRun: w,
  onDeleteRun: v,
  onNewRun: y,
  onAddWorkspace: k,
  onRemoveWorkspace: d,
  onOpenInbox: A
}) {
  const [S, L] = p(!1), [s, $] = p(""), [_, c] = p(""), [N, x] = p(""), M = async () => {
    if (s.trim()) {
      x("");
      try {
        await k(s.trim()), $(""), L(!1);
      } catch (b) {
        x(b instanceof Error ? b.message : String(b));
      }
    }
  }, C = _.trim().toLowerCase();
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and tasks", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-head", children: [
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-primary ac-btn-sm ac-flex-1",
          onClick: () => y(t[0]?.id),
          disabled: t.length === 0,
          children: "+ New Task"
        }
      ),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-btn ac-btn-sm ${h > 0 ? "ac-btn-attention" : ""}`,
          onClick: A,
          "aria-label": "Agent Inbox",
          children: [
            "Inbox",
            h > 0 ? ` (${h})` : ""
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-sidebar-tools", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "search",
          className: "ac-input ac-input-sm",
          placeholder: "Filter tasks…",
          value: _,
          onChange: (b) => c(b.target.value),
          "aria-label": "Filter tasks"
        }
      ),
      r && !S && /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs ac-w-full",
          onClick: () => L(!0),
          children: "+ Add Folder"
        }
      ),
      r && S && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: s,
            autoFocus: !0,
            onChange: (b) => $(b.target.value),
            onKeyDown: (b) => {
              b.key === "Enter" && M(), b.key === "Escape" && L(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            M();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => L(!1), children: "Cancel" })
        ] }),
        N && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: N })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty", children: [
        "No folders added yet. Click ",
        /* @__PURE__ */ e("strong", { children: "+ Add Folder" }),
        " above or run ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        "."
      ] }),
      t.map((b) => {
        const R = i.filter(
          (g) => g.workspace_id === b.id && (!C || g.title.toLowerCase().includes(C) || g.branch.toLowerCase().includes(C))
        );
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a("div", { className: "ac-ws-title", title: b.path, children: [
              /* @__PURE__ */ e("span", { className: "ac-ws-name", children: b.name }),
              b.branch && /* @__PURE__ */ e("span", { className: "ac-chip", children: b.branch })
            ] }),
            /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn",
                  "aria-label": `New task in ${b.name}`,
                  title: `New task in ${b.name}`,
                  onClick: () => y(b.id),
                  children: "+"
                }
              ),
              r && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-icon-btn",
                  "aria-label": `Remove workspace ${b.name}`,
                  title: `Remove ${b.name}`,
                  onClick: () => {
                    d(b.id);
                  },
                  children: "×"
                }
              )
            ] })
          ] }),
          R.length === 0 ? /* @__PURE__ */ e("p", { className: "ac-muted ac-ws-empty", children: C ? "No matching tasks" : "No tasks yet" }) : /* @__PURE__ */ e("ul", { className: "ac-run-list", children: R.map((g) => {
            const U = g.id === u, O = g.id === m, E = Ne(g.branch);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${U ? "is-active" : ""} ${O ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (o) => w(g.id, o.metaKey || o.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${g.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: g.title }),
                      /* @__PURE__ */ e("span", { className: `ac-status-pill is-${g.status}`, children: ve[g.status] ?? g.status })
                    ] }),
                    /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { className: "ac-meta-tag", children: g.engine }),
                      E && /* @__PURE__ */ e("span", { className: "ac-meta-branch", title: g.branch, children: E }),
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
                u && u !== g.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn",
                    "aria-label": `Compare ${g.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => w(g.id, !0),
                    children: "◫"
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn",
                    "aria-label": `Delete task ${g.title}`,
                    title: "Delete task",
                    onClick: () => {
                      v(g.id);
                    },
                    children: "×"
                  }
                )
              ] })
            ] }, g.id);
          }) })
        ] }, b.id);
      })
    ] })
  ] });
}
const Ce = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function we(t) {
  if (!t) return [];
  const i = [];
  let r = 0, u = 0, m = !1;
  for (const h of t.split(`
`)) {
    const w = Ce.exec(h);
    if (w) {
      r = Number(w[1]), u = Number(w[2]), m = !0, i.push({ kind: "hunk", oldLine: null, newLine: null, text: h });
      continue;
    }
    m && (h.startsWith("+") ? i.push({ kind: "add", oldLine: null, newLine: u++, text: h.slice(1) }) : h.startsWith("-") ? i.push({ kind: "del", oldLine: r++, newLine: null, text: h.slice(1) }) : h.startsWith(" ") && i.push({ kind: "context", oldLine: r++, newLine: u++, text: h.slice(1) }));
  }
  return i;
}
function Se(t) {
  const i = [];
  let r = 0;
  for (; r < t.length; ) {
    const u = t[r];
    if (u.kind === "hunk" || u.kind === "context") {
      i.push({ left: u, right: u }), r++;
      continue;
    }
    const m = [], h = [];
    for (; r < t.length && t[r].kind === "del"; ) m.push(t[r++]);
    for (; r < t.length && t[r].kind === "add"; ) h.push(t[r++]);
    const w = Math.max(m.length, h.length);
    for (let v = 0; v < w; v++)
      i.push({ left: m[v] ?? null, right: h[v] ?? null });
  }
  return i;
}
function $e({ run: t, diff: i, onRefresh: r, onCommentsSent: u }) {
  const [m, h] = p(""), [w, v] = p("unified"), [y, k] = p([]), [d, A] = p(null), [S, L] = p(""), [s, $] = p(""), [_, c] = p(""), [N, x] = p(null), [M, C] = p(!1), b = i?.files ?? [];
  J(() => {
    b.length > 0 && !b.some((n) => n.path === m) && h(b[0].path);
  }, [b, m]);
  const R = b.find((n) => n.path === m) ?? b[0] ?? null, g = ee(() => we(R?.patch ?? ""), [R?.patch]), U = ee(() => Se(g), [g]), O = () => {
    !d || !S.trim() || (k((n) => [
      ...n,
      {
        id: `${d.path}:${d.side}:${d.line}:${Date.now()}`,
        path: d.path,
        line: d.line,
        side: d.side,
        body: S.trim()
      }
    ]), L(""), A(null));
  }, E = async () => {
    if (!(y.length === 0 && !s.trim())) {
      C(!0);
      try {
        await D.sendMessage(t.id, s.trim(), y), k([]), $(""), P("Review feedback sent", { description: `Sent to ${t.title}` }), u();
      } catch (n) {
        P("Failed to send feedback", { description: String(n), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, o = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), E());
  }, q = async () => {
    if (_.trim()) {
      C(!0);
      try {
        const n = await D.commit(t.id, _.trim());
        c(""), P("Committed changes", { description: `Commit ${n.sha}` }), r();
      } catch (n) {
        P("Commit failed", { description: String(n), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, B = async () => {
    C(!0);
    try {
      const n = await D.mergeWorktree(t.id);
      P("Worktree merged", { description: `Merged ${n.branch}` }), r();
    } catch (n) {
      P("Merge failed", { description: String(n), type: "error" });
    } finally {
      C(!1);
    }
  }, j = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      C(!0);
      try {
        await D.discardWorktree(t.id), P("Worktree discarded", { description: t.branch }), r();
      } catch (n) {
        P("Discard failed", { description: String(n), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, z = async () => {
    C(!0);
    try {
      const n = await D.openshipReview(t.id);
      x({ kind: "Self-Review", data: n }), P("OpenShip Self-Review", {
        description: n.available ? `Branch ${String(n.branch || t.branch)} checked` : String(n.error || "Unavailable")
      });
    } catch (n) {
      P("OpenShip Review failed", { description: String(n), type: "error" });
    } finally {
      C(!1);
    }
  }, H = async () => {
    C(!0);
    try {
      const n = await D.openshipDraftPr(t.id, t.title);
      x({ kind: "Draft PR", data: n }), P("OpenShip Draft PR", {
        description: String(n.url || n.error || n.result || "Draft PR requested")
      });
    } catch (n) {
      P("Draft PR failed", { description: String(n), type: "error" });
    } finally {
      C(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          b.length,
          ")"
        ] }),
        i && /* @__PURE__ */ a("span", { className: "ac-stat", children: [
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
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${w === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => v("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${w === "split" ? "ac-btn-active" : ""}`,
            onClick: () => v("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
      ] })
    ] }),
    b.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: "ac-diff-layout", children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: b.map((n) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${R?.path === n.path ? "is-selected" : ""}`,
          onClick: () => h(n.path),
          children: [
            /* @__PURE__ */ e("span", { className: "ac-file-path", children: n.path }),
            /* @__PURE__ */ a("span", { className: "ac-file-counts", children: [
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
          ]
        }
      ) }, n.path)) }),
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": R?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: R?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        w === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: g.map((n, l) => {
          const T = n.newLine ?? n.oldLine, K = n.kind === "del" ? "old" : "new", G = y.filter(
            (W) => W.path === R?.path && W.line === T && W.side === K
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${n.kind}`,
                onClick: () => {
                  n.kind !== "hunk" && R && T && A({ path: R.path, line: T, side: K });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.text })
                ]
              }
            ),
            G.map((W) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: W.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => k((f) => f.filter((Q) => Q.id !== W.id)),
                  children: "Remove"
                }
              )
            ] }, W.id)),
            d && R && d.path === R.path && d.line === T && d.side === K && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${R.path}:${T}...`,
                  value: S,
                  autoFocus: !0,
                  onChange: (W) => L(W.target.value),
                  onKeyDown: (W) => {
                    W.key === "Enter" ? (W.preventDefault(), O()) : W.key === "Escape" && A(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: O, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Cancel" })
            ] })
          ] }, l);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: U.map((n, l) => {
          const T = n.left?.oldLine ?? null, K = n.right?.newLine ?? null, G = y.filter(
            (f) => f.path === R?.path && (f.side === "old" && T !== null && f.line === T || f.side === "new" && K !== null && f.line === K)
          ), W = !!(d && R && d.path === R.path) && (d?.side === "old" && T !== null && d.line === T || d?.side === "new" && K !== null && d.line === K);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${n.left?.kind ?? "empty"}`,
                  onClick: () => {
                    n.left && n.left.kind !== "hunk" && R && n.left.oldLine && A({ path: R.path, line: n.left.oldLine, side: "old" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: n.left?.oldLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.left?.text ?? "" })
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${n.right?.kind ?? "empty"}`,
                  onClick: () => {
                    n.right && n.right.kind !== "hunk" && R && n.right.newLine && A({ path: R.path, line: n.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: n.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            G.map((f) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                f.side,
                ":",
                f.line,
                "] ",
                f.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => k((Q) => Q.filter((ce) => ce.id !== f.id)),
                  children: "Remove"
                }
              )
            ] }, f.id)),
            W && d && R && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${R.path}:${d.line} (${d.side})...`,
                  value: S,
                  autoFocus: !0,
                  onChange: (f) => L(f.target.value),
                  onKeyDown: (f) => {
                    f.key === "Enter" ? (f.preventDefault(), O()) : f.key === "Escape" && A(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: O, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Cancel" })
            ] })
          ] }, l);
        }) })
      ] })
    ] }),
    N && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          N.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => x(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(N.data, null, 2) })
    ] }),
    (y.length > 0 || b.length > 0) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
        /* @__PURE__ */ e(
          "textarea",
          {
            className: "ac-textarea",
            rows: 2,
            placeholder: y.length > 0 ? `${y.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
            value: s,
            onChange: (n) => $(n.target.value),
            onKeyDown: o
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: M || y.length === 0 && !s.trim(),
            onClick: () => {
              E();
            },
            children: [
              "Send Review (",
              y.length,
              ")"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Commit message...",
            value: _,
            onChange: (n) => c(n.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M || !_.trim(), onClick: () => {
          q();
        }, children: "Commit" }),
        t.is_worktree && /* @__PURE__ */ a(Z, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
            B();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: M, onClick: () => {
            j();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          z();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          H();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ne(t) {
  const [i, r] = p(null), [u, m] = p([]), [h, w] = p(null), [v, y] = p([]), k = de(async () => {
    if (t)
      try {
        const [d, A, S] = await Promise.all([
          D.getRun(t),
          D.diff(t),
          D.checkpoints(t)
        ]);
        r(d.run), m(d.events), w(A), y(S.checkpoints);
      } catch {
      }
  }, [t]);
  return J(() => {
    if (!t) {
      r(null), m([]), w(null), y([]);
      return;
    }
    k();
    let d = !1, A = null;
    return D.openRunSocket(t, 0).then((S) => {
      if (d) {
        S.close();
        return;
      }
      A = S, S.addEventListener("message", (L) => {
        try {
          const s = JSON.parse(String(L.data));
          m(($) => $.some((_) => _.seq === s.seq) ? $ : [...$, s]), (s.type === "run.completed" || s.type === "run.failed" || s.type === "run.interrupted" || s.type === "run.retried" || s.type === "diff.updated") && k();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      d = !0, A?.close();
    };
  }, [k, t]), { run: i, events: u, diff: h, checkpoints: v, refresh: k };
}
function xe() {
  const t = V("code:workspaces", (l) => D.workspaces(l), { intervalMs: 15e3 }), i = V("code:runs", (l) => D.runs(void 0, l), { intervalMs: 5e3 }), r = V("code:engines", (l) => D.engines(l), { intervalMs: 6e4 }), u = V("code:health", (l) => D.health(l), { intervalMs: 15e3 }), m = V("code:approvals", (l) => D.approvals(void 0, l), { intervalMs: 5e3 }), h = t.data?.workspaces ?? [], w = t.data?.allow_web_add ?? !1, v = i.data?.runs ?? [], y = r.data?.engines ?? [], k = m.data?.approvals ?? [], d = k.filter((l) => l.status === "pending").length + v.filter((l) => l.mode === "plan" && l.status === "completed" || l.status === "failed").length, A = u.data?.terminal_enabled ?? !1, [S, L] = p(""), [s, $] = p(""), [_, c] = p(""), [N, x] = p("diff"), [M, C] = p("thread"), [b, R] = p(null), [g, U] = p(!0), O = Y({
    workspaces: t.refresh,
    runs: i.refresh,
    approvals: m.refresh
  });
  O.current = {
    workspaces: t.refresh,
    runs: i.refresh,
    approvals: m.refresh
  }, J(() => {
    let l = !1, T = null;
    return D.openGlobalSocket().then((K) => {
      if (l) {
        K.close();
        return;
      }
      T = K, K.addEventListener("message", (G) => {
        try {
          const W = JSON.parse(String(G.data));
          if (W.type === "approval.requested") {
            const f = String(W.payload.tool_name || "tool");
            P("Approval required", { description: `${f} requested in task ${W.run_id}` }), le.push({
              title: `Approval needed: ${f}`,
              type: "warning",
              category: "code-approval"
            }), O.current.approvals();
          } else if (W.type === "approval.resolved")
            O.current.approvals();
          else if (W.type === "ui.control") {
            const f = W.payload;
            if (typeof f.run_id == "string" && f.run_id && (L(f.run_id), C("thread")), f.clear_split === !0 ? c("") : typeof f.split_run_id == "string" && f.split_run_id && c(f.split_run_id), (f.tab === "diff" || f.tab === "inbox" || f.tab === "terminal") && (x(f.tab), U(!0), (f.tab === "diff" || f.tab === "inbox") && C(f.tab)), f.open_new_run === !0) {
              const Q = typeof f.workspace_id == "string" && f.workspace_id ? f.workspace_id : "";
              L(""), Q && $(Q), C("thread");
            }
            (f.refresh === !0 || f.run_id || f.split_run_id) && (O.current.workspaces(), O.current.runs(), O.current.approvals());
          } else (W.type.startsWith("run.") || W.type === "diff.updated") && O.current.runs();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      l = !0, T?.close();
    };
  }, []), J(() => {
    const l = () => {
      L(""), c(""), C("thread");
    }, T = () => {
      x("inbox"), U(!0), C("inbox");
    };
    return window.addEventListener("aiui-code:new-run", l), window.addEventListener("aiui-code:open-inbox", T), () => {
      window.removeEventListener("aiui-code:new-run", l), window.removeEventListener("aiui-code:open-inbox", T);
    };
  }, []);
  const E = ne(S), o = ne(_), q = (l, T) => {
    T && S && l !== S ? c((K) => K === l ? "" : l) : (L(l), _ === l && c("")), C("thread");
  }, B = async (l) => {
    await D.deleteRun(l), S === l && L(""), _ === l && c(""), await i.refresh();
  }, j = async (l) => {
    const T = await D.createRun(l);
    await i.refresh(), L(T.id), C("thread");
  }, z = async (l) => {
    await D.addWorkspace(l), await t.refresh();
  }, H = async (l) => {
    await D.removeWorkspace(l), await t.refresh();
  }, n = (l) => {
    L(""), c(""), l && $(l), C("thread");
  };
  return /* @__PURE__ */ a(
    "div",
    {
      className: `ac-shell ac-mobile-${M} ${g ? "" : "ac-inspector-collapsed"}`,
      "data-testid": "aiui-code-workspace",
      children: [
        /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((l) => /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-mobile-tab ${M === l ? "is-active" : ""}`,
            onClick: () => {
              C(l), (l === "diff" || l === "inbox") && (x(l), U(!0));
            },
            children: l === "runs" ? "Tasks" : l === "thread" ? "Chat" : l === "inbox" && d > 0 ? `Inbox (${d})` : l[0].toUpperCase() + l.slice(1)
          },
          l
        )) }),
        /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
          ke,
          {
            workspaces: h,
            runs: v,
            allowWebAdd: w,
            activeRunId: S,
            splitRunId: _,
            pendingApprovals: d,
            onSelectRun: q,
            onDeleteRun: B,
            onNewRun: n,
            onAddWorkspace: z,
            onRemoveWorkspace: H,
            onOpenInbox: () => {
              x("inbox"), U(!0), C("inbox");
            }
          }
        ) }),
        /* @__PURE__ */ a("main", { className: `ac-col-main ${_ ? "is-split" : ""}`, children: [
          E.run ? /* @__PURE__ */ e(
            ae,
            {
              run: E.run,
              events: E.events,
              checkpoints: E.checkpoints,
              onRefresh: () => {
                E.refresh(), i.refresh();
              },
              onOpenDiff: () => {
                x("diff"), U(!0), C("diff");
              }
            }
          ) : /* @__PURE__ */ e(
            be,
            {
              workspaces: h,
              engines: y,
              defaultWorkspaceId: s || h[0]?.id,
              onCreate: j
            }
          ),
          _ && o.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
            /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
              /* @__PURE__ */ a("span", { children: [
                "Comparing: ",
                o.run.title
              ] }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => c(""), children: "Close split" })
            ] }),
            /* @__PURE__ */ e(
              ae,
              {
                run: o.run,
                events: o.events,
                checkpoints: o.checkpoints,
                onRefresh: () => {
                  o.refresh(), i.refresh();
                }
              }
            )
          ] })
        ] }),
        g ? /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Changes, Inbox, and Terminal", children: [
          /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
            /* @__PURE__ */ a("div", { className: "ac-tab-group", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": N === "diff",
                  className: `ac-tab ${N === "diff" ? "is-active" : ""}`,
                  onClick: () => x("diff"),
                  children: [
                    "Changes",
                    E.run ? ` (${E.run.changed_files})` : ""
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": N === "inbox",
                  className: `ac-tab ${N === "inbox" ? "is-active" : ""}`,
                  onClick: () => x("inbox"),
                  children: [
                    "Inbox",
                    d > 0 ? ` (${d})` : ""
                  ]
                }
              ),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": N === "terminal",
                  className: `ac-tab ${N === "terminal" ? "is-active" : ""}`,
                  onClick: () => x("terminal"),
                  children: "Terminal"
                }
              )
            ] }),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-icon-btn",
                "aria-label": "Hide right panel",
                title: "Hide inspector panel",
                onClick: () => U(!1),
                children: "›"
              }
            )
          ] }),
          /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
            N === "diff" && E.run && /* @__PURE__ */ e(
              $e,
              {
                run: E.run,
                diff: E.diff,
                onRefresh: () => {
                  E.refresh();
                },
                onCommentsSent: () => {
                  E.refresh(), i.refresh();
                }
              }
            ),
            N === "diff" && !E.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
              /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
              /* @__PURE__ */ e("p", { children: "Start or select a task to inspect line-by-line diffs, add inline review comments, commit, or merge safely." })
            ] }),
            N === "inbox" && /* @__PURE__ */ e(
              he,
              {
                approvals: k,
                runs: v,
                onRefresh: () => {
                  m.refresh(), i.refresh(), E.refresh();
                },
                onSelectRun: (l) => q(l, !1)
              }
            ),
            N === "terminal" && /* @__PURE__ */ e(
              ye,
              {
                workspaceId: E.run?.workspace_id ?? h[0]?.id ?? "",
                terminalEnabled: A,
                events: E.events
              }
            )
          ] })
        ] }) : /* @__PURE__ */ e("div", { className: "ac-inspector-rail", children: /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-icon-btn",
            "aria-label": "Show right panel",
            title: "Show Changes / Inbox / Terminal",
            onClick: () => U(!0),
            children: "‹"
          }
        ) }),
        b !== null && /* @__PURE__ */ e(
          me,
          {
            workspaces: h,
            engines: y,
            defaultWorkspaceId: b || h[0]?.id,
            onClose: () => R(null),
            onCreate: j
          }
        )
      ]
    }
  );
}
const ie = "aiui-code-plugin-styles";
function Re() {
  if (typeof document > "u" || document.getElementById(ie)) return;
  const t = document.createElement("link");
  t.id = ie, t.rel = "stylesheet", t.href = "/_plugins/code/code.css", document.head.appendChild(t);
}
Re();
re(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  pe
);
oe("code", xe);
se({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
se({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  xe as default
};
