const foodModel = require('../Models/foodSchema');
const trackModel = require('../Models/trackSchema');


const Foods = async (req, res) => {
    try {
        let data = await foodModel.find();
        res.send(data);
    }
    catch (error) {
        console.log(error);
        res.status(500).send({ message: "Failed to load foods" });
    }
};



const Search = async (req, res) => {
    let userFood = req.params.name;
    try {
        let data = await foodModel.find({ name: { $regex: userFood, $options: 'i' } });
        if (data.length > 0) {
            res.status(200).send(data);
        } else {
            res.status(404).send("Data not found");
        }
    }
    catch (error) {
        res.status(500).send("Server failed to load");
    }
};





const AddNewFood = async (req, res) => {
    let user_data = req.body;
    try {
        let data = await trackModel.create(user_data);
        res.status(201).send({ "Message": "Food item added to your Track" });
    }
    catch (error) {
        res.status(500).send({ "Message": "Failed to add" });
        console.log(error);
    }
};

module.exports = { Foods, Search, AddNewFood };