import { openWebSocket as V, fetchJson as I, notify as R, Markdown as Z, useLiveData as j, notifications as se, registerPage as le, registerCommand as ne } from "@aiui/sdk";
import { jsxs as a, jsx as e, Fragment as ie } from "react/jsx-runtime";
import { useState as h, useEffect as B, useMemo as X, useRef as re, useCallback as oe } from "react";
const D = "/api/plugins/code", x = {
  health: (t) => I(`${D}/health`, { signal: t }),
  engines: (t) => I(`${D}/engines`, { signal: t }),
  workspaces: (t) => I(`${D}/workspaces`, { signal: t }),
  addWorkspace: (t, i) => I(`${D}/workspaces`, {
    method: "POST",
    body: { path: t, name: i }
  }),
  removeWorkspace: (t) => I(`${D}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, i = ".", r) => I(
    `${D}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(i)}`,
    { signal: r }
  ),
  runs: (t, i) => {
    const r = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return I(`${D}/runs${r}`, { signal: i });
  },
  getRun: (t, i) => I(`${D}/runs/${encodeURIComponent(t)}`, { signal: i }),
  createRun: (t) => I(`${D}/runs`, { method: "POST", body: t }),
  sendMessage: (t, i, r = [], m) => I(`${D}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: m ? { text: i, line_comments: r, mode: m } : { text: i, line_comments: r }
  }),
  steer: (t, i) => I(`${D}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: i }
  }),
  interrupt: (t) => I(`${D}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, i) => I(`${D}/runs/${encodeURIComponent(t)}/diff`, { signal: i }),
  commit: (t, i) => I(`${D}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: i }
  }),
  mergeWorktree: (t) => I(
    `${D}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => I(
    `${D}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => I(`${D}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, i, r = "") => I(`${D}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: i, body: r }
  }),
  checkpoints: (t, i) => I(`${D}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: i }),
  restoreCheckpoint: (t, i) => I(
    `${D}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(i)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, i) => {
    const r = t ? `?status=${encodeURIComponent(t)}` : "";
    return I(`${D}/approvals${r}`, { signal: i });
  },
  resolveApproval: (t, i, r = "once", m = "") => I(`${D}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: i, scope: r, feedback: m }
  }),
  openRunSocket: (t, i = 0) => V(`${D}/ws/runs/${encodeURIComponent(t)}?after_seq=${i}`),
  openGlobalSocket: () => V(`${D}/ws/events`),
  openPtySocket: (t) => V(`${D}/ws/pty/${encodeURIComponent(t)}`)
};
function de({ approvals: t, runs: i, onRefresh: r, onSelectRun: m }) {
  const [y, o] = h({}), [k, b] = h(""), C = t.filter((s) => s.status === "pending"), g = i.filter((s) => s.mode === "plan" && s.status === "completed"), d = i.filter((s) => s.status === "failed"), S = C.length + g.length + d.length, p = async (s, c, u = "once") => {
    b(s);
    try {
      await x.resolveApproval(s, c, u, y[s] || ""), R(c ? "Action approved" : "Action denied", {
        description: u === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), r();
    } catch (w) {
      R("Approval update failed", { description: String(w), type: "error" });
    } finally {
      b("");
    }
  }, P = async (s) => {
    b(s);
    try {
      await x.sendMessage(s, "Plan approved — implement the approved plan now.", [], "safe"), R("Plan approved", { description: "Switched run to safe execution mode" }), r(), m(s);
    } catch (c) {
      R("Failed to start plan execution", { description: String(c), type: "error" });
    } finally {
      b("");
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
    t.length === 0 && g.length === 0 && d.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      g.map((s) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          s.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(s.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: k === s.id,
            onClick: () => {
              P(s.id);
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
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(s.id), children: "Inspect run" })
        ] }),
        s.error && /* @__PURE__ */ e("p", { className: "ac-error", children: s.error })
      ] }, `failed-${s.id}`)),
      t.map((s) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${s.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: s.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: s.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(s.run_id), children: "Open run" })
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
              value: y[s.id] || "",
              onChange: (c) => o((u) => ({ ...u, [s.id]: c.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: k === s.id,
                onClick: () => {
                  p(s.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            s.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: k === s.id,
                onClick: () => {
                  p(s.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: k === s.id,
                onClick: () => {
                  p(s.id, !1, "once");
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
function pe({
  workspaces: t,
  engines: i,
  defaultWorkspaceId: r,
  onClose: m,
  onCreate: y
}) {
  const [o, k] = h(r || t[0]?.id || ""), [b, C] = h(i.find((n) => n.available)?.id || "praisonai"), [g, d] = h(""), [S, p] = h("safe"), [P, s] = h(!0), [c, u] = h(""), [w, N] = h([]), [O, $] = h(""), [L, v] = h(!1), [f, U] = h("");
  B(() => {
    if (!o) {
      N([]);
      return;
    }
    const n = new AbortController();
    return x.workspaceFiles(o, ".", n.signal).then((A) => N(A.files.slice(0, 60))).catch(() => N([])), () => n.abort();
  }, [o]);
  const J = O.trim() ? w.filter((n) => n.path.toLowerCase().includes(O.trim().toLowerCase())).slice(0, 8) : w.slice(0, 8), M = (n) => {
    const A = `@${n}`;
    u((T) => T.includes(A) ? T : T ? `${T}
${A} ` : `${A} `);
  }, K = async (n) => {
    if (n.preventDefault(), !(!o || !c.trim())) {
      v(!0), U("");
      try {
        await y({ workspace_id: o, prompt: c.trim(), engine: b, model: g.trim(), mode: S, worktree: P }), m();
      } catch (A) {
        U(A instanceof Error ? A.message : String(A));
      } finally {
        v(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (n) => {
    K(n);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: m, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: o, onChange: (n) => k(n.target.value), children: t.map((n) => /* @__PURE__ */ a("option", { value: n.id, children: [
        n.name,
        " (",
        n.path,
        ")"
      ] }, n.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: b, onChange: (n) => C(n.target.value), children: i.map((n) => /* @__PURE__ */ a("option", { value: n.id, children: [
          n.label,
          " ",
          n.available ? "" : "(not installed)"
        ] }, n.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: S, onChange: (n) => p(n.target.value), children: [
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
          value: g,
          onChange: (n) => d(n.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: P, onChange: (n) => s(n.target.checked) }),
      /* @__PURE__ */ e("span", { children: "Isolate run in a dedicated git worktree" })
    ] }),
    w.length > 0 && /* @__PURE__ */ a("div", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Attach @file context" }),
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "Filter workspace files to @mention…",
          value: O,
          onChange: (n) => $(n.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: J.map((n) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => M(n.path),
          children: [
            "@",
            n.path,
            n.is_dir ? "/" : ""
          ]
        },
        n.path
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
          value: c,
          onChange: (n) => u(n.target.value)
        }
      )
    ] }),
    f && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: f }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: m, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: L || !c.trim(), children: L ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
function ee({ run: t, events: i, checkpoints: r, onRefresh: m, onOpenDiff: y }) {
  const [o, k] = h(""), [b, C] = h(!1), g = X(() => {
    let c = -1;
    for (let w = i.length - 1; w >= 0; w--)
      if (i[w].type === "message.completed") {
        c = w;
        break;
      }
    const u = [];
    for (let w = c + 1; w < i.length; w++)
      i[w].type === "message.delta" && u.push(String(i[w].payload.text || ""));
    return u.join("");
  }, [i]), d = async (c) => {
    if (c.preventDefault(), !!o.trim()) {
      C(!0);
      try {
        t.status === "running" ? (await x.steer(t.id, o.trim()), R("Steering queued", { description: t.title })) : await x.sendMessage(t.id, o.trim()), k(""), m();
      } catch (u) {
        R("Failed to send", { description: String(u), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, S = async () => {
    C(!0);
    try {
      await x.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), R("Plan approved", { description: "Switched run to safe execution mode" }), m();
    } catch (c) {
      R("Execution failed to start", { description: String(c), type: "error" });
    } finally {
      C(!1);
    }
  }, p = async () => {
    const c = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(c), R("CLI attach command copied", { description: c });
    } catch {
      R("CLI attach command", { description: c });
    }
  }, P = async () => {
    try {
      await x.interrupt(t.id), m();
    } catch (c) {
      R("Interrupt failed", { description: String(c), type: "error" });
    }
  }, s = async (c) => {
    if (window.confirm(`Restore files to checkpoint ${c}?`))
      try {
        await x.restoreCheckpoint(t.id, c), R("Checkpoint restored", { description: c }), m();
      } catch (u) {
        R("Restore failed", { description: String(u), type: "error" });
      }
  };
  return /* @__PURE__ */ a("div", { className: "ac-thread", "data-testid": `run-thread-${t.id}`, children: [
    /* @__PURE__ */ a("header", { className: "ac-thread-head", children: [
      /* @__PURE__ */ a("div", { className: "ac-thread-title", title: t.cwd, children: [
        /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${t.status}`, "aria-hidden": "true" }),
        /* @__PURE__ */ e("h3", { children: t.title }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: t.engine }),
        t.branch && /* @__PURE__ */ e("span", { className: "ac-chip", children: t.branch }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: t.mode }),
        t.is_worktree && /* @__PURE__ */ e("span", { className: "ac-chip", children: "worktree" })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-xs",
            title: "Copy terminal attach command for this run",
            onClick: () => {
              p();
            },
            children: "Copy CLI"
          }
        ),
        y && /* @__PURE__ */ a("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: y, children: [
          "Diff (",
          t.changed_files,
          ")"
        ] }),
        t.status === "running" && /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger ac-btn-xs", onClick: () => {
          P();
        }, children: "Stop" })
      ] })
    ] }),
    r.length > 0 && /* @__PURE__ */ a("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ e("span", { className: "ac-muted", children: "Checkpoints:" }),
      r.slice(0, 5).map((c) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${c.message || c.id}`,
          onClick: () => {
            s(c.id);
          },
          children: [
            "Restore ",
            c.id.slice(0, 8)
          ]
        },
        c.id
      ))
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-events", children: [
      i.map((c) => c.type === "message.user" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-user", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: "You" }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: String(c.payload.text || "") })
      ] }, c.seq) : c.type === "message.completed" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: t.engine }),
        /* @__PURE__ */ e(Z, { children: String(c.payload.text || "") })
      ] }, c.seq) : c.type === "step.thinking" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ e("summary", { children: "Thinking" }),
        /* @__PURE__ */ e("p", { children: String(c.payload.text || "") })
      ] }, c.seq) : c.type === "tool.call" || c.type === "tool.result" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ a("summary", { children: [
          c.type === "tool.call" ? "Tool" : "Result",
          ": ",
          String(c.payload.tool || "action")
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(c.payload, null, 2) })
      ] }, c.seq) : c.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
        "Steered mid-flight: ",
        String(c.payload.instruction || "")
      ] }, c.seq) : c.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error", role: "alert", children: [
        "Run failed: ",
        String(c.payload.error || "Unknown error")
      ] }, c.seq) : null),
      g && /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant ac-msg-streaming", "data-testid": "streaming-message", children: [
        /* @__PURE__ */ a("div", { className: "ac-msg-label", children: [
          t.engine,
          " · streaming…"
        ] }),
        /* @__PURE__ */ e(Z, { children: g })
      ] }),
      t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
        /* @__PURE__ */ e("span", { children: "Plan ready for review." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: b,
            onClick: () => {
              S();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: (c) => {
      d(c);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: t.status === "running" ? "Steer this running agent mid-flight…" : "Send a follow-up instruction…",
          value: o,
          onChange: (c) => k(c.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: b || !o.trim(), children: t.status === "running" ? "Steer" : "Send" })
    ] })
  ] });
}
function he({ workspaceId: t, terminalEnabled: i, events: r }) {
  const [m, y] = h(""), [o, k] = h(""), [b, C] = h(!1), g = re(null);
  B(() => {
    if (!i || !t) return;
    let p = !1;
    return x.openPtySocket(t).then((P) => {
      if (p) {
        P.close();
        return;
      }
      g.current = P, C(!0), P.addEventListener("message", (s) => {
        y((c) => (c + String(s.data)).slice(-2e4));
      }), P.addEventListener("close", () => C(!1));
    }).catch(() => C(!1)), () => {
      p = !0, g.current?.close(), g.current = null;
    };
  }, [i, t]);
  const d = (p) => {
    p.preventDefault(), !(!g.current || !b) && (g.current.send(JSON.stringify({ type: "input", data: `${o}
` })), k(""));
  }, S = r.filter((p) => p.type === "tool.call" || p.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: i ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ e("span", { className: "ac-chip", children: i ? b ? "Connected" : "Disconnected" : "Read-only log" })
    ] }),
    i ? /* @__PURE__ */ a(ie, { children: [
      /* @__PURE__ */ e("pre", { className: "ac-term-output", children: m || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: d, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: o,
            onChange: (p) => k(p.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !b, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: S.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : S.map((p) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      p.type,
      "] ",
      JSON.stringify(p.payload, null, 2)
    ] }, p.seq)) })
  ] });
}
function me({
  workspaces: t,
  runs: i,
  allowWebAdd: r,
  activeRunId: m,
  splitRunId: y,
  pendingApprovals: o,
  onSelectRun: k,
  onNewRun: b,
  onAddWorkspace: C,
  onRemoveWorkspace: g,
  onOpenInbox: d
}) {
  const [S, p] = h(!1), [P, s] = h(""), [c, u] = h(""), w = async () => {
    if (P.trim()) {
      u("");
      try {
        await C(P.trim()), s(""), p(!1);
      } catch (N) {
        u(N instanceof Error ? N.message : String(N));
      }
    }
  };
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and runs", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-head", children: [
      /* @__PURE__ */ e("span", { className: "ac-brand", children: "PraisonAI Code" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ a("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: d, "aria-label": "Agent Inbox", children: [
          "Inbox",
          o > 0 ? ` (${o})` : ""
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            onClick: () => b(t[0]?.id),
            disabled: t.length === 0,
            children: "+ Run"
          }
        )
      ] })
    ] }),
    r && /* @__PURE__ */ e("div", { className: "ac-add-ws", children: S ? /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "/path/to/repo",
          value: P,
          autoFocus: !0,
          onChange: (N) => s(N.target.value),
          onKeyDown: (N) => {
            N.key === "Enter" && w(), N.key === "Escape" && p(!1);
          }
        }
      ),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
          w();
        }, children: "Add" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => p(!1), children: "Cancel" })
      ] }),
      c && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: c })
    ] }) : /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs ac-w-full", onClick: () => p(!0), children: "+ Add Workspace Folder" }) }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty", children: [
        "No workspaces registered. Start with ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        " or add a folder above."
      ] }),
      t.map((N) => {
        const O = i.filter(($) => $.workspace_id === N.id);
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a("div", { className: "ac-ws-title", children: [
              /* @__PURE__ */ e("strong", { children: N.name }),
              N.branch && /* @__PURE__ */ e("span", { className: "ac-chip", children: N.branch })
            ] }),
            /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `New run in ${N.name}`,
                  onClick: () => b(N.id),
                  children: "+"
                }
              ),
              r && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `Remove workspace ${N.name}`,
                  title: `Remove ${N.name}`,
                  onClick: () => {
                    g(N.id);
                  },
                  children: "×"
                }
              )
            ] })
          ] }),
          O.length === 0 ? /* @__PURE__ */ e("p", { className: "ac-muted ac-ws-empty", children: "No runs yet" }) : /* @__PURE__ */ e("ul", { className: "ac-run-list", children: O.map(($) => {
            const L = $.id === m, v = $.id === y;
            return /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: `ac-run-item ${L ? "is-active" : ""} ${v ? "is-split" : ""}`,
                title: "Click to open; Cmd/Ctrl-click for 2-pane split view",
                onClick: (f) => k($.id, f.metaKey || f.ctrlKey),
                children: [
                  /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                    /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${$.status}`, "aria-hidden": "true" }),
                    /* @__PURE__ */ e("span", { className: "ac-run-title", children: $.title })
                  ] }),
                  /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                    /* @__PURE__ */ e("span", { children: $.engine }),
                    $.branch && /* @__PURE__ */ e("span", { children: $.branch }),
                    ($.additions > 0 || $.deletions > 0) && /* @__PURE__ */ a("span", { children: [
                      /* @__PURE__ */ a("span", { className: "ac-add", children: [
                        "+",
                        $.additions
                      ] }),
                      " ",
                      /* @__PURE__ */ a("span", { className: "ac-del", children: [
                        "-",
                        $.deletions
                      ] })
                    ] })
                  ] })
                ]
              }
            ) }, $.id);
          }) })
        ] }, N.id);
      })
    ] })
  ] });
}
const ue = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function be(t) {
  if (!t) return [];
  const i = [];
  let r = 0, m = 0, y = !1;
  for (const o of t.split(`
`)) {
    const k = ue.exec(o);
    if (k) {
      r = Number(k[1]), m = Number(k[2]), y = !0, i.push({ kind: "hunk", oldLine: null, newLine: null, text: o });
      continue;
    }
    y && (o.startsWith("+") ? i.push({ kind: "add", oldLine: null, newLine: m++, text: o.slice(1) }) : o.startsWith("-") ? i.push({ kind: "del", oldLine: r++, newLine: null, text: o.slice(1) }) : o.startsWith(" ") && i.push({ kind: "context", oldLine: r++, newLine: m++, text: o.slice(1) }));
  }
  return i;
}
function fe(t) {
  const i = [];
  let r = 0;
  for (; r < t.length; ) {
    const m = t[r];
    if (m.kind === "hunk" || m.kind === "context") {
      i.push({ left: m, right: m }), r++;
      continue;
    }
    const y = [], o = [];
    for (; r < t.length && t[r].kind === "del"; ) y.push(t[r++]);
    for (; r < t.length && t[r].kind === "add"; ) o.push(t[r++]);
    const k = Math.max(y.length, o.length);
    for (let b = 0; b < k; b++)
      i.push({ left: y[b] ?? null, right: o[b] ?? null });
  }
  return i;
}
function ye({ run: t, diff: i, onRefresh: r, onCommentsSent: m }) {
  const [y, o] = h(""), [k, b] = h("unified"), [C, g] = h([]), [d, S] = h(null), [p, P] = h(""), [s, c] = h(""), [u, w] = h(""), [N, O] = h(null), [$, L] = h(!1), v = i?.files ?? [];
  B(() => {
    v.length > 0 && !v.some((l) => l.path === y) && o(v[0].path);
  }, [v, y]);
  const f = v.find((l) => l.path === y) ?? v[0] ?? null, U = X(() => be(f?.patch ?? ""), [f?.patch]), J = X(() => fe(U), [U]), M = () => {
    !d || !p.trim() || (g((l) => [
      ...l,
      {
        id: `${d.path}:${d.side}:${d.line}:${Date.now()}`,
        path: d.path,
        line: d.line,
        side: d.side,
        body: p.trim()
      }
    ]), P(""), S(null));
  }, K = async () => {
    if (!(C.length === 0 && !s.trim())) {
      L(!0);
      try {
        await x.sendMessage(t.id, s.trim(), C), g([]), c(""), R("Review feedback sent", { description: `Sent to ${t.title}` }), m();
      } catch (l) {
        R("Failed to send feedback", { description: String(l), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, n = (l) => {
    (l.metaKey || l.ctrlKey) && l.key === "Enter" && (l.preventDefault(), K());
  }, A = async () => {
    if (u.trim()) {
      L(!0);
      try {
        const l = await x.commit(t.id, u.trim());
        w(""), R("Committed changes", { description: `Commit ${l.sha}` }), r();
      } catch (l) {
        R("Commit failed", { description: String(l), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, T = async () => {
    L(!0);
    try {
      const l = await x.mergeWorktree(t.id);
      R("Worktree merged", { description: `Merged ${l.branch}` }), r();
    } catch (l) {
      R("Merge failed", { description: String(l), type: "error" });
    } finally {
      L(!1);
    }
  }, H = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      L(!0);
      try {
        await x.discardWorktree(t.id), R("Worktree discarded", { description: t.branch }), r();
      } catch (l) {
        R("Discard failed", { description: String(l), type: "error" });
      } finally {
        L(!1);
      }
    }
  }, q = async () => {
    L(!0);
    try {
      const l = await x.openshipReview(t.id);
      O({ kind: "Self-Review", data: l }), R("OpenShip Self-Review", {
        description: l.available ? `Branch ${String(l.branch || t.branch)} checked` : String(l.error || "Unavailable")
      });
    } catch (l) {
      R("OpenShip Review failed", { description: String(l), type: "error" });
    } finally {
      L(!1);
    }
  }, G = async () => {
    L(!0);
    try {
      const l = await x.openshipDraftPr(t.id, t.title);
      O({ kind: "Draft PR", data: l }), R("OpenShip Draft PR", {
        description: String(l.url || l.error || l.result || "Draft PR requested")
      });
    } catch (l) {
      R("Draft PR failed", { description: String(l), type: "error" });
    } finally {
      L(!1);
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-diff-pane", "data-testid": "diff-review-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("div", { className: "ac-diff-meta", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Changed files (",
          v.length,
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
            className: `ac-btn ac-btn-xs ${k === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => b("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${k === "split" ? "ac-btn-active" : ""}`,
            onClick: () => b("split"),
            children: "Split"
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
      ] })
    ] }),
    v.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: "ac-diff-layout", children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: v.map((l) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${f?.path === l.path ? "is-selected" : ""}`,
          onClick: () => o(l.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": f?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: f?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to add an inline review comment" })
        ] }),
        k === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: U.map((l, Q) => {
          const _ = l.newLine ?? l.oldLine, F = l.kind === "del" ? "old" : "new", Y = C.filter(
            (W) => W.path === f?.path && W.line === _ && W.side === F
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${l.kind}`,
                onClick: () => {
                  l.kind !== "hunk" && f && _ && S({ path: f.path, line: _, side: F });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: l.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: l.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: l.text })
                ]
              }
            ),
            Y.map((W) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: W.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => g((E) => E.filter((z) => z.id !== W.id)),
                  children: "Remove"
                }
              )
            ] }, W.id)),
            d && f && d.path === f.path && d.line === _ && d.side === F && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${f.path}:${_}...`,
                  value: p,
                  autoFocus: !0,
                  onChange: (W) => P(W.target.value),
                  onKeyDown: (W) => {
                    W.key === "Enter" ? (W.preventDefault(), M()) : W.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: M, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, Q);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: J.map((l, Q) => {
          const _ = l.left?.oldLine ?? null, F = l.right?.newLine ?? null, Y = C.filter(
            (E) => E.path === f?.path && (E.side === "old" && _ !== null && E.line === _ || E.side === "new" && F !== null && E.line === F)
          ), W = !!(d && f && d.path === f.path) && (d?.side === "old" && _ !== null && d.line === _ || d?.side === "new" && F !== null && d.line === F);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${l.left?.kind ?? "empty"}`,
                  onClick: () => {
                    l.left && l.left.kind !== "hunk" && f && l.left.oldLine && S({ path: f.path, line: l.left.oldLine, side: "old" });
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
                    l.right && l.right.kind !== "hunk" && f && l.right.newLine && S({ path: f.path, line: l.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: l.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: l.right?.text ?? "" })
                  ]
                }
              )
            ] }),
            Y.map((E) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ a("span", { children: [
                "[",
                E.side,
                ":",
                E.line,
                "] ",
                E.body
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => g((z) => z.filter((ce) => ce.id !== E.id)),
                  children: "Remove"
                }
              )
            ] }, E.id)),
            W && d && f && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${f.path}:${d.line} (${d.side})...`,
                  value: p,
                  autoFocus: !0,
                  onChange: (E) => P(E.target.value),
                  onKeyDown: (E) => {
                    E.key === "Enter" ? (E.preventDefault(), M()) : E.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: M, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, Q);
        }) })
      ] })
    ] }),
    N && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          N.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => O(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(N.data, null, 2) })
    ] }),
    (C.length > 0 || v.length > 0) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
        /* @__PURE__ */ e(
          "textarea",
          {
            className: "ac-textarea",
            rows: 2,
            placeholder: C.length > 0 ? `${C.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
            value: s,
            onChange: (l) => c(l.target.value),
            onKeyDown: n
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: $ || C.length === 0 && !s.trim(),
            onClick: () => {
              K();
            },
            children: [
              "Send Review (",
              C.length,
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
            value: u,
            onChange: (l) => w(l.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $ || !u.trim(), onClick: () => {
          A();
        }, children: "Commit" }),
        t.is_worktree && /* @__PURE__ */ a(ie, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
            T();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: $, onClick: () => {
            H();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
          q();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
          G();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function te(t) {
  const [i, r] = h(null), [m, y] = h([]), [o, k] = h(null), [b, C] = h([]), g = oe(async () => {
    if (t)
      try {
        const [d, S, p] = await Promise.all([
          x.getRun(t),
          x.diff(t),
          x.checkpoints(t)
        ]);
        r(d.run), y(d.events), k(S), C(p.checkpoints);
      } catch {
      }
  }, [t]);
  return B(() => {
    if (!t) {
      r(null), y([]), k(null), C([]);
      return;
    }
    g();
    let d = !1, S = null;
    return x.openRunSocket(t, 0).then((p) => {
      if (d) {
        p.close();
        return;
      }
      S = p, p.addEventListener("message", (P) => {
        try {
          const s = JSON.parse(String(P.data));
          y((c) => c.some((u) => u.seq === s.seq) ? c : [...c, s]), (s.type === "run.completed" || s.type === "run.failed" || s.type === "run.interrupted" || s.type === "diff.updated") && g();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      d = !0, S?.close();
    };
  }, [g, t]), { run: i, events: m, diff: o, checkpoints: b, refresh: g };
}
function ve() {
  const t = j("code:workspaces", (n) => x.workspaces(n), { intervalMs: 15e3 }), i = j("code:runs", (n) => x.runs(void 0, n), { intervalMs: 5e3 }), r = j("code:engines", (n) => x.engines(n), { intervalMs: 6e4 }), m = j("code:health", (n) => x.health(n), { intervalMs: 15e3 }), y = j("code:approvals", (n) => x.approvals(void 0, n), { intervalMs: 5e3 }), o = t.data?.workspaces ?? [], k = t.data?.allow_web_add ?? !1, b = i.data?.runs ?? [], C = r.data?.engines ?? [], g = y.data?.approvals ?? [], d = g.filter((n) => n.status === "pending").length + b.filter((n) => n.mode === "plan" && n.status === "completed" || n.status === "failed").length, S = m.data?.terminal_enabled ?? !1, [p, P] = h(""), [s, c] = h(""), [u, w] = h("diff"), [N, O] = h("runs"), [$, L] = h(null);
  B(() => {
    !p && b.length > 0 && P(b[0].id);
  }, [p, b]), B(() => {
    let n = !1, A = null;
    return x.openGlobalSocket().then((T) => {
      if (n) {
        T.close();
        return;
      }
      A = T, T.addEventListener("message", (H) => {
        try {
          const q = JSON.parse(String(H.data));
          if (q.type === "approval.requested") {
            const G = String(q.payload.tool_name || "tool");
            R("Approval required", { description: `${G} requested in run ${q.run_id}` }), se.push({
              title: `Approval needed: ${G}`,
              type: "warning",
              category: "code-approval"
            }), y.refresh();
          } else q.type === "approval.resolved" ? y.refresh() : (q.type.startsWith("run.") || q.type === "diff.updated") && i.refresh();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      n = !0, A?.close();
    };
  }, [y, i]), B(() => {
    const n = () => L(o[0]?.id ?? ""), A = () => {
      w("inbox"), O("inbox");
    };
    return window.addEventListener("aiui-code:new-run", n), window.addEventListener("aiui-code:open-inbox", A), () => {
      window.removeEventListener("aiui-code:new-run", n), window.removeEventListener("aiui-code:open-inbox", A);
    };
  }, [o]);
  const v = te(p), f = te(s), U = (n, A) => {
    A && p && n !== p ? c((T) => T === n ? "" : n) : (P(n), s === n && c("")), O("thread");
  }, J = async (n) => {
    const A = await x.createRun(n);
    await i.refresh(), P(A.id), O("thread");
  }, M = async (n) => {
    await x.addWorkspace(n), await t.refresh();
  }, K = async (n) => {
    await x.removeWorkspace(n), await t.refresh();
  };
  return /* @__PURE__ */ a("div", { className: `ac-shell ac-mobile-${N}`, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((n) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${N === n ? "is-active" : ""}`,
        onClick: () => {
          O(n), (n === "diff" || n === "inbox") && w(n);
        },
        children: n === "inbox" && d > 0 ? `Inbox (${d})` : n[0].toUpperCase() + n.slice(1)
      },
      n
    )) }),
    /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      me,
      {
        workspaces: o,
        runs: b,
        allowWebAdd: k,
        activeRunId: p,
        splitRunId: s,
        pendingApprovals: d,
        onSelectRun: U,
        onNewRun: (n) => L(n ?? o[0]?.id ?? ""),
        onAddWorkspace: M,
        onRemoveWorkspace: K,
        onOpenInbox: () => {
          w("inbox"), O("inbox");
        }
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${s ? "is-split" : ""}`, children: [
      v.run ? /* @__PURE__ */ e(
        ee,
        {
          run: v.run,
          events: v.events,
          checkpoints: v.checkpoints,
          onRefresh: () => {
            v.refresh(), i.refresh();
          },
          onOpenDiff: () => {
            w("diff"), O("diff");
          }
        }
      ) : /* @__PURE__ */ a("div", { className: "ac-empty-center", children: [
        /* @__PURE__ */ e("h2", { children: "PraisonAI Code Workspace" }),
        /* @__PURE__ */ e("p", { className: "ac-muted", children: "Launch parallel coding agents across local folders and isolated git worktrees. Cmd/Ctrl-click a second run to compare side-by-side." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: o.length === 0,
            onClick: () => L(o[0]?.id ?? ""),
            children: "+ New Agent Run"
          }
        )
      ] }),
      s && f.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Split comparison: ",
            f.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => c(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ee,
          {
            run: f.run,
            events: f.events,
            checkpoints: f.checkpoints,
            onRefresh: () => {
              f.refresh(), i.refresh();
            }
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("section", { className: "ac-col-right", "aria-label": "Diff review, Inbox, and Terminal", children: [
      /* @__PURE__ */ a("div", { className: "ac-right-tabs", role: "tablist", children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": u === "diff",
            className: `ac-tab ${u === "diff" ? "is-active" : ""}`,
            onClick: () => w("diff"),
            children: [
              "Diff",
              v.run ? ` (${v.run.changed_files})` : ""
            ]
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": u === "inbox",
            className: `ac-tab ${u === "inbox" ? "is-active" : ""}`,
            onClick: () => w("inbox"),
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
            "aria-selected": u === "terminal",
            className: `ac-tab ${u === "terminal" ? "is-active" : ""}`,
            onClick: () => w("terminal"),
            children: "Terminal"
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        u === "diff" && v.run && /* @__PURE__ */ e(
          ye,
          {
            run: v.run,
            diff: v.diff,
            onRefresh: () => {
              v.refresh();
            },
            onCommentsSent: () => {
              v.refresh(), i.refresh();
            }
          }
        ),
        u === "diff" && !v.run && /* @__PURE__ */ e("div", { className: "ac-empty", children: "Select or start a run to inspect live file diffs." }),
        u === "inbox" && /* @__PURE__ */ e(
          de,
          {
            approvals: g,
            runs: b,
            onRefresh: () => {
              y.refresh(), i.refresh(), v.refresh();
            },
            onSelectRun: (n) => U(n, !1)
          }
        ),
        u === "terminal" && /* @__PURE__ */ e(
          he,
          {
            workspaceId: v.run?.workspace_id ?? o[0]?.id ?? "",
            terminalEnabled: S,
            events: v.events
          }
        )
      ] })
    ] }),
    $ !== null && /* @__PURE__ */ e(
      pe,
      {
        workspaces: o,
        engines: C,
        defaultWorkspaceId: $ || o[0]?.id,
        onClose: () => L(null),
        onCreate: J
      }
    )
  ] });
}
const ae = "aiui-code-plugin-styles";
function ge() {
  if (typeof document > "u" || document.getElementById(ae)) return;
  const t = document.createElement("link");
  t.id = ae, t.rel = "stylesheet", t.href = "/_plugins/code/code.css", document.head.appendChild(t);
}
ge();
le("code", ve);
ne({
  id: "code.new-run",
  title: "New coding agent run",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:new-run"));
  }
});
ne({
  id: "code.open-inbox",
  title: "Open coding Agent Inbox",
  group: "PraisonAI Code",
  run: () => {
    window.dispatchEvent(new CustomEvent("aiui-code:open-inbox"));
  }
});
export {
  ve as default
};
