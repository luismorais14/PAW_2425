const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
    name: { type: String, required: true, minlength: 1, maxlength: 75},
    date: {type: Date, default: Date.now},
    contacts: {
        email: {type:String, required:true, match: [/^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i, "Invalid email format"]},
        phone: {type:String, required:true, match: [/^\+[1-9]\d{1,14}$/, "Phone number must be exactly 9 digits"]},
    },
    images: {
        type: [String],
        default: []
    },
    about: {
        type: String,
        required: true,
        minlength: 10,
        maxlength: 4000
    },
    menu: {
        
        Meat: {
            type: [String],
            validate: [arrayLimit, '{PATH} exceeds the limit of 10'],
            default: []
        },
        Fish: {
            type: [String],
            validate: [arrayLimit, '{PATH} exceeds the limit of 10'],
            default: []
        },
        Vegan: {
            type: [String],
            validate: [arrayLimit, '{PATH} exceeds the limit of 10'],
            default: []
        },
        Entries: {
            type: [String],
            validate: [arrayLimit, '{PATH} exceeds the limit of 10'],
            default: []
        },
        Dessert: {
            type: [String],
            validate: [arrayLimit, '{PATH} exceeds the limit of 10'],
            default: []
        }
    },
    payment: {
        type: [String],
        enum: ['Money', 'MBway', 'Visa/Mastercard'],
        validate: [arrayLimitForPayment, 'exceeds the limit of 3'],
        default: []
    },
    address: {type:String, required:true, minlength: 10, maxlength: 150},
    status: {
        type: String,
        enum: ['true', 'false', 'pendent'],
        default: 'false'
    }
})

function arrayLimit(val) {
    return val.length <= 10;
}
function arrayLimitForPayment(val) {
    return val.length <= 3;
}

module.exports = mongoose.model('Restaurant', restaurantSchema);