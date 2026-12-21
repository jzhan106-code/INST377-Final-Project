import { totals, validPlan } from "./nutrition.mjs";

let items = [];
let results = [];
let unsaved = false;

const meals = ["Breakfast", "Lunch", "Dinner", "Snack"];

const today = new Date();

const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");

document.getElementById("date").value =
    year + "-" + month + "-" + day;


function addMealOptions(select) {

    for (let i = 0; i < meals.length; i++) {

        const option = document.createElement("option");

        option.value = meals[i];
        option.textContent = meals[i];

        select.appendChild(option);
    }
}

addMealOptions(document.getElementById("meal"));


const chart = new Chart(document.getElementById("plot"), {

    type: "bar",

    data: {
        labels: ["Calories", "Protein"],

        datasets: [{
            label: "Percentage of Daily Goal",
            data: [0, 0],
            backgroundColor: ["#437a52", "#d9a441"]
        }]
    },

    options: {
        indexAxis: "y",
        maintainAspectRatio: false,

        scales: {
            x: {
                beginAtZero: true,
                suggestedMax: 100
            }
        }
    }

});


function updateSummary() {

    const total = totals(items);

    const calorieGoal = Number(document.getElementById("kcal").value);
    const proteinGoal = Number(document.getElementById("protein").value);

    document.getElementById("summary").textContent =
        "Calories: " + total.kcal.toFixed(1) + " / " +
        calorieGoal + " kcal | Protein: " +
        total.protein.toFixed(1) + " / " + proteinGoal + " g";

    let caloriePercent = 0;
    let proteinPercent = 0;

    if (calorieGoal > 0) {
        caloriePercent = total.kcal / calorieGoal * 100;
    }

    if (proteinGoal > 0) {
        proteinPercent = total.protein / proteinGoal * 100;
    }

    chart.data.datasets[0].data = [
        Math.round(caloriePercent),
        Math.round(proteinPercent)
    ];

    chart.update();
}


function updatePlan() {

    unsaved = true;

    document.getElementById("state").textContent =
        "Unsaved changes";

    updateSummary();
}

document.getElementById("date").onchange = updatePlan;
document.getElementById("kcal").oninput = updatePlan;
document.getElementById("protein").oninput = updatePlan;


async function searchFood(event) {

    event.preventDefault();

    const query = document.getElementById("query").value.trim();
    const feedback = document.getElementById("feedback");
    const foodList = document.getElementById("foods");
    const searchButton = document.querySelector("#search button");

    document.getElementById("add").hidden = true;

    if (query === "") {
        feedback.textContent = "Please enter a food name.";
        return;
    }

    feedback.textContent = "Searching...";
    searchButton.disabled = true;

    try {

        const response = await fetch(
            "/api/foods?q=" + encodeURIComponent(query)
        );

        const data = await response.json();

        if (!response.ok) {
            feedback.textContent = data.message;
            return;
        }

        results = data.foods;

        foodList.innerHTML = "";

        if (results.length === 0) {

            if (data.backup) {
                feedback.textContent =
                    "No matching food in saved data. Try chicken.";
            } else {
                feedback.textContent = "No food found.";
            }

            return;
        }

        for (let i = 0; i < results.length; i++) {

            const option = document.createElement("option");

            option.value = i;
            option.textContent = results[i].name;

            foodList.appendChild(option);
        }

        if (data.backup) {
            feedback.textContent =
                "USDA API is unavailable. Showing saved USDA data.";
        } else {
            feedback.textContent = "Select a food below.";
        }

        document.getElementById("add").hidden = false;

        showFoodInfo();

    } catch (error) {

        feedback.textContent = "Unable to search food.";

    } finally {

        searchButton.disabled = false;

    }
}

document.getElementById("search").onsubmit = searchFood;


function showFoodInfo() {

    const index = document.getElementById("foods").value;

    const food = results[index];

    document.getElementById("facts").textContent =
        "Calories: " + food.kcal + " kcal | Protein: " +
        food.protein + " g per 100 g";
}

document.getElementById("foods").onchange = showFoodInfo;


function addFood(event) {

    event.preventDefault();

    const index = document.getElementById("foods").value;
    const food = results[index];

    const grams = Number(document.getElementById("grams").value);
    const meal = document.getElementById("meal").value;

    if (grams <= 0) {
        Swal.fire("Please enter a valid weight.");
        return;
    }

    const newFood = {
        fdcId: food.fdcId,
        name: food.name,
        kcal: food.kcal,
        protein: food.protein,
        grams: grams,
        meal: meal
    };

    items.push(newFood);

    displayPlan();
    updatePlan();
}

