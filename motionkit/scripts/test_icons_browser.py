"""Render the actual preview and verify all semantic badges at normal size."""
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
    actual=cards.evaluate_all("""nodes => nodes.map(cv => {
      const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      let painted=0,ink=0;
      for(let i=0;i<data.length;i+=4){if(data[i+3]>0)painted++;if(data[i+3]>200&&data[i]<80&&data[i+1]<60&&data[i+2]>100)ink++;}
      return {name:cv.dataset.icon,painted:painted/(cv.width*cv.height),ink:ink/(cv.width*cv.height)};
    })""")
    assert [x['name'] for x in actual]==[x['name'] for x in catalog],actual
    assert all(x['painted']>.2 and x['ink']>.015 for x in actual),actual
    assert not errors,errors
    browser.close()
print('PASS browser rendering for',len(catalog),'semantic glyphs')
