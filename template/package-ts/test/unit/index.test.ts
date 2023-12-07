
 
import { length } from "../../src/index";

describe("test", () => {
    test("length", () => {
        let ret = length(1, 2);
        expect(ret).toBe(2);
    });
});