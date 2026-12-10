const mongoose = require("mongoose");

let trackSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: [true, "UserId is mandatory"]
    },
    foodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "foods",
        required: [true, "foodId is mandatory"]
    },
    mealType: {
        type: String,
        enum: ["Breakfast", "Lunch", "Snack", "Dinner"],
        default: "Breakfast"
    },
    date: {
        type: String,
        default: () => {
            const now = new Date();
            return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
        }
    },
    quantity: {
        type: Number,
        required: [true, "Quantity is mandatory"]
    }
}, { timestamps: true });

let trackModel = mongoose.model("tracks", trackSchema);

module.exports = trackModel;
