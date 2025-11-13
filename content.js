// 模糊状态
let isBlurred = false;

// 获取视频标题元素
function getTitleElements() {
  const titles = [];
  
  // Bilibili 标题选择器
  const bilibiliTitleSelectors = [
    '.video-title',
    '.video-info-title',
    '.video-info-detail-title',
    '.video-info-detail-title-text',
    'h1.title',
    '.up-info-container',
    '.video-pod',
    '.tag-panel',
    '.basic-desc-info',
  ];
  
  bilibiliTitleSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => titles.push(el));
  });
  
  // YouTube 标题选择器
  const youtubeTitleSelectors = [
    '#title h1',
    'h1.ytd-watch-metadata',
    '.ytd-watch-metadata h1',
    '#title h1.ytd-watch-metadata'
  ];
  
  youtubeTitleSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => titles.push(el));
  });
  
  return titles;
}

// 应用模糊效果
function applyBlur() {
  if (isBlurred) {
    // 移除模糊
    document.body.classList.remove('edge-blur-active');
    // 移除所有标题的模糊标记
    document.querySelectorAll('.edge-blur-target').forEach(el => {
      el.classList.remove('edge-blur-target');
    });
    isBlurred = false;
  } else {
    // 获取所有标题元素
    const titleElements = getTitleElements();
    
    // 给标题添加模糊标记
    titleElements.forEach(el => {
      if (el && el.classList) {
        el.classList.add('edge-blur-target');
      }
    });
    
    // 给 body 添加模糊类
    document.body.classList.add('edge-blur-active');
    isBlurred = true;
  }
}

// 监听来自 background 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "toggleBlur") {
    applyBlur();
    sendResponse({ success: true });
  }
  return true;
});

// 处理动态加载的内容
let observer = null;

function setupObserver() {
  if (observer) {
    observer.disconnect();
  }
  
  observer = new MutationObserver(() => {
    // 如果当前是模糊状态，确保新加载的标题也被模糊
    if (isBlurred) {
      const titleElements = getTitleElements();
      titleElements.forEach(el => {
        if (el && el.classList && !el.classList.contains('edge-blur-target')) {
          el.classList.add('edge-blur-target');
        }
      });
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// 初始化观察器
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupObserver);
} else {
  setupObserver();
}
