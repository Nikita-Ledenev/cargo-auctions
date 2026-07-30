import { expect, test } from '@playwright/test'

test('список → фильтр → деталка → ставка → история', async ({ page }) => {
  await page.goto('/auctions')
  await expect(page.locator('article').first()).toBeVisible()

  await page.locator('aside label:has-text("На повышение") input').check()
  await page.locator('aside label:has-text("Торги идут") input').check()
  await page.locator('aside button:has-text("Применить")').click()
  await expect(page).toHaveURL(/auc_type/)
  await expect(page.locator('article').first()).toBeVisible()

  await page.locator('article a:has-text("Сделать ставку")').first().click()
  await expect(page).toHaveURL(/\/auctions\/.+\/bet$/)

  const betForm = page.locator('form', { hasText: 'Цена ставки с НДС' })
  const priceInput = betForm.locator('input')
  await expect(priceInput).toBeVisible()

  const defaultPrice = Number(await priceInput.inputValue())
  await priceInput.fill(String(defaultPrice + 137))
  await betForm.locator('button[type=submit]').click()
  await expect(betForm.locator('span[class*="error"]')).toBeVisible()

  await priceInput.fill(String(defaultPrice))
  await betForm.locator('button[type=submit]').click()

  await expect(page.getByText('Ставка принята')).toBeVisible()
  await expect(page).toHaveURL(/\/bets$/)
  await expect(page.locator('table')).toBeVisible()
  await expect(page.getByText('Моя', { exact: true })).toBeVisible()

  await page.locator('nav a:has-text("Обзор")').click()
  await expect(page.getByText('Лидируете').first()).toBeVisible()
})

test('мусорные search params не роняют список', async ({ page }) => {
  await page.goto(
    '/auctions?page=-2&auc_type=%5B%22Hacked%22%5D&load_city=%D0%90%D1%82%D0%BB%D0%B0%D0%BD%D1%82%D0%B8%D0%B4%D0%B0&price_from=abc',
  )
  await expect(page.locator('article').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Аукционы' })).toBeVisible()
})

test('несуществующий аукцион показывает 404-стейт', async ({ page }) => {
  await page.goto('/auctions/00000000-0000-0000-0000-000000000000')
  await expect(page.getByText('Аукцион не найден')).toBeVisible()
  await page.getByRole('link', { name: 'К списку аукционов' }).click()
  await expect(page.locator('article').first()).toBeVisible()
})
