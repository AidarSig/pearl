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
  page.on('requestfailed', r => errors.push(r.url()))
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
  await go(paths.catalog,'catalog')
  expect(await page.locator('.productImage').evaluateAll(nodes=>new Set(nodes.map(n=>n.clientHeight)).size)).toBe(1)
  await page.locator('.tabs button').last().click()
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
  await go(paths.seminars,'seminars')
  for (const i of [0,1]){
    await page.locator('a.seminarRow').nth(i).click()
    await expect(page.locator('.detail li').first()).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    await page.reload()
    await expect(page.locator('.detail li').first()).toBeVisible()
    await shot('detail'+i)
    await page.locator('.detail>a').click()
  }
  await go(paths.conference,'conference')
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
})
