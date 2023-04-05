
 
import { assert } from "chai";
import { length } from "../../src/index";

describe("test", () => {
    test("length", () => {
        let ret = length(1, 2);
        assert.equal(ret, 2);
    });
});