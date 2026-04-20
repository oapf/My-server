const express = require('express')
const mongoose = require("mongoose");
const cors = require("cors")
const jwt = require("jsonwebtoken")
const Usuario = require("./models/Usuario")

const app = express();
const puerto = 3000;
const SECRET_KEY = "pimpampum_bocadillo_de_atun"

app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"]
}))

app.post("/login", (req, res) => {

    const { usuario, password } = req.body;

    let rol = "";

    if (usuario === "admin" && password === "1234") {
    rol = "admin";
}

else if (usuario === "oscar" && password === "1234") {
    rol = "usuario";
}

    else {
        return res.status(401).json({ mensaje: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
        { usuario: usuario, rol: rol },
        SECRET_KEY,
        { expiresIn: "1h" }
    );

    res.json({ token });

});

function verificarToken(req, res, next) {

    const token = req.headers["authorization"]

    if (!token) {
        return res.status(403).json({ mensaje: "Token requerido" })
    }

    try {

        const tokenLimpio = token.split(" ")[1]

        const decoded = jwt.verify(tokenLimpio, SECRET_KEY)

        req.usuario = decoded

        next()

    } catch (error) {

        return res.status(401).json({ mensaje: "Token inválido" })

    }

}

function verificarRol(rolPermitido) {

    return (req, res, next) => {

        if (req.usuario.rol !== rolPermitido) {

            return res.status(403).json({
                mensaje: "Acceso denegado: permisos insuficientes"
            })

        }

        next()

    }

}

app.post("/usuarios", verificarToken, verificarRol("admin"), async (req, res) => {

    try {

        const nuevoUsuario = new Usuario(req.body)

        const usuarioGuardado = await nuevoUsuario.save()

        res.status(201).json(usuarioGuardado)

    } catch (error) {

        res.status(400).json({ error: error.message })

    }

})

app.get('/', (req, res) => {
    res.json({
        mensaje: "El servidor funcionando correctamente. ESTO ES UNA PRUEBA PARA LA CLASE DE PROGRAMACION DE SERVICIOS. UNIVERSIDAD ICEL"
    });
});

app.get("/usuarios", verificarToken, async (req, res) => {

    try {

        const usuarios = await Usuario.find()

        res.status(200).json(usuarios)

    } catch (error) {

        res.status(500).json({ error: error.message })

    }

});

app.get("/usuarios/:id", async (req, res) => {

    try {

        const usuario = await Usuario.findById(req.params.id)

        if (!usuario) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" })
        }

        res.status(200).json(usuario)

    } catch (error) {

        res.status(500).json({ error: error.message })

    }

});

app.put("/usuarios/:id", async (req, res) => {

    try {

        const usuarioActualizado = await Usuario.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )

        if (!usuarioActualizado) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" })
        }

        res.status(200).json(usuarioActualizado)

    } catch (error) {

        res.status(500).json({ error: error.message })

    }

});

app.delete("/usuarios/:id", verificarToken, verificarRol("admin"), async (req, res) => {

    try {

        const usuarioEliminado = await Usuario.findByIdAndDelete(req.params.id)

        if (!usuarioEliminado) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" })
        }

        res.status(200).json({ mensaje: "Usuario eliminado correctamente" })

    } catch (error) {

        res.status(500).json({ error: error.message })

    }

});

mongoose.connect("mongodb://127.0.0.1:27017/mi_api")
.then(() => {
    console.log("Conectado a MongoDB")
})
.catch((error) => {
    console.log("Error de conexión:", error)
})


app.use((err, req, res, next) => {

    console.error("Error detectado:", err.message)

    const status = err.status || 500

    res.status(status).json({
        error: {
            mensaje: err.message || "Error interno del servidor",
            codigo: status
        }
    })

})
app.listen(puerto, () => {
    console.log("Servidor ejecutándose en http://localhost:3000");
});