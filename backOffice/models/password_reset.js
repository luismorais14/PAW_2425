const mongoose = require('mongoose');

const passwordResetSchema = new mongoose.Schema({
    userId : {type: mongoose.Schema.Types.ObjectId},
    email: {type: mongoose.Schema.Types.String},
})

module.exports = mongoose.model('password_reset', passwordResetSchema)