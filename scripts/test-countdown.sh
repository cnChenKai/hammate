#!/usr/bin/env bash
# 编译 countdown.ts 并运行 Node.js 测试

set -euo pipefail

TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' EXIT

# 使用已安装的 tsc 编译 countdown.ts（使用命令行选项）
./node_modules/.bin/tsc \
  --ignoreConfig \
  src/lib/countdown.ts \
  --target ES2022 \
  --module ES2022 \
  --moduleResolution bundler \
  --lib ES2022,DOM \
  --skipLibCheck \
  --types node \
  --outDir "$TEMP_DIR"

# 重命名为 .mjs
mv "$TEMP_DIR/countdown.js" "$TEMP_DIR/countdown.mjs"

# 导出路径供测试使用
export COUNTDOWN_MODULE="$TEMP_DIR/countdown.mjs"

# 运行测试
node --test src/lib/countdown.test.mjs
