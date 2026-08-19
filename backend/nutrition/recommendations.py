# ============================================================
# NutriMap Nutrition Recommendation Engine
# Version 3.0
# Professional Healthcare Decision Support
#
# Dataset:
# ANUVAAD_INDB_2024.xlsx
#
# Designed for:
# - Children
# - Women
# - Men
# - High Risk
# - Moderate Risk
# - Low Risk
#
# IMPORTANT:
# - Dataset provides nutritional values.
# - NutriMap adds practical Indian-food ranking.
# - Age takes priority over conflicting person_type.
# - Raw dataset names are NOT blindly recommended.
# ============================================================

import os
import re
import pandas as pd


# ============================================================
# 1. DATASET CONFIGURATION
# ============================================================

CURRENT_FILE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

BACKEND_DIR = os.path.dirname(
    CURRENT_FILE_DIR
)

FOOD_DATASET_PATH = os.path.join(
    BACKEND_DIR,
    "database",
    "ANUVAAD_INDB_2024.xlsx"
)


print("\n================================================")
print("       NUTRIMAP FOOD RECOMMENDATION ENGINE")
print("================================================")
print("Dataset:", FOOD_DATASET_PATH)


if not os.path.exists(FOOD_DATASET_PATH):

    raise FileNotFoundError(
        f"""
Nutrition dataset not found.

Expected:
{FOOD_DATASET_PATH}

Please make sure the file exists inside:

backend/database/
"""
    )


# ============================================================
# 2. LOAD DATASET
# ============================================================

try:

    food_df = pd.read_excel(
        FOOD_DATASET_PATH,
        engine="openpyxl"
    )

except Exception as exc:

    raise RuntimeError(
        f"""
Unable to load nutrition dataset.

Error:
{exc}

Install the required package using:

pip install openpyxl
"""
    )


# ============================================================
# 3. CLEAN COLUMN NAMES
# ============================================================

food_df.columns = (
    food_df.columns
    .astype(str)
    .str.strip()
)


# ============================================================
# 4. REQUIRED COLUMNS
# ============================================================

REQUIRED_COLUMNS = [

    "food_code",
    "food_name",
    "food_group_nin",

    "energy_kcal",

    "carb_g",
    "protein_g",
    "fat_g",

    "fibre_g",

    "calcium_mg",
    "iron_mg",
    "zinc_mg",

    "sodium_mg",
    "potassium_mg",

    "vita_ug",
    "vitc_mg",

    "folate_ug"
]


missing_columns = [
    column
    for column in REQUIRED_COLUMNS
    if column not in food_df.columns
]


if missing_columns:

    raise ValueError(
        f"""
Invalid ANUVAAD / INDB dataset.

Missing columns:
{missing_columns}

Available columns:
{list(food_df.columns)}
"""
    )


# ============================================================
# 5. NUMERIC CLEANING
# ============================================================

NUMERIC_COLUMNS = [

    "energy_kcal",
    "carb_g",
    "protein_g",
    "fat_g",
    "fibre_g",

    "calcium_mg",
    "iron_mg",
    "zinc_mg",

    "sodium_mg",
    "potassium_mg",

    "vita_ug",
    "vitc_mg",

    "folate_ug"
]


for column in NUMERIC_COLUMNS:

    food_df[column] = pd.to_numeric(
        food_df[column],
        errors="coerce"
    ).fillna(0)


# ============================================================
# 6. TEXT CLEANING
# ============================================================

TEXT_COLUMNS = [
    "food_code",
    "food_name",
    "food_group_nin",
    "primarysource",
    "secondarysource"
]


for column in TEXT_COLUMNS:

    if column in food_df.columns:

        food_df[column] = (
            food_df[column]
            .fillna("")
            .astype(str)
            .str.strip()
        )


# ============================================================
# 7. REMOVE INVALID RECORDS
# ============================================================

food_df = food_df[
    food_df["food_name"].str.len() > 1
].copy()


