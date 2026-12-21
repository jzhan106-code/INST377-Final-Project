import test from "node:test";
import assert from "node:assert/strict";
import {
  foodFromUSDA,
  totals,
  validPlan,
  validDate,
} from "./public/nutrition.mjs";
const food = {
  fdcId: 123,
  description: "Example",
  foodNutrients: [
    { nutrientId: 1062, unitName: "KJ", value: 690 },
    { nutrientId: 1008, unitName: "KCAL", value: 165 },
    { nutrientId: 1003, unitName: "G", value: 31 },
  ],
};
const portion = { ...foodFromUSDA(food), meal: "Dinner", grams: 150 };
test("scale per 100 g and sum before rounding", () => {
  assert.deepEqual(totals([portion]), { kcal: 247.5, protein: 46.5 });
  assert.deepEqual(totals([portion, { ...portion, grams: 50 }]), {
    kcal: 330,
    protein: 62,
  });
  assert.deepEqual(totals([]), { kcal: 0, protein: 0 });
});
test("missing calories differ from zero", () => {
  assert.equal(
    foodFromUSDA({
      ...food,
      foodNutrients: food.foodNutrients.filter((n) => n.unitName !== "KCAL"),
    }),
    undefined,
  );
  const copy = structuredClone(food);
  copy.foodNutrients[1].value = 0;
  assert.equal(foodFromUSDA(copy).kcal, 0);
});
test("validate calendar day", () => {
  assert.ok(validDate("2028-02-29"));
  assert.ok(!validDate("2026-02-29"));
});
test("reject invalid portions, goals and meal labels", () => {
  const plan = {
    date: "2026-12-17",
    kcalGoal: 2000,
    proteinGoal: 120,
    items: [portion],
  };
  assert.ok(validPlan(plan));
  assert.ok(!validPlan({ ...plan, proteinGoal: 0 }));
  for (const change of [
    { grams: -1 },
    { grams: "100" },
    { meal: "Other" },
    { protein: null },
  ])
    assert.ok(!validPlan({ ...plan, items: [{ ...portion, ...change }] }));
});
