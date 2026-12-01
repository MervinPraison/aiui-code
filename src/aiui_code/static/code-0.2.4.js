import { openWebSocket as te, fetchJson as W, notify as E, Markdown as ie, useLiveData as Y, notifications as oe, registerLayout as de, registerPage as pe, registerCommand as re } from "@aiui/sdk";
import { jsxs as a, jsx as e, Fragment as X } from "react/jsx-runtime";
import { useState as p, useEffect as j, useRef as ee, useMemo as ae, useCallback as he } from "react";
function Z() {
  if (typeof document > "u") return !0;
  const t = document.documentElement;
  return t.classList.contains("dark") ? !0 : t.classList.contains("light") ? !1 : t.dataset.theme !== "light";
}
function me({ Outlet: t, chrome: i }) {
  const [l, h] = p(Z);
  return j(() => {
    h(Z());
    const m = new MutationObserver(() => h(Z()));
    return m.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme"] }), () => m.disconnect();
  }, []), /* @__PURE__ */ a("div", { className: "ac-frame", "data-testid": "aiui-code-layout", children: [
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
            onClick: () => {
              i.toggleColorMode(), h(Z());
            },
            "aria-pressed": l,
            "aria-label": l ? "Switch to light theme" : "Switch to dark theme",
            title: l ? "Current theme: Dark — click to switch to Light" : "Current theme: Light — click to switch to Dark",
            children: l ? "Dark" : "Light"
          }
        ),
        /* @__PURE__ */ e(i.Slot, { name: "header:right", className: "ac-topbar-slot" })
      ] })
    ] }),
    /* @__PURE__ */ e("main", { id: i.mainId, className: "ac-frame-body", children: /* @__PURE__ */ e(t, { className: "ac-frame-outlet" }) })
  ] });
}
const P = "/api/plugins/code", D = {
  health: (t) => W(`${P}/health`, { signal: t }),
  engines: (t) => W(`${P}/engines`, { signal: t }),
  workspaces: (t) => W(`${P}/workspaces`, { signal: t }),
  addWorkspace: (t, i) => W(`${P}/workspaces`, {
    method: "POST",
    body: { path: t, name: i }
  }),
  removeWorkspace: (t) => W(`${P}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, i = ".", l) => W(
    `${P}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(i)}`,
    { signal: l }
  ),
  runs: (t, i) => {
    const l = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return W(`${P}/runs${l}`, { signal: i });
  },
  getRun: (t, i) => W(`${P}/runs/${encodeURIComponent(t)}`, { signal: i }),
  deleteRun: (t) => W(`${P}/runs/${encodeURIComponent(t)}`, { method: "DELETE" }),
  retryRun: (t) => W(`${P}/runs/${encodeURIComponent(t)}/retry`, { method: "POST", body: {} }),
  createRun: (t) => W(`${P}/runs`, { method: "POST", body: t }),
  sendMessage: (t, i, l = [], h) => W(`${P}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: h ? { text: i, line_comments: l, mode: h } : { text: i, line_comments: l }
  }),
  steer: (t, i) => W(`${P}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: i }
  }),
  interrupt: (t) => W(`${P}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, i) => W(`${P}/runs/${encodeURIComponent(t)}/diff`, { signal: i }),
  commit: (t, i) => W(`${P}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: i }
  }),
  mergeWorktree: (t) => W(
    `${P}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => W(
    `${P}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => W(`${P}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, i, l = "") => W(`${P}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: i, body: l }
  }),
  checkpoints: (t, i) => W(`${P}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: i }),
  restoreCheckpoint: (t, i) => W(
    `${P}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(i)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, i) => {
    const l = t ? `?status=${encodeURIComponent(t)}` : "";
    return W(`${P}/approvals${l}`, { signal: i });
  },
  resolveApproval: (t, i, l = "once", h = "") => W(`${P}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: i, scope: l, feedback: h }
  }),
  openRunSocket: (t, i = 0) => te(`${P}/ws/runs/${encodeURIComponent(t)}?after_seq=${i}`),
  openGlobalSocket: () => te(`${P}/ws/events`),
  openPtySocket: (t) => te(`${P}/ws/pty/${encodeURIComponent(t)}`)
};
function ue({ approvals: t, runs: i, onRefresh: l, onSelectRun: h }) {
  const [m, u] = p({}), [C, N] = p(""), y = t.filter((s) => s.status === "pending"), w = i.filter((s) => s.mode === "plan" && s.status === "completed"), d = i.filter((s) => s.status === "failed"), L = y.length + w.length + d.length, k = async (s, R, v = "once") => {
    N(s);
    try {
      await D.resolveApproval(s, R, v, m[s] || ""), E(R ? "Action approved" : "Action denied", {
        description: v === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), l();
    } catch (c) {
      E("Approval update failed", { description: String(c), type: "error" });
    } finally {
      N("");
    }
  }, _ = async (s) => {
    N(s);
    try {
      await D.sendMessage(s, "Plan approved — implement the approved plan now.", [], "safe"), E("Plan approved", { description: "Switched run to safe execution mode" }), l(), h(s);
    } catch (R) {
      E("Failed to start plan execution", { description: String(R), type: "error" });
    } finally {
      N("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        L,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: l, children: "Refresh" })
    ] }),
    t.length === 0 && w.length === 0 && d.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      w.map((s) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          s.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(s.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: C === s.id,
            onClick: () => {
              _(s.id);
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
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(s.id), children: "Inspect run" })
        ] }),
        s.error && /* @__PURE__ */ e("p", { className: "ac-error", children: s.error })
      ] }, `failed-${s.id}`)),
      t.map((s) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${s.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: s.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(s.run_id), children: "Open run" })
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
              onChange: (R) => u((v) => ({ ...v, [s.id]: R.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: C === s.id,
                onClick: () => {
                  k(s.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            s.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: C === s.id,
                onClick: () => {
                  k(s.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: C === s.id,
                onClick: () => {
                  k(s.id, !1, "once");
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
function be({
  workspaces: t,
  engines: i,
  defaultWorkspaceId: l,
  onClose: h,
  onCreate: m
}) {
  const [u, C] = p(l || t[0]?.id || ""), [N, y] = p(i.find((o) => o.available)?.id || "praisonai"), [w, d] = p(""), [L, k] = p("safe"), [_, s] = p(!0), [R, v] = p(""), [c, f] = p([]), [x, M] = p(""), [S, b] = p(!1), [$, g] = p("");
  j(() => {
    if (!u) {
      f([]);
      return;
    }
    const o = new AbortController();
    return D.workspaceFiles(u, ".", o.signal).then((U) => f(U.files.slice(0, 60))).catch(() => f([])), () => o.abort();
  }, [u]);
  const q = x.trim() ? c.filter((o) => o.path.toLowerCase().includes(x.trim().toLowerCase())).slice(0, 8) : c.slice(0, 8), B = (o) => {
    const U = `@${o}`;
    v((H) => H.includes(U) ? H : H ? `${H}
${U} ` : `${U} `);
  }, A = async (o) => {
    if (o.preventDefault(), !(!u || !R.trim())) {
      b(!0), g("");
      try {
        await m({ workspace_id: u, prompt: R.trim(), engine: N, model: w.trim(), mode: L, worktree: _ }), h();
      } catch (U) {
        g(U instanceof Error ? U.message : String(U));
      } finally {
        b(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (o) => {
    A(o);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: h, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: u, onChange: (o) => C(o.target.value), children: t.map((o) => /* @__PURE__ */ a("option", { value: o.id, children: [
        o.name,
        " (",
        o.path,
        ")"
      ] }, o.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: N, onChange: (o) => y(o.target.value), children: i.map((o) => /* @__PURE__ */ a("option", { value: o.id, children: [
          o.label,
          " ",
          o.available ? "" : "(not installed)"
        ] }, o.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: L, onChange: (o) => k(o.target.value), children: [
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
          value: w,
          onChange: (o) => d(o.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: _, onChange: (o) => s(o.target.checked) }),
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
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: q.map((o) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => B(o.path),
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
          value: R,
          onChange: (o) => v(o.target.value)
        }
      )
    ] }),
    $ && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: $ }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: h, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: S || !R.trim(), children: S ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
const fe = [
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
function ge({
  workspaces: t,
  engines: i,
  defaultWorkspaceId: l,
  onCreate: h
}) {
  const [m, u] = p(l || t[0]?.id || ""), [C, N] = p(i.find((n) => n.available)?.id || "praisonai"), [y, w] = p("safe"), [d, L] = p(!0), [k, _] = p(""), [s, R] = p(!1), [v, c] = p(!1), [f, x] = p([]), [M, S] = p(""), [b, $] = p(""), [g, q] = p(!1), [B, A] = p("");
  j(() => {
    l && u(l);
  }, [l]), j(() => {
    !m && t.length > 0 && u(t[0].id);
  }, [m, t]), j(() => {
    if (!m) {
      x([]);
      return;
    }
    const n = new AbortController();
    return D.workspaceFiles(m, ".", n.signal).then((r) => x(r.files.slice(0, 60))).catch(() => x([])), () => n.abort();
  }, [m]);
  const o = M.trim() ? f.filter((n) => n.path.toLowerCase().includes(M.trim().toLowerCase())).slice(0, 10) : f.slice(0, 10), U = (n) => {
    const r = `@${n}`;
    $((O) => O.includes(r) ? O : O ? `${O}
${r} ` : `${r} `);
  }, H = async () => {
    if (!(!m || !b.trim() || g)) {
      q(!0), A("");
      try {
        await h({
          workspace_id: m,
          prompt: b.trim(),
          engine: C,
          model: k.trim(),
          mode: y,
          worktree: d
        }), $("");
      } catch (n) {
        A(n instanceof Error ? n.message : String(n));
      } finally {
        q(!1);
      }
    }
  }, z = (n) => {
    n.preventDefault(), H();
  }, V = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), H());
  }, G = t.find((n) => n.id === m);
  return /* @__PURE__ */ e("div", { className: "ac-welcome", "data-testid": "new-task-composer", children: /* @__PURE__ */ a("div", { className: "ac-welcome-inner", children: [
    /* @__PURE__ */ a("div", { className: "ac-welcome-head", children: [
      /* @__PURE__ */ e("h1", { children: "What would you like to work on?" }),
      /* @__PURE__ */ e("p", { className: "ac-welcome-sub", children: "Describe your task in plain English. Changes run in a safe copy by default so your main files stay protected." })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-prompt-card", onSubmit: z, children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          className: "ac-prompt-textarea",
          rows: 4,
          placeholder: G ? `Ask the agent to inspect, fix, or build in ${G.name}… (⌘+Enter to run)` : "Add a workspace folder on the left to get started…",
          value: b,
          onChange: (n) => $(n.target.value),
          onKeyDown: V,
          disabled: t.length === 0
        }
      ),
      v && f.length > 0 && /* @__PURE__ */ a("div", { className: "ac-attach-tray", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "Filter files to reference with @…",
            value: M,
            onChange: (n) => S(n.target.value)
          }
        ),
        /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: o.map((n) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-pill-btn",
            onClick: () => U(n.path),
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
            value: k,
            onChange: (n) => _(n.target.value)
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
              onChange: (n) => u(n.target.value),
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
              value: C,
              onChange: (n) => N(n.target.value),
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
              onChange: (n) => w(n.target.value),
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
                /* @__PURE__ */ e("input", { type: "checkbox", checked: d, onChange: (n) => L(n.target.checked) }),
                /* @__PURE__ */ e("span", { children: "Isolated copy" })
              ]
            }
          ),
          f.length > 0 && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-pill-btn ${v ? "is-active" : ""}`,
              onClick: () => c((n) => !n),
              children: "@ Files"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: `ac-pill-btn ${s ? "is-active" : ""}`,
              onClick: () => R((n) => !n),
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
      B && /* @__PURE__ */ e("p", { className: "ac-error ac-prompt-err", role: "alert", children: B })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-starters", children: [
      /* @__PURE__ */ e("div", { className: "ac-starters-label", children: "Quick starters" }),
      /* @__PURE__ */ e("div", { className: "ac-starter-grid", children: fe.map((n) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-starter-card",
          disabled: t.length === 0,
          onClick: () => $(n.prompt),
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
const ye = {
  safe: "Ask before edits",
  plan: "Plan only",
  auto: "Auto-apply"
};
function ve(t) {
  const i = String(t.payload.tool || "action"), l = t.payload.arguments ?? {}, h = String(t.payload.output || "");
  if (t.type === "tool.call") {
    if (i === "list_workspace_files") {
      const m = String(l.rel_dir || ".");
      return { title: `Listed files in ${m === "." || !m ? "workspace root" : m}`, badge: "Inspect" };
    }
    return i === "read_workspace_file" ? { title: `Read ${String(l.path || "file")}`, badge: "Read" } : i === "search_workspace_files" ? { title: `Searched for "${String(l.query || "")}"`, badge: "Search" } : i === "write_workspace_file" ? { title: `Write ${String(l.path || "file")}`, badge: "Write" } : i === "edit_workspace_file" ? { title: `Edit ${String(l.path || "file")}`, badge: "Edit" } : { title: `Ran ${i}`, badge: "Tool" };
  }
  return { title: h || `${i} completed`, badge: t.payload.approved === !1 ? "Denied" : "Done" };
}
function se({ run: t, events: i, checkpoints: l, onRefresh: h, onOpenDiff: m }) {
  const [u, C] = p(""), [N, y] = p(!1), w = ee(null), d = ae(() => {
    let c = -1;
    for (let x = i.length - 1; x >= 0; x--)
      if (i[x].type === "message.completed") {
        c = x;
        break;
      }
    const f = [];
    for (let x = c + 1; x < i.length; x++)
      i[x].type === "message.delta" && f.push(String(i[x].payload.text || ""));
    return f.join("");
  }, [i]);
  j(() => {
    w.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [i.length, d]);
  const L = async (c) => {
    if (c.preventDefault(), !!u.trim()) {
      y(!0);
      try {
        t.status === "running" ? (await D.steer(t.id, u.trim()), E("Steering queued", { description: t.title })) : await D.sendMessage(t.id, u.trim()), C(""), h();
      } catch (f) {
        E("Failed to send", { description: String(f), type: "error" });
      } finally {
        y(!1);
      }
    }
  }, k = async () => {
    y(!0);
    try {
      await D.retryRun(t.id), E("Retrying task", { description: t.title }), h();
    } catch (c) {
      E("Retry failed", { description: String(c), type: "error" });
    } finally {
      y(!1);
    }
  }, _ = async () => {
    y(!0);
    try {
      await D.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), E("Plan approved", { description: "Switched task to safe execution mode" }), h();
    } catch (c) {
      E("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      y(!1);
    }
  }, s = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), E("CLI attach command copied", { description: c });
    } catch {
      E("CLI attach command", { description: c });
    }
  }, R = async () => {
    try {
      await D.interrupt(t.id), h();
    } catch (c) {
      E("Interrupt failed", { description: String(c), type: "error" });
    }
  }, v = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await D.restoreCheckpoint(t.id, c), E("Checkpoint restored", { description: c }), h();
      } catch (f) {
        E("Restore failed", { description: String(f), type: "error" });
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
          /* @__PURE__ */ e("span", { className: "ac-chip", children: ye[t.mode] ?? t.mode }),
          t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-chip", children: "Isolated copy" })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        (t.status === "failed" || t.status === "interrupted") && /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", disabled: N, onClick: () => {
          k();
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
          R();
        }, children: "Stop" })
      ] })
    ] }),
    l.length > 0 && /* @__PURE__ */ a("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ e("span", { className: "ac-muted", children: "Saved snapshots:" }),
      l.slice(0, 5).map((c) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${c.message || c.id}`,
          onClick: () => {
            v(c.id);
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
            /* @__PURE__ */ e(ie, { children: String(c.payload.text || "") })
          ] }, c.seq);
        if (c.type === "step.thinking")
          return /* @__PURE__ */ e("details", { className: "ac-step", children: /* @__PURE__ */ a("summary", { children: [
            /* @__PURE__ */ e("span", { className: "ac-step-badge", children: "Status" }),
            /* @__PURE__ */ e("span", { children: String(c.payload.text || "Working…") })
          ] }) }, c.seq);
        if (c.type === "tool.call" || c.type === "tool.result") {
          const f = ve(c);
          return /* @__PURE__ */ a("details", { className: "ac-step", children: [
            /* @__PURE__ */ a("summary", { children: [
              /* @__PURE__ */ e("span", { className: "ac-step-badge", children: f.badge }),
              /* @__PURE__ */ e("span", { children: f.title })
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
              disabled: N,
              onClick: () => {
                k();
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
        /* @__PURE__ */ e(ie, { children: d })
      ] }),
      t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
        /* @__PURE__ */ e("span", { children: "Plan is ready for your approval." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: N,
            onClick: () => {
              _();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { ref: w })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: (c) => {
      L(c);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: t.status === "running" ? "Guide this agent mid-flight…" : "Ask a follow-up or request a change…",
          value: u,
          onChange: (c) => C(c.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: N || !u.trim(), children: t.status === "running" ? "Guide" : "Send" })
    ] })
  ] });
}
const Ne = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, ke = /\x1b\[[0-?]*[ -/]*[@-~]/g, Ce = /\x1b[@-Z\\-_]/g;
function we(t) {
  return t.replace(Ne, "").replace(ke, "").replace(Ce, "").replace(/\r\n/g, `
`).replace(/\r/g, "").replace(/\x07/g, "");
}
function Se({ workspaceId: t, terminalEnabled: i, events: l }) {
  const [h, m] = p(""), [u, C] = p(""), [N, y] = p(!1), w = ee(null), d = ee(null);
  j(() => {
    if (m(""), y(!1), !i || !t) return;
    let s = !1;
    return D.openPtySocket(t).then((R) => {
      if (s) {
        R.close();
        return;
      }
      w.current = R, y(!0), R.addEventListener("message", (v) => {
        const c = we(String(v.data));
        c && m((f) => (f + c).slice(-2e4));
      }), R.addEventListener("close", () => y(!1));
    }).catch(() => y(!1)), () => {
      s = !0, w.current?.close(), w.current = null;
    };
  }, [i, t]), j(() => {
    d.current && (d.current.scrollTop = d.current.scrollHeight);
  }, [h]);
  const L = (s) => {
    s.preventDefault(), !(!w.current || !N) && (w.current.send(JSON.stringify({ type: "input", data: `${u}
` })), C(""));
  }, k = () => {
    !w.current || !N || w.current.send(JSON.stringify({ type: "input", data: "" }));
  }, _ = l.filter((s) => s.type === "tool.call" || s.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: i ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        i && /* @__PURE__ */ a(X, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !N,
              title: "Send interrupt (Ctrl+C)",
              onClick: k,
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
        /* @__PURE__ */ e("span", { className: "ac-chip", children: i ? N ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    i ? /* @__PURE__ */ a(X, { children: [
      /* @__PURE__ */ e("pre", { ref: d, className: "ac-term-output", children: h || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: L, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: u,
            onChange: (s) => C(s.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !N, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: _.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : _.map((s) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      s.type,
      "] ",
      JSON.stringify(s.payload, null, 2)
    ] }, s.seq)) })
  ] });
}
const xe = {
  running: "Running",
  completed: "Done",
  failed: "Failed",
  interrupted: "Stopped"
};
function $e(t) {
  return t ? t.replace(/^praisonai\//, "") : "";
}
function Re({
  workspaces: t,
  runs: i,
  allowWebAdd: l,
  activeRunId: h,
  splitRunId: m,
  pendingApprovals: u,
  onSelectRun: C,
  onDeleteRun: N,
  onNewRun: y,
  onAddWorkspace: w,
  onRemoveWorkspace: d,
  onOpenInbox: L
}) {
  const [k, _] = p(!1), [s, R] = p(""), [v, c] = p(""), [f, x] = p(""), M = async () => {
    if (s.trim()) {
      x("");
      try {
        await w(s.trim()), R(""), _(!1);
      } catch (b) {
        x(b instanceof Error ? b.message : String(b));
      }
    }
  }, S = v.trim().toLowerCase();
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
          className: `ac-btn ac-btn-sm ${u > 0 ? "ac-btn-attention" : ""}`,
          onClick: L,
          "aria-label": "Agent Inbox",
          children: [
            "Inbox",
            u > 0 ? ` (${u})` : ""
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
          value: v,
          onChange: (b) => c(b.target.value),
          "aria-label": "Filter tasks"
        }
      ),
      l && !k && /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs ac-w-full",
          onClick: () => _(!0),
          children: "+ Add Folder"
        }
      ),
      l && k && /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input ac-input-sm",
            placeholder: "/path/to/your/folder",
            value: s,
            autoFocus: !0,
            onChange: (b) => R(b.target.value),
            onKeyDown: (b) => {
              b.key === "Enter" && M(), b.key === "Escape" && _(!1);
            }
          }
        ),
        /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
            M();
          }, children: "Add" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => _(!1), children: "Cancel" })
        ] }),
        f && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: f })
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
        const $ = i.filter(
          (g) => g.workspace_id === b.id && (!S || g.title.toLowerCase().includes(S) || g.branch.toLowerCase().includes(S))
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
              l && /* @__PURE__ */ e(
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
          $.length === 0 ? /* @__PURE__ */ e("p", { className: "ac-muted ac-ws-empty", children: S ? "No matching tasks" : "No tasks yet" }) : /* @__PURE__ */ e("ul", { className: "ac-run-list", children: $.map((g) => {
            const q = g.id === h, B = g.id === m, A = $e(g.branch);
            return /* @__PURE__ */ a("li", { className: "ac-run-li", children: [
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  className: `ac-run-item ${q ? "is-active" : ""} ${B ? "is-split" : ""}`,
                  title: "Click to open · Cmd/Ctrl-click to compare side-by-side",
                  onClick: (o) => C(g.id, o.metaKey || o.ctrlKey),
                  children: [
                    /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                      /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${g.status}`, "aria-hidden": "true" }),
                      /* @__PURE__ */ e("span", { className: "ac-run-title", children: g.title }),
                      /* @__PURE__ */ e("span", { className: `ac-status-pill is-${g.status}`, children: xe[g.status] ?? g.status })
                    ] }),
                    /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                      /* @__PURE__ */ e("span", { className: "ac-meta-tag", children: g.engine }),
                      A && /* @__PURE__ */ e("span", { className: "ac-meta-branch", title: g.branch, children: A }),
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
                h && h !== g.id && /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    className: "ac-icon-btn",
                    "aria-label": `Compare ${g.title} side by side`,
                    title: "Compare side-by-side",
                    onClick: () => C(g.id, !0),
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
                      N(g.id);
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
const De = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function _e(t) {
  if (!t) return [];
  const i = [];
  let l = 0, h = 0, m = !1;
  for (const u of t.split(`
`)) {
    const C = De.exec(u);
    if (C) {
      l = Number(C[1]), h = Number(C[2]), m = !0, i.push({ kind: "hunk", oldLine: null, newLine: null, text: u });
      continue;
    }
    m && (u.startsWith("+") ? i.push({ kind: "add", oldLine: null, newLine: h++, text: u.slice(1) }) : u.startsWith("-") ? i.push({ kind: "del", oldLine: l++, newLine: null, text: u.slice(1) }) : u.startsWith(" ") && i.push({ kind: "context", oldLine: l++, newLine: h++, text: u.slice(1) }));
  }
  return i;
}
function Le(t) {
  const i = [];
  let l = 0;
  for (; l < t.length; ) {
    const h = t[l];
    if (h.kind === "hunk" || h.kind === "context") {
      i.push({ left: h, right: h }), l++;
      continue;
    }
    const m = [], u = [];
    for (; l < t.length && t[l].kind === "del"; ) m.push(t[l++]);
    for (; l < t.length && t[l].kind === "add"; ) u.push(t[l++]);
    const C = Math.max(m.length, u.length);
    for (let N = 0; N < C; N++)
      i.push({ left: m[N] ?? null, right: u[N] ?? null });
  }
  return i;
}
function Ee({ run: t, diff: i, onRefresh: l, onCommentsSent: h }) {
  const [m, u] = p(""), [C, N] = p("unified"), [y, w] = p([]), [d, L] = p(null), [k, _] = p(""), [s, R] = p(""), [v, c] = p(""), [f, x] = p(null), [M, S] = p(!1), b = i?.files ?? [];
  j(() => {
    b.length > 0 && !b.some((n) => n.path === m) && u(b[0].path);
  }, [b, m]);
  const $ = b.find((n) => n.path === m) ?? b[0] ?? null, g = ae(() => _e($?.patch ?? ""), [$?.patch]), q = ae(() => Le(g), [g]), B = () => {
    !d || !k.trim() || (w((n) => [
      ...n,
      {
        id: `${d.path}:${d.side}:${d.line}:${Date.now()}`,
        path: d.path,
        line: d.line,
        side: d.side,
        body: k.trim()
      }
    ]), _(""), L(null));
  }, A = async () => {
    if (!(y.length === 0 && !s.trim())) {
      S(!0);
      try {
        await D.sendMessage(t.id, s.trim(), y), w([]), R(""), E("Review feedback sent", { description: `Sent to ${t.title}` }), h();
      } catch (n) {
        E("Failed to send feedback", { description: String(n), type: "error" });
      } finally {
        S(!1);
      }
    }
  }, o = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), A());
  }, U = async () => {
    if (v.trim()) {
      S(!0);
      try {
        const n = await D.commit(t.id, v.trim());
        c(""), E("Committed changes", { description: `Commit ${n.sha}` }), l();
      } catch (n) {
        E("Commit failed", { description: String(n), type: "error" });
      } finally {
        S(!1);
      }
    }
  }, H = async () => {
    S(!0);
    try {
      const n = await D.mergeWorktree(t.id);
      E("Worktree merged", { description: `Merged ${n.branch}` }), l();
    } catch (n) {
      E("Merge failed", { description: String(n), type: "error" });
    } finally {
      S(!1);
    }
  }, z = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      S(!0);
      try {
        await D.discardWorktree(t.id), E("Worktree discarded", { description: t.branch }), l();
      } catch (n) {
        E("Discard failed", { description: String(n), type: "error" });
      } finally {
        S(!1);
      }
    }
  }, V = async () => {
    S(!0);
    try {
      const n = await D.openshipReview(t.id);
      x({ kind: "Self-Review", data: n }), E("OpenShip Self-Review", {
        description: n.available ? `Branch ${String(n.branch || t.branch)} checked` : String(n.error || "Unavailable")
      });
    } catch (n) {
      E("OpenShip Review failed", { description: String(n), type: "error" });
    } finally {
      S(!1);
    }
  }, G = async () => {
    S(!0);
    try {
      const n = await D.openshipDraftPr(t.id, t.title);
      x({ kind: "Draft PR", data: n }), E("OpenShip Draft PR", {
        description: String(n.url || n.error || n.result || "Draft PR requested")
      });
    } catch (n) {
      E("Draft PR failed", { description: String(n), type: "error" });
    } finally {
      S(!1);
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
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: l, children: "Refresh" })
      ] })
    ] }),
    b.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: `ac-diff-layout ${C === "split" ? "is-split-mode" : ""}`, children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: b.map((n) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${$?.path === n.path ? "is-selected" : ""}`,
          onClick: () => u(n.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": $?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: $?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to comment" })
        ] }),
        C === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: g.map((n, r) => {
          const O = n.newLine ?? n.oldLine, K = n.kind === "del" ? "old" : "new", Q = y.filter(
            (I) => I.path === $?.path && I.line === O && I.side === K
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${n.kind}`,
                onClick: () => {
                  n.kind !== "hunk" && $ && O && L({ path: $.path, line: O, side: K });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.text })
                ]
              }
            ),
            Q.map((I) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: I.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => w((F) => F.filter((J) => J.id !== I.id)),
                  children: "Remove"
                }
              )
            ] }, I.id)),
            d && $ && d.path === $.path && d.line === O && d.side === K && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${$.path}:${O}...`,
                  value: k,
                  autoFocus: !0,
                  onChange: (I) => _(I.target.value),
                  onKeyDown: (I) => {
                    I.key === "Enter" ? (I.preventDefault(), B()) : I.key === "Escape" && L(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: B, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => L(null), children: "Cancel" })
            ] })
          ] }, r);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: q.map((n, r) => {
          const O = n.left?.oldLine ?? null, K = n.right?.newLine ?? null, Q = y.filter(
            (F) => F.path === $?.path && (F.side === "old" && O !== null && F.line === O || F.side === "new" && K !== null && F.line === K)
          ), I = !!(d && $ && d.path === $.path) && (d?.side === "old" && O !== null && d.line === O || d?.side === "new" && K !== null && d.line === K);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${n.left?.kind ?? "empty"}`,
                  onClick: () => {
                    n.left && n.left.kind !== "hunk" && $ && n.left.oldLine && L({ path: $.path, line: n.left.oldLine, side: "old" });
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
                    n.right && n.right.kind !== "hunk" && $ && n.right.newLine && L({ path: $.path, line: n.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: n.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            Q.map((F) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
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
                  onClick: () => w((J) => J.filter((T) => T.id !== F.id)),
                  children: "Remove"
                }
              )
            ] }, F.id)),
            I && d && $ && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${$.path}:${d.line} (${d.side})...`,
                  value: k,
                  autoFocus: !0,
                  onChange: (F) => _(F.target.value),
                  onKeyDown: (F) => {
                    F.key === "Enter" ? (F.preventDefault(), B()) : F.key === "Escape" && L(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: B, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => L(null), children: "Cancel" })
            ] })
          ] }, r);
        }) })
      ] })
    ] }),
    f && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          f.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => x(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(f.data, null, 2) })
    ] }),
    (y.length > 0 || b.length > 0 || t.is_worktree) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      (y.length > 0 || b.length > 0) && /* @__PURE__ */ a(X, { children: [
        /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
          /* @__PURE__ */ e(
            "textarea",
            {
              className: "ac-textarea",
              rows: 2,
              placeholder: y.length > 0 ? `${y.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
              value: s,
              onChange: (n) => R(n.target.value),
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
                A();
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
              value: v,
              onChange: (n) => c(n.target.value),
              onKeyDown: (n) => {
                n.key === "Enter" && v.trim() && !M && (n.preventDefault(), U());
              }
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary",
              disabled: M || !v.trim(),
              onClick: () => {
                U();
              },
              children: "Commit"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-git-actions", children: [
        t.is_worktree && /* @__PURE__ */ a(X, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
            H();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: M, onClick: () => {
            z();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          V();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: M, onClick: () => {
          G();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ce(t) {
  const [i, l] = p(null), [h, m] = p([]), [u, C] = p(null), [N, y] = p([]), w = he(async () => {
    if (t)
      try {
        const [d, L, k] = await Promise.all([
          D.getRun(t),
          D.diff(t),
          D.checkpoints(t)
        ]);
        l(d.run), m(d.events), C(L), y(k.checkpoints);
      } catch {
      }
  }, [t]);
  return j(() => {
    if (!t) {
      l(null), m([]), C(null), y([]);
      return;
    }
    w();
    let d = !1, L = null, k = null;
    const _ = () => {
      k === null && (k = setTimeout(() => {
        k = null, d || w();
      }, 150));
    };
    return D.openRunSocket(t, 0).then((s) => {
      if (d) {
        s.close();
        return;
      }
      L = s, s.addEventListener("message", (R) => {
        try {
          const v = JSON.parse(String(R.data));
          m((c) => c.some((f) => f.seq === v.seq) ? c : [...c, v]), (v.type === "run.completed" || v.type === "run.failed" || v.type === "run.interrupted" || v.type === "run.retried" || v.type === "diff.updated") && _();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      d = !0, k !== null && clearTimeout(k), L?.close();
    };
  }, [w, t]), { run: i, events: h, diff: u, checkpoints: N, refresh: w };
}
function Ae() {
  const t = Y("code:workspaces", (r) => D.workspaces(r), { intervalMs: 2e4 }), i = Y("code:runs", (r) => D.runs(void 0, r), { intervalMs: 15e3 }), l = Y("code:engines", (r) => D.engines(r), { intervalMs: 6e4 }), h = Y("code:health", (r) => D.health(r), { intervalMs: 2e4 }), m = Y("code:approvals", (r) => D.approvals(void 0, r), { intervalMs: 15e3 }), u = t.data?.workspaces ?? [], C = t.data?.allow_web_add ?? !1, N = i.data?.runs ?? [], y = l.data?.engines ?? [], w = m.data?.approvals ?? [], d = w.filter((r) => r.status === "pending").length + N.filter((r) => r.mode === "plan" && r.status === "completed" || r.status === "failed").length, L = h.data?.terminal_enabled ?? !1, [k, _] = p(""), [s, R] = p(""), [v, c] = p(""), [f, x] = p("diff"), [M, S] = p("thread"), [b, $] = p(null), [g, q] = p(!0), B = ee({
    workspaces: t.refresh,
    runs: i.refresh,
    approvals: m.refresh
  });
  B.current = {
    workspaces: t.refresh,
    runs: i.refresh,
    approvals: m.refresh
  }, j(() => {
    let r = !1, O = null;
    const K = {}, Q = (I) => {
      K[I] || (K[I] = setTimeout(() => {
        delete K[I], r || B.current[I]();
      }, 250));
    };
    return D.openGlobalSocket().then((I) => {
      if (r) {
        I.close();
        return;
      }
      O = I, I.addEventListener("message", (F) => {
        try {
          const J = JSON.parse(String(F.data));
          if (J.type === "approval.requested") {
            const T = String(J.payload.tool_name || "tool");
            E("Approval required", { description: `${T} requested in task ${J.run_id}` }), oe.push({
              title: `Approval needed: ${T}`,
              type: "warning",
              category: "code-approval"
            }), Q("approvals");
          } else if (J.type === "approval.resolved")
            Q("approvals");
          else if (J.type === "ui.control") {
            const T = J.payload;
            if (typeof T.run_id == "string" && T.run_id && (_(T.run_id), S("thread")), T.clear_split === !0 ? c("") : typeof T.split_run_id == "string" && T.split_run_id && c(T.split_run_id), (T.tab === "diff" || T.tab === "inbox" || T.tab === "terminal") && (x(T.tab), q(!0), (T.tab === "diff" || T.tab === "inbox") && S(T.tab)), T.open_new_run === !0) {
              const ne = typeof T.workspace_id == "string" && T.workspace_id ? T.workspace_id : "";
              _(""), ne && R(ne), S("thread");
            }
            (T.refresh === !0 || T.run_id || T.split_run_id) && (Q("workspaces"), Q("runs"), Q("approvals"));
          } else (J.type.startsWith("run.") || J.type === "diff.updated") && Q("runs");
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      r = !0, Object.values(K).forEach((I) => {
        I && clearTimeout(I);
      }), O?.close();
    };
  }, []), j(() => {
    const r = () => {
      _(""), c(""), S("thread");
    }, O = () => {
      x("inbox"), q(!0), S("inbox");
    };
    return window.addEventListener("aiui-code:new-run", r), window.addEventListener("aiui-code:open-inbox", O), () => {
      window.removeEventListener("aiui-code:new-run", r), window.removeEventListener("aiui-code:open-inbox", O);
    };
  }, []);
  const A = ce(k), o = ce(v), U = (r, O) => {
    O && k && r !== k ? c((K) => K === r ? "" : r) : (_(r), v === r && c("")), S("thread");
  }, H = async (r) => {
    await D.deleteRun(r), k === r && _(""), v === r && c(""), await i.refresh();
  }, z = async (r) => {
    const O = await D.createRun(r);
    await i.refresh(), _(O.id), S("thread");
  }, V = async (r) => {
    await D.addWorkspace(r), await t.refresh();
  }, G = async (r) => {
    await D.removeWorkspace(r), await t.refresh();
  }, n = (r) => {
    _(""), c(""), r && R(r), S("thread");
  };
  return /* @__PURE__ */ a(
    "div",
    {
      className: `ac-shell ac-mobile-${M} ${g ? "" : "ac-inspector-collapsed"}`,
      "data-testid": "aiui-code-workspace",
      children: [
        /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((r) => /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-mobile-tab ${M === r ? "is-active" : ""}`,
            onClick: () => {
              S(r), (r === "diff" || r === "inbox") && (x(r), q(!0));
            },
            children: r === "runs" ? "Tasks" : r === "thread" ? "Chat" : r === "inbox" && d > 0 ? `Inbox (${d})` : r[0].toUpperCase() + r.slice(1)
          },
          r
        )) }),
        /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
          Re,
          {
            workspaces: u,
            runs: N,
            allowWebAdd: C,
            activeRunId: k,
            splitRunId: v,
            pendingApprovals: d,
            onSelectRun: U,
            onDeleteRun: H,
            onNewRun: n,
            onAddWorkspace: V,
            onRemoveWorkspace: G,
            onOpenInbox: () => {
              x("inbox"), q(!0), S("inbox");
            }
          }
        ) }),
        /* @__PURE__ */ a("main", { className: `ac-col-main ${v ? "is-split" : ""}`, children: [
          A.run ? /* @__PURE__ */ e(
            se,
            {
              run: A.run,
              events: A.events,
              checkpoints: A.checkpoints,
              onRefresh: () => {
                A.refresh(), i.refresh();
              },
              onOpenDiff: () => {
                x("diff"), q(!0), S("diff");
              }
            }
          ) : /* @__PURE__ */ e(
            ge,
            {
              workspaces: u,
              engines: y,
              defaultWorkspaceId: s || u[0]?.id,
              onCreate: z
            }
          ),
          v && o.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
            /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
              /* @__PURE__ */ a("span", { children: [
                "Comparing: ",
                o.run.title
              ] }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => c(""), children: "Close split" })
            ] }),
            /* @__PURE__ */ e(
              se,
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
                  "aria-selected": f === "diff",
                  className: `ac-tab ${f === "diff" ? "is-active" : ""}`,
                  onClick: () => x("diff"),
                  children: [
                    "Changes",
                    A.run ? ` (${A.run.changed_files})` : ""
                  ]
                }
              ),
              /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": f === "inbox",
                  className: `ac-tab ${f === "inbox" ? "is-active" : ""}`,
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
                  "aria-selected": f === "terminal",
                  className: `ac-tab ${f === "terminal" ? "is-active" : ""}`,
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
                onClick: () => q(!1),
                children: "›"
              }
            )
          ] }),
          /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
            f === "diff" && A.run && /* @__PURE__ */ e(
              Ee,
              {
                run: A.run,
                diff: A.diff,
                onRefresh: () => {
                  A.refresh(), i.refresh();
                },
                onCommentsSent: () => {
                  A.refresh(), i.refresh();
                }
              }
            ),
            f === "diff" && !A.run && /* @__PURE__ */ a("div", { className: "ac-empty-panel", children: [
              /* @__PURE__ */ e("strong", { children: "Live File Changes" }),
              /* @__PURE__ */ e("p", { children: "Start or select a task to inspect line-by-line diffs, add inline review comments, commit, or merge safely." })
            ] }),
            f === "inbox" && /* @__PURE__ */ e(
              ue,
              {
                approvals: w,
                runs: N,
                onRefresh: () => {
                  m.refresh(), i.refresh(), A.refresh();
                },
                onSelectRun: (r) => U(r, !1)
              }
            ),
            f === "terminal" && /* @__PURE__ */ e(
              Se,
              {
                workspaceId: A.run?.workspace_id ?? u[0]?.id ?? "",
                terminalEnabled: L,
                events: A.events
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
            onClick: () => q(!0),
            children: "‹"
          }
        ) }),
        b !== null && /* @__PURE__ */ e(
          be,
          {
            workspaces: u,
            engines: y,
            defaultWorkspaceId: b || u[0]?.id,
            onClose: () => $(null),
            onCreate: z
          }
        )
      ]
    }
  );
}
const le = "aiui-code-plugin-styles";
function Ie() {
  if (typeof document > "u" || document.getElementById(le)) return;
  const t = import.meta.url.replace(/\.js(?:[?#].*)?$/, ".css");
  if (Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (h) => h.href === t
  )) return;
  const l = document.createElement("link");
  l.id = le, l.rel = "stylesheet", l.href = t, document.head.appendChild(l);
}
Ie();
de(
  "code",
  {
    title: "PraisonAI Code",
    description: "Full-bleed multi-agent coding workspace frame."
  },
  me
);
pe("code", Ae);
re({
  id: "code.new-run",
  title: "New coding task",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
re({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  Ae as default
};
