// getParameters: the media type parameters of a data: URL (RFC 2397, section 3)
import { describe, expect, it } from "vitest";
import { getParameters } from "../../src/lib/utils/dataUrl";

const params = (url: string) => Object.fromEntries(getParameters(url));

describe("getParameters", () => {
  it("returns nothing for a URL that is not a data: URL", () => {
    expect(params("https://example.org/a.json;charset=utf-8,")).toEqual({});
  });

  it("returns nothing when the media type is omitted", () => {
    expect(params("data:,A%20brief%20note")).toEqual({});
  });

  it("returns nothing for a malformed URL without ','", () => {
    expect(params("data:text/plain;charset=utf-8")).toEqual({});
  });

  it("extracts the parameters after type/subtype", () => {
    expect(params("data:text/plain;charset=iso-8859-7,%be%fg%be")).toEqual({ charset: "iso-8859-7" });
  });

  it("extracts several parameters and skips ;base64", () => {
    expect(params("data:application/schema+json;charset=UTF-8;name=a.json;base64,e30=")).toEqual({
      charset: "UTF-8",
      name: "a.json",
    });
  });

  it("decodes percent-encoded values", () => {
    expect(params('data:text/plain;origin=https%3A%2F%2Feovoc.github.io%2Feof-eos-validator%2Fschemas%2Feof-eos-schema-strict.json,abc')).toEqual({
      origin: 'https://eovoc.github.io/eof-eos-validator/schemas/eof-eos-schema-strict.json'
    });
  });


  it("accepts parameters without type/subtype", () => {
    expect(params("data:;charset=utf-8,abc")).toEqual({ charset: "utf-8" });
  });

  it("lower-cases attribute names and percent-decodes values", () => {
    expect(params("data:text/plain;Name=my%20file.txt,abc")).toEqual({ name: "my file.txt" });
  });

  it("decodes quoted-string values, which may contain ';' and ','", () => {
    expect(params('data:text/plain;title="a;b,\\"c\\"";charset=utf-8,abc')).toEqual({
      title: 'a;b,"c"',
      charset: "utf-8",
    });
  });

  it("ignores ';' and '=' inside the data", () => {
    expect(params("data:text/plain;charset=utf-8,x;y=z")).toEqual({ charset: "utf-8" });
  });
});
