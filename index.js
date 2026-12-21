const backupFoods = require("./foods.json");
const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(__dirname + "/public"));


const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const apiKey = process.env.USDA_API_KEY;

const supabase = supabaseClient.createClient(
    supabaseUrl,
    supabaseKey
);



app.get("/", async function(req, res) {
    const nutrition = await import("./public/nutrition.mjs");
    res.sendFile("public/Home.html", { root: __dirname });
});

app.get("/chart.js", function(req, res) {
    res.sendFile(
        __dirname + "/node_modules/chart.js/dist/chart.umd.js"
    );
});

app.get("/alerts.js", function(req, res) {
    res.sendFile(
        __dirname + "/node_modules/sweetalert2/dist/sweetalert2.all.min.js"
    );
});


app.get("/api/foods", async function(req, res) {

    const query = req.query.q;

    if (!query || typeof query !== "string" || query.trim() === "") {
        return res.status(400).json({
            message: "Please enter a food name."
        });
    }

    let data;
    let backup = false;

    try {

        const url = "https://api.nal.usda.gov/fdc/v1/foods/search"
            + "?api_key=" + encodeURIComponent(apiKey)
            + "&query=" + encodeURIComponent(query)
            + "&pageSize=30";

        const response = await fetch(url, {
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            throw new Error("USDA API unavailable");
        }

        data = await response.json();

        if (!Array.isArray(data.foods)) {
            throw new Error("Invalid USDA response");
        }

    } catch (error) {

        console.log("Using saved USDA data.");

        data = backupFoods;
        backup = true;
    }

    let foods = [];

    for (let i = 0; i < data.foods.length; i++) {

        const food = nutrition.foodFromUSDA(data.foods[i]);

        if (food) {

            if (backup) {

                const name = food.name.toLowerCase();

                if (!name.includes(query.trim().toLowerCase())) {
                    continue;
                }
            }

            foods.push(food);
        }
    }

    res.json({
        foods: foods,
        backup: backup
    });

});

app.get("/api/plans", async function(req, res) {
    const nutrition = await import("./public/nutrition.mjs");

    const date = req.query.date;

    if (!nutrition.validDate(date)) {
        return res.status(400).json({
            message: "Please select a valid date."
        });
    }

    try {

        const result = await supabase
            .from("meal_plans")
            .select("*")
            .eq("plan_date", date)
            .maybeSingle();

        if (result.error) {
            return res.status(500).json({
                message: "Unable to load meal plan."
            });
        }

        if (!result.data) {
            return res.json(null);
        }

        const plan = {
            date: result.data.plan_date,
            kcalGoal: result.data.kcal_goal,
            proteinGoal: result.data.protein_goal,
            items: result.data.items
        };

        res.json(plan);

    } catch (error) {

        res.status(500).json({
            message: "Error loading meal plan."
        });

    }

});

app.post("/api/plans", async function(req, res) {
    const nutrition = await import("./public/nutrition.mjs");

    const plan = req.body;

    if (!nutrition.validPlan(plan)) {
        return res.status(400).json({
            message: "Please check your meal plan."
        });
    }

    try {

        const newPlan = {
            plan_date: plan.date,
            kcal_goal: plan.kcalGoal,
            protein_goal: plan.proteinGoal,
            items: plan.items
        };

        const result = await supabase
            .from("meal_plans")
            .upsert(newPlan);

        if (result.error) {
            return res.status(500).json({
                message: "Unable to save meal plan."
            });
        }

        res.json({
            saved: true
        });

    } catch (error) {

        res.status(500).json({
            message: "Error saving meal plan."
        });

    }

});

if (require.main === module) {
    app.listen(port, function() {
        console.log("Server is running on port " + port);
    });
}

module.exports = app;