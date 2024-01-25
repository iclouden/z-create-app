#!/usr/bin/env node
import path from 'path';
import fs from 'fs';
import inquirer from 'inquirer';
import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templateUrl = `../template`;
function deleteFolder(filePath) {
    let files = [];
    if (fs.existsSync(filePath)) {
        files = fs.readdirSync(filePath);
        files.forEach(one => {
            let currentPath = path.resolve(filePath, one);
            if (fs.statSync(currentPath).isDirectory()) {
                deleteFolder(currentPath);
            } else {
                fs.unlinkSync(currentPath);
            }
        });
        fs.rmdirSync(filePath);
    }
}

const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json')));

/**
 * 按层级遍历目录（非递归实现），每一个层级触发回调，允许停止
 * @date 2023/4/5 - 22:08:39
 *
 * @param distPath
 * @param levelDirCallback {(files:string[],nextDirs:string[])=>boolean} 返回false表示停止继续遍历
 */
function levelDirEach(distPath, levelDirCallback) {
    let nextDir = [distPath];
    while (nextDir.length) {
        let dirs = [];
        let files = [];
        nextDir.forEach(dir => {
            fs.readdirSync(dir).forEach(function (rePath) {
                let fullPath = path.resolve(dir, rePath);
                if (fs.statSync(fullPath).isDirectory()) {
                    dirs.push(fullPath);
                } else {
                    files.push(fullPath);
                }
            });
        });
        nextDir = dirs;
        if (levelDirCallback(files, nextDir) === false) {
            return;
        }
    }
}

const AppTypes = [
    {
        key: "p",
        name: "typescript的包(使用rollup打包,tsc生成定义文件)",
        value: "package-ts",
    },
]


console.log(`${pkg.name} ${pkg.version}`);

const { appType, appName, appAuthor } = await inquirer.prompt([
    {
        name: 'appType',
        type: 'rawlist',
        message: "选择项目类型：",
        // 选项列表
        choices: AppTypes,
    },
    {
        name: 'appName',
        type: 'input',
        message: 'appName',
        message: "输入项目名（同时也是目录名）：",
        validate: (input) => {
            if (!/^[a-bA-Z0-9\-\_]+$/ig.exec(input)) {
                return `${input} is invalid`;
            }
            return true;
        },
    },
    {
        name: 'appAuthor',
        type: 'input',
        message: '输入作者名：',
    },
]);
let toDirPath = path.resolve(process.cwd(), './' + appName);
let exist = fs.existsSync(toDirPath);
if (exist) {
    const { isCover } = await inquirer.prompt([
        { type: 'confirm', name: 'isCover', message: `已存在目录${appName}，是否删除再创建？（否则直接创建到该目录中）` },
    ]);
    if (isCover) {
        deleteFolder(toDirPath);
        fs.mkdirSync(toDirPath);
    }
} else {
    fs.mkdirSync(toDirPath);
}
const tplDir = path.resolve(__dirname, templateUrl, appType);
let tplFiles = [];
let tplDirs = [];
levelDirEach(tplDir, (files, nextDirs) => {
    tplFiles.push(...files);
    tplDirs.push(...nextDirs);
    return true;
})

function replaceTmp(inp) {
    return inp
        .replace(/tmp__remove__tmp/ig, '')
        .replace(/tmp__appname__tmp/ig, appName)
        .replace(/tmp__author__tmp/ig, appAuthor);
}
// 目录创建一遍
tplDirs.forEach(dir => {
    let reDir = path.relative(tplDir, dir);
    if (reDir.includes('node_modules')) return;
    let toDir = path.resolve(toDirPath, reDir);
    fs.mkdirSync(toDir);
});
// 文件拷贝一遍
tplFiles.forEach(fullFile => {
    let reFile = replaceTmp(path.relative(tplDir, fullFile));
    if (reFile.includes('node_modules')) return;
    let toFile = path.resolve(toDirPath, reFile);

    let content = replaceTmp(fs.readFileSync(fullFile, 'utf-8'));

    fs.writeFileSync(toFile, content, 'utf-8');
});
console.log(`${appName}已生成！`);
