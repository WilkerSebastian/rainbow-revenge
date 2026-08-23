import { defineConfig, Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import htmlMinifier from 'vite-plugin-html-minifier-terser'
import glsl from 'vite-plugin-glsl'
import * as roadrollerModule from 'roadroller'
import fs from 'node:fs'
import path from 'node:path'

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

function js13kPackerPlugin(): Plugin {
    return {
        name: 'js13k-packer',
        apply: 'build',
        async closeBundle() {

            const rootDir = process.cwd()

            const distDir = path.join(rootDir, 'dist')

            const zipFile = path.join(distDir, 'game.zip')

            const indexHtml = Bun.file(path.join(distDir, 'index.html'))

            if (!(await indexHtml.exists())) 
                return

            console.log('\n[JS13k] Gerando arquivo .zip...')

            if (fs.existsSync(zipFile))
                fs.unlinkSync(zipFile)

            let success = false

            try {

                const ect = Bun.spawnSync({
                    cmd: ['ect', '-9', '-strip', '-zip', zipFile, 'index.html'],
                    cwd: distDir,
                    stdout: 'ignore',
                    stderr: 'ignore',
                })

                if (ect.success) {

                    console.log('Comprimido com sucesso utilizando ECT (-9 -strip)')

                    success = true

                }

            } catch {}

            if (!success) {

                try {

                    const advzip = Bun.spawnSync({
                        cmd: ['advzip', '-a', '-4', '-i', '100', zipFile, 'index.html'],
                        cwd: distDir,
                        stdout: 'ignore',
                        stderr: 'ignore',
                    })

                    if (advzip.success) {

                        console.log('Comprimido com sucesso utilizando Advzip (-4)')

                        success = true

                    }

                } catch {
                    console.warn('Nem ECT nem Advzip foram encontrados no PATH do sistema.')
                }

            }

            const zipBunFile = Bun.file(zipFile)

            if (success && (await zipBunFile.exists())) {

                const size = zipBunFile.size

                const LIMIT = 13312

                const remaining = LIMIT - size

                const percentage = ((size / LIMIT) * 100).toFixed(2)


                console.log(`Pacote final: game.zip`)

                console.log(`Tamanho do ZIP: ${size} / ${LIMIT} bytes (${percentage}%)`)

                if (size <= LIMIT)
                    console.log(`\x1b[32mAPROVADO! Margem restante: ${remaining} bytes\x1b[0m`)

                else
                    console.log(`\x1b[31mREPROVADO! Excedeu em ${Math.abs(remaining)} bytes\x1b[0m`)

            }

        }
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
        Logger(),
        js13kPackerPlugin()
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