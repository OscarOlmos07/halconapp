const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Servidor corriendo");
});

const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const upload = multer({ dest: "uploads/" });

// Base de datos simulada
let pedidos = [];
let usuarios = [
    { id: 1, username: "admin", password: "admin", role: "Admin" }
];

// Crear pedido (Ventas)
app.post("/pedidos", (req, res) => {
    const pedido = {
        id: pedidos.length + 1,
        ...req.body,
        estado: "Ordenado",
        eliminado: false,
        evidencia: null
    };

    pedidos.push(pedido);
    res.json(pedido);
});

// Consultar pedido (cliente)
app.get("/pedidos/consulta", (req, res) => {
    const { cliente, factura } = req.query;

    const pedido = pedidos.find(
        p => p.numeroCliente == cliente && p.factura == factura && !p.eliminado
    );

    if (!pedido) return res.status(404).json({ error: "No encontrado" });

    res.json(pedido);
});

// Cambiar estado
app.put("/pedidos/:id/estado", (req, res) => {
    const pedido = pedidos.find(p => p.id == req.params.id);

    if (!pedido) return res.sendStatus(404);

    pedido.estado = req.body.estado;
    res.json(pedido);
});

// Subir evidencia (Ruta)
app.post("/pedidos/:id/evidencia", upload.single("foto"), (req, res) => {
    const pedido = pedidos.find(p => p.id == req.params.id);

    if (!pedido) return res.sendStatus(404);

    pedido.evidencia = req.file.filename;
    res.json(pedido);
});

// Listar pedidos
app.get("/pedidos", (req, res) => {
    res.json(pedidos.filter(p => !p.eliminado));
});

// Eliminar lógico
app.delete("/pedidos/:id", (req, res) => {
    const pedido = pedidos.find(p => p.id == req.params.id);
    pedido.eliminado = true;
    res.sendStatus(200);
});

// Restaurar
app.put("/pedidos/:id/restaurar", (req, res) => {
    const pedido = pedidos.find(p => p.id == req.params.id);
    pedido.eliminado = false;
    res.sendStatus(200);
});

app.listen(3000, () => console.log("Servidor en http://localhost:3000"));
