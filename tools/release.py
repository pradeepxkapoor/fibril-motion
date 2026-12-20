"""Build the offline toolkit, source and agent skill from a strict file list.

Run pnpm run build and pnpm run pack:library first. This never includes local
local experiments, user data, repositories, caches or videos.
"""
from base64 import b64encode
from html import escape
import json
from pathlib import Path
import re
from tarfile import open as open_tar
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

ROOT=Path(__file__).resolve().parent.parent
TEMPLATES=ROOT/'tools'/'kit'
RELEASE=ROOT/'release'
SKILL=ROOT/'skills'/'fibril-motion'
DOCS=ROOT/'docs'
VERSION=json.loads((ROOT/'package.json').read_text(encoding='utf-8'))['version']
PACKAGE='fibril-motion-'+VERSION+'.tgz'
SAMPLES=['Studio','Ripple-Score','Wave-Layers','Overtone','Posters','Tide','Undertow']
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>'
DOWNLOAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>'
THUMBS=[
    ('layers','Wave-Layers','Wave layers','Slide between the web and the crest. Tune how the light travels through a fold.'),
    ('score','Ripple-Score','Ripple Score','Place drops on a timeline and export a repeating wave.'),
    ('controls','Studio.html#components','Components','Try six controls and copy the code behind them.'),
    ('album','Overtone','Overtone','Play the original score and drive a filament with its sound.'),
    ('posters','Posters','Motion posters','Set a title in motion and save a full-size print.'),
    ('tide','Tide','Tide','Transform an animated mark into a progress indicator.'),
]


def read(file):
    return file.read_text(encoding='utf-8')


def data(path):
    return b64encode(path.read_bytes()).decode('ascii')


def picture(name):
    kind='image/svg+xml' if name.endswith('.svg') else 'image/webp'
    return 'data:'+kind+';base64,'+data(DOCS/name)


def render(name, **args):
    src = read(TEMPLATES/name)
    return re.sub(r'\{\{([a-z]+)\}\}',lambda m:args[m[1]],src)


def shared():
    fonts=ROOT/'node_modules'
    geist=fonts/'@fontsource-variable'/'geist'
    plex=fonts/'@fontsource'/'ibm-plex-mono'
    common=render('common.css',geist=data(geist/'files'/'geist-latin-wght-normal.woff2'),
                  plex=data(plex/'files'/'ibm-plex-mono-latin-500-normal.woff2'))
    licenses='\n'.join(read(dir/'LICENSE') for dir in (ROOT,geist,plex)).replace('--','- -')
    mark=['<svg viewBox="0 0 42 42" aria-hidden="true">']
    for i in range(10):
        a=i/9
        mark.append(f'<path d="M{2+6*a:g} {21+14*a:g}C{11+12*a:g} {19+18*a:g} {12+10*a:g} {2+8*a:g} {29+11*a:g} {6+14*a:g}"/>')
    return dict(licenses=licenses,common=common,arrow=ARROW,download=DOWNLOAD,
                logo=''.join(mark)+'</svg>',version=VERSION)


def home(**shared):
    cards=[]
    for image, target, title, blurb in THUMBS:
        href = 'Fibril-'+target+('' if '.html' in target else '.html')
        cards.append(f'<a href="{href}"><div class="art"><img alt="" src="{picture(image+".webp")}"></div>'
                     f'<h3 class="item-title">{title}{ARROW}</h3><p>{blurb}</p></a>')
    return render('home.html',**shared,cards='\n'.join(cards),runtime=read(ROOT/'dist'/'fibril.global.js'))


def code(source,lang,attrs):
    try:
        text=highlight(source,get_lexer_by_name(lang),HtmlFormatter(nowrap=True))
    except ClassNotFound:
        text=escape(source)
    return '<pre><code>'+text+'</code></pre>'


