
import typescript from 'rollup-plugin-typescript2';
import serve from 'rollup-plugin-serve';
import copyright from './scripts/copyright.js';

/** @type {import('rollup').MergedRollupOptions} */
const configs = {
    input: './src/index.ts',
    output: [
        {
            format: 'cjs',
            file: './dist/index.js',
            banner: copyright,
        }, {
            format: 'es',
            file: './dist/index.mjs',
            banner: copyright,
        },
        {
            format: 'iife',
            file: './dist/iife/index.js',
            banner: copyright,
            outro: (chunk) => {
                return `window.defineWsTest = define;`;
                // 这里可以执行挂载到全局的代码，如：
                //return `extendToGlobal();`;
            },
        },
    ],
    plugins: [
        typescript({
            tsconfigOverride: {
                compilerOptions: {
                    declaration: false,
                    declarationMap: false,
                    module: "esnext"
                }
            }
        })
    ]
};
if (process.env.DEV === '1') {
    configs.plugins.push(
        serve({
            contentBase: ['.'],
            open: true,
            openPage: '/dev.html',
        })
    );
}

export default configs;