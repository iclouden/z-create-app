/**
 * build:dts 构建成功后执行
*/

const fs = require('fs');
const path = require('path');

const package = require('../package.json');

// remove private / protected index.d.ts
(() => {
    let content = fs.readFileSync(path.resolve(__dirname, '../dist/index.d.ts'), 'utf-8');
    content = content.replace(/\r?\n\s*(private|protected)\s+_.+;/ig, '');
    content = content.replace(/\/\/\/ <reference types="node" \/>/ig, '');
    // 输出的js和mjs由rollup负责加上头部，d.ts文件这里拼上
    content = require('./copyright') + '\n' + content;

    // dist 里的 index.d.ts
    fs.writeFileSync(path.resolve(__dirname, '../dist/index.d.ts'), content, 'utf-8');

    // dist 里的 package.json
    const distPackage = JSON.parse(JSON.stringify(package));
    if (distPackage.typesDescription) delete distPackage.typesDescription;
    delete distPackage.scripts;
    fs.writeFileSync(path.resolve(__dirname, '../dist/package.json'), JSON.stringify(distPackage, null, 4), 'utf-8');

    // types包
    const typesDir = path.resolve(__dirname, '../types');
    if (!fs.existsSync(typesDir)) fs.mkdirSync(typesDir);
    // types包 里的 index.d.ts, 需要附加额外的内容
    let typesPackageDTFile = content + require('./appendDefinitelyTyped');
    fs.writeFileSync(path.resolve(typesDir, 'index.d.ts'), typesPackageDTFile, 'utf-8');
    // types包 里的 package.json 文件
    const typesPackage = JSON.parse(JSON.stringify(package));
    typesPackage.name = distPackage.name + "-types";
    if (typesPackage.typesDescription) {
        typesPackage.description = typesPackage.typesDescription;
        delete typesPackage.typesDescription;
    }
    delete typesPackage.exports;
    delete typesPackage.main;
    delete typesPackage.scripts;
    fs.writeFileSync(path.resolve(typesDir, 'package.json'), JSON.stringify(typesPackage, null, 4), 'utf-8');
})();

// replace __VERSION__ index.js/mjs
[
    path.resolve(__dirname, '../dist/index.js'),
    path.resolve(__dirname, '../dist/index.mjs')
].forEach(filepath => {
    let content = fs.readFileSync(filepath, 'utf-8');
    content = content.replace('__VERSION__', package.version);;
    fs.writeFileSync(filepath, content, 'utf-8');
});