"""Build the public project page in .lab/pages after packaging the toolkit and player."""
from pathlib import Path
import shutil
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT/'.lab'/'pages'
RELEASE = ROOT/'release'
GIT = 'https://github.com/pradeepxkapoor/fibril-motion'
WEB = 'https://pradeepxkapoor.github.io/fibril-motion/'
ASSETS = GIT+'/releases/latest/download/'
INSTALL = 'npx skills add pradeepxkapoor/fibril-motion --skill fibril-motion'


def website(html):
    html=html.replace('<title>Fibril · Motion toolkit</title>',f'''<title>Fibril Motion · Studio, library and agent skill</title>
  <meta name="description" content="Shape waves, draw animated marks and bring interface controls to life. Try the open-source studio and take the code.">
  <link rel="icon" href="./watch/mark.svg">
  <meta property="og:title" content="Fibril Motion">
  <meta property="og:description" content="A programmable material for the web. Watch the film and try the open-source tools.">
  <meta property="og:image" content="{WEB}cover.jpg">
  <meta property="og:url" content="{WEB}">
  <meta name="twitter:card" content="summary_large_image">''')
    html=html.replace('<a class="secondary" href="Fibril-Guide.html#api">API reference</a>',
        '<a class="secondary film-link" href="watch/">'
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" stroke="none" d="M3 1.5 14 8 3 14.5Z"/></svg>Watch reel</a>')
    html=html.replace('<a href="Fibril-Guide.html">Guide</a>',f'<a href="{GIT}">GitHub</a>')
    html=html.replace('href="#downloads">Downloads','href="#downloads">Install')
    html=html.replace('href="Fibril-Studio.html">Open Studio','href="Fibril-Studio.html#ember">Open Studio')
    html=html.replace('<div class="resources">',f'''<div class="install">
          <div class="cmd"><code>{INSTALL}</code><button type="button" id="copy">Copy</button></div>
          <a href="{GIT}/tree/main/skills/fibril-motion">Read the skill ↗</a>
        </div>
        <div class="resources">''')
    html=html.replace('Inside the material</a></footer>',f'Inside the material</a><a href="{ASSETS}Fibril-Toolkit.zip">Download full toolkit ↓</a></footer>')
    html=html.replace('</style>','''
    .film-link{display:inline-flex;gap:.47rem;align-items:center}
    .film-link svg{width:.9em}
    .install,.cmd{display:flex;justify-content:space-between;align-items:center;gap:1rem}
    .install{margin-bottom:1.8rem}
    .cmd{padding:.68rem .74rem .68rem 1.15rem;border-radius:.65rem;border:1px solid var(--line);flex:auto;background:#121315}
    .cmd code{font:.9rem/1.55 Plex,monospace;overflow-wrap:anywhere;user-select:all;color:#ffbb8d}
    .cmd button{border-radius:.42rem;font-size:.94rem;padding:.62rem .92rem;background:#292a2c}
    .cmd button:hover,.install a:hover{color:var(--tint)}
    .install a{white-space:nowrap}
    @media(max-width:850px){.install{display:block}.cmd{gap:.65rem;margin:0 0 1rem}.cmd code{font-size:.81rem}.cmd button{padding:.62rem .7rem}.install a{font-size:.93rem}}
    </style>''')
    html=html.replace('    sync()\n  </script>','''    sync()
    const copy = document.getElementById('copy')
    copy.onclick=async()=>{
      const command=document.querySelector('.cmd code')
      try {
        await navigator.clipboard.writeText(command.textContent)
        copy.textContent='Copied'
      } catch {
        const range=document.createRange()
        range.selectNodeContents(command)
        getSelection().removeAllRanges()
        getSelection().addRange(range)
        copy.textContent='Selected'
      }
      setTimeout(()=>copy.textContent='Copy',2000)
    }
  </script>''')
    assert 'copy.onclick' in html and 'watch/' in html and 'data:video/' not in html
    return html


def build():
    OUTPUT.mkdir(parents=True,exist_ok=True)
    with ZipFile(RELEASE/'Fibril-Toolkit.zip') as z:
        for path in z.namelist():
            name=Path(path).name
            assert path=='Fibril-Toolkit/'+name and not name.lower().endswith(('.mp4','.webm','.mov'))
            if name in ['Fibril-Source.zip','Start-Here.html']:
                continue
            data=z.read(path)
            if name=='Fibril-Guide.html':
                data=data.replace(b'href="Fibril-Source.zip"',('href="'+ASSETS+'Fibril-Source.zip"').encode())
            (OUTPUT/name).write_bytes(data)
    page=website((RELEASE/'Start-Here.html').read_text(encoding='utf-8'))
    page=page.replace('href="Fibril-Source.zip"','href="'+ASSETS+'Fibril-Source.zip"')
    (OUTPUT/'index.html').write_text(page,encoding='utf-8')
    (OUTPUT/'.nojekyll').touch()
    player=OUTPUT/'watch'
    player.mkdir(exist_ok=True)
    for p in (RELEASE/'watch').iterdir():
        if p.name in {'index.html','viewer.css','viewer.js','mark.svg','geist.woff2','geist-OFL.txt'} or (
                p.stem in {'showreel','portrait','spring','undertow',*['chapter-'+str(i) for i in range(7)]}
                and p.suffix in {'.webp','.mp4'}):
            shutil.copyfile(p,player/p.name)
    from PIL import Image
    Image.open(ROOT/'docs'/'opening.webp').convert('RGB').save(OUTPUT/'cover.jpg',quality=93)
    assert all((player/(name+'.mp4')).exists() for name in ['showreel','portrait','spring','undertow'])
    for path in OUTPUT.rglob('*'):
        if path.is_file() and '.git' not in path.parts:
            assert not path.is_symlink() and (path.suffix!='.mp4' or path.parent==player)
    print('Public build ready in',OUTPUT)

if __name__=='__main__':
    build()
