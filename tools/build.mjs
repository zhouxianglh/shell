#!/usr/bin/env node
// tools/build.mjs —— 静态资源构建（仅压缩，不打包）
//
// 把 src/ 下的可读源码压缩（minify）到 assets/，产物入库、随仓库部署：
//   src/css/*.css  ->  assets/css/*.css
//   src/js/*.js    ->  assets/js/*.js
//
// 设计取向与 tools/seo.py 一致：产物入库，工具不参与部署。
// 服务器上无需安装 Node / 依赖，直接托管仓库文件即可。
//
// 用法：
//   npm install          # 安装 devDependency（esbuild）
//   npm run build        # 压缩 CSS / JS，并刷新 seo.py 生成的资源版本号

import { build } from 'esbuild';
import { readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

async function minifyDir(sub) {
  const srcDir = join(root, 'src', sub);
  const outDir = join(root, 'assets', sub);
  mkdirSync(outDir, { recursive: true });
  const files = readdirSync(srcDir).filter((f) => /\.(css|js)$/.test(f));
  for (const f of files) {
    await build({
      entryPoints: [join(srcDir, f)],
      outfile: join(outDir, f),
      minify: true,
      bundle: false,
      charset: 'utf8',
      legalComments: 'none',
      logLevel: 'info',
    });
  }
}

async function main() {
  await minifyDir('css');
  await minifyDir('js');
  console.log('构建完成：CSS / JS 已压缩至 assets/。');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
