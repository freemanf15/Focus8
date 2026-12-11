import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export function PwaStatus() {
  const [failed, setFailed] = useState(false);
  const [cached, setCached] = useState(false);
  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError() {
      setFailed(true);
    },
    onRegisteredSW(_url, registration) {
      if (registration?.active) setCached(true);
    },
  });
  function update() {
    if (
      window.confirm(
        "Update Focus 8 now? Saved concerns will stay. Save any unsaved edits before updating.",
      )
    ) {
      void updateServiceWorker(true).catch(() => setFailed(true));
    }
  }
  return (
    <div className="pwa-status">
      <p role="status">
        {failed
          ? "Offline setup did not finish. Reopen while connected to try again."
          : offlineReady || cached
            ? "Ready for offline use on this device."
            : import.meta.env.DEV
              ? "Development preview. Use the published app for offline installation."
              : "Preparing offline use. Keep this page open while connected."}
      </p>
      {needRefresh && (
        <div className="update-prompt">
          <p>A new version is available. Save your edits before updating.</p>
          <button type="button" className="secondary" onClick={update}>
            Update app
          </button>
        </div>
      )}
    </div>
  );
}
