# 立体书：约束越多，作品越能脱颖而出（Remotion 3D 复刻版）

使用 **Remotion 4 + Three.js (`@remotion/three`) + React Three Fiber + TypeScript** 实现的 3D 纸雕微缩桌面立体书动画（`1920×1080`、`30fps`、`1146` 帧 / `38.20s`），完整复刻多幕叙事节奏、手撕纸条字幕、物理折纸开合与程序化同步音轨。

## 项目亮点

- **9 幕完整 3D 纸雕微缩桌面演出**：
  1. **OMNI 机器驳回一句话提示词**：顶部 `PROMPT IN` 进纸、摇柄转动、灰白出片、木头印章落下盖红叉。
  2. **人机对话生成提示词手册**：`我` 与 `✦Gemini` 依次弹出 5 个主题图标气泡并汇入 5 层彩纸，合拢成深蓝烫金《视频生成提示词》硬壳书。
  3. **立体书展开与夜空世界观**：硬壳背板竖直立起、5 张约束立牌依次弹出，月夜海港、灯塔扫射光束、波浪与沙滩草丛、黄雨衣小女孩立体升起。
  4. **时间跨度四折风琴胶片**：4 联胶片窗格按 `1925 → 1965 → 1995 → 2035` 折角立起。
  5. **时代背景微缩道具**：依次填入素描分镜并弹立蒸汽火车、火箭、复古 CRT 电脑与双旋翼无人机纸雕立牌。
  6. **四种画面风格切换**：`剪影`、`网点`、`像素`、`霓虹` 四格分镜上色并立起顶部标签。
  7. **节奏声音与逐项打勾**：紫色 3D 留声机伴随律动声波与悬崖播放标记，5 张立牌右上角依次弹出红勾。
  8. **跨模态对比**：镜头拉远展现 `OMNI (• 平均水平)` `≠` 立体书的鲜明反差。
  9. **卡片风暴淹没与爆发脱颖而出**：50 张确定性抛物线灰白普通卡片从 OMNI 喷涌覆盖书封；5 张约束立牌穿堆弹立后，立体书猛然掀飞压顶卡片并再次绽放完整微观世界。
- **程序化本地资源与字体**：全套纹理基于 HTML5 Canvas 2D 运行时高清绘制，字体通过 `@fontsource` 离线打包，配乐与纸张/机械/八音盒拟音通过 `scripts/generate-audio.ts` 确定性合成。

## 目录结构

```text
├── public/audio/soundtrack.mp3        # 38.20s 同步立体声音轨
├── scripts/generate-audio.ts          # PCM WAV 程序化音轨合成脚本
├── src/
│   ├── constants/                     # 视频配置、采样色板、时间轴帧号、布局与文案常量
│   ├── textures/                      # 木桌、OMNI、书封、夜空舞台、四格分镜与剪纸道具纹理
│   ├── utils/                         # 缓动曲线、相机插值、确定性 PRNG、字体加载器
│   ├── components/
│   │   ├── PopupBookVideo.tsx         # 主合成容器（ThreeCanvas + 暗角 + 字幕 + 音轨）
│   │   ├── SubtitleBanner.tsx         # 16 句底部手撕纸条中文字幕
│   │   └── scene/                     # 全部 3D Diorama 模块
│   └── __tests__/                     # 时间轴、动画数学、确定性随机单测
├── remotion.config.ts
├── tsconfig.json
└── eslint.config.mjs
```

## 环境要求

- **Node.js** `>= 20`（推荐 `v22`）
- **npm** `>= 10`
- **ffmpeg**（仅在重新生成 MP3 音轨或视频转码时需要）

## 常用命令

```bash
# 安装依赖
npm install

# 启动 Remotion Studio 实时预览
npm run dev

# 渲染单帧截图（例：第 1095 帧）
npm run still -- out/frame-1095.png --frame=1095

# 渲染全片 1080p MP4 到 out/popup-book-constraints.mp4
npm run render

# 重新生成同步音轨 WAV（随后可用 ffmpeg 转为 MP3）
npm run generate:audio

# 质量检查（严格 TypeScript、零警告 ESLint、Vitest 单元测试）
npm run type:check
npm run lint
npm test
```
