// 处理快捷键命令
chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-blur") {
    // 获取当前活动标签页
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const url = tabs[0].url;
        // 检查是否在支持的网站上
        if (url.includes("bilibili.com") || url.includes("youtube.com")) {
          // 向内容脚本发送消息（内容脚本会自己保存状态）
          chrome.tabs.sendMessage(tabs[0].id, { action: "toggleBlur" });
        }
      }
    });
  }
});

