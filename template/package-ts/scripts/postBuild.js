/**
 * build 构建成功后执行
*/

const fs = require('fs');
const path = require('path');

const package = require('../package.json');
// 处理 构建的后续（清理文件，附加静态文件）
(() => {
    [
        path.resolve(__dirname, '../tmpOut'),
        path.resolve(__dirname, '../tmpApiOut'),
    ].forEach(dir => {
        if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true });
        }
    });

    let readMePath = path.resolve(__dirname, '../README.md');
    if (fs.existsSync(readMePath)) {
        fs.copyFileSync(readMePath, path.resolve(__dirname, '../dist/README.md'));
        fs.copyFileSync(readMePath, path.resolve(__dirname, '../types/README.md'));
    }

    let licensePath = path.resolve(__dirname, '../LICENSE');
    if (fs.existsSync(licensePath)) {
        fs.copyFileSync(licensePath, path.resolve(__dirname, '../dist/LICENSE'));
        fs.copyFileSync(licensePath, path.resolve(__dirname, '../types/LICENSE'));
    }

})();