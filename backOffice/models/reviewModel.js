const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    comment: {
        type: String,
        maxlength: 2000,
        minlength: 1,
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    author: { type: String, required: true, minlength: 1, maxlength: 150 },
    images: {
        type: [],
        validate: {
            validator: function (arr) {
                return arr.length <= 3;
            },
            message: "Não podes adicionar mais de 3 imagens!"
        }
    }
});

const menuSchema = reviewSchema;


module.exports = mongoose.model('Review', menuSchema);