document.getElementById("add").onsubmit = addFood;


function displayPlan() {

    const list = document.getElementById("list");

    list.innerHTML = "";

    if (items.length === 0) {
        list.textContent = "No food added yet.";
        return;
    }

    for (let i = 0; i < items.length; i++) {

        const food = items[i];

        const row = document.createElement("div");
        row.className = "entry";

        const name = document.createElement("b");
        name.textContent = food.name;

        const weight = document.createElement("input");
        weight.type = "number";
        weight.value = food.grams;
        weight.min = "0.01";
        weight.max = "100000";
        weight.step = "any";
        weight.required = true;

        const weightLabel = document.createElement("label");
        weightLabel.textContent = "Grams";
        weightLabel.appendChild(weight);

        const meal = document.createElement("select");

        addMealOptions(meal);

        meal.value = food.meal;

        const mealLabel = document.createElement("label");
        mealLabel.textContent = "Meal";
        mealLabel.appendChild(meal);

        const information = document.createElement("span");

        const total = totals([food]);

        information.textContent =
            total.kcal.toFixed(1) + " kcal | " +
            total.protein.toFixed(1) + " g protein";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "light";


        weight.onchange = function() {

            if (!weight.checkValidity()) {

                Swal.fire("Please enter a valid weight.");

                weight.value = food.grams;

                return;
            }

            food.grams = Number(weight.value);

            const newTotal = totals([food]);

            information.textContent =
                newTotal.kcal.toFixed(1) + " kcal | " +
                newTotal.protein.toFixed(1) + " g protein";

            updatePlan();
        };


        meal.onchange = function() {

            food.meal = meal.value;

            updatePlan();
        };


        deleteButton.onclick = function() {

            items.splice(i, 1);

            displayPlan();
            updatePlan();
        };


        row.appendChild(name);
        row.appendChild(weightLabel);
        row.appendChild(mealLabel);
        row.appendChild(information);
        row.appendChild(deleteButton);

        list.appendChild(row);
    }
}


async function savePlan() {

    const plan = {
        date: document.getElementById("date").value,
        kcalGoal: Number(document.getElementById("kcal").value),
        proteinGoal: Number(document.getElementById("protein").value),
        items: items
    };

    if (!validPlan(plan)) {

        Swal.fire("Please check your date, goals and food information.");

        return;
    }

    const confirmation = await Swal.fire({

        title: "Save Meal Plan?",
        text: "This will replace any existing plan for " + plan.date,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Save"

    });

    if (!confirmation.isConfirmed) {
        return;
    }

    try {

        const savedData = JSON.stringify(plan);

        const response = await fetch("/api/plans", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: savedData

        });

        const data = await response.json();

        if (!response.ok) {

            Swal.fire("Error", data.message, "error");

            return;
        }

        const currentPlan = {
            date: document.getElementById("date").value,
            kcalGoal: Number(document.getElementById("kcal").value),
            proteinGoal: Number(document.getElementById("protein").value),
            items: items
        };

        if (savedData === JSON.stringify(currentPlan)) {

            unsaved = false;

            document.getElementById("state").textContent =
                "Plan saved successfully.";
        }

        Swal.fire("Success", "Meal plan saved.", "success");

    } catch (error) {

        Swal.fire("Error", "Unable to save meal plan.", "error");

    }
}

document.getElementById("save").onclick = savePlan;

async function openPlan() {

    const date = document.getElementById("date").value;

    if (!date) {

        Swal.fire("Please select a date.");

        return;
    }

    try {

        const response = await fetch("/api/plans?date=" + date);

        const data = await response.json();

        if (!response.ok) {

            Swal.fire("Error", data.message, "error");

            return;
        }

        if (date !== document.getElementById("date").value) {
            return;
        }

        if (data === null) {

            Swal.fire("No saved plan found for this date.");

            return;
        }

        if (!validPlan(data)) {

            Swal.fire("The saved plan contains invalid data.");

            return;
        }

        if (unsaved) {

            const confirmation = await Swal.fire({

                title: "Open Saved Plan?",
                text: "Your unsaved changes will be lost.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Open"

            });

            if (!confirmation.isConfirmed) {
                return;
            }
        }

        items = data.items;

        document.getElementById("kcal").value = data.kcalGoal;
        document.getElementById("protein").value = data.proteinGoal;

        unsaved = false;

        displayPlan();
        updateSummary();

        document.getElementById("state").textContent =
            "Meal plan loaded successfully.";

    } catch (error) {

        Swal.fire("Error", "Unable to load meal plan.", "error");

    }
}

document.getElementById("open").onclick = openPlan;

displayPlan();
updateSummary();