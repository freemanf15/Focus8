import { useCallback, useEffect, useState } from "react";
import type { AppState } from "./domain";
import { freshState, reconcileDays } from "./duty-days";
import { deleteApp, loadApp, persistApp } from "./storage";
export function useSavedState() {
  const [loaded] = useState(() => loadApp());
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [blocked, setBlocked] = useState(loaded.issue === "unreadable");
  const [backup, setBackup] = useState(loaded.raw);
  const [message, setMessage] = useState("");
  const commit = useCallback(
    (next: AppState, success: string) => {
      setState(next);
      if (blocked) {
        setMessage(
          "Kept for this session. Recover or reset unreadable data before saving.",
        );
        return;
      }
      if (persistApp(next)) {
        setIssue(null);
        setMessage(success);
      } else {
        setIssue("unavailable");
        setMessage("Kept for this session. Saving to this device failed.");
      }
    },
    [blocked],
  );
  useEffect(() => {
    // Synchronize migrated/rolled-over data with external storage and report failure.
    // oxlint-disable-next-line react/set-state-in-effect
    if (loaded.needsSave && !persistApp(loaded.state)) setIssue("unavailable");
  }, [loaded]);
  useEffect(() => {
    const check = () => {
      const next = reconcileDays(state);
      if (next !== state)
        commit(
          next,
          "A new duty day started. The previous board is in your history.",
        );
    };
    const interval = setInterval(check, 15000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [state, commit]);
  function reset() {
    if (
      !window.confirm(
        "Delete all Focus 8 concerns, history, and settings from this browser? This cannot be undone.",
      )
    )
      return false;
    if (!deleteApp()) {
      setIssue("unavailable");
      setMessage(
        "Could not delete saved data. Your current board has been kept.",
      );
      return false;
    }
    setState(freshState());
    setIssue(null);
    setBlocked(false);
    setBackup(null);
    setMessage("All Focus 8 data deleted from this browser.");
    return true;
  }
  function downloadBackup() {
    if (backup === null) return;
    const url = URL.createObjectURL(
      new Blob([backup], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "focus8-unreadable-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return { state, commit, issue, message, reset, downloadBackup };
}
