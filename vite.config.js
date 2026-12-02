import { defineConfig } from 'vite';

// The published game lives at https://giridharbhai.github.io/disrespect/,
// so the built files must load from /disrespect/. The dev server stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/disrespect/' : '/',
}));
