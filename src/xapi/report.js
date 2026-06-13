// Fire-and-forget: mirror each in-session statement to the LRS via the proxy.
// Never blocks or errors the UI; silently no-ops if the LRS isn't configured
// (or in plain `vite dev` where the function doesn't exist).
export function reportToLRS(statement) {
  try {
    const body = JSON.stringify({ statement });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/lrs', new Blob([body], { type: 'application/json' }));
    } else {
      fetch('/api/lrs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    /* analytics must never break the lesson */
  }
}

export default reportToLRS;
