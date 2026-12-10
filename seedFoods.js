const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const foodModel = require('./Models/foodSchema');

const ensureFoodsSeeded = async () => {
    const existingCount = await foodModel.countDocuments();
    if (existingCount > 0) {
        return { seeded: 0, total: existingCount };
    }

    const filePath = path.join(__dirname, 'data', 'foods.json');
    const foods = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const inserted = await foodModel.insertMany(foods, { ordered: false });
    console.log(`Seeded ${inserted.length} food items into foods collection`);
    return { seeded: inserted.length, total: inserted.length };
};

if (require.main === module) {
    (async () => {
        try {
            await mongoose.connect(process.env.MONGO_URL);
            const result = await ensureFoodsSeeded();
            console.log('Seed check complete:', result);
            await mongoose.disconnect();
        } catch (err) {
            console.error('Seed failed:', err.message);
            process.exit(1);
        }
    })();
}

module.exports = ensureFoodsSeeded;
