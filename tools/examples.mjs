import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const data=file=>readFileSync(file).toString('base64')
const options=[
  ['tide','Tide'],
  ['overtone','Overtone'],
  ['studies','Posters'],
  ['undertow','Undertow'],
  ['score','Ripple-Score'],
  ['waves','Wave-Layers'],
]
mkdirSync('release',{recursive:true})
for(const [name,out] of options) {
  if(!existsSync('examples/'+name+'.html'))continue
  let doc=read('examples/'+name+'.html')
  const fonts=[]
  doc=doc.replace(/<link rel="stylesheet" href="([a-z]+\.css)">/g,(_,path)=>{
    const css=read('examples/'+path).replace(/url\(\.\.\/(node_modules\/([^)]+?\/[^)]+?)\/files\/[^)]+)\)/g,
      (_,file,font)=>{
        fonts.push(font)
        return 'url(data:font/woff2;base64,'+data(file)+')'
      })
    return '<style>\n'+css+'\n</style>'
  })
  doc=doc.replace(/<script src="([^"]+)"><\/script>/g,
    (_,file)=>'<script>\n'+read('examples/'+file)+'\n</script>')
  doc=doc.replace('src="overtone.m4a"',()=> 'src="data:audio/mp4;base64,'+data('examples/overtone.m4a')+'"')
  const licenses=fonts.map(font=>read('node_modules/'+font+'/LICENSE')).join('\n\n')
  if(licenses)doc=doc.replace('</body>',()=>'<!--\n'+licenses.replaceAll('--','- -')+'\n-->\n</body>')
  writeFileSync('release/Fibril-'+out+'.html',doc)
  console.log('Standalone example built',out)
}