def guide(**shared):
    entries=[
        ('start', 'Quick start', TEMPLATES/'start.md'),
        ('api', 'API reference', DOCS/'api.md'),
        ('recipes', 'Recipes', SKILL/'references'/'recipes.md'),
        ('motion', 'Inside the material', DOCS/'material.md'),
        ('films', 'Film production', ROOT/'reel'/'README.md'),
    ]
    sources={}
    nav=[]
    options=[]
    sections=[]
    md=MarkdownIt('commonmark',{'html':False,'highlight':code}).enable('table')

    def link(slug,label,level='main'):
        nav.append(f'<a class="{level}" href="#{slug}">{label}</a>')
        options.append(f'<option value="#{slug}">{"" if level=="main" else "   · "}{label}</option>')

    def source_link(url,parent):
        if url.startswith('Fibril-'):
            assert (RELEASE/url.split('#')[0]).is_file(),url
            return url
        file=(parent/url).resolve()
        name=file.relative_to(ROOT).as_posix()
        assert name.split('/')[0] in {'examples','src','docs','reel'} and file.is_file(),name
        anchor='source-'+re.sub(r'[^a-zA-Z0-9]+','-',name)
        sources[anchor]=(name,file)
        return '#'+anchor

    for i,(slug,label,file) in enumerate(entries):
        link(slug,label)
        text=md.render(read(file))
        text=re.sub(r'src="([a-z-]+\.(?:webp|svg))"',lambda m:'src="'+picture(m[1])+'"',text)
        text=re.sub(r'href="([^"]+)"',lambda m:'href="'+source_link(m[1],file.parent)+'"',text)

        def heading(match):
            title=match[1]
            anchor=slug+'-'+re.sub(r'[^a-z0-9]+','-',title.lower()).strip('-')
            link(anchor,title,'sub')
            return f'<h2 id="{anchor}">{title}</h2>'

        text=re.sub(r'<h2>(.*?)</h2>',heading,text)
        text=text.replace('<pre>', '<div class="sample"><button type="button">Copy</button><pre>').replace('</pre>', '</pre></div>')
        sections.append(f'<section id="{slug}"><div class="caps">0{i+1} &nbsp; / &nbsp; {label}</div>{text}</section>')
    link('sources','Source files')
    sections.append('<section id="sources"><div class="caps">06 &nbsp; / &nbsp; Source files</div><h1>Selected files</h1>'
                    '<p>These are the files linked from the guide. For the complete project, extract '
                    '<a download href="Fibril-Source.zip">Fibril-Source.zip</a>.</p>')
    for anchor,(name,file) in sorted(sources.items()):
        text=escape(read(file))
        sections.append(f'<details id="{anchor}"><summary>{name}</summary><div class="sample">'
                        f'<button type="button">Copy</button><pre><code>{text}</code></pre></div></details>')
    sections.append('</section>')
    return render('guide.html',**shared,body='\n'.join(sections),navigation='\n'.join(nav),options='\n'.join(options))


def tree(directory):
    for p in sorted(directory.rglob('*')):
        if p.is_file() and not any(x.startswith('.') or x=='__pycache__' for x in p.relative_to(directory).parts):
            yield p


def source():
    for name in ['README.md','AGENTS.md','index.html','LICENSE','.gitignore','.gitattributes','pnpm-lock.yaml','pnpm-workspace.yaml',
                 'requirements.txt','package.json','tsconfig.json']:
        yield ROOT/name
    for name in ['src','dist','docs','studio','reel','tools','tests','examples','skills/fibril-motion']:
        for p in tree(ROOT/name):
            if p.suffix.lower() in {'.ts','.js','.mjs','.cjs','.tsx','.html','.css','.woff2','.webp','.json',
                                    '.md','.csv','.svg','.yaml','.py','.txt'} or p.name=='LICENSE' or p==ROOT/'examples'/'overtone.m4a':
                yield p


def zip_out(name,files):
    target=RELEASE/name
    with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=8) as z:
        for p,path in files:
            assert p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(ROOT)
            assert path not in z.namelist()
            assert not any(s in path.split('/') for s in ('.lab','sites','node_modules','__pycache__','.git'))
            assert not path.endswith('.mp4')
            if p.suffix=='.html':
                assert b'data:video/' not in p.read_bytes(), 'Local video in '+path
            # Fixed metadata keeps rebuilds independent of checkout times and permissions.
            info=ZipInfo(path)
            info.create_system=3
            info.external_attr=0o100644 << 16
            z.writestr(info,p.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=8)
    with ZipFile(target) as z:
        assert z.testzip() is None
        print(name,len(z.namelist()),'files,',target.stat().st_size,'bytes')


def main():
    assert (RELEASE/'Fibril-Studio.html').read_bytes()==(ROOT/'index.html').read_bytes()
    assert (SKILL/'references'/'api.md').read_bytes()==(DOCS/'api.md').read_bytes()
    assert (SKILL/'assets'/'fibril.global.js').read_bytes()==(ROOT/'dist'/'fibril.global.js').read_bytes()
    assert (SKILL/'assets'/'module'/'fibril.js').read_bytes()==(ROOT/'dist'/'fibril.js').read_bytes()
    with open_tar(RELEASE/PACKAGE) as pack:
        for name in ['dist/fibril.js','dist/fibril.cjs','dist/fibril.global.js','docs/api.md']:
            assert pack.extractfile('package/'+name).read()==(ROOT/name).read_bytes(), 'Repack the library first'
    # Keep the locally opened companion guide and its plain-script example together.
    (RELEASE/'fibril.global.js').write_bytes((ROOT/'dist'/'fibril.global.js').read_bytes())
    assets=shared()
    (RELEASE/'Start-Here.html').write_text(home(**assets),encoding='utf-8')
    (RELEASE/'Fibril-Guide.html').write_text(guide(**assets),encoding='utf-8')
    zip_out('fibril-motion-skill.zip',((p,p.relative_to(SKILL.parent).as_posix()) for p in tree(SKILL)))
    zip_out('Fibril-Source.zip',((p,'Fibril/'+p.relative_to(ROOT).as_posix()) for p in source()))
    toolkit=[RELEASE/('Fibril-'+name+'.html') for name in SAMPLES]
    toolkit+=[RELEASE/name for name in ['Start-Here.html','Fibril-Guide.html',PACKAGE,
                                         'fibril-motion-skill.zip','Fibril-Source.zip']]
    toolkit.extend([ROOT/'LICENSE',ROOT/'dist'/'fibril.global.js'])
    zip_out('Fibril-Toolkit.zip',((p,'Fibril-Toolkit/'+p.name) for p in toolkit))


if __name__=='__main__':
    main()
