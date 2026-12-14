import { fileURLToPath } from 'node:url';
import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

const momentEntry = fileURLToPath(
	new URL('./node_modules/moment/moment.js', import.meta.url)
);

export default defineConfig({
	plugins: [
		react({
			jsxRuntime: 'classic'
		}),
		// CRA authored JSX in .js files. Production builds skip Babel and
		// esbuild only treats .jsx as JSX, so compile those files explicitly.
		{
			name: 'jsx-in-js',
			enforce: 'pre',
			async transform(code, id) {
				const file = id.split('?')[0];
				if (
					!file.endsWith('.js') ||
					file.includes('node_modules') ||
					!file.includes('/src/')
				) {
					return null;
				}
				return transformWithEsbuild(code, file, {
					loader: 'jsx',
					jsx: 'transform'
				});
			}
		}
	],
	resolve: {
		alias: [
			{
				// moment's jsnext build is ESM-only. react-moment requires the
				// CommonJS function (it calls moment.duration), so point at the UMD file.
				find: /^moment$/,
				replacement: momentEntry
			}
		]
	},
	optimizeDeps: {
		esbuildOptions: {
			loader: {
				'.js': 'jsx'
			}
		}
	},
	server: {
		port: 3000,
		proxy: {
			'/api': {
				target: 'http://localhost:5000',
				changeOrigin: true
			}
		}
	},
	build: {
		outDir: 'build'
	}
});
