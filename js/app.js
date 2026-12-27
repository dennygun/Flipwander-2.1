/* Start-up. */
"use strict";

try { loadInitialState(); } catch (e) { console.error(e); reportError(e); }
try { history.replaceState(position(), ""); } catch (e) {}
render();
openSharedLink();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (prefs.theme === "auto") render(); });
$("#skip").addEventListener("click", e => { e.preventDefault(); $("#view").focus(); });
// The cloud code is large and not needed to see the saved plan, so it starts after the first screen.
(window.requestIdleCallback || (fn => setTimeout(fn, 300)))(() => { startFirebase().catch(() => {}); registerWorker().catch(e => console.warn("Offline support is off:", e)); }, { timeout: 2000 });
