import { openWebSocket as V, fetchJson as I, notify as R, Markdown as te, useLiveData as G, notifications as le, registerPage as re, registerCommand as se } from "@aiui/sdk";
import { jsxs as a, jsx as e, Fragment as X } from "react/jsx-runtime";
import { useState as u, useEffect as B, useMemo as Z, useRef as ee, useCallback as oe } from "react";
const P = "/api/plugins/code", x = {
  health: (t) => I(`${P}/health`, { signal: t }),
  engines: (t) => I(`${P}/engines`, { signal: t }),
  workspaces: (t) => I(`${P}/workspaces`, { signal: t }),
  addWorkspace: (t, c) => I(`${P}/workspaces`, {
    method: "POST",
    body: { path: t, name: c }
  }),
  removeWorkspace: (t) => I(`${P}/workspaces/${encodeURIComponent(t)}`, { method: "DELETE" }),
  workspaceFiles: (t, c = ".", r) => I(
    `${P}/workspaces/${encodeURIComponent(t)}/files?dir=${encodeURIComponent(c)}`,
    { signal: r }
  ),
  runs: (t, c) => {
    const r = t ? `?workspace_id=${encodeURIComponent(t)}` : "";
    return I(`${P}/runs${r}`, { signal: c });
  },
  getRun: (t, c) => I(`${P}/runs/${encodeURIComponent(t)}`, { signal: c }),
  createRun: (t) => I(`${P}/runs`, { method: "POST", body: t }),
  sendMessage: (t, c, r = [], m) => I(`${P}/runs/${encodeURIComponent(t)}/message`, {
    method: "POST",
    body: m ? { text: c, line_comments: r, mode: m } : { text: c, line_comments: r }
  }),
  steer: (t, c) => I(`${P}/runs/${encodeURIComponent(t)}/steer`, {
    method: "POST",
    body: { instruction: c }
  }),
  interrupt: (t) => I(`${P}/runs/${encodeURIComponent(t)}/interrupt`, {
    method: "POST"
  }),
  diff: (t, c) => I(`${P}/runs/${encodeURIComponent(t)}/diff`, { signal: c }),
  commit: (t, c) => I(`${P}/runs/${encodeURIComponent(t)}/commit`, {
    method: "POST",
    body: { message: c }
  }),
  mergeWorktree: (t) => I(
    `${P}/runs/${encodeURIComponent(t)}/worktree/merge`,
    { method: "POST", body: {} }
  ),
  discardWorktree: (t) => I(
    `${P}/runs/${encodeURIComponent(t)}/worktree/discard`,
    { method: "POST", body: {} }
  ),
  openshipReview: (t) => I(`${P}/runs/${encodeURIComponent(t)}/openship/review`, {
    method: "POST",
    body: {}
  }),
  openshipDraftPr: (t, c, r = "") => I(`${P}/runs/${encodeURIComponent(t)}/openship/draft-pr`, {
    method: "POST",
    body: { title: c, body: r }
  }),
  checkpoints: (t, c) => I(`${P}/runs/${encodeURIComponent(t)}/checkpoints`, { signal: c }),
  restoreCheckpoint: (t, c) => I(
    `${P}/runs/${encodeURIComponent(t)}/checkpoints/${encodeURIComponent(c)}/restore`,
    { method: "POST", body: {} }
  ),
  approvals: (t, c) => {
    const r = t ? `?status=${encodeURIComponent(t)}` : "";
    return I(`${P}/approvals${r}`, { signal: c });
  },
  resolveApproval: (t, c, r = "once", m = "") => I(`${P}/approvals/${encodeURIComponent(t)}/resolve`, {
    method: "POST",
    body: { approved: c, scope: r, feedback: m }
  }),
  openRunSocket: (t, c = 0) => V(`${P}/ws/runs/${encodeURIComponent(t)}?after_seq=${c}`),
  openGlobalSocket: () => V(`${P}/ws/events`),
  openPtySocket: (t) => V(`${P}/ws/pty/${encodeURIComponent(t)}`)
};
function de({ approvals: t, runs: c, onRefresh: r, onSelectRun: m }) {
  const [y, o] = u({}), [w, f] = u(""), k = t.filter((i) => i.status === "pending"), v = c.filter((i) => i.mode === "plan" && i.status === "completed"), d = c.filter((i) => i.status === "failed"), $ = k.length + v.length + d.length, g = async (i, s, b = "once") => {
    f(i);
    try {
      await x.resolveApproval(i, s, b, y[i] || ""), R(s ? "Action approved" : "Action denied", {
        description: b === "always" ? "Saved narrow allow rule outside repo" : void 0
      }), r();
    } catch (N) {
      R("Approval update failed", { description: String(N), type: "error" });
    } finally {
      f("");
    }
  }, D = async (i) => {
    f(i);
    try {
      await x.sendMessage(i, "Plan approved — implement the approved plan now.", [], "safe"), R("Plan approved", { description: "Switched run to safe execution mode" }), r(), m(i);
    } catch (s) {
      R("Failed to start plan execution", { description: String(s), type: "error" });
    } finally {
      f("");
    }
  };
  return /* @__PURE__ */ a("div", { className: "ac-inbox", "data-testid": "agent-inbox", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ a("strong", { children: [
        "Agent Inbox (",
        $,
        " active)"
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: r, children: "Refresh" })
    ] }),
    t.length === 0 && v.length === 0 && d.length === 0 ? /* @__PURE__ */ e("div", { className: "ac-empty", children: "All caught up — no pending approvals, plans, or roadblocks." }) : /* @__PURE__ */ a("ul", { className: "ac-approval-list", children: [
      v.map((i) => /* @__PURE__ */ e("li", { className: "ac-approval-card is-pending", children: /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "Plan ready: ",
          i.title
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: "plan" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(i.id), children: "Review plan" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: w === i.id,
            onClick: () => {
              D(i.id);
            },
            children: "Approve Plan & Execute"
          }
        )
      ] }) }, `plan-${i.id}`)),
      d.map((i) => /* @__PURE__ */ a("li", { className: "ac-approval-card is-failed", children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ a("strong", { children: [
            "Run failed: ",
            i.title
          ] }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.engine }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(i.id), children: "Inspect run" })
        ] }),
        i.error && /* @__PURE__ */ e("p", { className: "ac-error", children: i.error })
      ] }, `failed-${i.id}`)),
      t.map((i) => /* @__PURE__ */ a("li", { className: `ac-approval-card is-${i.status}`, children: [
        /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
          /* @__PURE__ */ e("strong", { children: i.tool_name }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.risk_level }),
          /* @__PURE__ */ e("span", { className: "ac-chip", children: i.status }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => m(i.run_id), children: "Open run" })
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
              value: y[i.id] || "",
              onChange: (s) => o((b) => ({ ...b, [i.id]: s.target.value }))
            }
          ),
          /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-primary ac-btn-xs",
                disabled: w === i.id,
                onClick: () => {
                  g(i.id, !0, "once");
                },
                children: "Approve Once"
              }
            ),
            i.risk_level !== "critical" && /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-xs",
                disabled: w === i.id,
                onClick: () => {
                  g(i.id, !0, "always");
                },
                children: "Allow Always"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                className: "ac-btn ac-btn-danger ac-btn-xs",
                disabled: w === i.id,
                onClick: () => {
                  g(i.id, !1, "once");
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
function pe({
  workspaces: t,
  engines: c,
  defaultWorkspaceId: r,
  onClose: m,
  onCreate: y
}) {
  const [o, w] = u(r || t[0]?.id || ""), [f, k] = u(c.find((p) => p.available)?.id || "praisonai"), [v, d] = u(""), [$, g] = u("safe"), [D, i] = u(!0), [s, b] = u(""), [N, C] = u([]), [A, S] = u(""), [_, L] = u(!1), [h, W] = u("");
  B(() => {
    if (!o) {
      C([]);
      return;
    }
    const p = new AbortController();
    return x.workspaceFiles(o, ".", p.signal).then((l) => C(l.files.slice(0, 60))).catch(() => C([])), () => p.abort();
  }, [o]);
  const J = A.trim() ? N.filter((p) => p.path.toLowerCase().includes(A.trim().toLowerCase())).slice(0, 8) : N.slice(0, 8), q = (p) => {
    const l = `@${p}`;
    b((O) => O.includes(l) ? O : O ? `${O}
${l} ` : `${l} `);
  }, j = async (p) => {
    if (p.preventDefault(), !(!o || !s.trim())) {
      L(!0), W("");
      try {
        await y({ workspace_id: o, prompt: s.trim(), engine: f, model: v.trim(), mode: $, worktree: D }), m();
      } catch (l) {
        W(l instanceof Error ? l.message : String(l));
      } finally {
        L(!1);
      }
    }
  };
  return /* @__PURE__ */ e("div", { className: "ac-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": "Start new coding agent run", children: /* @__PURE__ */ a("form", { className: "ac-modal", onSubmit: (p) => {
    j(p);
  }, children: [
    /* @__PURE__ */ a("div", { className: "ac-modal-head", children: [
      /* @__PURE__ */ e("h2", { children: "New Agent Run" }),
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", "aria-label": "Close", onClick: m, children: "Close" })
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-field", children: [
      /* @__PURE__ */ e("span", { children: "Workspace" }),
      /* @__PURE__ */ e("select", { className: "ac-input", value: o, onChange: (p) => w(p.target.value), children: t.map((p) => /* @__PURE__ */ a("option", { value: p.id, children: [
        p.name,
        " (",
        p.path,
        ")"
      ] }, p.id)) })
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-grid-2", children: [
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Engine" }),
        /* @__PURE__ */ e("select", { className: "ac-input", value: f, onChange: (p) => k(p.target.value), children: c.map((p) => /* @__PURE__ */ a("option", { value: p.id, children: [
          p.label,
          " ",
          p.available ? "" : "(not installed)"
        ] }, p.id)) })
      ] }),
      /* @__PURE__ */ a("label", { className: "ac-field", children: [
        /* @__PURE__ */ e("span", { children: "Mode" }),
        /* @__PURE__ */ a("select", { className: "ac-input", value: $, onChange: (p) => g(p.target.value), children: [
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
          value: v,
          onChange: (p) => d(p.target.value)
        }
      )
    ] }),
    /* @__PURE__ */ a("label", { className: "ac-checkbox", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: D, onChange: (p) => i(p.target.checked) }),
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
          onChange: (p) => S(p.target.value)
        }
      ),
      /* @__PURE__ */ e("div", { className: "ac-file-pills", "aria-label": "Workspace files", children: J.map((p) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          onClick: () => q(p.path),
          children: [
            "@",
            p.path,
            p.is_dir ? "/" : ""
          ]
        },
        p.path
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
          value: s,
          onChange: (p) => b(p.target.value)
        }
      )
    ] }),
    h && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: h }),
    /* @__PURE__ */ a("div", { className: "ac-modal-foot", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", onClick: m, children: "Cancel" }),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: _ || !s.trim(), children: _ ? "Starting…" : "Start Run" })
    ] })
  ] }) });
}
function ae({ run: t, events: c, checkpoints: r, onRefresh: m, onOpenDiff: y }) {
  const [o, w] = u(""), [f, k] = u(!1), v = Z(() => {
    let s = -1;
    for (let N = c.length - 1; N >= 0; N--)
      if (c[N].type === "message.completed") {
        s = N;
        break;
      }
    const b = [];
    for (let N = s + 1; N < c.length; N++)
      c[N].type === "message.delta" && b.push(String(c[N].payload.text || ""));
    return b.join("");
  }, [c]), d = async (s) => {
    if (s.preventDefault(), !!o.trim()) {
      k(!0);
      try {
        t.status === "running" ? (await x.steer(t.id, o.trim()), R("Steering queued", { description: t.title })) : await x.sendMessage(t.id, o.trim()), w(""), m();
      } catch (b) {
        R("Failed to send", { description: String(b), type: "error" });
      } finally {
        k(!1);
      }
    }
  }, $ = async () => {
    k(!0);
    try {
      await x.sendMessage(t.id, "Plan approved — implement the approved plan now.", [], "safe"), R("Plan approved", { description: "Switched run to safe execution mode" }), m();
    } catch (s) {
      R("Execution failed to start", { description: String(s), type: "error" });
    } finally {
      k(!1);
    }
  }, g = async () => {
    const s = `cd ${JSON.stringify(t.cwd)} && praisonai code --session ${t.session_id}`;
    try {
      await navigator.clipboard.writeText(s), R("CLI attach command copied", { description: s });
    } catch {
      R("CLI attach command", { description: s });
    }
  }, D = async () => {
    try {
      await x.interrupt(t.id), m();
    } catch (s) {
      R("Interrupt failed", { description: String(s), type: "error" });
    }
  }, i = async (s) => {
    if (window.confirm(`Restore files to checkpoint ${s}?`))
      try {
        await x.restoreCheckpoint(t.id, s), R("Checkpoint restored", { description: s }), m();
      } catch (b) {
        R("Restore failed", { description: String(b), type: "error" });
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
              g();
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
          D();
        }, children: "Stop" })
      ] })
    ] }),
    r.length > 0 && /* @__PURE__ */ a("div", { className: "ac-checkpoints", "aria-label": "Checkpoints", children: [
      /* @__PURE__ */ e("span", { className: "ac-muted", children: "Checkpoints:" }),
      r.slice(0, 5).map((s) => /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "ac-btn ac-btn-xs",
          title: `Restore ${s.message || s.id}`,
          onClick: () => {
            i(s.id);
          },
          children: [
            "Restore ",
            s.id.slice(0, 8)
          ]
        },
        s.id
      ))
    ] }),
    /* @__PURE__ */ a("div", { className: "ac-events", children: [
      c.map((s) => s.type === "message.user" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-user", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: "You" }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: String(s.payload.text || "") })
      ] }, s.seq) : s.type === "message.completed" ? /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant", children: [
        /* @__PURE__ */ e("div", { className: "ac-msg-label", children: t.engine }),
        /* @__PURE__ */ e(te, { children: String(s.payload.text || "") })
      ] }, s.seq) : s.type === "step.thinking" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ e("summary", { children: "Thinking" }),
        /* @__PURE__ */ e("p", { children: String(s.payload.text || "") })
      ] }, s.seq) : s.type === "tool.call" || s.type === "tool.result" ? /* @__PURE__ */ a("details", { className: "ac-step", children: [
        /* @__PURE__ */ a("summary", { children: [
          s.type === "tool.call" ? "Tool" : "Result",
          ": ",
          String(s.payload.tool || "action")
        ] }),
        /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(s.payload, null, 2) })
      ] }, s.seq) : s.type === "run.steered" ? /* @__PURE__ */ a("div", { className: "ac-banner", children: [
        "Steered mid-flight: ",
        String(s.payload.instruction || "")
      ] }, s.seq) : s.type === "run.failed" ? /* @__PURE__ */ a("div", { className: "ac-error", role: "alert", children: [
        "Run failed: ",
        String(s.payload.error || "Unknown error")
      ] }, s.seq) : null),
      v && /* @__PURE__ */ a("div", { className: "ac-msg ac-msg-assistant ac-msg-streaming", "data-testid": "streaming-message", children: [
        /* @__PURE__ */ a("div", { className: "ac-msg-label", children: [
          t.engine,
          " · streaming…"
        ] }),
        /* @__PURE__ */ e(te, { children: v })
      ] }),
      t.mode === "plan" && t.status === "completed" && /* @__PURE__ */ a("div", { className: "ac-plan-banner", "data-testid": "plan-approve-banner", children: [
        /* @__PURE__ */ e("span", { children: "Plan ready for review." }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary ac-btn-xs",
            disabled: f,
            onClick: () => {
              $();
            },
            children: "Approve Plan & Execute"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: (s) => {
      d(s);
    }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: t.status === "running" ? "Steer this running agent mid-flight…" : "Send a follow-up instruction…",
          value: o,
          onChange: (s) => w(s.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: f || !o.trim(), children: t.status === "running" ? "Steer" : "Send" })
    ] })
  ] });
}
function he({ workspaceId: t, terminalEnabled: c, events: r }) {
  const [m, y] = u(""), [o, w] = u(""), [f, k] = u(!1), v = ee(null), d = ee(null);
  B(() => {
    if (y(""), k(!1), !c || !t) return;
    let i = !1;
    return x.openPtySocket(t).then((s) => {
      if (i) {
        s.close();
        return;
      }
      v.current = s, k(!0), s.addEventListener("message", (b) => {
        y((N) => (N + String(b.data)).slice(-2e4));
      }), s.addEventListener("close", () => k(!1));
    }).catch(() => k(!1)), () => {
      i = !0, v.current?.close(), v.current = null;
    };
  }, [c, t]), B(() => {
    d.current && (d.current.scrollTop = d.current.scrollHeight);
  }, [m]);
  const $ = (i) => {
    i.preventDefault(), !(!v.current || !f) && (v.current.send(JSON.stringify({ type: "input", data: `${o}
` })), w(""));
  }, g = () => {
    !v.current || !f || v.current.send(JSON.stringify({ type: "input", data: "" }));
  }, D = r.filter((i) => i.type === "tool.call" || i.type === "tool.result");
  return /* @__PURE__ */ a("div", { className: "ac-terminal", "data-testid": "terminal-pane", children: [
    /* @__PURE__ */ a("div", { className: "ac-diff-toolbar", children: [
      /* @__PURE__ */ e("strong", { children: c ? "Interactive Workspace Terminal" : "Command Output Log" }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        c && /* @__PURE__ */ a(X, { children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              disabled: !f,
              title: "Send interrupt (Ctrl+C)",
              onClick: g,
              children: "Ctrl+C"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              className: "ac-btn ac-btn-xs",
              onClick: () => y(""),
              children: "Clear"
            }
          )
        ] }),
        /* @__PURE__ */ e("span", { className: "ac-chip", children: c ? f ? "Connected" : "Disconnected" : "Read-only log" })
      ] })
    ] }),
    c ? /* @__PURE__ */ a(X, { children: [
      /* @__PURE__ */ e("pre", { ref: d, className: "ac-term-output", children: m || "Shell ready. Type a command below." }),
      /* @__PURE__ */ a("form", { className: "ac-composer", onSubmit: $, children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "text",
            className: "ac-input",
            placeholder: "Run command in workspace…",
            value: o,
            onChange: (i) => w(i.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "submit", className: "ac-btn ac-btn-primary", disabled: !f, children: "Run" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "ac-term-events", children: D.length === 0 ? /* @__PURE__ */ a("div", { className: "ac-empty", children: [
      "No tool/command output yet. Start server with ",
      /* @__PURE__ */ e("code", { children: "--enable-terminal" }),
      " for an interactive shell."
    ] }) : D.map((i) => /* @__PURE__ */ a("pre", { className: "ac-pre", children: [
      "[",
      i.type,
      "] ",
      JSON.stringify(i.payload, null, 2)
    ] }, i.seq)) })
  ] });
}
function me({
  workspaces: t,
  runs: c,
  allowWebAdd: r,
  activeRunId: m,
  splitRunId: y,
  pendingApprovals: o,
  onSelectRun: w,
  onNewRun: f,
  onAddWorkspace: k,
  onRemoveWorkspace: v,
  onOpenInbox: d
}) {
  const [$, g] = u(!1), [D, i] = u(""), [s, b] = u(""), N = async () => {
    if (D.trim()) {
      b("");
      try {
        await k(D.trim()), i(""), g(!1);
      } catch (C) {
        b(C instanceof Error ? C.message : String(C));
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
            onClick: () => f(t[0]?.id),
            disabled: t.length === 0,
            children: "+ Run"
          }
        )
      ] })
    ] }),
    r && /* @__PURE__ */ e("div", { className: "ac-add-ws", children: $ ? /* @__PURE__ */ a("div", { className: "ac-add-ws-form", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          className: "ac-input",
          placeholder: "/path/to/repo",
          value: D,
          autoFocus: !0,
          onChange: (C) => i(C.target.value),
          onKeyDown: (C) => {
            C.key === "Enter" && N(), C.key === "Escape" && g(!1);
          }
        }
      ),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: () => {
          N();
        }, children: "Add" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => g(!1), children: "Cancel" })
      ] }),
      s && /* @__PURE__ */ e("p", { className: "ac-error", role: "alert", children: s })
    ] }) : /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs ac-w-full", onClick: () => g(!0), children: "+ Add Workspace Folder" }) }),
    /* @__PURE__ */ a("div", { className: "ac-ws-list", children: [
      t.length === 0 && /* @__PURE__ */ a("div", { className: "ac-empty", children: [
        "No workspaces registered. Start with ",
        /* @__PURE__ */ e("code", { children: "aiui code serve --workspace ." }),
        " or add a folder above."
      ] }),
      t.map((C) => {
        const A = c.filter((S) => S.workspace_id === C.id);
        return /* @__PURE__ */ a("section", { className: "ac-ws-group", children: [
          /* @__PURE__ */ a("div", { className: "ac-ws-header", children: [
            /* @__PURE__ */ a("div", { className: "ac-ws-title", children: [
              /* @__PURE__ */ e("strong", { children: C.name }),
              C.branch && /* @__PURE__ */ e("span", { className: "ac-chip", children: C.branch })
            ] }),
            /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `New run in ${C.name}`,
                  onClick: () => f(C.id),
                  children: "+"
                }
              ),
              r && /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": `Remove workspace ${C.name}`,
                  title: `Remove ${C.name}`,
                  onClick: () => {
                    v(C.id);
                  },
                  children: "×"
                }
              )
            ] })
          ] }),
          A.length === 0 ? /* @__PURE__ */ e("p", { className: "ac-muted ac-ws-empty", children: "No runs yet" }) : /* @__PURE__ */ e("ul", { className: "ac-run-list", children: A.map((S) => {
            const _ = S.id === m, L = S.id === y;
            return /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                className: `ac-run-item ${_ ? "is-active" : ""} ${L ? "is-split" : ""}`,
                title: "Click to open; Cmd/Ctrl-click for 2-pane split view",
                onClick: (h) => w(S.id, h.metaKey || h.ctrlKey),
                children: [
                  /* @__PURE__ */ a("div", { className: "ac-run-row", children: [
                    /* @__PURE__ */ e("span", { className: `ac-dot ac-dot-${S.status}`, "aria-hidden": "true" }),
                    /* @__PURE__ */ e("span", { className: "ac-run-title", children: S.title })
                  ] }),
                  /* @__PURE__ */ a("div", { className: "ac-run-meta", children: [
                    /* @__PURE__ */ e("span", { children: S.engine }),
                    S.branch && /* @__PURE__ */ e("span", { children: S.branch }),
                    (S.additions > 0 || S.deletions > 0) && /* @__PURE__ */ a("span", { children: [
                      /* @__PURE__ */ a("span", { className: "ac-add", children: [
                        "+",
                        S.additions
                      ] }),
                      " ",
                      /* @__PURE__ */ a("span", { className: "ac-del", children: [
                        "-",
                        S.deletions
                      ] })
                    ] })
                  ] })
                ]
              }
            ) }, S.id);
          }) })
        ] }, C.id);
      })
    ] })
  ] });
}
const ue = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
function be(t) {
  if (!t) return [];
  const c = [];
  let r = 0, m = 0, y = !1;
  for (const o of t.split(`
`)) {
    const w = ue.exec(o);
    if (w) {
      r = Number(w[1]), m = Number(w[2]), y = !0, c.push({ kind: "hunk", oldLine: null, newLine: null, text: o });
      continue;
    }
    y && (o.startsWith("+") ? c.push({ kind: "add", oldLine: null, newLine: m++, text: o.slice(1) }) : o.startsWith("-") ? c.push({ kind: "del", oldLine: r++, newLine: null, text: o.slice(1) }) : o.startsWith(" ") && c.push({ kind: "context", oldLine: r++, newLine: m++, text: o.slice(1) }));
  }
  return c;
}
function fe(t) {
  const c = [];
  let r = 0;
  for (; r < t.length; ) {
    const m = t[r];
    if (m.kind === "hunk" || m.kind === "context") {
      c.push({ left: m, right: m }), r++;
      continue;
    }
    const y = [], o = [];
    for (; r < t.length && t[r].kind === "del"; ) y.push(t[r++]);
    for (; r < t.length && t[r].kind === "add"; ) o.push(t[r++]);
    const w = Math.max(y.length, o.length);
    for (let f = 0; f < w; f++)
      c.push({ left: y[f] ?? null, right: o[f] ?? null });
  }
  return c;
}
function ye({ run: t, diff: c, onRefresh: r, onCommentsSent: m }) {
  const [y, o] = u(""), [w, f] = u("unified"), [k, v] = u([]), [d, $] = u(null), [g, D] = u(""), [i, s] = u(""), [b, N] = u(""), [C, A] = u(null), [S, _] = u(!1), L = c?.files ?? [];
  B(() => {
    L.length > 0 && !L.some((n) => n.path === y) && o(L[0].path);
  }, [L, y]);
  const h = L.find((n) => n.path === y) ?? L[0] ?? null, W = Z(() => be(h?.patch ?? ""), [h?.patch]), J = Z(() => fe(W), [W]), q = () => {
    !d || !g.trim() || (v((n) => [
      ...n,
      {
        id: `${d.path}:${d.side}:${d.line}:${Date.now()}`,
        path: d.path,
        line: d.line,
        side: d.side,
        body: g.trim()
      }
    ]), D(""), $(null));
  }, j = async () => {
    if (!(k.length === 0 && !i.trim())) {
      _(!0);
      try {
        await x.sendMessage(t.id, i.trim(), k), v([]), s(""), R("Review feedback sent", { description: `Sent to ${t.title}` }), m();
      } catch (n) {
        R("Failed to send feedback", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, p = (n) => {
    (n.metaKey || n.ctrlKey) && n.key === "Enter" && (n.preventDefault(), j());
  }, l = async () => {
    if (b.trim()) {
      _(!0);
      try {
        const n = await x.commit(t.id, b.trim());
        N(""), R("Committed changes", { description: `Commit ${n.sha}` }), r();
      } catch (n) {
        R("Commit failed", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, O = async () => {
    _(!0);
    try {
      const n = await x.mergeWorktree(t.id);
      R("Worktree merged", { description: `Merged ${n.branch}` }), r();
    } catch (n) {
      R("Merge failed", { description: String(n), type: "error" });
    } finally {
      _(!1);
    }
  }, K = async () => {
    if (window.confirm(`Discard isolated worktree ${t.branch}?`)) {
      _(!0);
      try {
        await x.discardWorktree(t.id), R("Worktree discarded", { description: t.branch }), r();
      } catch (n) {
        R("Discard failed", { description: String(n), type: "error" });
      } finally {
        _(!1);
      }
    }
  }, Q = async () => {
    _(!0);
    try {
      const n = await x.openshipReview(t.id);
      A({ kind: "Self-Review", data: n }), R("OpenShip Self-Review", {
        description: n.available ? `Branch ${String(n.branch || t.branch)} checked` : String(n.error || "Unavailable")
      });
    } catch (n) {
      R("OpenShip Review failed", { description: String(n), type: "error" });
    } finally {
      _(!1);
    }
  }, U = async () => {
    _(!0);
    try {
      const n = await x.openshipDraftPr(t.id, t.title);
      A({ kind: "Draft PR", data: n }), R("OpenShip Draft PR", {
        description: String(n.url || n.error || n.result || "Draft PR requested")
      });
    } catch (n) {
      R("Draft PR failed", { description: String(n), type: "error" });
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
        c && /* @__PURE__ */ a("span", { className: "ac-stat", children: [
          /* @__PURE__ */ a("span", { className: "ac-add", children: [
            "+",
            c.additions
          ] }),
          " ",
          /* @__PURE__ */ a("span", { className: "ac-del", children: [
            "-",
            c.deletions
          ] })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-btn-row", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${w === "unified" ? "ac-btn-active" : ""}`,
            onClick: () => f("unified"),
            children: "Unified"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            className: `ac-btn ac-btn-xs ${w === "split" ? "ac-btn-active" : ""}`,
            onClick: () => f("split"),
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
          className: `ac-file-item ${h?.path === n.path ? "is-selected" : ""}`,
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
      /* @__PURE__ */ a("div", { className: "ac-diff-code", role: "region", "aria-label": h?.path || "Diff", children: [
        /* @__PURE__ */ a("div", { className: "ac-diff-file-head", children: [
          /* @__PURE__ */ e("code", { children: h?.path }),
          /* @__PURE__ */ e("span", { className: "ac-muted", children: "Click any line to add an inline review comment" })
        ] }),
        w === "unified" ? /* @__PURE__ */ e("div", { className: "ac-code-table", children: W.map((n, H) => {
          const M = n.newLine ?? n.oldLine, F = n.kind === "del" ? "old" : "new", Y = k.filter(
            (T) => T.path === h?.path && T.line === M && T.side === F
          );
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a(
              "div",
              {
                className: `ac-code-line ac-line-${n.kind}`,
                onClick: () => {
                  n.kind !== "hunk" && h && M && $({ path: h.path, line: M, side: F });
                },
                children: [
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.oldLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-ln", children: n.newLine ?? "" }),
                  /* @__PURE__ */ e("span", { className: "ac-code-text", children: n.text })
                ]
              }
            ),
            Y.map((T) => /* @__PURE__ */ a("div", { className: "ac-inline-comment", children: [
              /* @__PURE__ */ e("span", { children: T.body }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  className: "ac-btn ac-btn-xs",
                  "aria-label": "Remove comment",
                  onClick: () => v((E) => E.filter((z) => z.id !== T.id)),
                  children: "Remove"
                }
              )
            ] }, T.id)),
            d && h && d.path === h.path && d.line === M && d.side === F && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${h.path}:${M}...`,
                  value: g,
                  autoFocus: !0,
                  onChange: (T) => D(T.target.value),
                  onKeyDown: (T) => {
                    T.key === "Enter" ? (T.preventDefault(), q()) : T.key === "Escape" && $(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: q, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => $(null), children: "Cancel" })
            ] })
          ] }, H);
        }) }) : /* @__PURE__ */ e("div", { className: "ac-split-table", children: J.map((n, H) => {
          const M = n.left?.oldLine ?? null, F = n.right?.newLine ?? null, Y = k.filter(
            (E) => E.path === h?.path && (E.side === "old" && M !== null && E.line === M || E.side === "new" && F !== null && E.line === F)
          ), T = !!(d && h && d.path === h.path) && (d?.side === "old" && M !== null && d.line === M || d?.side === "new" && F !== null && d.line === F);
          return /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ a("div", { className: "ac-split-row", children: [
              /* @__PURE__ */ a(
                "div",
                {
                  className: `ac-split-cell ac-line-${n.left?.kind ?? "empty"}`,
                  onClick: () => {
                    n.left && n.left.kind !== "hunk" && h && n.left.oldLine && $({ path: h.path, line: n.left.oldLine, side: "old" });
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
                    n.right && n.right.kind !== "hunk" && h && n.right.newLine && $({ path: h.path, line: n.right.newLine, side: "new" });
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
                  onClick: () => v((z) => z.filter((ce) => ce.id !== E.id)),
                  children: "Remove"
                }
              )
            ] }, E.id)),
            T && d && h && /* @__PURE__ */ a("div", { className: "ac-comment-box", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "text",
                  className: "ac-input",
                  placeholder: `Comment on ${h.path}:${d.line} (${d.side})...`,
                  value: g,
                  autoFocus: !0,
                  onChange: (E) => D(E.target.value),
                  onKeyDown: (E) => {
                    E.key === "Enter" ? (E.preventDefault(), q()) : E.key === "Escape" && $(null);
                  }
                }
              ),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-primary ac-btn-xs", onClick: q, children: "Add comment" }),
              /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => $(null), children: "Cancel" })
            ] })
          ] }, H);
        }) })
      ] })
    ] }),
    C && /* @__PURE__ */ a("div", { className: "ac-openship-result", "data-testid": "openship-result", children: [
      /* @__PURE__ */ a("div", { className: "ac-approval-head", children: [
        /* @__PURE__ */ a("strong", { children: [
          "OpenShip ",
          C.kind
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => A(null), children: "Dismiss" })
      ] }),
      /* @__PURE__ */ e("pre", { className: "ac-pre", children: JSON.stringify(C.data, null, 2) })
    ] }),
    (k.length > 0 || L.length > 0) && /* @__PURE__ */ a("div", { className: "ac-review-footer", children: [
      /* @__PURE__ */ a("div", { className: "ac-review-send", children: [
        /* @__PURE__ */ e(
          "textarea",
          {
            className: "ac-textarea",
            rows: 2,
            placeholder: k.length > 0 ? `${k.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)` : "Ask the agent to refine this diff (Cmd+Enter to send)",
            value: i,
            onChange: (n) => s(n.target.value),
            onKeyDown: p
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "ac-btn ac-btn-primary",
            disabled: S || k.length === 0 && !i.trim(),
            onClick: () => {
              j();
            },
            children: [
              "Send Review (",
              k.length,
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
            value: b,
            onChange: (n) => N(n.target.value)
          }
        ),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: S || !b.trim(), onClick: () => {
          l();
        }, children: "Commit" }),
        t.is_worktree && /* @__PURE__ */ a(X, { children: [
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: S, onClick: () => {
            O();
          }, children: "Merge Worktree" }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-danger", disabled: S, onClick: () => {
            K();
          }, children: "Discard" })
        ] }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: S, onClick: () => {
          Q();
        }, children: "Self-Review" }),
        /* @__PURE__ */ e("button", { type: "button", className: "ac-btn", disabled: S, onClick: () => {
          U();
        }, children: "Draft PR" })
      ] })
    ] })
  ] });
}
function ne(t) {
  const [c, r] = u(null), [m, y] = u([]), [o, w] = u(null), [f, k] = u([]), v = oe(async () => {
    if (t)
      try {
        const [d, $, g] = await Promise.all([
          x.getRun(t),
          x.diff(t),
          x.checkpoints(t)
        ]);
        r(d.run), y(d.events), w($), k(g.checkpoints);
      } catch {
      }
  }, [t]);
  return B(() => {
    if (!t) {
      r(null), y([]), w(null), k([]);
      return;
    }
    v();
    let d = !1, $ = null;
    return x.openRunSocket(t, 0).then((g) => {
      if (d) {
        g.close();
        return;
      }
      $ = g, g.addEventListener("message", (D) => {
        try {
          const i = JSON.parse(String(D.data));
          y((s) => s.some((b) => b.seq === i.seq) ? s : [...s, i]), (i.type === "run.completed" || i.type === "run.failed" || i.type === "run.interrupted" || i.type === "diff.updated") && v();
        } catch {
        }
      });
    }).catch(() => {
    }), () => {
      d = !0, $?.close();
    };
  }, [v, t]), { run: c, events: m, diff: o, checkpoints: f, refresh: v };
}
function ve() {
  const t = G("code:workspaces", (l) => x.workspaces(l), { intervalMs: 15e3 }), c = G("code:runs", (l) => x.runs(void 0, l), { intervalMs: 5e3 }), r = G("code:engines", (l) => x.engines(l), { intervalMs: 6e4 }), m = G("code:health", (l) => x.health(l), { intervalMs: 15e3 }), y = G("code:approvals", (l) => x.approvals(void 0, l), { intervalMs: 5e3 }), o = t.data?.workspaces ?? [], w = t.data?.allow_web_add ?? !1, f = c.data?.runs ?? [], k = r.data?.engines ?? [], v = y.data?.approvals ?? [], d = v.filter((l) => l.status === "pending").length + f.filter((l) => l.mode === "plan" && l.status === "completed" || l.status === "failed").length, $ = m.data?.terminal_enabled ?? !1, [g, D] = u(""), [i, s] = u(""), [b, N] = u("diff"), [C, A] = u("runs"), [S, _] = u(null);
  B(() => {
    !g && f.length > 0 && D(f[0].id);
  }, [g, f]);
  const L = ee({
    workspaces: t.refresh,
    runs: c.refresh,
    approvals: y.refresh
  });
  L.current = {
    workspaces: t.refresh,
    runs: c.refresh,
    approvals: y.refresh
  }, B(() => {
    let l = !1, O = null;
    return x.openGlobalSocket().then((K) => {
      if (l) {
        K.close();
        return;
      }
      O = K, K.addEventListener("message", (Q) => {
        try {
          const U = JSON.parse(String(Q.data));
          if (U.type === "approval.requested") {
            const n = String(U.payload.tool_name || "tool");
            R("Approval required", { description: `${n} requested in run ${U.run_id}` }), le.push({
              title: `Approval needed: ${n}`,
              type: "warning",
              category: "code-approval"
            }), L.current.approvals();
          } else if (U.type === "approval.resolved")
            L.current.approvals();
          else if (U.type === "ui.control") {
            const n = U.payload;
            if (typeof n.run_id == "string" && n.run_id && (D(n.run_id), A("thread")), n.clear_split === !0 ? s("") : typeof n.split_run_id == "string" && n.split_run_id && s(n.split_run_id), (n.tab === "diff" || n.tab === "inbox" || n.tab === "terminal") && (N(n.tab), (n.tab === "diff" || n.tab === "inbox") && A(n.tab)), n.open_new_run === !0) {
              const H = typeof n.workspace_id == "string" && n.workspace_id ? n.workspace_id : "";
              _(H);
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
  }, []), B(() => {
    const l = () => _(o[0]?.id ?? ""), O = () => {
      N("inbox"), A("inbox");
    };
    return window.addEventListener("aiui-code:new-run", l), window.addEventListener("aiui-code:open-inbox", O), () => {
      window.removeEventListener("aiui-code:new-run", l), window.removeEventListener("aiui-code:open-inbox", O);
    };
  }, [o]);
  const h = ne(g), W = ne(i), J = (l, O) => {
    O && g && l !== g ? s((K) => K === l ? "" : l) : (D(l), i === l && s("")), A("thread");
  }, q = async (l) => {
    const O = await x.createRun(l);
    await c.refresh(), D(O.id), A("thread");
  }, j = async (l) => {
    await x.addWorkspace(l), await t.refresh();
  }, p = async (l) => {
    await x.removeWorkspace(l), await t.refresh();
  };
  return /* @__PURE__ */ a("div", { className: `ac-shell ac-mobile-${C}`, "data-testid": "aiui-code-workspace", children: [
    /* @__PURE__ */ e("nav", { className: "ac-mobile-tabs", "aria-label": "Workspace sections", children: ["runs", "thread", "diff", "inbox"].map((l) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `ac-mobile-tab ${C === l ? "is-active" : ""}`,
        onClick: () => {
          A(l), (l === "diff" || l === "inbox") && N(l);
        },
        children: l === "inbox" && d > 0 ? `Inbox (${d})` : l[0].toUpperCase() + l.slice(1)
      },
      l
    )) }),
    /* @__PURE__ */ e("div", { className: "ac-col-sidebar", children: /* @__PURE__ */ e(
      me,
      {
        workspaces: o,
        runs: f,
        allowWebAdd: w,
        activeRunId: g,
        splitRunId: i,
        pendingApprovals: d,
        onSelectRun: J,
        onNewRun: (l) => _(l ?? o[0]?.id ?? ""),
        onAddWorkspace: j,
        onRemoveWorkspace: p,
        onOpenInbox: () => {
          N("inbox"), A("inbox");
        }
      }
    ) }),
    /* @__PURE__ */ a("main", { className: `ac-col-main ${i ? "is-split" : ""}`, children: [
      h.run ? /* @__PURE__ */ e(
        ae,
        {
          run: h.run,
          events: h.events,
          checkpoints: h.checkpoints,
          onRefresh: () => {
            h.refresh(), c.refresh();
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
      i && W.run && /* @__PURE__ */ a("div", { className: "ac-split-pane", children: [
        /* @__PURE__ */ a("div", { className: "ac-split-bar", children: [
          /* @__PURE__ */ a("span", { children: [
            "Split comparison: ",
            W.run.title
          ] }),
          /* @__PURE__ */ e("button", { type: "button", className: "ac-btn ac-btn-xs", onClick: () => s(""), children: "Close split" })
        ] }),
        /* @__PURE__ */ e(
          ae,
          {
            run: W.run,
            events: W.events,
            checkpoints: W.checkpoints,
            onRefresh: () => {
              W.refresh(), c.refresh();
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
            "aria-selected": b === "diff",
            className: `ac-tab ${b === "diff" ? "is-active" : ""}`,
            onClick: () => N("diff"),
            children: [
              "Diff",
              h.run ? ` (${h.run.changed_files})` : ""
            ]
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": b === "inbox",
            className: `ac-tab ${b === "inbox" ? "is-active" : ""}`,
            onClick: () => N("inbox"),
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
            "aria-selected": b === "terminal",
            className: `ac-tab ${b === "terminal" ? "is-active" : ""}`,
            onClick: () => N("terminal"),
            children: "Terminal"
          }
        )
      ] }),
      /* @__PURE__ */ a("div", { className: "ac-right-body", children: [
        b === "diff" && h.run && /* @__PURE__ */ e(
          ye,
          {
            run: h.run,
            diff: h.diff,
            onRefresh: () => {
              h.refresh();
            },
            onCommentsSent: () => {
              h.refresh(), c.refresh();
            }
          }
        ),
        b === "diff" && !h.run && /* @__PURE__ */ e("div", { className: "ac-empty", children: "Select or start a run to inspect live file diffs." }),
        b === "inbox" && /* @__PURE__ */ e(
          de,
          {
            approvals: v,
            runs: f,
            onRefresh: () => {
              y.refresh(), c.refresh(), h.refresh();
            },
            onSelectRun: (l) => J(l, !1)
          }
        ),
        b === "terminal" && /* @__PURE__ */ e(
          he,
          {
            workspaceId: h.run?.workspace_id ?? o[0]?.id ?? "",
            terminalEnabled: $,
            events: h.events
          }
        )
      ] })
    ] }),
    S !== null && /* @__PURE__ */ e(
      pe,
      {
        workspaces: o,
        engines: k,
        defaultWorkspaceId: S || o[0]?.id,
        onClose: () => _(null),
        onCreate: q
      }
    )
  ] });
}
const ie = "aiui-code-plugin-styles";
function ge() {
  if (typeof document > "u" || document.getElementById(ie)) return;
  const t = document.createElement("link");
  t.id = ie, t.rel = "stylesheet", t.href = "/_plugins/code/code.css", document.head.appendChild(t);
}
ge();
re("code", ve);
se({
  id: "code.new-run",
  title: "New coding agent run",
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
  ve as default
};
