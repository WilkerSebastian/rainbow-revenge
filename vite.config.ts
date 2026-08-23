import { defineConfig, Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import htmlMinifier from 'vite-plugin-html-minifier-terser'
import glsl from 'vite-plugin-glsl'
import * as roadrollerModule from 'roadroller'
const Packer = (roadrollerModule as any).Packer || (roadrollerModule as any).default?.Packer || (roadrollerModule as any).default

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

function roadrollerPlugin(): Plugin {
    return {
        name: 'vite-plugin-roadroller',
        apply: 'build',
        enforce: 'post',
        async generateBundle(_, bundle) {

            for (const fileName in bundle) {

                const chunk = bundle[fileName]

                if (chunk.type === 'chunk') {

                    const inputs = [
                        {
                            data: chunk.code,
                            type: 'js' as const,
                            action: 'eval' as const,
                        },
                    ]
                    
                    const packer = new Packer(inputs, {})

                    await packer.optimize()
                    
                    const makeBuild = packer.makeBuild ? packer.makeBuild.bind(packer) : (packer as any).makeDecoder?.bind(packer)
                    
                    if (!makeBuild)
                        throw new Error('Não foi possível encontrar o método de geração do Roadroller.')

                    const { firstLine, secondLine } = makeBuild()

                    chunk.code = `${firstLine}\n${secondLine}`

                }
                
            }

        },
    }
}

export default defineConfig({
    plugins: [
        roadrollerPlugin(),
        viteSingleFile({ useRecommendedBuildConfig: false }),
        htmlMinifier({
            collapseWhitespace: true,
            removeComments: true,
            minifyCSS: true,
            minifyJS: true,
            removeAttributeQuotes: true,
            removeOptionalTags: true,
            removeRedundantAttributes: true,
            removeScriptTypeAttributes: true,
            removeStyleLinkTypeAttributes: true,
            useShortDoctype: true,
            sortAttributes: true,
            sortClassName: true,
        }),
        glsl({
            minify: true,
            watch: true,
            root: '/'
        }),
        Logger()
    ],
    build: {
        modulePreload: {
            polyfill: false,
        },
        cssCodeSplit: false,
        assetsInlineLimit: 0,
        target: 'esnext',
        minify: 'terser',
        terserOptions: {
            ecma: 2020,
            compress: {
                drop_console: true,
                drop_debugger: true,
                pure_funcs: ['console.info', 'console.debug', 'console.warn'],
                passes: 5,
                unsafe: true,
                unsafe_arrows: true,
                unsafe_comps: true,
                unsafe_math: true,
                unsafe_methods: true,
                unsafe_proto: true,
                booleans_as_integers: true,
            },
            format: {
                comments: false,
                wrap_iife: false,
            },
            mangle: {
                toplevel: true,
            },
        },
    },
})