"use strict";
/**
 * 系统音频回路采集
 * 优先使用 electron-audio-loopback 的 initMain()，不可用时降级为 Electron 内置 loopback
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupLoopbackHandler = setupLoopbackHandler;
const electron_1 = require("electron");
const electron_2 = require("electron");
let handlerRegistered = false;
function setupLoopbackHandler() {
    if (handlerRegistered)
        return;
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { initMain } = require('electron-audio-loopback');
        if (typeof initMain === 'function') {
            initMain();
            handlerRegistered = true;
            return;
        }
    }
    catch {
        // 包不可用，使用内置方案
    }
    electron_1.session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
        try {
            const sources = await electron_2.desktopCapturer.getSources({
                types: ['screen'],
                thumbnailSize: { width: 1, height: 1 },
            });
            const primary = sources[0];
            if (primary) {
                callback({ video: primary, audio: 'loopback' });
            }
            else {
                callback({});
            }
        }
        catch (err) {
            console.error('Loopback handler error:', err);
            callback({});
        }
    });
    handlerRegistered = true;
}
