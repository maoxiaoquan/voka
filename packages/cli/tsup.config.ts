import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: false,
  sourcemap: true,
  clean: true,
  // 不在 bundle 内放 shebang —— Windows + ESM 不认 shebang。
  // bin 入口由独立的 bin/lkit.mjs 提供（含 shebang，Unix 友好），
  // Windows 用户用 `node dist/index.js`。
});
