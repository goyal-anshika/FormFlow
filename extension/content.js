// Runs on the FormFlow site: hands the captured form to the page.
chrome.storage.local.get("ff_pending", ({ ff_pending }) => {
  if (!ff_pending) return;
  window.postMessage({ type: "formflow-ext", payload: ff_pending }, window.location.origin);
  chrome.storage.local.remove("ff_pending");
});