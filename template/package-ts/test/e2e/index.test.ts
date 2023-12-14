
import { Browser, Page } from 'puppeteer';
import * as utils from '../utils';

let browser: Browser;
let page: Page;

beforeAll(async () => {
    const ret = await utils.initPage();
    browser = ret.browser;
    page = ret.page;
}, 60000);
afterAll(async () => {
    await page?.close();
    await browser?.close();
}, 60000);

describe("test", () => {
  it("output-text", async () => {
    const errMsg = await page.evaluate(async () => {
      const wsId = globalThis.getRndId();
      const div = document.createElement('div');
      div.innerHTML = `<ws-test id="${wsId}"></ws-test>`;
      document.body.prepend(div);
      const script = document.createElement('script');
      script.innerHTML = `console.log('~')`;
      document.body.appendChild(script);

      const t1 = document.querySelector(`#${wsId}`);
      if (t1?.shadowRoot?.innerHTML !== '我是测试') {
        debugger;// 出错时这里还可以开启浏览器调试
        return `预期为:我是测试，实际为:${t1?.shadowRoot?.innerHTML}`;
      }
      return null;
    });
    expect(errMsg).toBeNull();
  })
});