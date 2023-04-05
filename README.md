
# 使用说明

创建各种项目模版的脚手架，运行命令：

```
npx z-create-app
```

# 各模版说明

## package-ts

* TypeScript的公共包

* 使用 `rollup` 负责打包js和mjs，使用 `tsc`+`api-extractor` 生成 d.ts 定义，使用 `api-extractor`+`api-documenter` 生成接口文档（markdown）

* 使用 `jest` 做单元测试框架，使用 `ts-jest` 来实现使用ts编写单元测试