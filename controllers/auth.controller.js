const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { readDB, writeDB } = require('../utils/db');

const JWT_SECRET = process.env.JWT_SECRET || 'gestor_notas_secret_key_!2024#';
const SALT_ROUNDS = 10;

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validación de campos obligatorios
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Correo electrónico inválido.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });
    }

    const db = await readDB();

    if (db.usuarios.find(u => u.email === email)) {
      return res.status(409).json({ error: 'Este correo ya está en uso.' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    const user = {
      id: crypto.randomUUID(),
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
      created_at: new Date().toISOString(),
    };

    db.usuarios.push(user);
    await writeDB(db);

    // Nunca devolver el campo password
    res.status(201).json({ message: 'Cuenta creada correctamente.' });
  } catch (err) {
    console.error('[register]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    const db = await readDB();
    const user = db.usuarios.find(u => u.email === email.toLowerCase().trim());

    // Mensaje genérico para no revelar si el email existe
    if (!user) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    // Payload mínimo: solo el id del usuario
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '8h' });

    // Nunca devolver el campo password
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('[login]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
