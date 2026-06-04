const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER ERROR:', msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('PAGE ERROR:', err.message);
  });

  await page.goto('http://localhost:5173/');
  
  // Wait for login or main app
  await new Promise(r => setTimeout(r, 2000));
  
  // Try to click Hunter tab
  try {
    const tabs = await page.$$('button, a, div[role="button"], [class*="nav"]');
    for (const tab of tabs) {
      const text = await page.evaluate(el => el.textContent, tab);
      if (text && text.includes('Hunter')) {
        await tab.click();
        console.log('Clicked Hunter tab');
        break;
      }
    }
  } catch (e) {
    console.log('Could not click tab:', e);
  }

  await new Promise(r => setTimeout(r, 2000));
  await browser.close();
})();
