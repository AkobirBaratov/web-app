import asyncio
import os
import signal
import subprocess
import time
from playwright.async_api import async_playwright

async def wait_for_server(port, timeout=30):
    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            reader, writer = await asyncio.open_connection('127.0.0.1', port)
            writer.close()
            await writer.wait_closed()
            return True
        except:
            await asyncio.sleep(1)
    return False

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        print("Navigating to http://localhost:3000")
        await page.goto("http://localhost:3000")

        # Wait for page to load
        await page.wait_for_selector("textarea")

        print("Sending message...")
        await page.fill("textarea", "Hello! This is a UI verification.")
        await page.press("textarea", "Enter")

        # Wait for some response
        await asyncio.sleep(3)

        # Take screenshot
        screenshot_path = "verification/ui_check.png"
        await page.screenshot(path=screenshot_path)
        print(f"Screenshot saved to {screenshot_path}")

        await browser.close()

async def main():
    # Start dev server
    print("Starting dev server...")
    subprocess.run("fuser -k 3000/tcp || true", shell=True)

    process = subprocess.Popen(
        ["bun", "run", "dev"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        preexec_fn=os.setsid
    )

    try:
        if await wait_for_server(3000):
            print("Server is up!")
            await run_test()
        else:
            print("Server failed to start")
    finally:
        os.killpg(os.getpgid(process.pid), signal.SIGTERM)

if __name__ == "__main__":
    asyncio.run(main())
