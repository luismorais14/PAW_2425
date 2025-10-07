const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customerFirstName: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    customerLastName: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    customerAddress: { type: String, trim: true, maxlength: 200 },
    customerEmail: {type: String,  match: [/^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i, "Invalid email format"] },
    customerPhone: {type: Number, match: [/^\+[1-9]\d{1,14}$/, "Phone number must be exactly 9 digits"]},

    items: [
        {
          idMeal: {type: mongoose.Schema.Types.ObjectId},
          quantity: { type: Number, required: true, min: 0.5 },
          name: { type: String, trim: true, maxlength: 200 },
        }
    ],
      
    paymentMethod: { type: String, enum: ['Money', 'Visa/Mastercard', 'MBway'], required: true },
    deliveryMethod: {type: String, enum:['Restaurante', 'Domicílio']},
    state: {type: String, enum:['delivered', 'not delivered', 'cancel']},

    paid: { type: Boolean, default: false},
    price: { type: Number, min: 0.01 },
    date: {type: Date, default: Date.now},

    idRestaurant: {type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant'},
    idUser: {type: mongoose.Schema.Types.ObjectId},
    idEmployee: {type: mongoose.Schema.Types.ObjectId}
});

module.exports = mongoose.model('Order', orderSchema);