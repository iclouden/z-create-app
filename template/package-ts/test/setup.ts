
import fs from 'node:fs';
import path from 'node:path';

// 所有入口文件
const inputs = ['index'];

const globalObject = globalThis as any;
// 浏览器测试环境，读取iife的js文件内容，需要使用时在浏览器中注入即可
globalObject.outputjs = {};

// 这里加入依赖的npm包
// const storefrontApiKey = '@hotishop/storefront-api';
// const storefrontApiTarget = 'node_modules/@hotishop/storefront-api/iife.js';
// const storefrontApiJs = path.join(__dirname, '../', storefrontApiTarget);
// const storefrontApiJsContent = fs.readFileSync(storefrontApiJs, { encoding: 'utf-8' });
// globalObject.outputjs[storefrontApiKey] = {
//   target: storefrontApiTarget,
//   jsContent: storefrontApiJsContent,
// };

// 循环所有入口文件的iife格式js
inputs.forEach(key => {
  const target = 'dist/iife/index.js';
  const js = path.join(__dirname, '../', target);
  if (!fs.existsSync(js)) {
    throw new Error(`需要先编译完后才能执行'test': ${js}不存在`);
  }
  const jsContent = fs.readFileSync(js, { encoding: 'utf-8' });
  globalObject.outputjs[key] = {
    target,
    jsContent,
  };
});