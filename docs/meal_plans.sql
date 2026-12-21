CREATE TABLE public.meal_plans (
    plan_date DATE PRIMARY KEY,
    kcal_goal INTEGER NOT NULL,
    protein_goal NUMERIC NOT NULL,
    items JSONB NOT NULL
);

ALTER TABLE public.meal_plans
ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE
ON TABLE public.meal_plans
TO service_role;