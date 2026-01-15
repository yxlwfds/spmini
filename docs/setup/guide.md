# 色彩校正小程序 - 安装指南

## 项目简介
本项目是一个基于微信小程序的色彩校正工具，支持多种传统色彩平衡算法，并提供直观的前后对比功能。

## 目录结构
```
miniprogram/
  ├── pages/
  │   ├── index/       # 首页：图片选择与算法配置
  │   └── result/      # 结果页：前后对比滑块
  ├── app.json         # 全局配置
  ├── app.ts           # 全局逻辑
  └── app.wxss         # 全局样式
```

## 快速开始

1. **环境准备**
   - 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。

2. **导入项目**
   - 打开微信开发者工具。
   - 选择 "导入项目"。
   - 目录选择本项目的根目录 (`d:\code\zq\spmini`)。
   - AppID 可使用测试号或自己的 AppID。

3. **运行**
   - 导入后，点击编译即可在模拟器中看到效果。
   - 首页可选择 Demo 图片或上传本地图片。
   - 滑动选择算法后点击 "Start Correction"。

## 常见问题

### 结果页无法滚动
如果拍照后原图过高导致页面需要滚动，但结果页无法滚动，检查 `miniprogram/pages/result/result.json` 是否配置了 `disableScroll: true`。将其改为 `false` 或移除该配置即可恢复页面滚动。