food_df = food_df[
    food_df["energy_kcal"] >= 0
].copy()


# ============================================================
# 8. NORMALIZATION HELPERS
# ============================================================

def normalize_text(value):

    if value is None:
        return ""

    return (
        str(value)
        .strip()
        .lower()
    )


def display_text(value):

    if value is None:
        return ""

    return (
        str(value)
        .strip()
        .title()
    )


# ============================================================
# 9. RISK NORMALIZATION
# ============================================================

RISK_LEVELS = {

    "high":
        "High Risk",

    "high risk":
        "High Risk",

    "severe":
        "High Risk",

    "critical":
        "High Risk",

    "moderate":
        "Moderate Risk",

    "moderate risk":
        "Moderate Risk",

    "medium":
        "Moderate Risk",

    "low":
        "Low Risk",

    "low risk":
        "Low Risk"
}


def normalize_risk(risk):

    normalized = normalize_text(risk)

    return RISK_LEVELS.get(
        normalized,
        "Low Risk"
    )


# ============================================================
# 10. PERSON PROFILE NORMALIZATION
# ============================================================
#
# VERY IMPORTANT:
#
# Age is authoritative.
#
# < 18  -> Child
# >= 18 + Female -> Woman
# >= 18 + Male   -> Man
#
# This prevents:
#
# age = 20
# person_type = Child
#
# from remaining a Child.
# ============================================================

def normalize_profile(
    gender,
    age,
    person_type=None
):

    try:

        age = float(age)

    except (
        TypeError,
        ValueError
    ):

        age = 0


    gender_normalized = normalize_text(
        gender
    )

    person_normalized = normalize_text(
        person_type
    )


    # --------------------------------------------------------
    # CHILD
    # --------------------------------------------------------

    if age > 0 and age < 18:

        return (
            "Female"
            if gender_normalized in [
                "female",
                "woman",
                "girl"
            ]
            else "Male"
            if gender_normalized in [
                "male",
                "man",
                "boy"
            ]
            else "Unknown",

            "Child"
        )


    # --------------------------------------------------------
    # ADULT FEMALE
    # --------------------------------------------------------

    if person_normalized in [
        "woman",
        "female"
    ]:

        return (
            "Female",
            "Female"
        )


    if gender_normalized in [
        "female",
        "woman",
        "girl"
    ]:

        return (
            "Female",
            "Female"
        )


    # --------------------------------------------------------
    # ADULT MALE
    # --------------------------------------------------------

    if person_normalized in [
        "man",
        "male"
    ]:

        return (
            "Male",
            "Male"
        )


    if gender_normalized in [
        "male",
        "man",
        "boy"
    ]:

        return (
            "Male",
            "Male"
        )


    # --------------------------------------------------------
    # UNKNOWN ADULT
    # --------------------------------------------------------

    return (
        "Unknown",
        "Adult"
    )


# ============================================================
# 11. GENERAL UNSAFE FOOD KEYWORDS
# ============================================================

UNSAFE_GENERAL_KEYWORDS = [

    "biryani",

    "manchurian",

    "kebab",

    "korma",

    "fried",

    "deep fried",

    "deep-fried",

    "shallow fried",

    "shallow-fried",

    "pickle",

    "alcohol",

    "wine",

    "beer",

    "soft drink",

    "cola",

    "soda"
]


# ============================================================
# 12. CHILD EXCLUSIONS
# ============================================================

CHILD_EXCLUDED_KEYWORDS = [

    "biryani",

    "kebab",

    "korma",

    "fried",

    "deep fried",

    "deep-fried",

    "shallow fried",

    "shallow-fried",

    "pickle",

    "chicken 65",

    "manchurian",

    "meen curry",

    "fish curry",

    "mutton curry",

    "egg curry",

    "kootu curry",

    "erissery",

    "tandoori",

    "korma"
]


# ============================================================
# 13. PRACTICAL INDIAN FOOD KEYWORDS
# ============================================================
#
# These are NOT invented foods.
#
# They are ranking signals used to prefer familiar foods
# already present in the dataset.
# ============================================================

