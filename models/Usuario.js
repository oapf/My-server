const mongoose = require("mongoose")

const UsuarioSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true
    },

    correo: {
        type: String,
        required: true,
        match: /.+\@.+\..+/
    },

    rol: {
        type: String,
        required: true
    },

    fecha_creacion: {
        type: Date,
        default: Date.now
    }

})

module.exports = mongoose.model("Usuario", UsuarioSchema)