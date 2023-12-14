




/**
 * Description placeholder
 *
 * @param args 
 */
export function length(...args: number[]): number {
    return args.length;
}

export class WsTest extends HTMLElement {
    connectedCallback() {
        var shadow = this.attachShadow({ mode: 'open' });
        shadow.innerHTML = `我是测试`;
    }
}
export function define(wsName: string = 'ws-test') {
    window.customElements.define(wsName, WsTest);
}