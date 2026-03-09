# AI 课代表 · 会议/视频记录工具

桌面应用：采集**电脑系统音频**，实时转写，并支持接入第三方大模型生成 **AI 总结** 与 **会议纪要**。支持 macOS 与 Windows。

## 功能

- **系统音频采集**：收听当前电脑播放的音频（会议、视频等），无需麦克风。
- **实时转写**：将采集到的音频按片段发送至转写服务，支持：
  - OpenAI Whisper
  - Azure Speech（短音频 REST）
  - 自定义 API（POST multipart file，返回 `{ text }` 或纯文本）
- **AI 总结与纪要**：基于转写内容，支持：
  - OpenAI（GPT）
  - Anthropic（Claude）
  - Ollama（本地）
  - 自定义 OpenAI 兼容 API
- **历史会话**：每次停止采集自动保存会话；历史列表可展开查看、为旧会话补生成纪要、导出。

## 安装与运行

```bash
npm install
npm run build:electron   # 编译主进程
npm run dev              # 开发：启动 Vite + Electron
```

打包后运行：

```bash
npm run build            # 构建前端 + 主进程
npm run electron         # 使用 dist-renderer + dist-electron 启动
```

## 使用说明

1. **设置**：在「设置」页配置转写服务（如 OpenAI API Key）和大模型（如 OpenAI / Claude / Ollama）。
2. **开始采集**：点击「开始采集系统音频」，在系统弹窗中选择要共享的**屏幕或窗口**，并**勾选“共享音频”**。
3. **转写**：采集开始后，应用会按约 3 秒一段将音频发送到所选的转写服务，转写结果会实时出现在「实时转写」区域。
4. **总结 / 纪要**：转写一定内容后，点击「生成总结」或「生成会议纪要」，结果会显示在右侧；可「导出纪要」保存为文件。
5. **历史**：在「历史」页可查看过往会话，展开后可「为此会话生成纪要」。

## 隐私与数据

- 所有 **API Key 与配置** 仅保存在本机（electron-store），不会上传到本应用作者控制的任何服务器。
- **音频与转写内容** 仅按你的配置发送到你选择的转写服务与大模型服务（如 OpenAI、Azure、自建 API）；本应用不收集或上传这些数据。

## 系统音频采集说明

- **macOS / Windows**：使用 [electron-audio-loopback](https://www.npmjs.com/package/electron-audio-loopback)，无需安装虚拟声卡。
- 若无法采集系统声音，请确认：
  - 在系统弹窗中选择了正确的屏幕/窗口；
  - 已勾选「共享音频」或等效选项；
  - Windows：若仍失败，可尝试更新声卡驱动或使用系统默认音频设备。

## 技术栈

- Electron 31+
- React 18 + TypeScript
- Vite（前端构建）
- Zustand（状态）
- electron-store（配置与持久化）

## 项目结构概览

- `electron/`：主进程（窗口、IPC、系统音频 handler、会话存储、导出对话框）
- `src/renderer/`：React 界面（录制控制、转写区、总结/纪要区、设置、历史）
- `src/services/stt/`：转写适配器（OpenAI、Azure、自定义）
- `src/services/llm/`：大模型适配器（OpenAI、Anthropic、Ollama、自定义）
- `src/lib/audio-chunk.ts`：从 MediaStream 按固定时长切片录音

## License

MIT
