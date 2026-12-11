import re, base64, sys, os
dist=sys.argv[1]; out=sys.argv[2]
# 3o argumento opcional: pagina (ex.: curriculo) -> le dist/curriculo/index.html
page=sys.argv[3] if len(sys.argv)>3 else ''
html=open(os.path.join(dist,page,'index.html')).read()
# links entre paginas na previa (arquivos soltos: index.html e curriculo.html)
html=re.sub(r'href="/curriculo/"','href="curriculo.html"',html)
html=re.sub(r'href="/#','href="index.html#',html)
html=re.sub(r'href="/"','href="index.html"',html)
mime={'woff2':'font/woff2','webp':'image/webp','png':'image/png','svg':'image/svg+xml','webm':'video/webm','gif':'image/gif'}
def data(path):
    p=os.path.join(dist,path.lstrip('/')); ext=p.rsplit('.',1)[1]
    return f"data:{mime[ext]};base64,"+base64.b64encode(open(p,'rb').read()).decode()
# remove preload links (data URIs make them pointless)
html=re.sub(r'<link rel="preload"[^>]*>','',html)
html=html.replace('/assets/projects/','assets/projects/').replace('"/assets/docs/','"assets/docs/')  # materiais dos projetos: arquivos proprios da previa (carregam so ao abrir)
html=re.sub(r'/assets/[\w\-/]+\.(woff2|webp|png|svg|webm)', lambda m: data(m.group(0)), html)
# inline module script
def js(m):
    code=open(os.path.join(dist,m.group(1).lstrip('/'))).read()
    # Pedaco de codigo compartilhado entre as paginas: entra DENTRO de cada pagina (sem arquivo separado),
    # para a previa nunca depender de um arquivo .js com nome que muda a cada build.
    def merge(mm):
        names, dep = mm.group(1), mm.group(2)
        chunk=open(os.path.join(dist,'_astro',dep)).read()
        ex=re.search(r'export\{([^}]*)\};?\s*$',chunk)
        assert ex, 'pedaco inesperado: '+dep
        # pedacos que importam outros pedacos (ex.: config/a11y): resolvidos do mesmo jeito, dentro do escopo
        body=re.sub(r'import\{([^}]*)\}from"\./([\w.\-]+\.js)";?',merge,chunk[:ex.start()])
        ret=','.join(f'{x.split(" as ")[1].strip()}:{x.split(" as ")[0].strip()}' if ' as ' in x else f'{x.strip()}:{x.strip()}' for x in ex.group(1).split(','))
        binds=','.join(f'{x.split(" as ")[0].strip()}:{x.split(" as ")[1].strip()}' if ' as ' in x else x.strip() for x in names.split(','))
        return f'const {{{binds}}}=(()=>{{{body};return {{{ret}}}}})();'
    code=re.sub(r'import\{([^}]*)\}from"\./([\w.\-]+\.js)";?',merge,code)
    assert 'from"./' not in code, 'import relativo sobrando'
    return f'<script type="module">{code}</script>'
html=re.sub(r'<script type="module" src="(/_astro/[^"]+)"></script>', js, html)
assert '"/_astro/' not in html and '"/assets' not in html, 'unresolved paths'
# preview-only: replay intro on every load + search meta
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><script>try{sessionStorage.removeItem("av-intro-seen")}catch(e){}</script>',1)
if not page: html=html.replace('</title>','</title><meta name="claude:search" content="Prévia de um portfólio pessoal de designer: abertura com a cabeça ilustrada da logomarca sobre fundo escuro que se divide em duas cortinas e revela a página inicial. Página monocromática com textura de papel, ilustração de ondas em traço fino, menu e título de boas-vindas. Também chamado de splash screen ou intro animada.">',1)
btn='''<button type="button" id="rever-abertura" style="position:fixed;left:16px;bottom:16px;z-index:800;min-height:44px;padding:0 18px;font:700 14px/1 Metropolis,sans-serif;color:#fff;background:#171717;border:0;border-radius:999px;cursor:pointer">&#8635; Rever abertura</button>
<script>(function(){var b=document.getElementById('rever-abertura');b.style.transition='opacity .3s';b.addEventListener('click',function(){document.dispatchEvent(new Event('av:replay-intro'))});var f=document.querySelector('footer.foot');if(f&&'IntersectionObserver' in window){new IntersectionObserver(function(e){var v=e[0].isIntersecting;b.style.opacity=v?'0':'';b.style.pointerEvents=v?'none':'';b.tabIndex=v?-1:0;}).observe(f);}})();</script>'''
if not page: html=html.replace('</body>', btn+'</body>',1)
open(out,'w').write(html); print(len(html))
