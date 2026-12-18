import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import flatten from "../index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureDir = path.join(__dirname, "fixture");

test("flatten", async (t) => {
  const fixtures = fs
    .readdirSync(fixtureDir)
    .filter((fixture) => fixture.includes("input"));

  for (const fixture of fixtures) {
    await t.test(fixture, (t) => {
      const input = JSON.parse(
        fs.readFileSync(path.join(fixtureDir, fixture), "utf8"),
      );
      t.assert.snapshot(flatten(input));
    });
  }
});

test("flatten preserves the input collection and its metadata", (t) => {
  const input = Object.freeze({
    type: "FeatureCollection",
    bbox: [1, 2, 3, 4],
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "MultiPoint",
          coordinates: [
            [1, 2],
            [3, 4],
          ],
        },
      },
    ],
  });
  const result = flatten(input);
  t.assert.equal(result.features.length, 2);
  t.assert.deepEqual(result.bbox, input.bbox);
  t.assert.equal(input.features[0].geometry.type, "MultiPoint");
});