INDIAN_STAPLE_KEYWORDS = [

    # Grains
    "rice",
    "ragi",
    "millet",
    "jowar",
    "sorghum",
    "bajra",
    "wheat",

    # Pulses
    "dal",
    "dhal",
    "lentil",
    "pulse",
    "moong",
    "masoor",
    "chana",
    "gram",
    "rajma",
    "peas",

    # Nuts
    "groundnut",
    "peanut",

    # Dairy
    "milk",
    "curd",
    "yogurt",
    "buttermilk",

    # Common foods
    "idli",
    "dosa",
    "upma",
    "puttu",
    "appam",

    # Vegetables
    "vegetable",
    "spinach",
    "palak",
    "carrot",
    "pumpkin",
    "beans",
    "potato",
    "sweet potato",

    # Fruits
    "banana",
    "papaya",
    "guava",
    "orange",
    "mango",
    "apple"
]


# ============================================================
# 14. CHILD PREFERRED FOOD KEYWORDS
# ============================================================

CHILD_PREFERRED_KEYWORDS = [

    "idli",

    "dosa",

    "ragi",

    "millet",

    "upma",

    "puttu",

    "appam",

    "rice",

    "dal",

    "dhal",

    "pulse",

    "lentil",

    "moong",

    "masoor",

    "chana",

    "gram",

    "vegetable",

    "spinach",

    "palak",

    "banana",

    "papaya",

    "guava",

    "orange",

    "milk",

    "curd",

    "yogurt",

    "buttermilk",

    "groundnut",

    "peanut"
]


# ============================================================
# 15. KARNATAKA / SOUTH INDIA PREFERENCES
# ============================================================
#
# These are ranking signals.
#
# The actual food must still exist in the dataset.
# ============================================================

SOUTH_INDIAN_KEYWORDS = [

    "ragi",

    "rice",

    "idli",

    "dosa",

    "upma",

    "puttu",

    "appam",

    "curd",

    "buttermilk",

    "dal",

    "lentil",

    "groundnut",

    "peanut",

    "banana",

    "vegetable",

    "spinach"
]


# ============================================================
# 16. FOODS THAT SHOULD NOT DOMINATE RECOMMENDATIONS
# ============================================================

TECHNICAL_OR_SPECIALTY_KEYWORDS = [

    "dried",

    "powder",

    "extract",

    "concentrate",

    "gelatine",

    "gelatin",

    "khoa",

    "khoya",

    "leaves",

    "seed oil",

    "oilseed",

    "bran",

    "commercial",

    "supplement",

    "fortified",

    "formula"
]


# ============================================================
# 17. KEYWORD MATCHING
# ============================================================

def contains_keyword(
    food_name,
    keywords
):

    name = normalize_text(
        food_name
    )

    return any(
        keyword in name
        for keyword in keywords
    )


# ============================================================
# 18. GENERAL FOOD FILTER
# ============================================================

def filter_general_foods():

    foods = food_df.copy()


    # --------------------------------------------------------
    # Remove empty names
    # --------------------------------------------------------

    foods = foods[
        foods["food_name"].str.strip() != ""
    ]


    # --------------------------------------------------------
    # Sodium safety filter
    # --------------------------------------------------------

    foods = foods[
        foods["sodium_mg"] <= 1200
    ]


    # --------------------------------------------------------
    # Remove unhealthy foods
    # --------------------------------------------------------

    pattern = "|".join(
        re.escape(keyword)
        for keyword in UNSAFE_GENERAL_KEYWORDS
    )


    if pattern:

        foods = foods[
            ~foods["food_name"].str.contains(
                pattern,
                case=False,
                na=False,
                regex=True
            )
        ]


    return foods.copy()


# ============================================================
# 19. CHILD FOOD FILTER
# ============================================================

