const toggleSwitch = document.getElementById('toggleBlur');
const statusText = document.getElementById('status');

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? '#d93025' : '#666';
}

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];

  if (!activeTab || !activeTab.url) {
    toggleSwitch.disabled = true;
    setStatus('无法获取当前标签页');
    return;
  }

  const url = activeTab.url;
  const isSupported = url.includes('bilibili.com') || url.includes('youtube.com');

  if (!isSupported) {
    toggleSwitch.disabled = true;
    setStatus('当前页面不支持模糊');
    return;
  }

  // 获取当前页面的模糊状态
  const hostname = new URL(url).hostname;
  const storageKey = `blurState_${hostname}`;

  // 读取保存的状态
  chrome.storage.local.get([storageKey], (result) => {
    const savedState = result[storageKey];
    if (savedState !== undefined) {
      toggleSwitch.checked = savedState;
      // 如果保存的状态是开启，确保页面也应用了模糊
      if (savedState) {
        chrome.tabs.sendMessage(activeTab.id, { action: 'applyBlur', state: true }, () => {
          // 忽略错误，可能页面还没加载完成
        });
      }
    }
  });

  // 监听滑块变化
  toggleSwitch.addEventListener('change', () => {
    const isEnabled = toggleSwitch.checked;
    
    // 保存状态
    chrome.storage.local.set({ [storageKey]: isEnabled }, () => {
      // 发送消息给 content script
      chrome.tabs.sendMessage(activeTab.id, { action: 'setBlur', state: isEnabled }, (response) => {
        if (chrome.runtime.lastError) {
          toggleSwitch.disabled = true;
          setStatus('通信失败，请刷新页面重试', true);
          return;
        }

        if (response && response.success) {
          setStatus(isEnabled ? '已开启模糊' : '已关闭模糊');
          setTimeout(() => setStatus('仅支持 bilibili.com 和 youtube.com'), 1500);
        } else {
          setStatus('切换失败', true);
        }
      });
    });
  });
});
