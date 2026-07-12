import { expect, test } from '@playwright/test'

test('completes 20 questions, shows result, and restarts', async ({ page }, testInfo) => {
  await page.goto('/')
  if (testInfo.project.name === 'mobile-390x844') await expectNoHorizontalOverflow(page)
  await page.getByRole('button', { name: '开始测试' }).click()
  for (let number = 1; number <= 20; number += 1) {
    await expect(page.getByText(`第 ${number} / 20 题`)).toBeVisible()
    if (testInfo.project.name === 'mobile-390x844') await expectNoHorizontalOverflow(page)
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await expect(page.getByText('正在分析你的心动信号')).toBeVisible()
  await expect(page.getByText('本测试仅供娱乐与自我探索')).toBeVisible()
  if (testInfo.project.name === 'mobile-390x844') await expectNoHorizontalOverflow(page)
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

test('returns home when saved progress is corrupt', async ({ page }) => {
  const pageErrors: Error[] = []
  page.on('pageerror', (error) => pageErrors.push(error))
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('heart-persona:progress', '{broken'))
  await page.reload()
  await expect(page.getByRole('button', { name: '开始测试' })).toBeVisible()
  expect(pageErrors).toEqual([])
})

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth)
}