def filter_child_foods(
    foods
):

    child_foods = foods.copy()


    # --------------------------------------------------------
    # Remove inappropriate foods
    # --------------------------------------------------------

    pattern = "|".join(
        re.escape(keyword)
        for keyword in CHILD_EXCLUDED_KEYWORDS
    )


    if pattern:

        child_foods = child_foods[
            ~child_foods["food_name"].str.contains(
                pattern,
                case=False,
                na=False,
                regex=True
            )
        ]


    # --------------------------------------------------------
    # Child sodium limit
    # --------------------------------------------------------

    child_foods = child_foods[
        child_foods["sodium_mg"] <= 700
    ]


    # --------------------------------------------------------
    # Prefer familiar child foods
    # --------------------------------------------------------

    preferred_mask = child_foods[
        "food_name"
    ].apply(
        lambda value:
        contains_keyword(
            value,
            CHILD_PREFERRED_KEYWORDS
        )
    )


    preferred = child_foods[
        preferred_mask
    ].copy()


    # Only use preferred set if it has enough
    # candidates.

    if len(preferred) >= 10:

        return preferred


    return child_foods


# ============================================================
# 20. NUTRITION SCORE
# ============================================================

def calculate_score(
    row,
    risk,
    age_group
):

    score = 0.0


    protein = float(
        row["protein_g"]
    )

    iron = float(
        row["iron_mg"]
    )

    calcium = float(
        row["calcium_mg"]
    )

    fibre = float(
        row["fibre_g"]
    )

    vitamin_c = float(
        row["vitc_mg"]
    )

    zinc = float(
        row["zinc_mg"]
    )

    folate = float(
        row["folate_ug"]
    )

    calories = float(
        row["energy_kcal"]
    )

    potassium = float(
        row["potassium_mg"]
    )

    sodium = float(
        row["sodium_mg"]
    )


    food_name = normalize_text(
        row["food_name"]
    )


    # ========================================================
    # HIGH RISK
    # ========================================================

    if risk == "High Risk":

        score += protein * 5

        score += iron * 3

        score += calcium * 1.5

        score += zinc * 2

        score += calories * 0.05

        score += fibre * 1.2

        score += vitamin_c * 0.5

        score += folate * 0.025


    # ========================================================
    # MODERATE RISK
    # ========================================================

    elif risk == "Moderate Risk":

        score += protein * 4

        score += iron * 2.5

        score += calcium * 1.5

        score += zinc * 1.5

        score += fibre * 1.5

        score += vitamin_c * 0.5

        score += folate * 0.025


    # ========================================================
    # LOW RISK
    # ========================================================

    else:

        score += protein * 2.5

        score += fibre * 2

        score += iron * 1.5

        score += calcium * 1.5

        score += vitamin_c * 0.5

        score += zinc * 1.5


    # ========================================================
    # CHILD
    # ========================================================

    if age_group == "Child":

        score += protein * 3

        score += calcium * 0.08

        score += iron * 2

        score += zinc * 2

        score += calories * 0.04

        score += folate * 0.03


        if contains_keyword(
            food_name,
            CHILD_PREFERRED_KEYWORDS
        ):

            score += 45


    # ========================================================
    # WOMAN
    # ========================================================

    elif age_group == "Female":

        score += iron * 3

        score += calcium * 2

        score += folate * 0.05

        score += protein * 2


    # ========================================================
    # MAN
    # ========================================================

    elif age_group == "Male":

        score += protein * 2.5

        score += calories * 0.04

        score += zinc * 2


    # ========================================================
    # POTASSIUM
    # ========================================================

    score += potassium * 0.01


    # ========================================================
    # SODIUM PENALTY
    # ========================================================

    score -= sodium * 0.015


    # ========================================================
    # INDIAN STAPLE BONUS
    # ========================================================

    if contains_keyword(
        food_name,
        INDIAN_STAPLE_KEYWORDS
    ):

        score += 25


    # ========================================================
    # SOUTH INDIA BONUS
    # ========================================================

    if contains_keyword(
        food_name,
        SOUTH_INDIAN_KEYWORDS
    ):

        score += 20


    # ========================================================
    # SPECIALTY / TECHNICAL FOOD PENALTY
    # ========================================================

    if contains_keyword(
        food_name,
        TECHNICAL_OR_SPECIALTY_KEYWORDS
    ):

        score -= 30


    return score


