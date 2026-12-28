#!/usr/bin/env bash
# Daily lead and search check. The numbers come from scripts/signal-watch.mjs, which needs no
# Claude login. Claude is called only to explain a drop, and its failure never fails the check.
source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"

ENGINE_PATH="${ENGINE_PATH:-$HOME/Agentic OS Build}"

# Desktop notification plus a HUD task (file-task.sh skips a task that is already open).
alert() {
  osascript -e "display notification \"$1\" with title \"North Atlas lead watcher\"" >/dev/null 2>&1 || true
  bash "${ENGINE_PATH}/bin/file-task.sh" "$1" >/dev/null 2>&1 || true
}

rc=0
if [ -z "${VAULT_PATH:-}" ]; then
  # shellcheck disable=SC1091
  source "${ENGINE_PATH}/config/os.config" || true
fi
export VAULT_PATH="${VAULT_PATH:-}"
node "${REPO_PATH}/scripts/signal-watch.mjs" >> "${REPO_PATH}/.ops/logs/autopilot.log" 2>&1 || rc=$?

case "$rc" in
  0) log_run "signal-watch" "OK" ;;
  10)
    log_run "signal-watch" "OK"
    alert "North Atlas lead watcher found a drop. See Signal Watch in the vault CURRENT-STATE.md."
    run_skill "signal-explain" "Read,Edit,Skill" \
      "Use the north-atlas-signal-health-watch skill, 'Explain a drop' section only. The numbers are already collected, so do not pull them again. The vault is at ${VAULT_PATH}. Do not send, publish, or act on anything external." || true
    ;;
  *)
    log_run "signal-watch" "FAIL"
    alert "North Atlas lead watcher failed. Numbers may be stale. Check .ops/logs/autopilot.log in the North Atlas Studio repo."
    exit 1
    ;;
esac
