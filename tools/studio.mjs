import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const read = path => readFileSync(path,'utf8')
const binary = path => readFileSync(path).toString('base64')
const inline = (source,regex,replacement) => {
  if (!regex.test(source)) throw new Error('Missing placeholder ' + regex)
  return source.replace(regex, () => replacement)
}

const fonts = ['@fontsource-variable/geist','@fontsource/ibm-plex-mono']
const css = read('studio/studio.css').replace(/url\(\.\.\/(node_modules\/[^)]+)\)/g,
  (_,path) => 'url(data:font/woff2;base64,'+binary(path)+')')
const names = Object.keys((await import('../dist/fibril.js')).presets)
const posters = Object.fromEntries(names.map(n => [n,'data:image/webp;base64,'+binary('studio/posters/'+n+'.webp')]))
const js = read('studio/studio.js').replace('const posters = {}', () => 'const posters = '+JSON.stringify(posters))
const components = read('studio/components.js')
const doc = read('studio/index.html')
const licenses = ['LICENSE', ...fonts.map(path => 'node_modules/'+path+'/LICENSE')].map(read).join('\n\n')
let out = inline(doc.replace('<script src="components.js"></script>',''),/<link rel="stylesheet" href="studio.css">/,'<style>\n'+css+'\n</style>')
out = inline(out,/<script id="runtime" src="[^"]+"><\/script>/, '<script id="runtime">\n'+read('dist/fibril.global.js')+'\n</script>')
out = inline(out,/<script src="studio.js"><\/script>/, '<script>\n'+components+'\n'+js+'\n</script>')
out = out.replace(/<\/body>(?=\s*<\/html>\s*$)/,() => '<!--\n'+licenses.replaceAll('--','- -')+'\n-->\n</body>')
writeFileSync('index.html',out)
mkdirSync('release',{recursive:true})
writeFileSync('release/Fibril-Studio.html',out)
console.log('Standalone studio compiled')
