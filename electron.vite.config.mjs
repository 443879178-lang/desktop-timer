import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
    main: {
        plugins: [externalizeDepsPlugin()],
        build: {
            lib: { entry: resolve(__dirname, 'src/main/index.ts') }
        }
    },
    preload: {
        plugins: [externalizeDepsPlugin()],
        build: {
            lib: { entry: resolve(__dirname, 'src/preload/index.ts') }
        }
    },
    renderer: {
        root: resolve(__dirname, 'src/renderer'),
        build: {
            rollupOptions: {
                input: resolve(__dirname, 'src/renderer/index.html')
            }
        },
        resolve: {
            alias: {
                '@renderer': resolve(__dirname, 'src/renderer/src'),
                '@shared': resolve(__dirname, 'src/shared')
            }
        },
        plugins: [react()]
    }
})