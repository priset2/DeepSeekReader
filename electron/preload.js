const { contextBridge } = require('electron');

try {
  contextBridge.exposeInMainWorld('desktop', {
    isDesktop: true,
    platform: process.platform,
    versions: {
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
    },
  });
} catch { /* 浏览器环境不会加载本文件 */ }