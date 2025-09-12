import { defineConfig } from "vite";

// Build renderer assets under dist/renderer
export default defineConfig({
	root: "renderer",
	build: {
		outDir: "../dist/renderer",
		emptyOutDir: true,
	},
});
