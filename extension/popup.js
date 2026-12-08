const SITE = "http://localhost:5500"; // same address as in manifest.json
document.getElementById("go").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let result;
  try {
    [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({ url: location.href, text: document.body.innerText.slice(0, 15000) }),
    });
  } catch (e) { document.getElementById("s").textContent = "Can't read this page. Open the form itself and try again."; return; }
  await chrome.storage.local.set({ ff_pending: result });
  chrome.tabs.create({ url: SITE + "/#ext" });
};