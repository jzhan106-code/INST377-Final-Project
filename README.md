# Daily Meal Planner

## Project Description

Planning daily meals can take more time than expected. When I plan my own meals, I often have to look up the calories and protein of different foods and calculate everything again if I change the portion size.

I created Daily Meal Planner to make this process easier, especially for college students who prepare their own meals and people who exercise regularly.

Users can search for food, enter the weight in grams, and add food to different meals. The website automatically calculates the total calories and protein and compares them with the user's daily goals.

Users can also save their meal plans and reopen them later to make changes.

## Main Features

- Search for food using USDA FoodData Central.
- Add food to breakfast, lunch, dinner, or snacks.
- Edit food weights and meal types.
- Delete food from a meal plan.
- Compare daily calories and protein with personal goals.
- Save and reopen meal plans by date.

## Target Browsers

This website is mainly designed for desktop browsers, including:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Safari

The layout also supports smaller screens on iOS and Android devices.

Most of the development and testing was done using Google Chrome.

## Developer Manual

[Go to Developer Manual](docs/README.md)

---

# Developer Manual Guide

## 1. Project Overview

This project is based on the [INST377 Week 13 template](https://github.com/anmoldash98/inst377-week13-sampleapp-fa26).

I used HTML, CSS, and JavaScript for the front end and Node.js with Express for the back end.

The application uses the following tools and services:

- Supabase to store and retrieve meal plans.
- USDA FoodData Central to get nutritional information.
- Chart.js to display daily calorie and protein progress.
- SweetAlert2 to display confirmation messages and alerts.
- Vercel for deployment.

Most of the front-end files are located in the public folder. The index.js file handles the server and API requests.

## 2. Installation

Make sure Node.js and npm are installed on your computer.

Clone the GitHub repository.

```bash
git clone https://github.com/jzhan106-code/INST377-Final-Project.git
```

Go to the project folder.

```bash
cd INST377-Final-Project
```

Install the required dependencies.

```bash
npm install
```

## 3. Database and API Setup

Create a project in Supabase and open the SQL Editor.

Run the SQL code in [meal_plans.sql](docs/meal_plans.sql) to create the meal_plans table.

The table stores four fields:

| Column | Description |
| --- | --- |
| plan_date | Date of the meal plan |
| kcal_goal | Daily calorie goal |
| protein_goal | Daily protein goal |
| items | Food information, weights, and meal types |

The date is used as the primary key. Saving another plan for the same date will replace the previous one.

Next, create a .env file in the main project folder.

```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_secret_key
USDA_API_KEY=your_usda_api_key
```

The Supabase URL and secret key can be found in the Supabase dashboard.

A USDA API key can be obtained from [USDA FoodData Central](https://fdc.nal.usda.gov/api-key-signup/).

Do not upload the .env file to GitHub. The API keys should only be used on the server.

## 4. Running the Application

Start the server by running the following command.

```bash
npm start
```

Open the website in your browser.

http://localhost:3000

If you make changes to index.js or the .env file, restart the server.

On Windows PowerShell, you can also use npm.cmd start if npm is blocked by the execution policy.

## 5. Testing

Run the following command to test the nutrition calculations and input validation.

```bash
npm test
```

The nutrition.test.mjs file checks food information, portion calculations, dates, and meal plan inputs.

The main website features can also be tested manually.

1. Open the Planner page and enter daily goals.
2. Search for chicken and select a food.
3. Enter 200 grams and add it to Lunch.
4. Check whether the calories, protein, and chart update correctly.
5. Change the weight or meal type.
6. Save the plan and refresh the page.
7. Select the same date and open the saved plan.
8. Delete a food and check whether the totals update.

For example, if a food contains 165 calories and 31 grams of protein per 100 grams, adding 200 grams should give 330 calories and 62 grams of protein.

## 6. API Endpoints

The front end uses the Fetch API to communicate with the back end.

### GET /api/foods

Searches for food using the USDA FoodData Central API.

Example:

```text
/api/foods?q=chicken
```

The response includes food names, food IDs, calories, and protein per 100 grams.

If the USDA API is unavailable, the server searches previously saved USDA data in foods.json.

The response also includes a backup field to indicate whether saved data was used.

### GET /api/plans

Retrieves a saved meal plan from Supabase based on the selected date.

Example:

```text
/api/plans?date=2026-12-20
```

If there is no saved plan for that date, the server returns null.

### POST /api/plans

Saves a meal plan to Supabase.

If a plan already exists for the selected date, it will be updated.

Example request body:

```json
{
    "date": "2026-12-20",
    "kcalGoal": 2200,
    "proteinGoal": 150,
    "items": [
        {
            "fdcId": 123456,
            "name": "Chicken Breast",
            "kcal": 165,
            "protein": 31,
            "grams": 200,
            "meal": "Lunch"
        }
    ]
}
```

A successful request returns:

```json
{
    "saved": true
}
```

The server also uses GET / to display the home page and GET /chart.js and GET /alerts.js to load the two JavaScript libraries.

## 7. Deployment

The project uses the Vercel configuration from the Week 13 template with additional settings for the required files.

To deploy the application:

1. Upload the project to a public GitHub repository.
2. Import the repository into Vercel.
3. Add the three environment variables in the Vercel project settings.
4. Deploy the project.
5. Open the deployed website and test the main features.

## 8. Known Bugs and Limitations

During development, the USDA API sometimes returned a 400 Bad Request error, even when using requests that had worked before.

To keep the search feature usable, I added a backup file containing data from a previous successful USDA API request. The backup currently contains 50 chicken-related food records, so other searches may not return results when the API is unavailable.

Another limitation is that meal plans are shared by date. The website does not have individual user accounts, so different users can view or replace plans saved on the same date. Users should avoid entering private information.

Unsaved changes will also be lost if the page is refreshed.

## 9. Future Development

There are a few things I would like to improve in the future.

First, I would like to add user accounts so each person can manage their own meal plans.

I would also like to expand the backup food data and improve the search feature. Some foods have very similar names, which makes it difficult to select the right one.

Other possible improvements include tracking carbohydrates and fat, saving favorite foods, and displaying weekly nutrition summaries.