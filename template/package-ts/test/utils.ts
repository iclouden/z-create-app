import puppeteer, { ElementHandle, Page, PuppeteerLaunchOptions } from "puppeteer";
import fs from 'node:fs';
import path from 'node:path';

export const inDebugger = process.env.prod !== '1' || process.env.NODE_OPTIONS?.includes('--inspect');

export function delay(ms: number): Promise<void> {
  return new Promise(res => {
    setTimeout(() => {
      res();
    }, ms);
  });
}

export const globalObject = globalThis as any;

export async function initPage() {

  const opt: PuppeteerLaunchOptions = {
    defaultViewport: { width: 1500, height: 700 },
  };
  if (inDebugger) {
    opt.headless = false;
    opt.devtools = true;
    opt.protocolTimeout = 9999999;
  } else {
    opt.headless = 'new';
  }
  const browser = await puppeteer.launch(opt);
  const page = await browser.newPage();

  await page.setRequestInterception(true);
  page.on('request', async interceptedRequest => {
    if (interceptedRequest.isInterceptResolutionHandled()) return;
    const url = interceptedRequest.url();
    const pathMatch = '/ToLocalDir/';
    const pathIndex = url.indexOf(pathMatch);
    if (pathIndex > -1) {
      const rePath = url.substring(pathIndex + pathMatch.length);
      const file = path.join(__dirname, '../', rePath);
      if (fs.existsSync(file)) {
        return interceptedRequest.respond({
          status: 200,
          body: fs.readFileSync(file),
        });
      }
    }
    interceptedRequest.continue();
  });

  await viewportToPc(page);
  await page.goto('https://cdn.jsdelivr.net/npm/lazysizes@5.3.2/lazysizes.min.js');
  page.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,minimum-scale=1.0, maximum-scale=1.0, user-scalable=no"><style>body{margin:0;}</style></head><body></body></html>');

  for (let key in globalObject.outputjs) {
    await page.addScriptTag({
      content: globalObject.outputjs[key].jsContent,
    })
  }
  await page.addScriptTag({
    content: 'window.defineWsTest?.();',
  })
  await page.addScriptTag({
    url: 'https://cdn.jsdelivr.net/npm/lazysizes@5.3.2/lazysizes.min.js',
  });
  await injectFunctions(page);

  return {
    browser,
    page,
  };
}

/**
 * Viewports to pc
 * 
 * 注意，这个视口和调试时打开的窗口尺寸无关~ 即实际效果是同样的调试窗口，但变更视口大小后实际窗口尺寸是不会变化的，但js收到了变更事件~
 * @param page 
 */
export async function viewportToPc(page: Page) {
  await page.setViewport({ width: 1500, height: 500 });
}
/**
 * Viewports to mobile
 * 
 * 注意，这个视口和调试时打开的窗口尺寸无关~ 即实际效果是同样的调试窗口，但变更视口大小后实际窗口尺寸是不会变化的，但js收到了变更事件~
 * @param page 
 */
export async function viewportToMobile(page: Page) {
  await page.setViewport({ width: 500, height: 500 });
}


async function injectFunctions(page: Page) {
  return await page.evaluateHandle(async () => {
    globalThis.delay = (ms: number) => new Promise((res) => setTimeout(res, ms));
    globalThis.runScript = (js: string) => {
      const script = document.createElement('script');
      script.innerHTML = js;
      document.head.appendChild(script);
    };
    globalThis.getRndId = () => `ID${Math.round(Math.random()*100000000)}`;
  });
}


declare global {
  function runScript(js: string):void;
  function delay(ms: number):Promise<void>;
  function getRndId():string;
}