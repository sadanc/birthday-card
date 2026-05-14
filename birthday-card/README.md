# 🎂 3D Interactive Birthday Card

一个为你女朋友准备的 3D 交互式电子生日贺卡。

## 功能

- 💌 GSAP 翻页信封开启动画
- 🎂 Three.js 程序化 3D 生日蛋糕（三层+奶油+蜡烛+火焰）
- 🎤 麦克风吹蜡烛互动（含点击后备方案）
- 🎆 烟花、彩带、气球粒子特效
- 📸 照片回忆画廊（轮播）
- 💬 留言祝福 + 纪念日倒计时
- 🎵 背景音乐
- 📱 移动端响应式适配

## 快速开始

### 1. 个性化定制

编辑 `js/main.js` 顶部的 `CONFIG` 对象：

```js
const CONFIG = {
  girlfriendName: '她的名字',
  yourName: '你的名字',
  anniversaryDate: '2024-06-01', // 纪念日
  message: '你想说的话...',
  photos: [
    { src: 'assets/photos/photo1.jpg', caption: '第一张合照' },
    { src: 'assets/photos/photo2.jpg', caption: '那次旅行' },
    // 3-5张照片
  ],
};
```

### 2. 放入照片

将 3-5 张你们的合影放到 `assets/photos/` 目录下，然后在 `CONFIG.photos` 中引用。

### 3. 放入音乐

将一首生日快乐歌 MP3 文件放到 `assets/music/hbd.mp3`。

### 4. 本地预览

用 VS Code Live Server 或任意 HTTP 服务器打开项目根目录：

```bash
# 用 Python
python -m http.server 8080

# 用 Node.js
npx serve .
```

然后打开 http://localhost:8080

### 5. 部署到 GitHub Pages

```bash
# 在项目目录中
git init
git add .
git commit -m "🎂 Birthday card"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

然后在 GitHub 仓库的 Settings → Pages 中选择 main 分支，保存即可获得链接。

## 技术栈

- Three.js (3D 蛋糕渲染)
- GSAP (翻页动画)
- Web Audio API (麦克风+音乐)
- Canvas 2D (粒子特效)
- 纯 HTML/CSS/JS (零构建步骤)

## File Structure

```
├── index.html          # 主页面
├── css/
│   └── style.css       # 全部样式
├── js/
│   ├── main.js         # 页面切换、全局控制、配置
│   ├── three-cake.js   # Three.js 3D蛋糕场景
│   ├── particles.js    # 烟花/彩带/气球特效
│   ├── gallery.js      # 照片轮播
│   └── audio.js        # 音乐播放 + 麦克风检测
├── assets/
│   ├── music/
│   │   └── hbd.mp3     # 生日快乐歌（需自行放入）
│   ├── photos/         # 你们的合影（需自行放入）
│   └── fonts/
└── README.md
```
