import { expect, test } from '@playwright/test'

test('completes 20 questions, shows result, and restarts', async ({ page }, testInfo) => {
  await page.goto('/')
  if (testInfo.project.name !== 'desktop-chromium') await expectNoHorizontalOverflow(page)
  await page.getByRole('button', { name: '开始测试' }).click()
  for (let number = 1; number <= 20; number += 1) {
    await expect(page.getByText(`第 ${number} / 20 题`)).toBeVisible()
    if (testInfo.project.name !== 'desktop-chromium') await expectNoHorizontalOverflow(page)
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await expect(page.getByText('正在分析你的心动信号')).toBeVisible()
  await expect(page.getByText('本测试仅供娱乐与自我探索')).toBeVisible()
  if (testInfo.project.name !== 'desktop-chromium') await expectNoHorizontalOverflow(page)
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '生成结果海报' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('心动人格研究所-结果.png')
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const png = Buffer.concat(chunks)
  expect(png.length).toBeGreaterThan(8)
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  await page.getByRole('button', { name: '重新测试' }).click()
  await expect(page.getByRole('button', { name: '开始测试' })).toBeVisible()
})

test('restores the fourth question after answering three and refreshing', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '开始测试' }).click()
  for (let number = 1; number <= 3; number += 1) {
    await expect(page.getByText(`第 ${number} / 20 题`)).toBeVisible()
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await page.reload()
  await expect(page.getByText('第 4 / 20 题')).toBeVisible()
})

test('preserves later answers after back, reload, and modification through scoring', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'One full back-and-edit regression flow is sufficient')
  await page.goto('/')
  await page.getByRole('button', { name: '开始测试' }).click()
  for (let number = 1; number <= 3; number += 1) {
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await page.getByRole('button', { name: '上一题' }).click()
  await page.reload()
  await expect(page.getByText('第 3 / 20 题')).toBeVisible()
  await expect(page.getByRole('button', { name: /选项 A/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /选项 B/ }).click()
  for (let number = 4; number <= 20; number += 1) {
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await expect(page.getByText('本测试仅供娱乐与自我探索')).toBeVisible()
})

test('returns home when saved progress is corrupt', async ({ page }) => {
  const pageErrors: Error[] = []
  page.on('pageerror', (error) => pageErrors.push(error))
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('heart-persona:progress', '{broken'))
  await page.reload()
  await expect(page.getByRole('button', { name: '开始测试' })).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('returns home without a page error when saved progress is semantically invalid', async ({ page }) => {
  const pageErrors: Error[] = []
  page.on('pageerror', (error) => pageErrors.push(error))
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('heart-persona:progress', JSON.stringify({
    version: 1,
    currentIndex: 19,
    answers: {},
  })))
  await page.reload()
  await expect(page.getByRole('button', { name: '开始测试' })).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('completes the quiz using only Tab, Enter, and Space', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'One keyboard flow is sufficient across the matrix')
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '开始测试' })).toBeFocused()
  await page.keyboard.press('Enter')
  for (let number = 1; number <= 20; number += 1) {
    await expect(page.getByText(`第 ${number} / 20 题`)).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: /选项 A/ })).toBeFocused()
    await page.keyboard.press(number % 2 === 0 ? 'Space' : 'Enter')
  }
  await expect(page.getByText('本测试仅供娱乐与自我探索')).toBeVisible()
})

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth)
}
