const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Configura tu conexión MySQL (ajusta usuario, contraseña y base de datos)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // o la contraseña que uses en XAMPP
  database: 'caamth'
});

db.connect(err => {
  if (err) {
    console.error('Error de conexión:', err);
    return;
  }
  console.log('Conectado a MySQL');
});

// Ejemplo de endpoint GET
app.get('/usuarios', (req, res) => {
  db.query('SELECT * FROM usuarios', (err, results) => {
    if (err) {
      res.status(500).json({ error: err });
      return;
    }
    res.json(results);
  });
});

// Endpoint para guardar un usuario
app.post('/usuarios', (req, res) => {
  console.log(req.body);
  const { nombre, apellido_paterno, apellido_materno, numero_empleado, password } = req.body;
  // Construir usuario: Nombre-APAM-NumEmpleado
  const usuario = `${nombre}-${apellido_paterno.charAt(0).toUpperCase()}${apellido_materno.charAt(0).toUpperCase()}-${numero_empleado}`;
  db.query(
    'INSERT INTO usuarios (nombre, apellido, numero_empleado, usuario, password) VALUES (?, ?, ?, ?, ?)',
    [nombre, `${apellido_paterno} ${apellido_materno}`, numero_empleado, usuario, password],
    (err, result) => {
      if (err) {
        res.status(500).json({ error: err });
        return;
      }
      res.json({ id: result.insertId, usuario });
    }
  );
});


// Endpoint para guardar un registro de medidor
app.post('/registros_medidor', (req, res) => {
  const {
    nombre,
    manzana,
    lote,
    calle,
    colonia_privada,
    numero_medidor,
    habitadas,
    medidores,
    coordenadas,
    usuario
  } = req.body;
  const fecha = new Date();
  db.query(
    'INSERT INTO registros_medidor (nombre, manzana, lote, calle, colonia_privada, numero_medidor, habitadas, medidores, coordenadas, usuario, fecha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [nombre, manzana, lote, calle, colonia_privada, numero_medidor, habitadas, medidores, coordenadas, usuario, fecha],
    (err, result) => {
      if (err) {
        res.status(500).json({ error: err });
        return;
      }
      res.json({ id: result.insertId, nombre, fecha });
    }
  );
});

// Endpoint para obtener registros de un usuario específico
app.get('/registros_medidor', (req, res) => {
  const { usuario } = req.query;
  let sql = 'SELECT * FROM registros_medidor';
  let params = [];
  if (usuario) {
    sql += ' WHERE usuario = ?';
    params.push(usuario);
  }
  db.query(sql, params, (err, results) => {
    if (err) {
      res.status(500).json({ error: err });
      return;
    }
    res.json(results);
  });
});

// Eliminar registro de medidor por id
app.delete('/registros_medidor/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM registros_medidor WHERE id = ?', [id], (err, result) => {
    if (err) {
      res.status(500).json({ error: err });
      return;
    }
    res.json({ success: true });
  });
});

// Editar registro de medidor por id
app.put('/registros_medidor/:id', (req, res) => {
  const { id } = req.params;
  const {
    nombre,
    manzana,
    lote,
    calle,
    colonia_privada,
    numero_medidor,
    habitadas,
    medidores,
    coordenadas
  } = req.body;
  db.query(
    'UPDATE registros_medidor SET nombre=?, manzana=?, lote=?, calle=?, colonia_privada=?, numero_medidor=?, habitadas=?, medidores=?, coordenadas=? WHERE id=?',
    [nombre, manzana, lote, calle, colonia_privada, numero_medidor, habitadas, medidores, coordenadas, id],
    (err, result) => {
      if (err) {
        res.status(500).json({ error: err });
        return;
      }
      res.json({ success: true });
    }
  );
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor backend corriendo en http://0.0.0.0:3000');
});