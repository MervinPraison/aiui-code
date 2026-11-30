import { openWebSocket as V, fetchJson as I, notify as P, Markdown as Z, useLiveData as H, notifications as le, registerPage as re, registerCommand as ne } from "@aiui/sdk";
import { jsxs as a, jsx as e, Fragment as ie } from "react/jsx-runtime";
import { useState as u, useEffect as K, useMemo as X, useRef as se, useCallback as oe } from "react";
const D = "/api/plugins/code", x = {
  health: (t) => I(`${D}/health`, { signal: t }),
  engines: (t) => I(`${D}/engines`, { signal: t }),
  workspaces: (t) => I(`${D}/workspaces`, { signal: t }),
  addWorkspace: (t, s) => I(`${D}/workspaces`, {
    method: "POST",
    body: { path: t, name: s }
  }),
  removeWorkspace: (t) => I(`${D}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, s = ".", r) => I(
    `${D}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(s)}`,
    { signal: r }
  ),
  runs: (t, s) => {
    const r = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return I(`${D}/runs${r}`, { signal: s });
  },
  getRun: (t, s) => I(`${D}/runs/${encodeURIComponent(t)}`, { signal: s }),
  createRun: (t) => I(`${D}/runs`, { method: "POST", body: t }),
  sendMessage: (t, s, r = [], b) => I(`${D}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: b ? { text: s, line_comments: r, mode: b } : { text: s, line_comments: r }
  }),
  steer: (t, s) => I(`${D}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: s }
  }),
  interrupt: (t) => I(`${D}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, s) => I(`${D}/runs/${encodeURIComponent(t)}/diff`, { signal: s }),
  commit: (t, s) => I(`${D}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: s }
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
  openshipDraftPr: (t, s, r = "") => I(`${D}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: s, body: r }
  }),
  checkpoints: (t, s) => I(`${D}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: s }),
  restoreCheckpoint: (t, s) => I(
    `${D}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(s)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, s) => {
    const r = t ? `?status=${encodeURIComponent(t)}` : "";
    return I(`${D}/approvals${r}`, { signal: s });
  },
  resolveApproval: (t, s, r = "once", b = "") => I(`${D}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: s, scope: r, feedback: b }
  }),
  openRunSocket: (t, s = 0) => V(`${D}/ws/runs/${encodeURIComponent(t)}?after_seq=${s}`),
  openGlobalSocket: () => V(`${D}/ws/events`),
  openPtySocket: (t) => V(`${D}/ws/pty/${encodeURIComponent(t)}`)
};
function de({ approvals: t, runs: s, onRefresh: r, onSelectRun: b }) {
  const [y, o] = u({}), [w, v] = u(""), C = t.filter((c) => c.status === "pending"), g = s.filter((c) => c.mode === "plan" && c.status === "completed"), p = s.filter((c) => c.status === "failed"), S = C.length + g.length + p.length, h = async (c, i, f = "once") => {
    v(c);
    try {
      await x.resolveApproval(c, i, f, y[c] || ""), P(i ? "Action approved" : "Action denied", {
        description: f === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), r();
    } catch (N) {
      P("Approval update failed", { description: String(N), type: "error" });
    } finally {
      v("");
    }
  }, R = async (c) => {
    v(c);
    try {
      await x.sendMessage(c, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched run to safe execution mode" }), r(), b(c);
    } catch (i) {
      P("Failed to start plan execution", { description: String(i), type: "error" });
    } finally {
      v("");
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
    t.length === 0 && g.length === 0 && p.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      g.map((c) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          c.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => b(c.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: w === c.id,
            onClick: () => {
              R(c.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${c.id}`)),
      p.map((c) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            c.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => b(c.id), children: "Inspect run" })
        ] }),
        c.error && /* @__PURE__ */ e("p", { className: "ac-error", children: c.error })
      ] }, `failed-${c.id}`)),
      t.map((c) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${c.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: c.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: c.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => b(c.run_id), children: "Open run" })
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
              value: y[c.id] || "",
              onChange: (i) => o((f) => ({ ...f, [c.id]: i.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: w === c.id,
                onClick: () => {
                  h(c.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            c.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: w === c.id,
                onClick: () => {
                  h(c.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: w === c.id,
                onClick: () => {
                  h(c.id, !1, "once");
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
function pe({
  workspaces: t,
  engines: s,
  defaultWorkspaceId: r,
  onClose: b,
  onCreate: y
}) {
  const [o, w] = u(r || t[0]?.id || ""), [v, C] = u(s.find((d) => d.available)?.id || "praisonai"), [g, p] = u(""), [S, h] = u("safe"), [R, c] = u(!0), [i, f] = u(""), [N, k] = u([]), [A, $] = u(""), [_, L] = u(!1), [m, T] = u("");
  K(() => {
    if (!o) {
      k([]);
      return;
    }
    const d = new AbortController();
    return x.workspaceFiles(o, ".", d.signal).then((l) => k(l.files.slice(0, 60))).catch(() => k([])), () => d.abort();
  }, [o]);
  const J = A.trim() ? N.filter((d) => d.path.toLowerCase().includes(A.trim().toLowerCase())).slice(0, 8) : N.slice(0, 8), q = (d) => {
    const l = `@${d}`;
    f((O) => O.includes(l) ? O : O ? `${O}
${l} ` : `${l} `);
  }, j = async (d) => {
    if (d.preventDefault(), !(!o || !i.trim())) {
      L(!0), T("");
      try {
        await y({ workspace_id: o, prompt: i.trim(), engine: v, model: g.trim(), mode: S, worktree: R }), b();
      } catch (l) {
        T(l instanceof Error ? l.message : String(l));
      } finally {
        L(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (d) => {
    j(d);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: b, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: o, onChange: (d) => w(d.target.value), children: t.map((d) => /* @__PURE__ */ a("option", { value: d.id, children: [
        d.name,
        " (",
        d.path,
        ")"
      ] }, d.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: v, onChange: (d) => C(d.target.value), children: s.map((d) => /* @__PURE__ */ a("option", { value: d.id, children: [
          d.label,
          " ",
          d.available ? "" : "(not installed)"
        ] }, d.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: S, onChange: (d) => h(d.target.value), children: [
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
          onChange: (d) => p(d.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: R, onChange: (d) => c(d.target.checked) }),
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
          value: A,
          onChange: (d) => $(d.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: J.map((d) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => q(d.path),
          children: [
            "@",
            d.path,
            d.is_dir ? "/" : ""
          ]
        },
        d.path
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
          value: i,
          onChange: (d) => f(d.target.value)
        }
      )
    ] }),
    m && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: m }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: b, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: _ || !i.trim(), children: _ ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
function ee({ run: t, events: s, checkpoints: r, onRefresh: b, onOpenDiff: y }) {
  const [o, w] = u(""), [v, C] = u(!1), g = X(() => {
    let i = -1;
    for (let N = s.length - 1; N >= 0; N--)
      if (s[N].type === "message.completed") {
        i = N;
        break;
      }
    const f = [];
    for (let N = i + 1; N < s.length; N++)
      s[N].type === "message.delta" && f.push(String(s[N].payload.text || ""));
    return f.join("");
  }, [s]), p = async (i) => {
    if (i.preventDefault(), !!o.trim()) {
      C(!0);
      try {
        t.status === "running" ? (await x.steer(t.id, o.trim()), P("Steering queued", { description: t.title })) : await x.sendMessage(t.id, o.trim()), w(""), b();
      } catch (f) {
        P("Failed to send", { description: String(f), type: "error" });
      } finally {
        C(!1);
      }
    }
  }, S = async () => {
    C(!0);
    try {
      await x.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), P("Plan approved", { description: "Switched run to safe execution mode" }), b();
    } catch (i) {
      P("Execution failed to start", { description: String(i), type: "error" });
    } finally {
      C(!1);
    }
  }, h = async () => {
    const i = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(i), P("CLI attach command copied", { description: i });
    } catch {
      P("CLI attach command", { description: i });
    }
  }, R = async () => {
    try {
      await x.interrupt(t.id), b();
    } catch (i) {
      P("Interrupt failed", { description: String(i), type: "error" });
    }
  }, c = async (i) => {
    if (window.confirm(`Restore files to checkpoint ${i}?`))
      try {
        await x.restoreCheckpoint(t.id, i), P("Checkpoint restored", { description: i }), b();
      } catch (f) {
        P("Restore failed", { description: String(f), type: "error" });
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
              h();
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
          R();
        }, children: "Stop" })
      ] })
    ] }),
    r.length > 0 && /* @__PURE__ */ a("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ e("span", { className: "ac-muted", children: "Checkpoints:" }),
      r.slice(0, 5).map((i) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${i.message || i.id}`,
          onClick: () => {
            c(i.id);
          },
          children: [
            "Restore ",
            i.id.slice(0, 8)
          ]
        },
        i.id
      ))
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-events", children: [
      s.map((i) => i.type === "message.user" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-user", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: "You" }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: String(i.payload.text || "") })
      ] }, i.seq) : i.type === "message.completed" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: t.engine }),
        /* @__PURE__ */ e(Z, { children: String(i.payload.text || "") })
      ] }, i.seq) : i.type === "step.thinking" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ e("summary", { children: "Thinking" }),
        /* @__PURE__ */ e("p", { children: String(i.payload.text || "") })
      ] }, i.seq) : i.type === "tool.call" || i.type === "tool.result" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ a("summary", { children: [
          i.type === "tool.call" ? "Tool" : "Result",
          ": ",
          String(i.payload.tool || "action")
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(i.payload, null, 2) })
      ] }, i.seq) : i.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
        "Steered mid-flight: ",
        String(i.payload.instruction || "")
      ] }, i.seq) : i.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error", role: "alert", children: [
        "Run failed: ",
        String(i.payload.error || "Unknown error")
      ] }, i.seq) : null),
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
            disabled: v,
            onClick: () => {
              S();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: (i) => {
      p(i);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: t.status === "running" ? "Steer this running agent mid-flight…" : "Send a follow-up instruction…",
          value: o,
          onChange: (i) => w(i.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: v || !o.trim(), children: t.status === "running" ? "Steer" : "Send" })
    ] })
  ] });
}
function he({ workspaceId: t, terminalEnabled: s, events: r }) {
  const [b, y] = u(""), [o, w] = u(""), [v, C] = u(!1), g = se(null);
  K(() => {
    if (!s || !t) return;
    let h = !1;
    return x.openPtySocket(t).then((R) => {
      if (h) {
        R.close();
        return;
      }
      g.current = R, C(!0), R.addEventListener("message", (c) => {
        y((i) => (i + String(c.data)).slice(-2e4));
      }), R.addEventListener("close", () => C(!1));
    }).catch(() => C(!1)), () => {
      h = !0, g.current?.close(), g.current = null;
    };
  }, [s, t]);
  const p = (h) => {
    h.preventDefault(), !(!g.current || !v) && (g.current.send(JSON.stringify({ type: "input", data: `${o}
` })), w(""));
  }, S = r.filter((h) => h.type === "tool.call" || h.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: s ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ e("span", { className: "ac-chip", children: s ? v ? "Connected" : "Disconnected" : "Read-only log" })
    ] }),
    s ? /* @__PURE__ */ a(ie, { children: [
      /* @__PURE__ */ e("pre", { className: "ac-term-output", children: b || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: p, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: o,
            onChange: (h) => w(h.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !v, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: S.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : S.map((h) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      h.type,
      "] ",
      JSON.stringify(h.payload, null, 2)
    ] }, h.seq)) })
  ] });
}
function me({
  workspaces: t,
  runs: s,
  allowWebAdd: r,
  activeRunId: b,
  splitRunId: y,
  pendingApprovals: o,
  onSelectRun: w,
  onNewRun: v,
  onAddWorkspace: C,
  onRemoveWorkspace: g,
  onOpenInbox: p
}) {
  const [S, h] = u(!1), [R, c] = u(""), [i, f] = u(""), N = async () => {
    if (R.trim()) {
      f("");
      try {
        await C(R.trim()), c(""), h(!1);
      } catch (k) {
        f(k instanceof Error ? k.message : String(k));
      }
    }
  };
  return /* @__PURE__ */ a("aside", { className: "ac-sidebar", "aria-label": "Coding workspaces and runs", children: [
    /* @__PURE__ */ a("div", { className: "ac-sidebar-head", children: [
      /* @__PURE__ */ e("span", { className: "ac-brand", children: "PraisonAI Code" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ a("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: p, "aria-label": "Agent Inbox", children: [
          "Inbox",
          o > 0 ? ` (${o})` : ""
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            onClick: () => v(t[0]?.id),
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
          value: R,
          autoFocus: !0,
          onChange: (k) => c(k.target.value),
          onKeyDown: (k) => {
            k.key === "Enter" && N(), k.key === "Escape" && h(!1);
          }
        }
      ),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
          N();
        }, children: "Add" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => h(!1), children: "Cancel" })
      ] }),
      i && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: i })
    ] }) : /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs ac-w-full", onClick: () => h(!0), children: "+ Add Workspace Folder" }) }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty", children: [
        "No workspaces registered. Start with ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        " or add a folder above."
      ] }),
      t.map((k) => {
        const A = s.filter(($) => $.workspace_id === k.id);
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a("div", { className: "ac-ws-title", children: [
              /* @__PURE__ */ e("strong", { children: k.name }),
              k.branch && /* @__PURE__ */ e("span", { className: "ac-chip", children: k.branch })
            ] }),
            /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `New run in ${k.name}`,
                  onClick: () => v(k.id),
                  children: "+"
                }
              ),
              r && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `Remove workspace ${k.name}`,
                  title: `Remove ${k.name}`,
                  onClick: () => {
                    g(k.id);
                  },
                  children: "×"
                }
              )
            ] })
          ] }),
          A.length === 0 ? /* @__PURE__ */ e("p", { className: "ac-muted ac-ws-empty", children: "No runs yet" }) : /* @__PURE__ */ e("ul", { className: "ac-run-list", children: A.map(($) => {
            const _ = $.id === b, L = $.id === y;
            return /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: `ac-run-item ${_ ? "is-active" : ""} ${L ? "is-split" : ""}`,
                title: "Click to open; Cmd/Ctrl-click for 2-pane split view",
                onClick: (m) => w($.id, m.metaKey || m.ctrlKey),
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
        ] }, k.id);
      })
    ] })
  ] });
}
const ue = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function be(t) {
  if (!t) return [];
  const s = [];
  let r = 0, b = 0, y = !1;
  for (const o of t.split(`
`)) {
    const w = ue.exec(o);
    if (w) {
      r = Number(w[1]), b = Number(w[2]), y = !0, s.push({ kind: "hunk", oldLine: null, newLine: null, text: o });
      continue;
    }
    y && (o.startsWith("+") ? s.push({ kind: "add", oldLine: null, newLine: b++, text: o.slice(1) }) : o.startsWith("-") ? s.push({ kind: "del", oldLine: r++, newLine: null, text: o.slice(1) }) : o.startsWith(" ") && s.push({ kind: "context", oldLine: r++, newLine: b++, text: o.slice(1) }));
  }
  return s;
}
function fe(t) {
  const s = [];
  let r = 0;
  for (; r < t.length; ) {
    const b = t[r];
    if (b.kind === "hunk" || b.kind === "context") {
      s.push({ left: b, right: b }), r++;
      continue;
    }
    const y = [], o = [];
    for (; r < t.length && t[r].kind === "del"; ) y.push(t[r++]);
    for (; r < t.length && t[r].kind === "add"; ) o.push(t[r++]);
    const w = Math.max(y.length, o.length);
    for (let v = 0; v < w; v++)
      s.push({ left: y[v] ?? null, right: o[v] ?? null });
  }
  return s;
}
function ve({ run: t, diff: s, onRefresh: r, onCommentsSent: b }) {
  const [y, o] = u(""), [w, v] = u("unified"), [C, g] = u([]), [p, S] = u(null), [h, R] = u(""), [c, i] = u(""), [f, N] = u(""), [k, A] = u(null), [$, _] = u(!1), L = s?.files ?? [];
  K(() => {
    L.length > 0 && !L.some((n) => n.path === y) && o(L[0].path);
  }, [L, y]);
  const m = L.find((n) => n.path === y) ?? L[0] ?? null, T = X(() => be(m?.patch ?? ""), [m?.patch]), J = X(() => fe(T), [T]), q = () => {
    !p || !h.trim() || (g((n) => [
      ...n,
      {
        id: `${p.path}:${p.side}:${p.line}:${Date.now()}`,
        path: p.path,
        line: p.line,
        side: p.side,
        body: h.trim()
      }
    ]), R(""), S(null));
  }, j = async () => {
    if (!(C.length === 0 && !c.trim())) {
      _(!0);
      try {
        await x.sendMessage(t.id, c.trim(), C), g([]), i(""), P("Review feedback sent", { description: `Sent to ${t.title}` }), b();
      } catch (n) {
        P("Failed to send feedback", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, d = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), j());
  }, l = async () => {
    if (f.trim()) {
      _(!0);
      try {
        const n = await x.commit(t.id, f.trim());
        N(""), P("Committed changes", { description: `Commit ${n.sha}` }), r();
      } catch (n) {
        P("Commit failed", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, O = async () => {
    _(!0);
    try {
      const n = await x.mergeWorktree(t.id);
      P("Worktree merged", { description: `Merged ${n.branch}` }), r();
    } catch (n) {
      P("Merge failed", { description: String(n), type: "error" });
    } finally {
      _(!1);
    }
  }, B = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      _(!0);
      try {
        await x.discardWorktree(t.id), P("Worktree discarded", { description: t.branch }), r();
      } catch (n) {
        P("Discard failed", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, Q = async () => {
    _(!0);
    try {
      const n = await x.openshipReview(t.id);
      A({ kind: "Self-Review", data: n }), P("OpenShip Self-Review", {
        description: n.available ? `Branch ${String(n.branch || t.branch)} checked` : String(n.error || "Unavailable")
      });
    } catch (n) {
      P("OpenShip Review failed", { description: String(n), type: "error" });
    } finally {
      _(!1);
    }
  }, U = async () => {
    _(!0);
    try {
      const n = await x.openshipDraftPr(t.id, t.title);
      A({ kind: "Draft PR", data: n }), P("OpenShip Draft PR", {
        description: String(n.url || n.error || n.result || "Draft PR requested")
      });
    } catch (n) {
      P("Draft PR failed", { description: String(n), type: "error" });
    } finally {
      _(!1);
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
        s && /* @__PURE__ */ a("span", { className: "ac-stat", children: [
          /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            s.additions
          ] }),
          " ",
          /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            s.deletions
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
    L.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "No uncommitted changes in this workspace yet." }) : /* @__PURE__ */ a("div", { className: "ac-diff-layout", children: [
      /* @__PURE__ */ e("ul", { className: "ac-file-list", "aria-label": "Changed files", children: L.map((n) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: `ac-file-item ${m?.path === n.path ? "is-selected" : ""}`,
          onClick: () => o(n.path),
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": m?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: m?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to add an inline review comment" })
        ] }),
        w === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: T.map((n, G) => {
          const M = n.newLine ?? n.oldLine, F = n.kind === "del" ? "old" : "new", Y = C.filter(
            (W) => W.path === m?.path && W.line === M && W.side === F
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${n.kind}`,
                onClick: () => {
                  n.kind !== "hunk" && m && M && S({ path: m.path, line: M, side: F });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.text })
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
            p && m && p.path === m.path && p.line === M && p.side === F && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${m.path}:${M}...`,
                  value: h,
                  autoFocus: !0,
                  onChange: (W) => R(W.target.value),
                  onKeyDown: (W) => {
                    W.key === "Enter" ? (W.preventDefault(), q()) : W.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: q, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, G);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: J.map((n, G) => {
          const M = n.left?.oldLine ?? null, F = n.right?.newLine ?? null, Y = C.filter(
            (E) => E.path === m?.path && (E.side === "old" && M !== null && E.line === M || E.side === "new" && F !== null && E.line === F)
          ), W = !!(p && m && p.path === m.path) && (p?.side === "old" && M !== null && p.line === M || p?.side === "new" && F !== null && p.line === F);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${n.left?.kind ?? "empty"}`,
                  onClick: () => {
                    n.left && n.left.kind !== "hunk" && m && n.left.oldLine && S({ path: m.path, line: n.left.oldLine, side: "old" });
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
                    n.right && n.right.kind !== "hunk" && m && n.right.newLine && S({ path: m.path, line: n.right.newLine, side: "new" });
                  },
                  children: [
                    /* @__PURE__ */ e("span", { className: "ac-ln", children: n.right?.newLine ?? "" }),
                    /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.right?.text ?? "" })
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
            W && p && m && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${m.path}:${p.line} (${p.side})...`,
                  value: h,
                  autoFocus: !0,
                  onChange: (E) => R(E.target.value),
                  onKeyDown: (E) => {
                    E.key === "Enter" ? (E.preventDefault(), q()) : E.key === "Escape" && S(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: q, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => S(null), children: "Cancel" })
            ] })
          ] }, G);
        }) })
      ] })
    ] }),
    k && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          k.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(k.data, null, 2) })
    ] }),
    (C.length > 0 || L.length > 0) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
        /* @__PURE__ */ e(
          "textarea",
          {
            className: "ac-textarea",
            rows: 2,
            placeholder: C.length > 0 ? `${C.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
            value: c,
            onChange: (n) => i(n.target.value),
            onKeyDown: d
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: $ || C.length === 0 && !c.trim(),
            onClick: () => {
              j();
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
            value: f,
            onChange: (n) => N(n.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $ || !f.trim(), onClick: () => {
          l();
        }, children: "Commit" }),
        t.is_worktree && /* @__PURE__ */ a(ie, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
            O();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: $, onClick: () => {
            B();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
          Q();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: $, onClick: () => {
          U();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function te(t) {
  const [s, r] = u(null), [b, y] = u([]), [o, w] = u(null), [v, C] = u([]), g = oe(async () => {
    if (t)
      try {
        const [p, S, h] = await Promise.all([
          x.getRun(t),
          x.diff(t),
          x.checkpoints(t)
        ]);
        r(p.run), y(p.events), w(S), C(h.checkpoints);
      } catch {
      }
  }, [t]);
  return K(() => {
    if (!t) {
      r(null), y([]), w(null), C([]);
      return;
    }
    g();
    let p = !1, S = null;
    return x.openRunSocket(t, 0).then((h) => {
      if (p) {
        h.close();
        return;
      }
      S = h, h.addEventListener("message", (R) => {
        try {
          const c = JSON.parse(String(R.data));
          y((i) => i.some((f) => f.seq === c.seq) ? i : [...i, c]), (c.type === "run.completed" || c.type === "run.failed" || c.type === "run.interrupted" || c.type === "diff.updated") && g();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      p = !0, S?.close();
    };
  }, [g, t]), { run: s, events: b, diff: o, checkpoints: v, refresh: g };
}
function ye() {
  const t = H("code:workspaces", (l) => x.workspaces(l), { intervalMs: 15e3 }), s = H("code:runs", (l) => x.runs(void 0, l), { intervalMs: 5e3 }), r = H("code:engines", (l) => x.engines(l), { intervalMs: 6e4 }), b = H("code:health", (l) => x.health(l), { intervalMs: 15e3 }), y = H("code:approvals", (l) => x.approvals(void 0, l), { intervalMs: 5e3 }), o = t.data?.workspaces ?? [], w = t.data?.allow_web_add ?? !1, v = s.data?.runs ?? [], C = r.data?.engines ?? [], g = y.data?.approvals ?? [], p = g.filter((l) => l.status === "pending").length + v.filter((l) => l.mode === "plan" && l.status === "completed" || l.status === "failed").length, S = b.data?.terminal_enabled ?? !1, [h, R] = u(""), [c, i] = u(""), [f, N] = u("diff"), [k, A] = u("runs"), [$, _] = u(null);
  K(() => {
    !h && v.length > 0 && R(v[0].id);
  }, [h, v]);
  const L = se({
    workspaces: t.refresh,
    runs: s.refresh,
    approvals: y.refresh
  });
  L.current = {
    workspaces: t.refresh,
    runs: s.refresh,
    approvals: y.refresh
  }, K(() => {
    let l = !1, O = null;
    return x.openGlobalSocket().then((B) => {
      if (l) {
        B.close();
        return;
      }
      O = B, B.addEventListener("message", (Q) => {
        try {
          const U = JSON.parse(String(Q.data));
          if (U.type === "approval.requested") {
            const n = String(U.payload.tool_name || "tool");
            P("Approval required", { description: `${n} requested in run ${U.run_id}` }), le.push({
              title: `Approval needed: ${n}`,
              type: "warning",
              category: "code-approval"
            }), L.current.approvals();
          } else if (U.type === "approval.resolved")
            L.current.approvals();
          else if (U.type === "ui.control") {
            const n = U.payload;
            if (typeof n.run_id == "string" && n.run_id && (R(n.run_id), A("thread")), n.clear_split === !0 ? i("") : typeof n.split_run_id == "string" && n.split_run_id && i(n.split_run_id), (n.tab === "diff" || n.tab === "inbox" || n.tab === "terminal") && (N(n.tab), (n.tab === "diff" || n.tab === "inbox") && A(n.tab)), n.open_new_run === !0) {
              const G = typeof n.workspace_id == "string" && n.workspace_id ? n.workspace_id : "";
              _(G);
            }
            (n.refresh === !0 || n.run_id || n.split_run_id) && (L.current.workspaces(), L.current.runs(), L.current.approvals());
          } else (U.type.startsWith("run.") || U.type === "diff.updated") && L.current.runs();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      l = !0, O?.close();
    };
  }, []), K(() => {
    const l = () => _(o[0]?.id ?? ""), O = () => {
      N("inbox"), A("inbox");
    };
    return window.addEventListener("aiui-code:new-run", l), window.addEventListener("aiui-code:open-inbox", O), () => {
      window.removeEventListener("aiui-code:new-run", l), window.removeEventListener("aiui-code:open-inbox", O);
    };
  }, [o]);
  const m = te(h), T = te(c), J = (l, O) => {
    O && h && l !== h ? i((B) => B === l ? "" : l) : (R(l), c === l && i("")), A("thread");
  }, q = async (l) => {
    const O = await x.createRun(l);
    await s.refresh(), R(O.id), A("thread");
  }, j = async (l) => {
    await x.addWorkspace(l), await t.refresh();
  }, d = async (l) => {
    await x.removeWorkspace(l), await t.refresh();
  };
  return /* @__PURE__ */ a("div", { className: `ac-shell ac-mobile-${k}`, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((l) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${k === l ? "is-active" : ""}`,
        onClick: () => {
          A(l), (l === "diff" || l === "inbox") && N(l);
        },
        children: l === "inbox" && p > 0 ? `Inbox (${p})` : l[0].toUpperCase() + l.slice(1)
      },
      l
    )) }),
    /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      me,
      {
        workspaces: o,
        runs: v,
        allowWebAdd: w,
        activeRunId: h,
        splitRunId: c,
        pendingApprovals: p,
        onSelectRun: J,
        onNewRun: (l) => _(l ?? o[0]?.id ?? ""),
        onAddWorkspace: j,
        onRemoveWorkspace: d,
        onOpenInbox: () => {
          N("inbox"), A("inbox");
        }
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${c ? "is-split" : ""}`, children: [
      m.run ? /* @__PURE__ */ e(
        ee,
        {
          run: m.run,
          events: m.events,
          checkpoints: m.checkpoints,
          onRefresh: () => {
            m.refresh(), s.refresh();
          },
          onOpenDiff: () => {
            N("diff"), A("diff");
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
            onClick: () => _(o[0]?.id ?? ""),
            children: "+ New Agent Run"
          }
        )
      ] }),
      c && T.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Split comparison: ",
            T.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => i(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ee,
          {
            run: T.run,
            events: T.events,
            checkpoints: T.checkpoints,
            onRefresh: () => {
              T.refresh(), s.refresh();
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
            "aria-selected": f === "diff",
            className: `ac-tab ${f === "diff" ? "is-active" : ""}`,
            onClick: () => N("diff"),
            children: [
              "Diff",
              m.run ? ` (${m.run.changed_files})` : ""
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
            onClick: () => N("inbox"),
            children: [
              "Inbox",
              p > 0 ? ` (${p})` : ""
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
            onClick: () => N("terminal"),
            children: "Terminal"
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        f === "diff" && m.run && /* @__PURE__ */ e(
          ve,
          {
            run: m.run,
            diff: m.diff,
            onRefresh: () => {
              m.refresh();
            },
            onCommentsSent: () => {
              m.refresh(), s.refresh();
            }
          }
        ),
        f === "diff" && !m.run && /* @__PURE__ */ e("div", { className: "ac-empty", children: "Select or start a run to inspect live file diffs." }),
        f === "inbox" && /* @__PURE__ */ e(
          de,
          {
            approvals: g,
            runs: v,
            onRefresh: () => {
              y.refresh(), s.refresh(), m.refresh();
            },
            onSelectRun: (l) => J(l, !1)
          }
        ),
        f === "terminal" && /* @__PURE__ */ e(
          he,
          {
            workspaceId: m.run?.workspace_id ?? o[0]?.id ?? "",
            terminalEnabled: S,
            events: m.events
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
        onClose: () => _(null),
        onCreate: q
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
re("code", ye);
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
  ye as default
};
