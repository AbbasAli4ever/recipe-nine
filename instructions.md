# Frontend Integration: `POST /recipe/generateRecipe`

## Base URL

```
http://localhost:3000
```

Replace with your production URL when deployed.

---

## Endpoint

```
POST /recipe/generateRecipe
```

> **No authentication required** — this endpoint is public.

---

## Request

### Headers

```
Content-Type: application/json
```

### Body (JSON)

| Field                  | Type     | Required | Description                                              |
| ---------------------- | -------- | -------- | -------------------------------------------------------- |
| `cuisineType`          | `string` | ✅        | e.g. `"Italian"`, `"Mexican"`, `"Pakistani"`             |
| `recipeName`           | `string` | ✅        | e.g. `"Pasta Carbonara"`, `"Chicken Biryani"`            |
| `persons`              | `number` | ✅        | Number of servings (min: 1), e.g. `2`                    |
| `skillLvl`             | `string` | ✅        | `"Easy"`, `"Medium"`, or `"Expert"`                      |
| `dietaryRestrictions`  | `string` | ❌        | e.g. `"Vegetarian"`, `"Gluten-Free"`, `"No nuts"`        |

### Example Request Body

```json
{
  "cuisineType": "Italian",
  "recipeName": "Pasta Carbonara",
  "persons": 2,
  "skillLvl": "Easy",
  "dietaryRestrictions": "Gluten-Free"
}
```

---

## Response

### Success `200 OK`

```json
{
  "success": true,
  "data": {
    "title": "Gluten-Free Pasta Carbonara",
    "cookingTime": "25 minutes",
    "ingredients": [
      "200g gluten-free spaghetti",
      "100g pancetta",
      "2 large eggs",
      "50g Pecorino Romano cheese",
      "2 cloves garlic",
      "Salt and black pepper to taste"
    ],
    "steps": [
      "1. Boil salted water and cook gluten-free pasta until al dente.",
      "2. Fry pancetta with garlic until crispy.",
      "3. Whisk eggs and cheese together.",
      "4. Drain pasta, remove pan from heat, mix with pancetta.",
      "5. Add egg mixture quickly, toss to coat.",
      "6. Season with salt and black pepper. Serve immediately."
    ],
    "nutrition": {
      "calories": 520,
      "protein": 22,
      "carbs": 65,
      "fiber": 3,
      "fats": 18
    }
  }
}
```

### Response Fields

| Field                    | Type       | Description                         |
| ------------------------ | ---------- | ----------------------------------- |
| `success`                | `boolean`  | Always `true` on success            |
| `data.title`             | `string`   | Recipe title                        |
| `data.cookingTime`       | `string`   | Total estimated cooking time        |
| `data.ingredients`       | `string[]` | List of ingredients with quantities |
| `data.steps`             | `string[]` | Numbered cooking steps              |
| `data.nutrition`         | `object`   | Nutrition info per serving          |
| `data.nutrition.calories`| `number`   | Calories per serving                |
| `data.nutrition.protein` | `number`   | Protein in grams                    |
| `data.nutrition.carbs`   | `number`   | Carbohydrates in grams              |
| `data.nutrition.fiber`   | `number`   | Fiber in grams                      |
| `data.nutrition.fats`    | `number`   | Fats in grams                       |

---

## Error Responses

| Status | Cause                                  | Body                                            |
| ------ | -------------------------------------- | ----------------------------------------------- |
| `400`  | Missing/invalid fields in request body | `{ "message": [...], "statusCode": 400 }`       |
| `500`  | OpenAI failure or timeout              | `{ "message": "Failed to generate recipe..." }` |

### Example 400 Validation Error

```json
{
  "message": [
    "cuisineType should not be empty",
    "persons must not be less than 1"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## React Native Example

```typescript
const generateRecipe = async () => {
  try {
    const response = await fetch('http://localhost:3000/recipe/generateRecipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cuisineType: 'Italian',
        recipeName: 'Pasta Carbonara',
        persons: 2,
        skillLvl: 'Easy',
        dietaryRestrictions: 'Gluten-Free', // optional
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const { data } = await response.json();
    console.log(data.title);        // "Gluten-Free Pasta Carbonara"
    console.log(data.ingredients);  // ["200g pasta", ...]
    console.log(data.steps);        // ["1. Boil water...", ...]
    console.log(data.nutrition);    // { calories: 520, ... }
  } catch (error) {
    console.error('Recipe generation failed:', error.message);
  }
};
```

---

## Notes

- **Caching**: Identical requests are cached for **1 hour** — repeat calls with the same inputs return instantly without using OpenAI tokens.
- **Timeout**: The request will fail if OpenAI takes longer than **30 seconds**.
- **Retries**: The backend retries up to **2 times** on OpenAI failure before returning an error.
- **Nutrition values** are per serving (not total).
