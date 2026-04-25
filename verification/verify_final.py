import asyncio
from playwright.async_api import async_playwright

async def verify_ui():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        await page.goto("http://localhost:3000")
        await asyncio.sleep(2)
        await page.fill("textarea", "Final verification.")
        await page.click('button[type="submit"]')
        await asyncio.sleep(8)
        await page.screenshot(path="verification/final_verified.png")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(verify_ui())
