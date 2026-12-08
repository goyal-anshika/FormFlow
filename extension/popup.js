const SITE = "https://YOUR-FORMFLOW-SITE.example"; // same address as in manifest.json
document.getElementById("go").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => ({ url: location.href, text: document.body.innerText.slice(0, 15000) }),
  });
  await chrome.storage.local.set({ ff_pending: result });
  chrome.tabs.create({ url: SITE + "/#ext" });
};