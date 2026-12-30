import { expect, test, type Page } from '@playwright/test'
import { existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { paths } from '../src/data/paths'
import catalog from '../src/data/catalog.json' with { type: 'json' }


// Serve the real build in Chromium without a development server or SPA rewrite.
async function serveBuild(page: Page, base: URL) {
  const root = resolve('dist')
  const errors: string[] = []
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.on('requestfailed', r => {
    // Только заглушка 204 оставляет внешнюю навигацию в Chromium с ERR_ABORTED.
    if(process.env.PW_LIVE!=='1' && r.url()==='https://t.me/+79110015918' &&
       r.isNavigationRequest() && r.failure()?.errorText==='net::ERR_ABORTED') return
    errors.push(r.url()+' '+r.failure()?.errorText)
  })
  if(process.env.PW_LIVE==='1') return errors
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    const name = decodeURIComponent(url.pathname.slice(base.pathname.length))
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) ||
        name.startsWith('/') || name.split('/').includes('..')) {
      errors.push(url.href)
      return route.abort()
    }
    const path = resolve(root, name)
    const index = resolve(path, 'index.html')
    if (existsSync(index)) {
      return route.fulfill({ path: index })
    }
    if (path.startsWith(root + sep) && existsSync(path)) return route.fulfill({ path })
    return route.fulfill({ status: 404, path: resolve(root, '404.html') })
  })
  return errors
}