# ============================================================
# 21. RECOMMENDATION CLEANING
# ============================================================

def clean_recommendations(
    foods
):

    result = []

    seen = set()


    for food in foods:

        if not food:
            continue


        food = str(
            food
        ).strip()


        normalized = normalize_text(
            food
        )


        if normalized in seen:
            continue


        if len(normalized) > 100:
            continue


        seen.add(
            normalized
        )


        result.append(
            food
        )


    return result
# ============================================================
# 22. FOOD RECOMMENDATION ENGINE
# ============================================================

def get_food_recommendation(
    state,
    risk,
    gender="",
    age=0,
    person_type=None
):

    normalized_risk = normalize_risk(
        risk
    )


    # --------------------------------------------------------
    # IMPORTANT:
    # Classification is determined here.
    # --------------------------------------------------------

    normalized_gender, age_group = (
        normalize_profile(
            gender,
            age,
            person_type
        )
    )


    print("\n----------------------------------------------")
    print("NUTRIMAP FOOD RECOMMENDATION")
    print("----------------------------------------------")

    print(
        "State:",
        state
    )

    print(
        "Input Person Type:",
        person_type
    )

    print(
        "Age:",
        age
    )

    print(
        "Gender:",
        normalized_gender
    )

    print(
        "Final Age Group:",
        age_group
    )

    print(
        "Risk:",
        normalized_risk
    )


    # --------------------------------------------------------
    # GENERAL FILTER
    # --------------------------------------------------------

    foods = filter_general_foods()


    # --------------------------------------------------------
    # CHILD FILTER
    # --------------------------------------------------------

    if age_group == "Child":

        foods = filter_child_foods(
            foods
        )


    # --------------------------------------------------------
    # SAFETY CHECK
    # --------------------------------------------------------

    if foods.empty:

        print(
            "WARNING: No suitable foods found."
        )

        return []


    foods = foods.copy()


    # --------------------------------------------------------
    # CALCULATE SCORE
    # --------------------------------------------------------

    foods["Nutrition_Score"] = foods.apply(

        lambda row:

        calculate_score(
            row,
            normalized_risk,
            age_group
        ),

        axis=1
    )


    # --------------------------------------------------------
    # SORT
    # --------------------------------------------------------

    foods = foods.sort_values(
        by="Nutrition_Score",
        ascending=False
    )


    # --------------------------------------------------------
    # TAKE A LARGER CANDIDATE POOL
    # --------------------------------------------------------

    candidates = foods.head(
        100
    )


    # ========================================================
    # STEP 1
    # Prefer practical Indian foods
    # ========================================================

    practical_candidates = candidates[
        candidates["food_name"].apply(

            lambda value:

            contains_keyword(
                value,
                INDIAN_STAPLE_KEYWORDS
            )

        )
    ]


    # If there are enough practical foods,
    # use those first.

    if len(practical_candidates) >= 5:

        candidates = practical_candidates


    # ========================================================
    # STEP 2
    # Diversity by food group
    # ========================================================

    recommended = []

    groups_seen = set()


    for _, row in candidates.iterrows():

        food_name = str(
            row["food_name"]
        ).strip()


        if not food_name:
            continue


        # ----------------------------------------------------
        # Child final safety
        # ----------------------------------------------------

        if age_group == "Child":

            if contains_keyword(
                food_name,
                CHILD_EXCLUDED_KEYWORDS
            ):

                continue


        # ----------------------------------------------------
        # Food group
        # ----------------------------------------------------

        food_group = normalize_text(
            row["food_group_nin"]
        )


        # ----------------------------------------------------
        # Prefer different food groups
        # ----------------------------------------------------

        if food_group not in groups_seen:

            recommended.append(
                food_name
            )

            groups_seen.add(
                food_group
            )


        if len(recommended) >= 5:

            break


    # ========================================================
    # STEP 3
    # Fill remaining slots
    # ========================================================

    if len(recommended) < 5:

        for _, row in candidates.iterrows():

            food_name = str(
                row["food_name"]
            ).strip()


            if not food_name:
                continue


            if food_name in recommended:
                continue


            if age_group == "Child":

                if contains_keyword(
                    food_name,
                    CHILD_EXCLUDED_KEYWORDS
                ):

                    continue


            recommended.append(
                food_name
            )


            if len(recommended) >= 5:

                break


    # ========================================================
    # STEP 4
    # FINAL CLEANING
    # ========================================================

    recommended = clean_recommendations(
        recommended
    )


    # ========================================================
    # STEP 5
    # FINAL CHILD SAFETY CHECK
    # ========================================================

    if age_group == "Child":

        recommended = [

            food

            for food in recommended

            if not contains_keyword(
                food,
                CHILD_EXCLUDED_KEYWORDS
            )

        ]


    # ========================================================
    # STEP 6
    # LIMIT TO 5
    # ========================================================

    recommended = recommended[:5]


    print(
        "Recommended Foods:",
        recommended
    )

    print("----------------------------------------------\n")


    return recommended


