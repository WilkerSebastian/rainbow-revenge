import { defineConfig, Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import htmlMinifier from 'vite-plugin-html-minifier-terser'
import glsl from 'vite-plugin-glsl'

function Logger(): Plugin {
    return {
        name: 'logger',
        apply: 'serve',
        configureServer(server) {
            server.ws.on('log', (data) => {
                console.log(data.color + data.header + "\x1b[0m", ...data.args)
            })
        },
    }
}

export default defineConfig({
    plugins: [
        viteSingleFile({ useRecommendedBuildConfig: false }),
        htmlMinifier({
            collapseWhitespace: true,
            removeComments: true,
            minifyCSS: true,
            minifyJS: true,
        }),
        glsl({
            minify: true,
            watch: true,
            root: '/'
        }),
        Logger()
    ],
    build: {
        assetsInlineLimit: 0,
        target: 'esnext',
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
                pure_funcs: ['console.info', 'console.debug', 'console.warn'],
                passes: 3,
                unsafe: true,
            },
            format: {
                comments: false,
            },
            mangle: {
                toplevel: true,
            },
        },
    },
})