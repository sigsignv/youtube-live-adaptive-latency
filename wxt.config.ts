import { defineConfig, type UserManifest } from "wxt";

export default defineConfig({
  manifest: ({ browser }) => {
    const baseManifest: UserManifest = {
      name: "YouTube Live Adaptive Latency",
      web_accessible_resources: [
        {
          resources: ["injected.js"],
          matches: ["https://www.youtube.com/*"],
        },
      ],
    };
    const firefoxManifest: UserManifest = {
      browser_specific_settings: {
        gecko: {
          id: "adaptive-latency@signote.cc",
          data_collection_permissions: {
            required: ["none"],
          },
        },
      },
    };
    return browser === "firefox"
      ? { ...baseManifest, ...firefoxManifest }
      : { ...baseManifest };
  },
  vite: () => ({
    define: {
      "import.meta.vitest": "undefined",
    },
  }),
  modules: ["@wxt-dev/module-solid", "@wxt-dev/unocss"],
  imports: false,
  srcDir: "src",
});