# ============================================================
# 23. DAILY MEAL PLAN
# ============================================================

def generate_meal_plan(
    foods,
    risk,
    person_type="Child"
):

    if not foods:

        return {

            "Morning": [],

            "Breakfast": [],

            "Lunch": [],

            "Evening": [],

            "Dinner": []

        }


    # --------------------------------------------------------
    # CHILD
    # --------------------------------------------------------

    if normalize_text(
        person_type
    ) == "child":

        return {

            "Morning": [
                foods[0]
            ],

            "Breakfast": [
                foods[1]
                if len(foods) > 1
                else foods[0]
            ],

            "Lunch": [
                foods[2]
                if len(foods) > 2
                else foods[0]
            ],

            "Evening": [
                foods[3]
                if len(foods) > 3
                else foods[0]
            ],

            "Dinner": [
                foods[4]
                if len(foods) > 4
                else foods[-1]
            ]

        }


    # --------------------------------------------------------
    # ADULT
    # --------------------------------------------------------

    return {

        "Morning": [
            foods[0]
        ],

        "Breakfast": [
            foods[1]
            if len(foods) > 1
            else foods[0]
        ],

        "Lunch": [
            foods[2]
            if len(foods) > 2
            else foods[0]
        ],

        "Evening": [
            foods[3]
            if len(foods) > 3
            else foods[0]
        ],

        "Dinner": [
            foods[4]
            if len(foods) > 4
            else foods[-1]
        ]

    }


# ============================================================
# 24. RISK EXPLANATIONS
# ============================================================

RISK_EXPLANATIONS = {

    "High Risk": {

        "severity":
            "Critical",

        "message":
            "The assessment indicates a high nutrition risk. "
            "Healthcare-worker assessment, nutritional "
            "intervention, and close monitoring are recommended.",

        "actions": [

            "Refer for healthcare assessment",

            "Provide nutrition counselling",

            "Improve protein and energy intake",

            "Monitor weight and MUAC",

            "Schedule close follow-up"

        ]

    },


    "Moderate Risk": {

        "severity":
            "Needs Attention",

        "message":
            "The assessment indicates moderate nutrition risk. "
            "Dietary improvement and regular monitoring are recommended.",

        "actions": [

            "Improve dietary diversity",

            "Increase protein-rich foods",

            "Include iron-rich foods",

            "Include fruits and vegetables",

            "Monitor nutritional status regularly"

        ]

    },


    "Low Risk": {

        "severity":
            "Normal",

        "message":
            "The assessment indicates low nutrition risk. "
            "Continue a balanced and diverse diet.",

        "actions": [

            "Maintain balanced meals",

            "Maintain hydration",

            "Consume fruits and vegetables",

            "Continue preventive healthcare"

        ]

    }

}


