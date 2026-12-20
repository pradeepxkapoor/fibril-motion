// Keep npm installs lean. The toolkit and full source ZIP carry the editors,
// videos' build scripts, documentation images and offline agent skill.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const project = JSON.parse(readFileSync('package.json','utf8'))
const stage = '.lab/library'
const { scripts, devDependencies, ...publish } = project
const copy = (file, to=file) => copyFileSync(file,join(stage,to))
for (const name of ['dist','src','docs','release']) {
  mkdirSync(name==='release' ? name : join(stage,name),{recursive:true})
}
copy('LICENSE')
copy('docs/api.md')
copy('docs/package.md','README.md')
for (const file of readdirSync('src').filter(file=>file.endsWith('.ts'))) {
  copy('src/'+file)
  copy('dist/'+file.replace(/\.ts$/,'.d.ts'))
}
for (const file of ['fibril.cjs','fibril.js','fibril.global.js']) copy('dist/'+file)
writeFileSync(join(stage,'package.json'),JSON.stringify(publish,null,2)+'\n')
writeFileSync(join(stage,'pnpm-workspace.yaml'),"packages:\n  - '.'\n")
