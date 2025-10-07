const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
    name: { type: String, required: true, minlength: 1, maxlength: 150 },
    category: {type: String, required: true, enum: ['Meat', 'Fish', 'Vegan', 'Entries', 'Dessert']},
    description: {type: String, required:true, minlength: 1, maxlength: 2000},
    images: [],
    ingredients: [{
        id: {type:String, required:true},
        amount: {type:String, required:true},
        unit: {type:String, required:true, enum: ['g']},
        name: {type:String, required:true},
        _id: false
    }],
    price: {type: Number, min:0, required: true},
    time: {type: Number, min:0, required: true},
    multiply: {type: Number, min: 1, max: 2, required: true},
    notUseMultiply: {type: String, enum:['on', 'off'], default: 'off'}
})

menuSchema.pre('save', function (next) {
    if (this.notUseMultiply == 'on') {
        this.multiply = 1;
    }
    next();
});

module.exports = mongoose.model('Menu', menuSchema);