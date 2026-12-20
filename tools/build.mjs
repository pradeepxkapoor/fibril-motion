import { build } from 'esbuild'
import { readFileSync, copyFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs'

const license = readFileSync('LICENSE','utf8').trim()
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
for (const [format, out] of [['esm', 'js'], ['cjs', 'cjs'], ['iife','global.js']]) {
  await build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    format,
    target: 'es2020',
    minify: format === 'iife',
    globalName: format === 'iife' ? 'Fibril' : undefined,
    banner: { js: '/*! Fibril Motion v' + version + '\n' + license + '\n*/' },
    outfile: 'dist/fibril.' + out,
  })
}
copyFileSync('dist/fibril.global.js', 'skills/fibril-motion/assets/fibril.global.js')
copyFileSync('LICENSE', 'skills/fibril-motion/assets/LICENSE')
const mod='skills/fibril-motion/assets/module'
mkdirSync(mod,{recursive:true})
copyFileSync('LICENSE',mod+'/LICENSE')
copyFileSync('dist/fibril.js',mod+'/fibril.js')
for(const file of readdirSync('dist').filter(file=>file.endsWith('.d.ts'))) {
  copyFileSync('dist/'+file,mod+'/'+(file==='index.d.ts'?'fibril.d.ts':file))
}
if(existsSync('docs/api.md'))copyFileSync('docs/api.md','skills/fibril-motion/references/api.md')
