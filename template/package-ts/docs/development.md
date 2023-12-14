
# 开发说明

## 构建方案

* 使用 `rollup` 负责打包js和mjs，使用 `tsc`+`api-extractor` 生成 d.ts 定义，使用 `api-extractor`+`api-documenter` 生成接口文档（markdown）

* `scripts\appendDefinitelyTyped.js` 默认导出的字符串，将追加在生成的 d.ts 文件尾部

* `scripts\copyright.js` 的默认导出会输出到每个打包输出js的头部

* `scripts\postBuildDTS.js` 在生成定义包成功后执行一些额外的操作

* `scripts\postBuild.js` 在打包完成后执行一些额外的操作

# 测试


## 单元测试

使用 `jest` 做单元测试框架，使用`ts-jest`编写单元测试

单元测试文件位于 `test\unit`，文件名使用 `<name>.test.ts`


## E2E测试

使用 `jest` 做单元测试框架，使用`puppeteer`写E2E测试

单元测试文件位于 `test\e2e`，文件名使用 `<name>.test.ts`

### 功能支持：

* 所有资源url用`/ToLocalDir/`开头，将被定位到项目根目录，即可以访问项目中的任意文件，方便测试资源加载类的功能
* `utils.initPage()` 方法会给页面注入公用内容：
  * 所有入口文件的iife格式的js
  * 如果有需要执行初始化js，则在`utils.ts->initPage()`补充或修改
  * 如果需要加载依赖的npm包，则在`setup.ts`补充（文件中有注释）


# 开发

利用 `tsdoc` 的 `namespace` 的跨模块定义特性，在 `scripts\appendDefinitelyTyped.js` 里加上能在全局对象中智能提示的定义，再在初始化代码中去实际挂载，如：
```typescript
declare global {
    /**全局下的入口对象*/
    export namespace GG {
        /**模块*/
        namespace Module1 {
            /**成员*/
            const version: string;
        }
    }
}
```
```typescript
// 在入口文件中执行挂载代码
// 按照命名空间的定义,拓展到全局对象
const g = (globalThis || window) as any;
if (!g.GG) {
    g.GG = {};
}
if (!g.GG.Module1) {
    g.GG.Module1 = {};
}
Object.assign(g.GG.Module1, {
    version: 'oye',
});
```