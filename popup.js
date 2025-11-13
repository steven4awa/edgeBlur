const toggleButton = document.getElementById('toggleBlur');
const statusText = document.getElementById('status');

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? '#d93025' : '#666';
}

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];

  if (!activeTab || !activeTab.url) {
    toggleButton.disabled = true;
    setStatus('无法获取当前标签页');
    return;
  }

  const url = activeTab.url;
  const isSupported = url.includes('bilibili.com') || url.includes('youtube.com');

  if (!isSupported) {
    toggleButton.disabled = true;
    setStatus('当前页面不支持模糊');
    return;
  }

  toggleButton.addEventListener('click', () => {
    chrome.tabs.sendMessage(activeTab.id, { action: 'toggleBlur' }, (response) => {
      if (chrome.runtime.lastError) {
        toggleButton.disabled = true;
        setStatus('通信失败，请刷新页面重试', true);
        return;
      }

      if (response && response.success) {
        setStatus('已切换模糊效果');
        setTimeout(() => setStatus('仅支持 bilibili.com 和 youtube.com'), 1500);
      } else {
        setStatus('切换失败', true);
      }
    });
  });
});
