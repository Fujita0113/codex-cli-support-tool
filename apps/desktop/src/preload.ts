import { contextBridge } from "electron";

// Expose a tiny API to the renderer if needed later
contextBridge.exposeInMainWorld("vk", {
	ping: () => "pong",
});
