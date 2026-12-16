"""Check the actual bare glyphs on both surfaces at preview and small sizes."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
catalog=json.loads((ROOT/'component-registry.json').read_text(encoding='utf-8'))['semantic_icons']
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':1200,'height':900},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((ROOT/'preview/index.html').as_uri(),wait_until='domcontentloaded')
    cards=page.locator('[data-icon]')
    assert cards.count()==len(catalog)
    for surface in ['dark','light']:
        page.locator('[data-icon-surface="'+surface+'"]').click()
        assert page.locator(".icon-grid").get_attribute("data-surface")==surface
        assert page.locator('[data-icon-surface="'+surface+'"]').get_attribute("aria-pressed")=="true"
        actual=cards.evaluate_all("""nodes => nodes.map(cv => {
          const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
          let painted=0;for(let i=3;i<data.length;i+=4)if(data[i]>128)painted++;
          return {name:cv.dataset.icon,coverage:painted/(cv.width*cv.height)};
        })""")
        assert [x['name'] for x in actual]==[x['name'] for x in catalog],actual
        assert all(.07<x['coverage']<.55 for x in actual),actual
        small=page.evaluate("""surface=>{const previous=c;try{return SEMANTIC_ICON_NAMES.map(name=>{const cv=document.createElement('canvas');cv.width=cv.height=24;c=cv.getContext('2d');semantic(name,0,0,24,{surface});const d=c.getImageData(0,0,24,24).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)n++;return n;});}finally{c=previous;}}""",surface)
        assert all(35<n<350 for n in small),small
    assert not errors,errors
    browser.close()
print('PASS bare semantic glyphs, dark/light surfaces, and 24px rendering')
