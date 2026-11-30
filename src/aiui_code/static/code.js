import { openWebSocket as G, fetchJson as R, notify as I, Markdown as ne, useLiveData as q, notifications as ae, registerPage as ie, registerCommand as V } from "@aiui/sdk";
import { jsxs as n, jsx as t, Fragment as X } from "react/jsx-runtime";
import { useState as m, useRef as ce, useEffect as U, useMemo as H, useCallback as se } from "react";
const w = "/api/plugins/code", S = {
  health: (e) => R(`${w}/health`, { signal: e }),
  engines: (e) => R(`${w}/engines`, { signal: e }),
  workspaces: (e) => R(`${w}/workspaces`, { signal: e }),
  addWorkspace: (e, c) => R(`${w}/workspaces`, {
    method: "POST",
    body: { path: e, name: c }
  }),
  removeWorkspace: (e) => R(`${w}/workspaces/${encodeURIComponent(e)}`, { method: "DELETE" }),
  runs: (e, c) => {
    const o = e ? `?workspace_id=${encodeURIComponent(e)}` : "";
    return R(`${w}/runs${o}`, { signal: c });
  },
  getRun: (e, c) => R(`${w}/runs/${encodeURIComponent(e)}`, { signal: c }),
  createRun: (e) => R(`${w}/runs`, { method: "POST", body: e }),
  sendMessage: (e, c, o = []) => R(`${w}/runs/${encodeURIComponent(e)}/message`, {
    method: "POST",
    body: { text: c, line_comments: o }
  }),
  steer: (e, c) => R(`${w}/runs/${encodeURIComponent(e)}/steer`, {
    method: "POST",
    body: { instruction: c }
  }),
  interrupt: (e) => R(`${w}/runs/${encodeURIComponent(e)}/interrupt`, {
    method: "POST"
  }),
  diff: (e, c) => R(`${w}/runs/${encodeURIComponent(e)}/diff`, { signal: c }),
  commit: (e, c) => R(`${w}/runs/${encodeURIComponent(e)}/commit`, {
    method: "POST",
    body: { message: c }
  }),
  mergeWorktree: (e) => R(
    `${w}/runs/${encodeURIComponent(e)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (e) => R(
    `${w}/runs/${encodeURIComponent(e)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (e) => R(`${w}/runs/${encodeURIComponent(e)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (e, c, o = "") => R(`${w}/runs/${encodeURIComponent(e)}/openship/draft-pr`, {
    method: "POST",
    body: { title: c, body: o }
  }),
  checkpoints: (e, c) => R(`${w}/runs/${encodeURIComponent(e)}/checkpoints`, { signal: c }),
  restoreCheckpoint: (e, c) => R(
    `${w}/runs/${encodeURIComponent(e)}/checkpoints/${encodeURIComponent(c)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (e, c) => {
    const o = e ? `?status=${encodeURIComponent(e)}` : "";
    return R(`${w}/approvals${o}`, { signal: c });
  },
  resolveApproval: (e, c, o = "once", u = "") => R(`${w}/approvals/${encodeURIComponent(e)}/resolve`, {
    method: "POST",
    body: { approved: c, scope: o, feedback: u }
  }),
  openRunSocket: (e, c = 0) => G(`${w}/ws/runs/${encodeURIComponent(e)}?after_seq=${c}`),
  openGlobalSocket: () => G(`${w}/ws/events`),
  openPtySocket: (e) => G(`${w}/ws/pty/${encodeURIComponent(e)}`)
};
function le({ approvals: e, onRefresh: c, onSelectRun: o }) {
  const [u, b] = m({}), [r, N] = m(""), f = async (s, y, h = "once") => {
    N(s);
    try {
      await S.resolveApproval(s, y, h, u[s] || ""), I(y ? "Action approved" : "Action denied", {
        description: h === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), c();
    } catch (v) {
      I("Approval update failed", { description: String(v), type: "error" });
    } finally {
      N("");
    }
  };
  return /* @__PURE__ */ n("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ n("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ n("strong", { children: [
        "Agent Inbox (",
        e.filter((s) => s.status === "pending").length,
        " pending)"
      ] }),
      /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: c, children: "Refresh" })
    ] }),
    e.length === 0 ? /* @__PURE__ */ t("div", { className: "ac-empty", children: "All caught up — no pending approvals or roadblocks." }) : /* @__PURE__ */ t("ul", { className: "ac-approval-list", children: e.map((s) => /* @__PURE__ */ n("li", { className: `ac-approval-card is-${s.status}`, children: [
      /* @__PURE__ */ n("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ t("strong", { children: s.tool_name }),
        /* @__PURE__ */ t("span", { className: "ac-chip", children: s.risk_level }),
        /* @__PURE__ */ t("span", { className: "ac-chip", children: s.status }),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => o(s.run_id), children: "Open run" })
      ] }),
      /* @__PURE__ */ t("pre", { className: "ac-pre", children: JSON.stringify(s.arguments, null, 2) }),
      s.diff_preview && /* @__PURE__ */ t("pre", { className: "ac-pre", children: s.diff_preview }),
      s.status === "pending" && /* @__PURE__ */ n("div", { className: "ac-approval-actions", children: [
        /* @__PURE__ */ t(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Optional steering note on deny…",
            value: u[s.id] || "",
            onChange: (y) => b((h) => ({ ...h, [s.id]: y.target.value }))
          }
        ),
        /* @__PURE__ */ n("div", { className: "ac-btn-row", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-primary ac-btn-xs",
              disabled: r === s.id,
              onClick: () => {
                f(s.id, !0, "once");
              },
              children: "Approve Once"
            }
          ),
          s.risk_level !== "critical" && /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: r === s.id,
              onClick: () => {
                f(s.id, !0, "always");
              },
              children: "Allow Always"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-danger ac-btn-xs",
              disabled: r === s.id,
              onClick: () => {
                f(s.id, !1, "once");
              },
              children: "Deny"
            }
          )
        ] })
      ] })
    ] }, s.id)) })
  ] });
}
function re({
  workspaces: e,
  engines: c,
  defaultWorkspaceId: o,
  onClose: u,
  onCreate: b
}) {
  const [r, N] = m(o || e[0]?.id || ""), [f, s] = m(c.find((l) => l.available)?.id || "praisonai"), [y, h] = m(""), [v, a] = m("safe"), [x, k] = m(!0), [D, $] = m(""), [g, L] = m(!1), [p, P] = m(""), C = async (l) => {
    if (l.preventDefault(), !(!r || !D.trim())) {
      L(!0), P("");
      try {
        await b({ workspace_id: r, prompt: D.trim(), engine: f, model: y.trim(), mode: v, worktree: x }), u();
      } catch (E) {
        P(E instanceof Error ? E.message : String(E));
      } finally {
        L(!1);
      }
    }
  };
  return /* @__PURE__ */ t("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ n("form", { className: "ac-modal", onSubmit: (l) => {
    C(l);
  }, children: [
    /* @__PURE__ */ n("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ t("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: u, children: "Close" })
    ] }),
    /* @__PURE__ */ n("label", { className: "ac-field", children: [
      /* @__PURE__ */ t("span", { children: "Workspace" }),
      /* @__PURE__ */ t("select", { className: "ac-input", value: r, onChange: (l) => N(l.target.value), children: e.map((l) => /* @__PURE__ */ n("option", { value: l.id, children: [
        l.name,
        " (",
        l.path,
        ")"
      ] }, l.id)) })
    ] }),
    /* @__PURE__ */ n("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ n("label", { className: "ac-field", children: [
        /* @__PURE__ */ t("span", { children: "Engine" }),
        /* @__PURE__ */ t("select", { className: "ac-input", value: f, onChange: (l) => s(l.target.value), children: c.map((l) => /* @__PURE__ */ n("option", { value: l.id, children: [
          l.label,
          " ",
          l.available ? "" : "(not installed)"
        ] }, l.id)) })
      ] }),
      /* @__PURE__ */ n("label", { className: "ac-field", children: [
        /* @__PURE__ */ t("span", { children: "Mode" }),
        /* @__PURE__ */ n("select", { className: "ac-input", value: v, onChange: (l) => a(l.target.value), children: [
          /* @__PURE__ */ t("option", { value: "safe", children: "Safe (ask approval)" }),
          /* @__PURE__ */ t("option", { value: "plan", children: "Plan first" }),
          /* @__PURE__ */ t("option", { value: "auto", children: "Auto" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ n("label", { className: "ac-field", children: [
      /* @__PURE__ */ t("span", { children: "Model override (optional)" }),
      /* @__PURE__ */ t(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "e.g. gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder",
          value: y,
          onChange: (l) => h(l.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ n("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ t("input", { type: "checkbox", checked: x, onChange: (l) => k(l.target.checked) }),
      /* @__PURE__ */ t("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    /* @__PURE__ */ n("label", { className: "ac-field", children: [
      /* @__PURE__ */ t("span", { children: "Task prompt" }),
      /* @__PURE__ */ t(
        "textarea",
        {
          className: "ac-textarea",
          rows: 4,
          required: !0,
          autoFocus: !0,
          placeholder: "Describe the change, bug fix, or refactor...",
          value: D,
          onChange: (l) => $(l.target.value)
        }
      )
    ] }),
    p && /* @__PURE__ */ t("p", { className: "ac-error", role: "alert", children: p }),
    /* @__PURE__ */ n("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ t("button", { type: "button", className: "ac-btn", onClick: u, children: "Cancel" }),
      /* @__PURE__ */ t("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: g || !D.trim(), children: g ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
function Y({ run: e, events: c, checkpoints: o, onRefresh: u, onOpenDiff: b }) {
  const [r, N] = m(""), [f, s] = m(!1), y = async (a) => {
    if (a.preventDefault(), !!r.trim()) {
      s(!0);
      try {
        e.status === "running" ? (await S.steer(e.id, r.trim()), I("Steering queued", { description: e.title })) : await S.sendMessage(e.id, r.trim()), N(""), u();
      } catch (x) {
        I("Failed to send", { description: String(x), type: "error" });
      } finally {
        s(!1);
      }
    }
  }, h = async () => {
    try {
      await S.interrupt(e.id), u();
    } catch (a) {
      I("Interrupt failed", { description: String(a), type: "error" });
    }
  }, v = async (a) => {
    if (window.confirm(`Restore files to checkpoint ${a}?`))
      try {
        await S.restoreCheckpoint(e.id, a), I("Checkpoint restored", { description: a }), u();
      } catch (x) {
        I("Restore failed", { description: String(x), type: "error" });
      }
  };
  return /* @__PURE__ */ n("div", { className: "ac-thread", "data-testid": `run-thread-${e.id}`, children: [
    /* @__PURE__ */ n("header", { className: "ac-thread-head", children: [
      /* @__PURE__ */ n("div", { className: "ac-thread-title", children: [
        /* @__PURE__ */ t("span", { className: `ac-dot ac-dot-${e.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ t("h3", { children: e.title }),
        /* @__PURE__ */ t("span", { className: "ac-chip", children: e.engine }),
        e.branch && /* @__PURE__ */ t("span", { className: "ac-chip", children: e.branch }),
        /* @__PURE__ */ t("span", { className: "ac-chip", children: e.mode })
      ] }),
      /* @__PURE__ */ n("div", { className: "ac-btn-row", children: [
        b && /* @__PURE__ */ n("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: b, children: [
          "Diff (",
          e.changed_files,
          ")"
        ] }),
        e.status === "running" && /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-danger ac-btn-xs", onClick: () => {
          h();
        }, children: "Stop" })
      ] })
    ] }),
    o.length > 0 && /* @__PURE__ */ n("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ t("span", { className: "ac-muted", children: "Checkpoints:" }),
      o.slice(0, 5).map((a) => /* @__PURE__ */ n(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${a.message || a.id}`,
          onClick: () => {
            v(a.id);
          },
          children: [
            "Restore ",
            a.id.slice(0, 8)
          ]
        },
        a.id
      ))
    ] }),
    /* @__PURE__ */ t("div", { className: "ac-events", children: c.map((a) => a.type === "message.user" ? /* @__PURE__ */ n("div", { className: "ac-msg ac-msg-user", children: [
      /* @__PURE__ */ t("div", { className: "ac-msg-label", children: "You" }),
      /* @__PURE__ */ t("pre", { className: "ac-pre", children: String(a.payload.text || "") })
    ] }, a.seq) : a.type === "message.completed" ? /* @__PURE__ */ n("div", { className: "ac-msg ac-msg-assistant", children: [
      /* @__PURE__ */ t("div", { className: "ac-msg-label", children: e.engine }),
      /* @__PURE__ */ t(ne, { children: String(a.payload.text || "") })
    ] }, a.seq) : a.type === "step.thinking" ? /* @__PURE__ */ n("details", { className: "ac-step", children: [
      /* @__PURE__ */ t("summary", { children: "Thinking" }),
      /* @__PURE__ */ t("p", { children: String(a.payload.text || "") })
    ] }, a.seq) : a.type === "tool.call" || a.type === "tool.result" ? /* @__PURE__ */ n("details", { className: "ac-step", children: [
      /* @__PURE__ */ n("summary", { children: [
        a.type === "tool.call" ? "Tool" : "Result",
        ": ",
        String(a.payload.tool || "action")
      ] }),
      /* @__PURE__ */ t("pre", { className: "ac-pre", children: JSON.stringify(a.payload, null, 2) })
    ] }, a.seq) : a.type === "run.steered" ? /* @__PURE__ */ n("div", { className: "ac-banner", children: [
      "Steered mid-flight: ",
      String(a.payload.instruction || "")
    ] }, a.seq) : a.type === "run.failed" ? /* @__PURE__ */ n("div", { className: "ac-error", role: "alert", children: [
      "Run failed: ",
      String(a.payload.error || "Unknown error")
    ] }, a.seq) : null) }),
    /* @__PURE__ */ n("form", { className: "ac-composer", onSubmit: (a) => {
      y(a);
    }, children: [
      /* @__PURE__ */ t(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: e.status === "running" ? "Steer this running agent mid-flight…" : "Send a follow-up instruction…",
          value: r,
          onChange: (a) => N(a.target.value)
        }
      ),
      /* @__PURE__ */ t("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: f || !r.trim(), children: e.status === "running" ? "Steer" : "Send" })
    ] })
  ] });
}
function oe({ workspaceId: e, terminalEnabled: c, events: o }) {
  const [u, b] = m(""), [r, N] = m(""), [f, s] = m(!1), y = ce(null);
  U(() => {
    if (!c || !e) return;
    let a = !1;
    return S.openPtySocket(e).then((x) => {
      if (a) {
        x.close();
        return;
      }
      y.current = x, s(!0), x.addEventListener("message", (k) => {
        b((D) => (D + String(k.data)).slice(-2e4));
      }), x.addEventListener("close", () => s(!1));
    }).catch(() => s(!1)), () => {
      a = !0, y.current?.close(), y.current = null;
    };
  }, [c, e]);
  const h = (a) => {
    a.preventDefault(), !(!y.current || !f) && (y.current.send(JSON.stringify({ type: "input", data: `${r}
` })), N(""));
  }, v = o.filter((a) => a.type === "tool.call" || a.type === "tool.result");
  return /* @__PURE__ */ n("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ n("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ t("strong", { children: c ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ t("span", { className: "ac-chip", children: c ? f ? "Connected" : "Disconnected" : "Read-only log" })
    ] }),
    c ? /* @__PURE__ */ n(X, { children: [
      /* @__PURE__ */ t("pre", { className: "ac-term-output", children: u || "Shell ready. Type a command below." }),
      /* @__PURE__ */ n("form", { className: "ac-composer", onSubmit: h, children: [
        /* @__PURE__ */ t(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: r,
            onChange: (a) => N(a.target.value)
          }
        ),
        /* @__PURE__ */ t("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !f, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ t("div", { className: "ac-term-events", children: v.length === 0 ? /* @__PURE__ */ n("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ t("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : v.map((a) => /* @__PURE__ */ n("pre", { className: "ac-pre", children: [
      "[",
      a.type,
      "] ",
      JSON.stringify(a.payload, null, 2)
    ] }, a.seq)) })
  ] });
}
function de({
  workspaces: e,
  runs: c,
  allowWebAdd: o,
  activeRunId: u,
  splitRunId: b,
  pendingApprovals: r,
  onSelectRun: N,
  onNewRun: f,
  onAddWorkspace: s,
  onOpenInbox: y
}) {
  const [h, v] = m(!1), [a, x] = m(""), [k, D] = m(""), $ = async () => {
    if (a.trim()) {
      D("");
      try {
        await s(a.trim()), x(""), v(!1);
      } catch (g) {
        D(g instanceof Error ? g.message : String(g));
      }
    }
  };
  return /* @__PURE__ */ n("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and runs", children: [
    /* @__PURE__ */ n("div", { className: "ac-sidebar-head", children: [
      /* @__PURE__ */ t("span", { className: "ac-brand", children: "PraisonAI Code" }),
      /* @__PURE__ */ n("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ n("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: y, "aria-label": "Agent Inbox", children: [
          "Inbox",
          r > 0 ? ` (${r})` : ""
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            onClick: () => f(e[0]?.id),
            disabled: e.length === 0,
            children: "+ Run"
          }
        )
      ] })
    ] }),
    o && /* @__PURE__ */ t("div", { className: "ac-add-ws", children: h ? /* @__PURE__ */ n("div", { className: "ac-add-ws-form", children: [
      /* @__PURE__ */ t(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "/path/to/repo",
          value: a,
          autoFocus: !0,
          onChange: (g) => x(g.target.value),
          onKeyDown: (g) => {
            g.key === "Enter" && $(), g.key === "Escape" && v(!1);
          }
        }
      ),
      /* @__PURE__ */ n("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
          $();
        }, children: "Add" }),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => v(!1), children: "Cancel" })
      ] }),
      k && /* @__PURE__ */ t("p", { className: "ac-error", role: "alert", children: k })
    ] }) : /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs ac-w-full", onClick: () => v(!0), children: "+ Add Workspace Folder" }) }),
    /* @__PURE__ */ n("div", { className: "ac-ws-list", children: [
      e.length === 0 && /* @__PURE__ */ n("div", { className: "ac-empty", children: [
        "No workspaces registered. Start with ",
        /* @__PURE__ */ t("code", { children: "aiui code serve --workspace ." }),
        " or add a folder above."
      ] }),
      e.map((g) => {
        const L = c.filter((p) => p.workspace_id === g.id);
        return /* @__PURE__ */ n("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ n("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ n("div", { className: "ac-ws-title", children: [
              /* @__PURE__ */ t("strong", { children: g.name }),
              g.branch && /* @__PURE__ */ t("span", { className: "ac-chip", children: g.branch })
            ] }),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                "aria-label": `New run in ${g.name}`,
                onClick: () => f(g.id),
                children: "+"
              }
            )
          ] }),
          L.length === 0 ? /* @__PURE__ */ t("p", { className: "ac-muted ac-ws-empty", children: "No runs yet" }) : /* @__PURE__ */ t("ul", { className: "ac-run-list", children: L.map((p) => {
            const P = p.id === u, C = p.id === b;
            return /* @__PURE__ */ t("li", { children: /* @__PURE__ */ n(
              "button",
              {
                type: "button",
                className: `ac-run-item ${P ? "is-active" : ""} ${C ? "is-split" : ""}`,
                title: "Click to open; Cmd/Ctrl-click for 2-pane split view",
                onClick: (l) => N(p.id, l.metaKey || l.ctrlKey),
                children: [
                  /* @__PURE__ */ n("div", { className: "ac-run-row", children: [
                    /* @__PURE__ */ t("span", { className: `ac-dot ac-dot-${p.status}`, "aria-hidden": "true" }),
                    /* @__PURE__ */ t("span", { className: "ac-run-title", children: p.title })
                  ] }),
                  /* @__PURE__ */ n("div", { className: "ac-run-meta", children: [
                    /* @__PURE__ */ t("span", { children: p.engine }),
                    p.branch && /* @__PURE__ */ t("span", { children: p.branch }),
                    (p.additions > 0 || p.deletions > 0) && /* @__PURE__ */ n("span", { children: [
                      /* @__PURE__ */ n("span", { className: "ac-add", children: [
                        "+",
                        p.additions
                      ] }),
                      " ",
                      /* @__PURE__ */ n("span", { className: "ac-del", children: [
                        "-",
                        p.deletions
                      ] })
                    ] })
                  ] })
                ]
              }
            ) }, p.id);
          }) })
        ] }, g.id);
      })
    ] })
  ] });
}
const pe = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function he(e) {
  if (!e) return [];
  const c = [];
  let o = 0, u = 0, b = !1;
  for (const r of e.split(`
`)) {
    const N = pe.exec(r);
    if (N) {
      o = Number(N[1]), u = Number(N[2]), b = !0, c.push({ kind: "hunk", oldLine: null, newLine: null, text: r });
      continue;
    }
    b && (r.startsWith("+") ? c.push({ kind: "add", oldLine: null, newLine: u++, text: r.slice(1) }) : r.startsWith("-") ? c.push({ kind: "del", oldLine: o++, newLine: null, text: r.slice(1) }) : r.startsWith(" ") && c.push({ kind: "context", oldLine: o++, newLine: u++, text: r.slice(1) }));
  }
  return c;
}
function me(e) {
  const c = [];
  let o = 0;
  for (; o < e.length; ) {
    const u = e[o];
    if (u.kind === "hunk" || u.kind === "context") {
      c.push({ left: u, right: u }), o++;
      continue;
    }
    const b = [], r = [];
    for (; o < e.length && e[o].kind === "del"; ) b.push(e[o++]);
    for (; o < e.length && e[o].kind === "add"; ) r.push(e[o++]);
    const N = Math.max(b.length, r.length);
    for (let f = 0; f < N; f++)
      c.push({ left: b[f] ?? null, right: r[f] ?? null });
  }
  return c;
}
function ue({ run: e, diff: c, onRefresh: o, onCommentsSent: u }) {
  const [b, r] = m(""), [N, f] = m("unified"), [s, y] = m([]), [h, v] = m(null), [a, x] = m(""), [k, D] = m(""), [$, g] = m(""), [L, p] = m(!1), P = c?.files ?? [];
  U(() => {
    P.length > 0 && !P.some((i) => i.path === b) && r(P[0].path);
  }, [P, b]);
  const C = P.find((i) => i.path === b) ?? P[0] ?? null, l = H(() => he(C?.patch ?? ""), [C?.patch]), E = H(() => me(l), [l]), M = () => {
    !h || !a.trim() || (y((i) => [
      ...i,
      {
        id: `${h.path}:${h.side}:${h.line}:${Date.now()}`,
        path: h.path,
        line: h.line,
        side: h.side,
        body: a.trim()
      }
    ]), x(""), v(null));
  }, B = async () => {
    if (!(s.length === 0 && !k.trim())) {
      p(!0);
      try {
        await S.sendMessage(e.id, k.trim(), s), y([]), D(""), I("Review feedback sent", { description: `Sent to ${e.title}` }), u();
      } catch (i) {
        I("Failed to send feedback", { description: String(i), type: "error" });
      } finally {
        p(!1);
      }
    }
  }, F = (i) => {
    (i.metaKey || i.ctrlKey) && i.key === "Enter" && (i.preventDefault(), B());
  }, d = async () => {
    if ($.trim()) {
      p(!0);
      try {
        const i = await S.commit(e.id, $.trim());
        g(""), I("Committed changes", { description: `Commit ${i.sha}` }), o();
      } catch (i) {
        I("Commit failed", { description: String(i), type: "error" });
      } finally {
        p(!1);
      }
    }
  }, W = async () => {
    p(!0);
    try {
      const i = await S.mergeWorktree(e.id);
      I("Worktree merged", { description: `Merged ${i.branch}` }), o();
    } catch (i) {
      I("Merge failed", { description: String(i), type: "error" });
    } finally {
      p(!1);
    }
  }, O = async () => {
    if (window.confirm(`Discard isolated worktree ${e.branch}?`)) {
      p(!0);
      try {
        await S.discardWorktree(e.id), I("Worktree discarded", { description: e.branch }), o();
      } catch (i) {
        I("Discard failed", { description: String(i), type: "error" });
      } finally {
        p(!1);
      }
    }
  }, K = async () => {
    p(!0);
    try {
      const i = await S.openshipReview(e.id);
      I("OpenShip Self-Review", {
        description: i.available ? `Branch ${String(i.branch || e.branch)} checked` : String(i.error || "Unavailable")
      });
    } catch (i) {
      I("OpenShip Review failed", { description: String(i), type: "error" });
    } finally {
      p(!1);
    }
  }, T = async () => {
    p(!0);
    try {
      const i = await S.openshipDraftPr(e.id, e.title);
      I("OpenShip Draft PR", {
        description: String(i.url || i.error || i.result || "Draft PR requested")
      });
    } catch (i) {
      I("Draft PR failed", { description: String(i), type: "error" });
    } finally {
      p(!1);
    }
  };
  return /* @__PURE__ */ n("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ n("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ n("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ n("strong", { children: [
          "Changed files (",
          P.length,
          ")"
        ] }),
        c && /* @__PURE__ */ n("span", { className: "ac-stat", children: [
          /* @__PURE__ */ n("span", { className: "ac-add", children: [
            "+",
            c.additions
          ] }),
          " ",
          /* @__PURE__ */ n("span", { className: "ac-del", children: [
            "-",
            c.deletions
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${N === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => f("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${N === "split" ? "ac-btn-active" : ""}`,
            onClick: () => f("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: o, children: "Refresh" })
      ] })
    ] }),
    P.length === 0 ? /* @__PURE__ */ t("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ n("div", { className: "ac-diff-layout", children: [
      /* @__PURE__ */ t("ul", { className: "ac-file-list", "aria-label": "Changed files", children: P.map((i) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ n(
        "button",
        {
          type: "button",
          className: `ac-file-item ${C?.path === i.path ? "is-selected" : ""}`,
          onClick: () => r(i.path),
          children: [
            /* @__PURE__ */ t("span", { className: "ac-file-path", children: i.path }),
            /* @__PURE__ */ n("span", { className: "ac-file-counts", children: [
              /* @__PURE__ */ n("span", { className: "ac-add", children: [
                "+",
                i.additions
              ] }),
              " ",
              /* @__PURE__ */ n("span", { className: "ac-del", children: [
                "-",
                i.deletions
              ] })
            ] })
          ]
        }
      ) }, i.path)) }),
      /* @__PURE__ */ n("div", { className: "ac-diff-code", role: "region", "aria-label": C?.path || "Diff", children: [
        /* @__PURE__ */ n("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ t("code", { children: C?.path }),
          /* @__PURE__ */ t("span", { className: "ac-muted", children: "Click any line to add an inline review comment" })
        ] }),
        N === "unified" ? /* @__PURE__ */ t("div", { className: "ac-code-table", children: l.map((i, J) => {
          const _ = i.newLine ?? i.oldLine, j = i.kind === "del" ? "old" : "new", Z = s.filter(
            (A) => A.path === C?.path && A.line === _ && A.side === j
          );
          return /* @__PURE__ */ n("div", { children: [
            /* @__PURE__ */ n(
              "div",
              {
                className: `ac-code-line ac-line-${i.kind}`,
                onClick: () => {
                  i.kind !== "hunk" && C && _ && v({ path: C.path, line: _, side: j });
                },
                children: [
                  /* @__PURE__ */ t("span", { className: "ac-ln", children: i.oldLine ?? "" }),
                  /* @__PURE__ */ t("span", { className: "ac-ln", children: i.newLine ?? "" }),
                  /* @__PURE__ */ t("span", { className: "ac-code-text", children: i.text })
                ]
              }
            ),
            Z.map((A) => /* @__PURE__ */ n("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ t("span", { children: A.body }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => y((ee) => ee.filter((te) => te.id !== A.id)),
                  children: "Remove"
                }
              )
            ] }, A.id)),
            h && C && h.path === C.path && h.line === _ && h.side === j && /* @__PURE__ */ n("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ t(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${C.path}:${_}...`,
                  value: a,
                  autoFocus: !0,
                  onChange: (A) => x(A.target.value),
                  onKeyDown: (A) => {
                    A.key === "Enter" ? (A.preventDefault(), M()) : A.key === "Escape" && v(null);
                  }
                }
              ),
              /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: M, children: "Add comment" }),
              /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => v(null), children: "Cancel" })
            ] })
          ] }, J);
        }) }) : /* @__PURE__ */ t("div", { className: "ac-split-table", children: E.map((i, J) => /* @__PURE__ */ n("div", { className: "ac-split-row", children: [
          /* @__PURE__ */ n(
            "div",
            {
              className: `ac-split-cell ac-line-${i.left?.kind ?? "empty"}`,
              onClick: () => {
                i.left && i.left.kind !== "hunk" && C && i.left.oldLine && v({ path: C.path, line: i.left.oldLine, side: "old" });
              },
              children: [
                /* @__PURE__ */ t("span", { className: "ac-ln", children: i.left?.oldLine ?? "" }),
                /* @__PURE__ */ t("span", { className: "ac-code-text", children: i.left?.text ?? "" })
              ]
            }
          ),
          /* @__PURE__ */ n(
            "div",
            {
              className: `ac-split-cell ac-line-${i.right?.kind ?? "empty"}`,
              onClick: () => {
                i.right && i.right.kind !== "hunk" && C && i.right.newLine && v({ path: C.path, line: i.right.newLine, side: "new" });
              },
              children: [
                /* @__PURE__ */ t("span", { className: "ac-ln", children: i.right?.newLine ?? "" }),
                /* @__PURE__ */ t("span", { className: "ac-code-text", children: i.right?.text ?? "" })
              ]
            }
          )
        ] }, J)) })
      ] })
    ] }),
    (s.length > 0 || P.length > 0) && /* @__PURE__ */ n("div", { className: "ac-review-footer", children: [
      /* @__PURE__ */ n("div", { className: "ac-review-send", children: [
        /* @__PURE__ */ t(
          "textarea",
          {
            className: "ac-textarea",
            rows: 2,
            placeholder: s.length > 0 ? `${s.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
            value: k,
            onChange: (i) => D(i.target.value),
            onKeyDown: F
          }
        ),
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: L || s.length === 0 && !k.trim(),
            onClick: () => {
              B();
            },
            children: [
              "Send Review (",
              s.length,
              ")"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ n("div", { className: "ac-git-actions", children: [
        /* @__PURE__ */ t(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Commit message...",
            value: $,
            onChange: (i) => g(i.target.value)
          }
        ),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn", disabled: L || !$.trim(), onClick: () => {
          d();
        }, children: "Commit" }),
        e.is_worktree && /* @__PURE__ */ n(X, { children: [
          /* @__PURE__ */ t("button", { type: "button", className: "ac-btn", disabled: L, onClick: () => {
            W();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: L, onClick: () => {
            O();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn", disabled: L, onClick: () => {
          K();
        }, children: "Self-Review" }),
        /* @__PURE__ */ t("button", { type: "button", className: "ac-btn", disabled: L, onClick: () => {
          T();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function z(e) {
  const [c, o] = m(null), [u, b] = m([]), [r, N] = m(null), [f, s] = m([]), y = se(async () => {
    if (e)
      try {
        const [h, v, a] = await Promise.all([
          S.getRun(e),
          S.diff(e),
          S.checkpoints(e)
        ]);
        o(h.run), b(h.events), N(v), s(a.checkpoints);
      } catch {
      }
  }, [e]);
  return U(() => {
    if (!e) {
      o(null), b([]), N(null), s([]);
      return;
    }
    y();
    let h = !1, v = null;
    return S.openRunSocket(e, 0).then((a) => {
      if (h) {
        a.close();
        return;
      }
      v = a, a.addEventListener("message", (x) => {
        try {
          const k = JSON.parse(String(x.data));
          b((D) => D.some(($) => $.seq === k.seq) ? D : [...D, k]), (k.type === "run.completed" || k.type === "run.failed" || k.type === "run.interrupted" || k.type === "diff.updated") && y();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      h = !0, v?.close();
    };
  }, [y, e]), { run: c, events: u, diff: r, checkpoints: f, refresh: y };
}
function be() {
  const e = q("code:workspaces", (d) => S.workspaces(d), { intervalMs: 15e3 }), c = q("code:runs", (d) => S.runs(void 0, d), { intervalMs: 5e3 }), o = q("code:engines", (d) => S.engines(d), { intervalMs: 6e4 }), u = q("code:health", (d) => S.health(d), { intervalMs: 15e3 }), b = q("code:approvals", (d) => S.approvals(void 0, d), { intervalMs: 5e3 }), r = e.data?.workspaces ?? [], N = e.data?.allow_web_add ?? !1, f = c.data?.runs ?? [], s = o.data?.engines ?? [], y = b.data?.approvals ?? [], h = y.filter((d) => d.status === "pending").length, v = u.data?.terminal_enabled ?? !1, [a, x] = m(""), [k, D] = m(""), [$, g] = m("diff"), [L, p] = m("runs"), [P, C] = m(null);
  U(() => {
    !a && f.length > 0 && x(f[0].id);
  }, [a, f]), U(() => {
    let d = !1, W = null;
    return S.openGlobalSocket().then((O) => {
      if (d) {
        O.close();
        return;
      }
      W = O, O.addEventListener("message", (K) => {
        try {
          const T = JSON.parse(String(K.data));
          if (T.type === "approval.requested") {
            const i = String(T.payload.tool_name || "tool");
            I("Approval required", { description: `${i} requested in run ${T.run_id}` }), ae.push({
              title: `Approval needed: ${i}`,
              type: "warning",
              category: "code-approval"
            }), b.refresh();
          } else T.type === "approval.resolved" ? b.refresh() : (T.type.startsWith("run.") || T.type === "diff.updated") && c.refresh();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      d = !0, W?.close();
    };
  }, [b, c]), U(() => {
    const d = () => C(r[0]?.id ?? ""), W = () => {
      g("inbox"), p("inbox");
    };
    return window.addEventListener("aiui-code:new-run", d), window.addEventListener("aiui-code:open-inbox", W), () => {
      window.removeEventListener("aiui-code:new-run", d), window.removeEventListener("aiui-code:open-inbox", W);
    };
  }, [r]);
  const l = z(a), E = z(k), M = (d, W) => {
    W && a && d !== a ? D((O) => O === d ? "" : d) : (x(d), k === d && D("")), p("thread");
  }, B = async (d) => {
    const W = await S.createRun(d);
    await c.refresh(), x(W.id), p("thread");
  }, F = async (d) => {
    await S.addWorkspace(d), await e.refresh();
  };
  return /* @__PURE__ */ n("div", { className: `ac-shell ac-mobile-${L}`, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ t("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((d) => /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${L === d ? "is-active" : ""}`,
        onClick: () => {
          p(d), (d === "diff" || d === "inbox") && g(d);
        },
        children: d === "inbox" && h > 0 ? `Inbox (${h})` : d[0].toUpperCase() + d.slice(1)
      },
      d
    )) }),
    /* @__PURE__ */ t("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ t(
      de,
      {
        workspaces: r,
        runs: f,
        allowWebAdd: N,
        activeRunId: a,
        splitRunId: k,
        pendingApprovals: h,
        onSelectRun: M,
        onNewRun: (d) => C(d ?? r[0]?.id ?? ""),
        onAddWorkspace: F,
        onOpenInbox: () => {
          g("inbox"), p("inbox");
        }
      }
    ) }),
    /* @__PURE__ */ n("main", { className: `ac-col-main ${k ? "is-split" : ""}`, children: [
      l.run ? /* @__PURE__ */ t(
        Y,
        {
          run: l.run,
          events: l.events,
          checkpoints: l.checkpoints,
          onRefresh: () => {
            l.refresh(), c.refresh();
          },
          onOpenDiff: () => {
            g("diff"), p("diff");
          }
        }
      ) : /* @__PURE__ */ n("div", { className: "ac-empty-center", children: [
        /* @__PURE__ */ t("h2", { children: "PraisonAI Code Workspace" }),
        /* @__PURE__ */ t("p", { className: "ac-muted", children: "Launch parallel coding agents across local folders and isolated git worktrees. Cmd/Ctrl-click a second run to compare side-by-side." }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: r.length === 0,
            onClick: () => C(r[0]?.id ?? ""),
            children: "+ New Agent Run"
          }
        )
      ] }),
      k && E.run && /* @__PURE__ */ n("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ n("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ n("span", { children: [
            "Split comparison: ",
            E.run.title
          ] }),
          /* @__PURE__ */ t("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => D(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ t(
          Y,
          {
            run: E.run,
            events: E.events,
            checkpoints: E.checkpoints,
            onRefresh: () => {
              E.refresh(), c.refresh();
            }
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ n("section", { className: "ac-col-right", "aria-label": "Diff review, Inbox, and Terminal", children: [
      /* @__PURE__ */ n("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": $ === "diff",
            className: `ac-tab ${$ === "diff" ? "is-active" : ""}`,
            onClick: () => g("diff"),
            children: [
              "Diff",
              l.run ? ` (${l.run.changed_files})` : ""
            ]
          }
        ),
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": $ === "inbox",
            className: `ac-tab ${$ === "inbox" ? "is-active" : ""}`,
            onClick: () => g("inbox"),
            children: [
              "Inbox",
              h > 0 ? ` (${h})` : ""
            ]
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": $ === "terminal",
            className: `ac-tab ${$ === "terminal" ? "is-active" : ""}`,
            onClick: () => g("terminal"),
            children: "Terminal"
          }
        )
      ] }),
      /* @__PURE__ */ n("div", { className: "ac-right-body", children: [
        $ === "diff" && l.run && /* @__PURE__ */ t(
          ue,
          {
            run: l.run,
            diff: l.diff,
            onRefresh: () => {
              l.refresh();
            },
            onCommentsSent: () => {
              l.refresh(), c.refresh();
            }
          }
        ),
        $ === "diff" && !l.run && /* @__PURE__ */ t("div", { className: "ac-empty", children: "Select or start a run to inspect live file diffs." }),
        $ === "inbox" && /* @__PURE__ */ t(
          le,
          {
            approvals: y,
            onRefresh: () => {
              b.refresh();
            },
            onSelectRun: (d) => M(d, !1)
          }
        ),
        $ === "terminal" && /* @__PURE__ */ t(
          oe,
          {
            workspaceId: l.run?.workspace_id ?? r[0]?.id ?? "",
            terminalEnabled: v,
            events: l.events
          }
        )
      ] })
    ] }),
    P !== null && /* @__PURE__ */ t(
      re,
      {
        workspaces: r,
        engines: s,
        defaultWorkspaceId: P || r[0]?.id,
        onClose: () => C(null),
        onCreate: B
      }
    )
  ] });
}
const Q = "aiui-code-plugin-styles";
function fe() {
  if (typeof document > "u" || document.getElementById(Q)) return;
  const e = document.createElement("link");
  e.id = Q, e.rel = "stylesheet", e.href = "/_plugins/code/code.css", document.head.appendChild(e);
}
fe();
ie("code", be);
V({
  id: "code.new-run",
  title: "New coding agent run",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
V({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  be as default
};