test('Выпуск сайта', async ({page,baseURL,context}, info)=>{
  test.setTimeout(80000)
  const base=new URL(baseURL!)
  const errors=await serveBuild(page,base)
  await context.grantPermissions(['clipboard-write','clipboard-read'])
  const shot=async(name:string)=>{
    await page.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}))
    })
    await page.waitForTimeout(320)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0)
    await page.screenshot({path:info.outputPath(name+'.png'),fullPage:true})
    expect(errors).toEqual([])
  }
  const go=async(path:string,name:string)=>{
    await page.goto('./'+path.slice(1))
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    await page.reload()
    await expect(page.locator('h1')).toBeVisible()
    await shot(name)
  }
  await go(paths.home,'home')
  await expect(page.locator('.hero p')).toHaveText('Студия PodoLIVE')
  await expect(page.locator('.hero')).not.toContainText('Леном')
  await expect(page.locator('.portals')).toContainText('Расписание семинаров')
  await expect(page.locator('.portals .orderCue')).toHaveText('Заказать')
  await expect(page.locator('.heroIdentity img')).toHaveAttribute('src',/emblem-pearl-round.webp/)
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href','/pearl/favicon.png')
  expect(await page.locator('.portals').evaluate(el=>el.getBoundingClientRect().bottom-innerHeight)).toBeLessThan(3)
  await page.getByText('Скопировать номер').first().click()
  await expect(page.getByRole('status')).toHaveText('Номер скопирован')
  if(info.project.name==='mobile'){
    await page.locator('.burger').click()
    await expect(page.locator('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog')).toHaveCount(0)
  }
  await page.locator('.portals a').first().click()
  await expect(page.locator('.product')).toHaveCount(catalog.items.length)
  await page.evaluate(()=>Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()})))
  await go(paths.catalog,'catalog')
  expect(await page.locator('.productImage').evaluateAll(nodes=>new Set(nodes.map(n=>n.clientHeight)).size)).toBe(1)
  // При смене категории у карточки меняются соседи, а с ними и высота подписей.
  for (const tab of await page.locator('.tabs button').all()) {
    await tab.click()
    await expect(tab).toHaveAttribute('aria-pressed','true')
    const issues=await page.locator('.products').evaluate(async grid=>{
      const errors:string[]=[]
      const lines=new Map<number,number[]>()
      for(const img of grid.querySelectorAll('img')) img.loading='eager'
      await Promise.all([...grid.querySelectorAll('img')].map(img=>img.decode()))
      for(const card of grid.querySelectorAll('article')){
        const box=card.getBoundingClientRect()
        const frame=card.querySelector('.productImage')!.getBoundingClientRect()
        const img=card.querySelector('img')
        const photo=img?.getBoundingClientRect()
        if(Math.abs(frame.width*1.25-frame.height)>1 || (img && photo &&
           (getComputedStyle(img).objectFit!=='cover' || photo.left>frame.left+1 || photo.right<frame.right-1 ||
            photo.top>frame.top+1 || photo.bottom<frame.bottom-1))) errors.push('Фото '+img?.alt)
        const tops=['.productImage','.category','strong','.note','.price','.buy span+span',':scope > :last-child']
          .map(selector=>card.querySelector(selector)!.getBoundingClientRect().top)
        const first=lines.get(box.top)
        if(!first) lines.set(box.top,tops)
        else if(tops.some((top,i)=>Math.abs(top-first[i]!)>1)) errors.push('Ряд '+img?.alt+' '+tops+' / '+first)
        if(card.scrollWidth>card.clientWidth+1) errors.push('Ширина '+img?.alt)
      }
      return errors
    })
    expect(issues,await tab.innerText()).toEqual([])
  }
  await expect(page.locator('.product')).toHaveCount(13)
  await page.locator('input').fill('zzzz')
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.reset').click()
  await page.locator('input').fill('пчелиным')
  await expect(page.locator('.product').first()).toBeVisible()
  await page.locator('.reset').click()
  await page.locator('.product').first().click()
  await expect(page.locator('dialog h2')).toBeVisible()
  await shot('product')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  const dock=page.locator('.cartDock button')
  const rows=page.locator('.productRow')
  const panel=page.locator('dialog')
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  const cartShot=async(name:string)=>{
    await page.waitForTimeout(330)
    expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(0)
    await page.screenshot({path:info.outputPath(name+'.png')})
  }
  await rows.first().locator('.addItem').click()
  await expect(panel).toHaveCount(0)
  await rows.nth(1).locator('.addItem').click()
  await rows.first().locator('.stepper button').last().click()
  await expect(dock).toContainText('3')
  await page.evaluate(()=>localStorage.setItem('pearl_cart_v1',JSON.stringify([
    ...JSON.parse(localStorage.getItem('pearl_cart_v1')!),{itemId:'gone',quantity:1}
  ])))
  await page.reload()
  await expect(dock).toContainText('3')
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pearl_cart_v1')!).length)).toBe(2)
  await page.evaluate(()=>Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()})))
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({path:info.outputPath('items.png')})
  if(info.project.name==='mobile'){
    expect(await page.evaluate(()=>document.querySelector('.cartDock')!.getBoundingClientRect().top -
      document.querySelector('.stepper')!.getBoundingClientRect().bottom)).toBeGreaterThan(10)
  }
  await dock.click()
  await expect(panel.locator('.cartLine')).toHaveCount(2)
  await expect(panel.locator('.cartSummary strong')).toHaveText('6 028 ₽')
  await expect(panel.locator('.linePrice').first()).toContainText('4 974 ₽')
  await cartShot('cart')
  await panel.locator('.stepper button').first().click()
  await expect(panel.locator('.cartSummary strong')).toHaveText('3 541 ₽')
  await button('Скопировать заказ').click()
  await expect(panel.getByRole('alert')).toHaveCount(2)
  await panel.locator('[name=name]').fill('Проверка')
  await panel.locator('[name=phone]').fill('123')
  await expect(panel.getByRole('alert')).toHaveCount(1)
  await panel.locator('[name=phone]').fill('+7 (900) 000-00-00')
  await panel.locator('textarea').fill('Нужен объём 30 мл')
  for(const provider of ['Ozon','Яндекс Доставка']){
    await button(provider).click()
    await button('Скопировать заказ').click()
    await expect(panel.locator('[name=address]')).toBeFocused()
    await panel.locator('[name=address]').fill('Город, улица Примерная 1')
    await button('Скопировать заказ').click()
    await expect(panel.getByRole('status')).toContainText('Заказ скопирован')
    const copied=await page.evaluate(()=>navigator.clipboard.readText())
    for(const text of ['Воск регенерирующий','Воск для ногтей','3 541','Проверка','Нужен объём 30 мл',provider,'улица Примерная 1']){
      expect(copied.replaceAll('\u00a0',' ')).toContain(text)
    }
  }
  await panel.evaluate(el=>el.scrollTo(0,el.scrollHeight))
  await cartShot('order')
  if(process.env.PW_LIVE!=='1'){
    // Перехватываем переход без внешнего запроса и отправки клиентских данных.
    await page.route('https://t.me/**',r=>r.fulfill({status:204}))
    await panel.locator('textarea').fill('Проверка Telegram')
    const request=page.waitForRequest('https://t.me/+79110015918')
    await button('Отправить в Telegram').click()
    await request
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('Проверка Telegram')
  }
  if(info.project.name==='desktop')await page.mouse.click(15,210)
  else await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await rows.filter({hasText:'Сыворотка профилактическая'}).locator('.product').click()
  await panel.locator('.addItem').click()
  await button('Открыть корзину').click()
  await expect(panel.locator('.cartLine')).toHaveCount(3)
  await expect(panel.locator('.cartSummary')).toContainText('Часть позиций')
  await expect(panel.locator('.cartSummary strong')).toHaveText('3 541 ₽')
  await panel.locator('.trash').first().click()
  await panel.locator('.trash').first().click()
  await expect(panel.locator('.cartSummary strong')).toHaveCount(0)
  await expect(panel.locator('.cartSummary')).toContainText('Все позиции')
  await button('Закрыть').click()
  await page.locator('header .brand').click()
  await expect(dock).toContainText('1')
  await dock.click()
  await button('Очистить корзину').click()
  await expect(panel.locator('h2')).toHaveText('Корзина пуста')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await go(paths.seminars,'seminars')
  await expect(page.locator('h1')).toHaveText('Семинары')
  await button('Бесплатные').click()
  await expect(page.locator('a.seminarRow')).toHaveCount(1)
  await expect(page.locator('.seminarFee')).toHaveText('Бесплатно')
  await button('Платные').click()
  await expect(page.locator('a.seminarRow')).toHaveCount(1)
  await expect(page.locator('.seminarFee')).toContainText('1 500 ₽')
  await button('Все').click()
  await expect(page.locator('a.seminarRow')).toHaveCount(2)

  for (const i of [0,1]){
    await page.locator('a.seminarRow').nth(i).click()
    await expect(page.locator('.detail li').first()).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    await page.reload()
    await expect(page.locator('.detail li').first()).toBeVisible()
    await shot('detail'+i)
    await expect(page.locator('.seminarFee')).toContainText(i?'1 500 ₽':'Бесплатно')
    await expect(page).not.toHaveTitle(/бесплатных/i)
    await page.locator('.detail>a').click()
  }
  await go(paths.conference,'conference')
  await expect(page.locator('.emblem')).toHaveAttribute('src',/emblem-pearl-round.webp/)
  await page.locator('.poster figcaption a').evaluate(async (link:HTMLAnchorElement)=>{
    const preview=new Image()
    preview.src=link.href
    await preview.decode()
  })
  await page.locator('.poster .button').click()
  await expect(page.locator('#tickets h2')).toBeInViewport()
  await page.locator('.anchors a').last().click()
  await expect(page.locator('#venue h2')).toBeInViewport()
  await page.locator('#venue .textLink').click()
  await expect(page.locator('#stay')).toBeInViewport()
  await page.locator('header .brand').click()
  await expect(page.locator('.hero')).toBeVisible()
  expect(errors).toEqual([])

  if(process.env.PW_LIVE==='1') return
  await test.step('Восстановление отсутствующего адреса',async()=>{
  const responses:number[]=[]
  page.on('response', r=>{if(r.request().isNavigationRequest())responses.push(r.status())})
  await page.goto('./seminars/missing?test=1#program')
  await expect(page.locator('h1')).toHaveText('Страница не найдена')
  await expect(page).toHaveURL(new URL('seminars/missing?test=1#program',baseURL).href)
  expect(responses).toEqual([404,200])
  })
})