# ============================================================
# 25. GET RISK EXPLANATION
# ============================================================

def get_risk_explanation(
    risk
):

    normalized_risk = normalize_risk(
        risk
    )

    return RISK_EXPLANATIONS[
        normalized_risk
    ]


# ============================================================
# 26. HEALTHCARE INTERVENTIONS
# ============================================================

INTERVENTIONS = {

    "High Risk": [

        "Medical assessment required",

        "Nutrition counselling",

        "Protein and energy improvement",

        "Iron and micronutrient support",

        "Frequent nutrition monitoring",

        "Healthcare-worker follow-up"

    ],


    "Moderate Risk": [

        "Diet improvement counselling",

        "Regular nutrition monitoring",

        "Increase protein intake",

        "Improve dietary diversity",

        "Growth monitoring"

    ],


    "Low Risk": [

        "Maintain balanced diet",

        "Regular health check-up",

        "Preventive nutrition awareness"

    ]

}


# ============================================================
# 27. FOLLOW-UP PLAN
# ============================================================

def get_follow_up_plan(
    risk
):

    normalized_risk = normalize_risk(
        risk
    )


    if normalized_risk == "High Risk":

        return {

            "duration":
                "7 days",

            "priority":
                "Urgent follow-up"

        }


    if normalized_risk == "Moderate Risk":

        return {

            "duration":
                "30 days",

            "priority":
                "Regular monitoring"

        }


    return {

        "duration":
            "90 days",

        "priority":
            "Preventive check"

    }


# ============================================================
# 28. ASHA WORKER ACTION PLAN
# ============================================================

def get_asha_action_plan(
    risk
):

    normalized_risk = normalize_risk(
        risk
    )


    if normalized_risk == "High Risk":

        return [

            "Conduct home visit",

            "Verify nutrition condition",

            "Check weight and MUAC",

            "Refer to healthcare centre",

            "Update patient record"

        ]


    if normalized_risk == "Moderate Risk":

        return [

            "Conduct nutrition counselling",

            "Monitor dietary improvement",

            "Record follow-up details"

        ]


    return [

        "Provide nutrition awareness",

        "Maintain health records"

    ]


# ============================================================
# 29. COMPLETE NUTRIMAP REPORT
# ============================================================

def generate_nutrimap_report(
    name,
    state,
    gender,
    age,
    risk,
    person_type="Child"
):

    normalized_risk = normalize_risk(
        risk
    )


    # --------------------------------------------------------
    # IMPORTANT:
    # Use normalized backend classification.
    # Do NOT blindly trust frontend person_type.
    # --------------------------------------------------------

    normalized_gender, normalized_person_type = (
        normalize_profile(
            gender,
            age,
            person_type
        )
    )


    # --------------------------------------------------------
    # Food recommendations
    # --------------------------------------------------------

    recommended_foods = (
        get_food_recommendation(

            state,

            normalized_risk,

            normalized_gender,

            age,

            normalized_person_type

        )
    )


    # --------------------------------------------------------
    # Meal plan
    # --------------------------------------------------------

    meal_plan = generate_meal_plan(

        recommended_foods,

        normalized_risk,

        normalized_person_type

    )


    # --------------------------------------------------------
    # Final report
    # --------------------------------------------------------

    return {

        "person": {

            "name":
                name,

            "state":
                state,

            "gender":
                normalized_gender,

            "age":
                age,

            "person_type":
                normalized_person_type

        },


        "risk_assessment": {

            "risk_level":
                normalized_risk,

            "explanation":
                RISK_EXPLANATIONS[
                    normalized_risk
                ]

        },


        "nutrition_plan": {

            "recommended_foods":
                recommended_foods,

            "daily_meal_plan":
                meal_plan

        },


        "intervention": {

            "recommended_actions":
                INTERVENTIONS[
                    normalized_risk
                ],

            "follow_up":
                get_follow_up_plan(
                    normalized_risk
                )

        },


        "asha_worker_plan":
            get_asha_action_plan(
                normalized_risk
            )

    }


