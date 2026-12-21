
function getNutrient(nutrients, id, unit) {

    for (let i = 0; i < nutrients.length; i++) {

        const nutrient = nutrients[i];

        if (Number(nutrient.nutrientId) === id &&
            nutrient.unitName &&
            nutrient.unitName.toLowerCase() === unit &&
            Number.isFinite(nutrient.value) &&
            nutrient.value >= 0) {

            return nutrient.value;
        }
    }

    return null;
}

export function foodFromUSDA(food) {

    const nutrients = food.foodNutrients;

    if (!Array.isArray(nutrients)) {
        return;
    }

    let calories = getNutrient(nutrients, 1008, "kcal");
    const protein = getNutrient(nutrients, 1003, "g");

    if (calories === null) {
        calories = getNutrient(nutrients, 2048, "kcal");
    }

    if (calories === null) {
        calories = getNutrient(nutrients, 2047, "kcal");
    }

    if (calories === null || protein === null) {
        return;
    }

    if (!food.description || !Number.isSafeInteger(food.fdcId)) {
        return;
    }

    const foodInfo = {
        fdcId: food.fdcId,
        name: food.description,
        kcal: calories,
        protein: protein
    };

    return foodInfo;
}

export function totals(items) {

    let totalCalories = 0;
    let totalProtein = 0;

    for (let i = 0; i < items.length; i++) {

        const food = items[i];

        if (!Number.isFinite(food.grams) ||
            !Number.isFinite(food.kcal) ||
            !Number.isFinite(food.protein) ||
            food.grams <= 0 ||
            food.kcal < 0 ||
            food.protein < 0) {

            throw new Error("Invalid food information.");
        }

        totalCalories += food.kcal * food.grams / 100;
        totalProtein += food.protein * food.grams / 100;
    }

    return {
        kcal: totalCalories,
        protein: totalProtein
    };
}

export function validDate(date) {

    if (typeof date !== "string" || date.length !== 10) {
        return false;
    }

    const selectedDate = new Date(date);

    if (isNaN(selectedDate.getTime())) {
        return false;
    }

    if (selectedDate.toISOString().slice(0, 10) !== date) {
        return false;
    }

    if (selectedDate.getUTCFullYear() < 1000) {
        return false;
    }

    return true;
}

function validNumber(number) {

    if (!Number.isFinite(number)) {
        return false;
    }

    if (number <= 0 || number > 100000) {
        return false;
    }

    return true;
}

export function validPlan(plan) {

    if (!plan || !validDate(plan.date)) {
        return false;
    }

    if (!validNumber(plan.kcalGoal)) {
        return false;
    }

    if (!validNumber(plan.proteinGoal)) {
        return false;
    }

    if (!Array.isArray(plan.items) || plan.items.length > 200) {
        return false;
    }

    const meals = ["Breakfast", "Lunch", "Dinner", "Snack"];

    for (let i = 0; i < plan.items.length; i++) {

        const food = plan.items[i];

        if (!food) {
            return false;
        }

        if (!meals.includes(food.meal)) {
            return false;
        }

        if (!Number.isSafeInteger(food.fdcId) || food.fdcId <= 0) {
            return false;
        }

        if (typeof food.name !== "string" ||
            food.name.trim() === "" ||
            food.name.length > 500) {

            return false;
        }

        if (!validNumber(food.grams)) {
            return false;
        }

        if (!Number.isFinite(food.kcal) ||
            food.kcal < 0 ||
            food.kcal > 10000) {

            return false;
        }

        if (!Number.isFinite(food.protein) ||
            food.protein < 0 ||
            food.protein > 10000) {

            return false;
        }
    }

    return true;
}