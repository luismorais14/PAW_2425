const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    idUser: {type: String},
    idRestaurant: {type: String},
    items: [
        {
            idMeal: {type: String},
            unit : {type: Boolean, default: true},
            quantity: { type: Number, required: true, min: 0.5 },
            name: { type: String, trim: true, maxlength: 200 },
            price: {type: Number, min: 0.5},
            multiply: {type: Number, min: 1, max: 2},
        }
    ],
    creationDate: {type: Date, default: Date.now},
})

module.exports = mongoose.model('cart', cartSchema);