# ============================================================
# 30. DATASET INFORMATION
# ============================================================

def get_food_dataset_info():

    return {

        "dataset":
            "ANUVAAD / INDB 2024",

        "records":
            int(
                len(food_df)
            ),

        "columns":
            list(
                food_df.columns
            ),

        "food_groups":
            food_df[
                "food_group_nin"
            ]
            .dropna()
            .unique()
            .tolist()

    }


# ============================================================
# 31. ENGINE TEST
# ============================================================

if __name__ == "__main__":

    print(
        "\n================================================"
    )

    print(
        "NUTRIMAP ENGINE TEST"
    )

    print(
        "================================================"
    )


    print(
        "\nDataset records:",
        len(food_df)
    )


    # ========================================================
    # TEST 1
    # ========================================================

    print(
        "\n----------------------------------------------"
    )

    print(
        "TEST 1: CHILD / HIGH RISK"
    )

    print(
        "----------------------------------------------"
    )


    child_report = generate_nutrimap_report(

        "Test Child",

        "Karnataka",

        "Male",

        10,

        "High Risk",

        "Child"

    )


    print(
        "Person:",
        child_report[
            "person"
        ]
    )


    print(
        "Foods:",
        child_report[
            "nutrition_plan"
        ][
            "recommended_foods"
        ]
    )


    # ========================================================
    # TEST 2
    # ========================================================

    print(
        "\n----------------------------------------------"
    )

    print(
        "TEST 2: WOMAN / HIGH RISK"
    )

    print(
        "----------------------------------------------"
    )


    woman_report = generate_nutrimap_report(

        "Test Woman",

        "Karnataka",

        "Female",

        30,

        "High Risk",

        "Woman"

    )


    print(
        "Person:",
        woman_report[
            "person"
        ]
    )


    print(
        "Foods:",
        woman_report[
            "nutrition_plan"
        ][
            "recommended_foods"
        ]
    )


    # ========================================================
    # TEST 3
    # ========================================================

    print(
        "\n----------------------------------------------"
    )

    print(
        "TEST 3: MAN / HIGH RISK"
    )

    print(
        "----------------------------------------------"
    )


    man_report = generate_nutrimap_report(

        "Test Man",

        "Karnataka",

        "Male",

        30,

        "High Risk",

        "Man"

    )


    print(
        "Person:",
        man_report[
            "person"
        ]
    )


    print(
        "Foods:",
        man_report[
            "nutrition_plan"
        ][
            "recommended_foods"
        ]
    )


    # ========================================================
    # TEST 4
    # IMPORTANT AGE CONSISTENCY TEST
    # ========================================================

    print(
        "\n----------------------------------------------"
    )

    print(
        "TEST 4: AGE CONSISTENCY"
    )

    print(
        "----------------------------------------------"
    )


    consistency_report = (
        generate_nutrimap_report(

            "Test",

            "Karnataka",

            "Male",

            20,

            "High Risk",

            "Child"

        )
    )


    print(
        "Input person type:",
        "Child"
    )


    print(
        "Input age:",
        20
    )


    print(
        "FINAL classification:",
        consistency_report[
            "person"
        ][
            "person_type"
        ]
    )


    print(
        "FINAL gender:",
        consistency_report[
            "person"
        ][
            "gender"
        ]
    )


    print(
        "Foods:",
        consistency_report[
            "nutrition_plan"
        ][
            "recommended_foods"
        ]
    )


    # ========================================================
    # FINAL
    # ========================================================

    print(
        "\n================================================"
    )

    print(
        "NUTRIMAP ENGINE TEST COMPLETE"
    )

    print(
        "================================================\n"
    )