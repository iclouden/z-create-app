
# 开发说明

## 构建方案

* 使用 `rollup` 负责打包js和mjs，使用 `tsc`+`api-extractor` 生成 d.ts 定义，使用 `api-extractor`+`api-documenter` 生成接口文档（markdown）

* `scripts\postBuild.js` 在打包完成后执行一些额外的操作

* `scripts\copyright.js` 的默认导出会输出到每个打包输出js的头部

# 测试


## 单元测试

使用 `jest` 做单元测试框架，使用`ts-jest`来实现使用ts编写单元测试

单元测试文件位于 `test\unit`，文件名使用 `<name>.test.ts`
