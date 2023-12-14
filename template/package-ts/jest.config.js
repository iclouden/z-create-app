
// 消除同事件超出10个处理器的警告（测试环境下很正常）
process.setMaxListeners(0)

/** @type {import('ts-jest').JestConfigWithTsJest} */
const config = {
    preset: "jest-puppeteer",
    // preset: 'ts-jest',
    testEnvironment: 'node',
    roots: [
        "<rootDir>/test"
    ],
    testRegex: 'test/(.+)\\.test\\.ts$',
    transform: {
        "^.+\\.tsx?$": ["ts-jest", {
            useESM: true,
        }]
    },
    moduleFileExtensions: ['ts', 'js'],
    setupFiles: ['<rootDir>/test/setup.ts'],
    testTimeout: 20000,
};

if (process.env.prod !== '1' || process.env.NODE_OPTIONS.includes('--inspect')) {
    // 非生产（CI）环境，或者调试环境，都将超时时间修改为最大
    config.testTimeout = 99999999;
}

module.exports = config;