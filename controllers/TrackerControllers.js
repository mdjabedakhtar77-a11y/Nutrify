const trackModel = require('../Models/trackSchema');
const userModel = require('../Models/userSchema');

const MEAL_TYPES = ["Breakfast", "Lunch", "Snack", "Dinner"];

const formatTrackDate = (rawDate) => {
    if (!rawDate) {
        const now = new Date();
        return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
    }
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(rawDate)) {
        return rawDate;
    }
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) {
        const now = new Date();
        return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
    }
    return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`;
};

const createEmptyTotals = () => ({
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
    vitaminC: 0,
    calcium: 0,
    iron: 0,
    itemCount: 0
});

const roundOne = (val) => Math.round(val * 10) / 10;

const accumulateNutrients = (totals, food, quantity) => {
    const factor = (quantity || food.servingSize || 100) / (food.servingSize || 100);
    totals.calories += Math.round((food.calories || 0) * factor);
    totals.protein = roundOne(totals.protein + (food.protein || 0) * factor);
    totals.carbs = roundOne(totals.carbs + (food.carbs || 0) * factor);
    totals.fats = roundOne(totals.fats + (food.fats || 0) * factor);
    totals.fiber = roundOne(totals.fiber + (food.fiber || 0) * factor);
    totals.sugar = roundOne(totals.sugar + (food.sugar || 0) * factor);
    totals.vitaminC = roundOne(totals.vitaminC + (food.vitaminC || 0) * factor);
    totals.calcium = roundOne(totals.calcium + (food.calcium || 0) * factor);
    totals.iron = roundOne(totals.iron + (food.iron || 0) * factor);
    totals.itemCount += 1;
};

const myTrack = async (req, res) => {
    let user_id = req.params.id;
    try {
        let data = await trackModel.find({ userId: user_id });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ Message: "Failed to Find data" });
        console.log(error);
    }
};

const myTrackDate = async (req, res) => {
    let stringDate = formatTrackDate(req.params.date);
    let id = req.params.id;

    try {
        let data = await trackModel.find({ userId: id, date: stringDate }).populate("userId", "-password");
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ Message: "Failed to Find data" });
        console.log(error);
    }
};

const addFoodTrack = async (req, res) => {
    let user_data = { ...req.body };
    if (!user_data.mealType || !MEAL_TYPES.includes(user_data.mealType)) {
        user_data.mealType = "Breakfast";
    }
    user_data.date = formatTrackDate(user_data.date);

    try {
        let data = await trackModel.create(user_data);
        res.status(201).send({ Message: "Food item added to your Track", data });
    } catch (error) {
        res.status(500).send({ Message: "Failed to add" });
        console.log(error);
    }
};

// Calculate all meals (Breakfast, Lunch, Snack, Dinner) and daily totals for a person
const getDailyMealSummary = async (req, res) => {
    const userId = req.params.id;
    const stringDate = formatTrackDate(req.params.date);

    try {
        const [user, entries] = await Promise.all([
            userModel.findById(userId).select("name age height weight role"),
            trackModel.find({ userId, date: stringDate }).populate("foodId")
        ]);

        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        const meals = {};
        for (const meal of MEAL_TYPES) {
            meals[meal] = { items: [], totals: createEmptyTotals() };
        }
        const dailyTotal = createEmptyTotals();

        for (const entry of entries) {
            const food = entry.foodId;
            if (!food) continue;

            const mealKey = MEAL_TYPES.includes(entry.mealType) ? entry.mealType : "Breakfast";
            const factor = (entry.quantity || food.servingSize || 100) / (food.servingSize || 100);
            const itemSummary = {
                trackId: entry._id,
                foodId: food._id,
                name: food.name,
                category: food.category,
                image: food.image,
                quantity: entry.quantity,
                servingUnit: food.servingUnit,
                calories: Math.round((food.calories || 0) * factor),
                protein: roundOne((food.protein || 0) * factor),
                carbs: roundOne((food.carbs || 0) * factor),
                fats: roundOne((food.fats || 0) * factor),
                fiber: roundOne((food.fiber || 0) * factor)
            };

            meals[mealKey].items.push(itemSummary);
            accumulateNutrients(meals[mealKey].totals, food, entry.quantity);
            accumulateNutrients(dailyTotal, food, entry.quantity);
        }

        // Personalized daily calorie estimate (Mifflin-St Jeor light-activity baseline)
        const bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
        const recommendedCalories = Math.max(1200, Math.round(bmr * 1.375));

        return res.status(200).send({
            user: {
                id: user._id,
                name: user.name,
                age: user.age,
                height: user.height,
                weight: user.weight,
                recommendedCalories
            },
            date: stringDate,
            meals,
            dailyTotal
        });
    } catch (error) {
        console.log(error);
        return res.status(500).send({ message: "Failed to calculate meal summary" });
    }
};

module.exports = { addFoodTrack, myTrack, myTrackDate, getDailyMealSummary };
