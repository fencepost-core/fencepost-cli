import { globToRegExp, matchesAnyGlob, matchesGlob } from "../src/core/matcher";

describe("glob matcher", () => {
  it("matches simple star wildcards", () => {
    expect(matchesGlob("src/index.ts", "src/*.ts")).toBe(true);
    expect(matchesGlob("src/lib/index.ts", "src/*.ts")).toBe(false);
  });

  it("matches recursive wildcards", () => {
    expect(matchesGlob("src/lib/index.ts", "src/**")).toBe(true);
    expect(matchesGlob("src/lib/index.ts", "tests/**")).toBe(false);
  });

  it("checks any pattern in list", () => {
    expect(matchesAnyGlob("/tmp/output.log", ["./src/**", "/tmp/**"])).toBe(true);
    expect(matchesAnyGlob("secret.env", ["./src/**", "./docs/**"])).toBe(false);
  });

  it("converts glob into a usable regex", () => {
    const regex = globToRegExp("./src/**/index.ts");
    expect(regex.test("./src/core/index.ts")).toBe(true);
    expect(regex.test("./src/core/index.js")).toBe(false);
  });
});
