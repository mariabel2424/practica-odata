const express = require("express");
const bodyParser = require("body-parser");
const js2xmlparser = require("js2xmlparser");

const app = express();
app.use(bodyParser.json());

// ======================================
// 🔹 Datos simulados
// ======================================
let productosJSON = [
  { id: 1, nombre: "Laptop", precio: 800 },
  { id: 2, nombre: "Mouse", precio: 20 },
  { id: 3, nombre: "Monitor", precio: 150 },
  { id: 4, nombre: "Teclado", precio: 30 }
];

let productosXML = [
  { id: 1, nombre: "Impresora", precio: 200 },
  { id: 2, nombre: "Parlantes", precio: 60 },
  { id: 3, nombre: "USB", precio: 10 },
  { id: 4, nombre: "USB", precio: 110 }
];

// ======================================
// 🔹 ENDPOINTS JSON
// ======================================

app.get("/odata/json/productos", (req, res) => {
  let resultado = [...productosJSON];
  const { $filter, $orderby, $select } = req.query;

  // --- FILTRO ---
  if ($filter) {
    const [campo, operador, valor] = $filter.split(" ");
    const numValor = parseFloat(valor);
    resultado = resultado.filter((p) => {
      switch (operador) {
        case "eq": return p[campo] == numValor;
        case "gt": return p[campo] > numValor;
        case "lt": return p[campo] < numValor;
        default: return true;
      }
    });
  }

  // --- ORDEN ---
  if ($orderby) {
    const [campo, orden] = $orderby.split(" ");
    resultado.sort((a, b) => {
      const valA = parseFloat(a[campo]);
      const valB = parseFloat(b[campo]);
      return orden === "desc" ? valB - valA : valA - valB;
    });
  }

  // --- SELECCIÓN ---
  if ($select) {
    const campos = $select.split(",");
    resultado = resultado.map((p) => {
      const obj = {};
      campos.forEach((c) => (obj[c] = p[c]));
      return obj;
    });
  }

  res.json(resultado);
});

// POST, PUT, DELETE JSON (igual que tu código)
app.post("/odata/json/productos", (req, res) => {
  const nuevo = {
    id: productosJSON.length + 1,
    nombre: req.body.nombre,
    precio: req.body.precio
  };
  productosJSON.push(nuevo);
  res.status(201).json(nuevo);
});

app.put("/odata/json/productos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = productosJSON.findIndex((p) => p.id === id);
  if (index >= 0) {
    productosJSON[index] = { id, ...req.body };
    res.json(productosJSON[index]);
  } else {
    res.status(404).json({ error: "Producto no encontrado" });
  }
});

app.delete("/odata/json/productos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  productosJSON = productosJSON.filter((p) => p.id !== id);
  res.json({ mensaje: `Producto ${id} eliminado` });
});

// ======================================
// 🔹 ENDPOINTS XML
// ======================================

app.get("/odata/xml/productos", (req, res) => {
  let resultado = [...productosXML];
  const { $filter, $orderby, $select } = req.query;

  // --- FILTRO ---
  if ($filter) {
    const [campo, operador, valor] = $filter.split(" ");
    const numValor = parseFloat(valor);
    resultado = resultado.filter((p) => {
      switch (operador) {
        case "eq": return p[campo] == numValor;
        case "gt": return p[campo] > numValor;
        case "lt": return p[campo] < numValor;
        default: return true;
      }
    });
  }

  // --- ORDEN (corregido para desc) ---
  if ($orderby) {
    const [campo, orden] = $orderby.split(" ");
    resultado.sort((a, b) => {
      const valA = parseFloat(a[campo]);
      const valB = parseFloat(b[campo]);
      return orden === "desc" ? valB - valA : valA - valB;
    });
  }

  // --- SELECCIÓN ---
  if ($select) {
    const campos = $select.split(",");
    resultado = resultado.map((p) => {
      const obj = {};
      campos.forEach((c) => (obj[c] = p[c]));
      return obj;
    });
  }

  res.type("application/xml");
  res.send(js2xmlparser.parse("productos", { producto: resultado }));
});

// POST, PUT, DELETE XML (igual que tu código)
app.post("/odata/xml/productos", (req, res) => {
  const { nombre, precio } = req.body;
  const nuevo = { id: productosXML.length + 1, nombre, precio };
  productosXML.push(nuevo);
  res.type("application/xml");
  res.status(201).send(js2xmlparser.parse("producto", nuevo));
});

app.put("/odata/xml/productos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = productosXML.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).type("application/xml").send(js2xmlparser.parse("error", { mensaje: "Producto no encontrado" }));
  } else {
    const { nombre, precio } = req.body;
    productosXML[index] = { id, nombre, precio };
    res.type("application/xml").send(js2xmlparser.parse("producto", productosXML[index]));
  }
});

app.delete("/odata/xml/productos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  productosXML = productosXML.filter((p) => p.id !== id);
  res.type("application/xml").send(js2xmlparser.parse("mensaje", { texto: `Producto ${id} eliminado` }));
});

// ======================================
// 🚀 INICIAR SERVIDOR
// ======================================
app.listen(3000, () => {
  console.log("✅ Servidor OData corriendo en http://localhost:3000");
  console.log(" - JSON: http://localhost:3000/odata/json/productos");
  console.log(" - XML:  http://localhost:3000/odata/xml/productos");
});
