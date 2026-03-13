const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const notesRoutes = require('./routes/notes.routes');

const app = express();

// CORS: permitir peticiones desde el origen del frontend
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parsear JSON en el body
app.use(express.json());

// Servir el frontend estático desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Ruta raíz → redirige al login
app.get('/', (req, res) => {
  res.redirect('/auth.html');
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
