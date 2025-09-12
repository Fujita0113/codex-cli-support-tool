import { join } from "node:path";
import { BrowserWindow, app } from "electron";

function createWindow() {
	const win = new BrowserWindow({
		width: 900,
		height: 700,
		webPreferences: {
			preload: join(__dirname, "preload.js"),
			// Harden renderer: no Node.js in renderer, isolate context, enable sandbox
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
		},
	});

	const devUrl = process.env.VITE_DEV_SERVER_URL;
	if (devUrl) {
		// 開発サーバ（Vite）からロード
		win.loadURL(devUrl).catch((err) => {
			// eslint-disable-next-line no-console
			console.error("Failed to load dev URL:", err);
		});
		// win.webContents.openDevTools({ mode: 'detach' }); // 任意
	} else {
		// 本番ビルドをロード
		const indexHtml = join(__dirname, "../renderer/index.html");
		win.loadFile(indexHtml).catch((err) => {
			// eslint-disable-next-line no-console
			console.error("Failed to load renderer:", err);
		});
	}
}

app.whenReady().then(() => {
	createWindow();
	app.on("activate", () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});
