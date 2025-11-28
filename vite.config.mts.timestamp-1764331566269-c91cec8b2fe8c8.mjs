// vite.config.mts
import { defineConfig } from "file:///D:/H%E1%BB%8Dc/N%C4%83m%204/Th%E1%BB%B1c%20T%E1%BA%ADp/Zalo%20Mini%20App/myfood/node_modules/vite/dist/node/index.js";
import zaloMiniApp from "file:///D:/H%E1%BB%8Dc/N%C4%83m%204/Th%E1%BB%B1c%20T%E1%BA%ADp/Zalo%20Mini%20App/myfood/node_modules/zmp-vite-plugin/dist/index.mjs";
import react from "file:///D:/H%E1%BB%8Dc/N%C4%83m%204/Th%E1%BB%B1c%20T%E1%BA%ADp/Zalo%20Mini%20App/myfood/node_modules/@vitejs/plugin-react/dist/index.js";
var vite_config_default = () => {
  return defineConfig({
    root: "./src",
    base: "",
    plugins: [zaloMiniApp(), react()],
    build: {
      assetsInlineLimit: 0
    },
    resolve: {
      alias: {
        "@": "/src"
      }
    }
  });
};
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcubXRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiZDpcXFxcSFx1MUVDRGNcXFxcTlx1MDEwM20gNFxcXFxUaFx1MUVGMWMgVFx1MUVBRHBcXFxcWmFsbyBNaW5pIEFwcFxcXFxteWZvb2RcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcImQ6XFxcXEhcdTFFQ0RjXFxcXE5cdTAxMDNtIDRcXFxcVGhcdTFFRjFjIFRcdTFFQURwXFxcXFphbG8gTWluaSBBcHBcXFxcbXlmb29kXFxcXHZpdGUuY29uZmlnLm10c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vZDovSCVFMSVCQiU4RGMvTiVDNCU4M20lMjA0L1RoJUUxJUJCJUIxYyUyMFQlRTElQkElQURwL1phbG8lMjBNaW5pJTIwQXBwL215Zm9vZC92aXRlLmNvbmZpZy5tdHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xuaW1wb3J0IHphbG9NaW5pQXBwIGZyb20gXCJ6bXAtdml0ZS1wbHVnaW5cIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcblxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cbmV4cG9ydCBkZWZhdWx0ICgpID0+IHtcbiAgcmV0dXJuIGRlZmluZUNvbmZpZyh7XG4gICAgcm9vdDogXCIuL3NyY1wiLFxuICAgIGJhc2U6IFwiXCIsXG4gICAgcGx1Z2luczogW3phbG9NaW5pQXBwKCksIHJlYWN0KCldLFxuICAgIGJ1aWxkOiB7XG4gICAgICBhc3NldHNJbmxpbmVMaW1pdDogMCxcbiAgICB9LFxuICAgIHJlc29sdmU6IHtcbiAgICAgIGFsaWFzOiB7XG4gICAgICAgIFwiQFwiOiBcIi9zcmNcIixcbiAgICAgIH0sXG4gICAgfSxcbiAgfSk7XG59O1xuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFtVyxTQUFTLG9CQUFvQjtBQUNoWSxPQUFPLGlCQUFpQjtBQUN4QixPQUFPLFdBQVc7QUFHbEIsSUFBTyxzQkFBUSxNQUFNO0FBQ25CLFNBQU8sYUFBYTtBQUFBLElBQ2xCLE1BQU07QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLFNBQVMsQ0FBQyxZQUFZLEdBQUcsTUFBTSxDQUFDO0FBQUEsSUFDaEMsT0FBTztBQUFBLE1BQ0wsbUJBQW1CO0FBQUEsSUFDckI7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLE9BQU87QUFBQSxRQUNMLEtBQUs7QUFBQSxNQUNQO0FBQUEsSUFDRjtBQUFBLEVBQ0YsQ0FBQztBQUNIOyIsCiAgIm5hbWVzIjogW10KfQo=
