/**
 * build:dts 构建成功后执行
*/

const fs = require('fs');
const path = require('path');

const package = require('../package.json');
delete package.devDependencies;
delete package.scripts;

// 处理 定义文件和包
(() => {
    let content = fs.readFileSync(path.resolve(__dirname, '../dist/index.d.ts'), 'utf-8');
    // remove private / protected index.d.ts
    content = content.replace(/\r?\n\s*(private|protected)\s+_.+;/ig, '');
    content = content.replace(/\/\/\/ <reference types="node" \/>/ig, '');
    // 输出的js和mjs由rollup负责加上头部，d.ts文件这里拼上
    content = require('./copyright') + content;
    //index.d.ts 需要附加额外的内容
    content = content + require('./appendDefinitelyTyped');

    // dist 里的 index.d.ts
    fs.writeFileSync(path.resolve(__dirname, '../dist/index.d.ts'), content, 'utf-8');
    
    // dist 里的 package.json
    const distPackage = JSON.parse(JSON.stringify(package));
    if (distPackage.typesDescription) delete distPackage.typesDescription;
    fs.writeFileSync(path.resolve(__dirname, '../dist/package.json'), JSON.stringify(distPackage, null, 4), 'utf-8');

    // types包
    const typesDir = path.resolve(__dirname, '../types');
    if (!fs.existsSync(typesDir)) fs.mkdirSync(typesDir);
    fs.writeFileSync(path.resolve(typesDir, 'index.d.ts'), content, 'utf-8');
    // types包 里的 package.json 文件
    const typesPackage = JSON.parse(JSON.stringify(package));
    typesPackage.name = distPackage.name + "-types";
    if (typesPackage.typesDescription) {
        typesPackage.description = typesPackage.typesDescription;
        delete typesPackage.typesDescription;
    }
    delete typesPackage.exports;
    delete typesPackage.main;
    fs.writeFileSync(path.resolve(typesDir, 'package.json'), JSON.stringify(typesPackage, null, 4), 'utf-8');

})();

// 替换全局关键字
[
    path.resolve(__dirname, '../dist/index.js'),
    path.resolve(__dirname, '../dist/index.mjs')
].forEach(filepath => {
    let content = fs.readFileSync(filepath, 'utf-8');
    content = content.replace('__VERSION__', package.version);;
    fs.writeFileSync(filepath, content, 'utf-8');
});