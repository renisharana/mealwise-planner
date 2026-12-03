# Mealwise

A seven-day meal planner that learns which flavor families a diner likes. Choose an eating style and nutrient focus, build a week, and rate individual dishes. The next generation uses those ratings. Swap one dish by protein, flavor or variety and undo the swap. The other 20 meals stay in place. Inspect weighed ingredients, preparation steps and daily macro totals, use the consolidated weekly shopping list, or download the menu as CSV. The current week survives a browser refresh. Ingredient exclusions apply when you build a week.

## Recommendation pipeline

1. Apply the selected eating style to an original catalog of 108 illustrative meal combinations across breakfast, lunch and dinner.
2. Scale protein, carbohydrate, fat and fiber to comparable ranges, then normalize and rank by cosine similarity using FAISS IndexFlatIP. The Python endpoint returns indices and the measured index-search time. If the endpoint is unavailable, the browser performs exact cosine ranking and labels the fallback.
3. Choose among eligible flavor families using Beta-Bernoulli Thompson sampling or epsilon-greedy exploration (epsilon 0.15). Likes and passes update counts for a family. Ratings persist on this device and can be changed or withdrawn.
4. Within the selected family, use the highest-ranked available dish. Prefer previously unused meals within each slot.

## Evaluation

Run `node --test test.cjs kitchen.test.cjs` for ranking, slot coverage, variety, eating-style constraints and simulation reproducibility. The in-app benchmark runs 100 seeded trials of 100 decisions against a synthetic diner. With the included probabilities, Thompson sampling achieves 69.10% simulated likes versus 68.29% for epsilon-greedy. This result describes the specified simulation only. Search timing excludes vector preparation, index construction, networking and menu generation.

## Run

For the full app use Vercel with the Other preset and the repository root. The static frontend lives in public/ and api/retrieve.py is the Python function. Python 3.12 dependencies are pinned in requirements.txt. No API keys are required. For a local frontend preview, run `python3 -m http.server 8000 --directory public` and open localhost:8000. This uses the labeled browser ranking fallback.

## Scope and inspiration

The catalog and nutrient estimates are original illustrative fixtures. The app provides preference-based meal planning, with no clinical-diet or allergy validation. It sends only numeric nutrient vectors to the ranking endpoint. The comparison of vector retrieval and exploration policies was inspired by [Prakhar Anand’s NutriAI MealPlan](https://github.com/Prakharanand000/NutriAI_MealPlan). Mealwise has its own implementation, catalog, interface and evaluation.
