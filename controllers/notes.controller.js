const { readDB, writeDB } = require('../utils/db');

// GET /api/notes — solo las notas del usuario autenticado
exports.getAll = async (req, res) => {
  try {
    const db = await readDB();
    const notas = db.notas
      .filter(n => n.user_id === req.user.id)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    res.json(notas);
  } catch (err) {
    console.error('[getAll]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// GET /api/notes/:id — prevención de IDOR
exports.getOne = async (req, res) => {
  try {
    const db = await readDB();
    const nota = db.notas.find(n => n.id === req.params.id);

    if (!nota) return res.status(404).json({ error: 'Nota no encontrada.' });

    // IDOR: verificar que la nota pertenece al usuario autenticado
    if (nota.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acceso denegado.' });
    }

    res.json(nota);
  } catch (err) {
    console.error('[getOne]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/notes
exports.create = async (req, res) => {
  try {
    const { titulo, contenido } = req.body;

    if (!titulo || !titulo.trim()) {
      return res.status(400).json({ error: 'El título es obligatorio.' });
    }
    if (!contenido || !contenido.trim()) {
      return res.status(400).json({ error: 'El contenido es obligatorio.' });
    }
    if (titulo.trim().length > 120) {
      return res.status(400).json({ error: 'El título no puede superar 120 caracteres.' });
    }
    if (contenido.trim().length > 5000) {
      return res.status(400).json({ error: 'El contenido no puede superar 5000 caracteres.' });
    }

    const db = await readDB();
    const now = new Date().toISOString();

    const nota = {
      id: crypto.randomUUID(),
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      user_id: req.user.id,   // asignado automáticamente, nunca del body
      created_at: now,
      updated_at: now,
    };

    db.notas.push(nota);
    await writeDB(db);

    res.status(201).json(nota);
  } catch (err) {
    console.error('[create]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/notes/:id — prevención de IDOR
exports.update = async (req, res) => {
  try {
    const { titulo, contenido } = req.body;

    if (!titulo || !titulo.trim()) {
      return res.status(400).json({ error: 'El título es obligatorio.' });
    }
    if (!contenido || !contenido.trim()) {
      return res.status(400).json({ error: 'El contenido es obligatorio.' });
    }
    if (titulo.trim().length > 120) {
      return res.status(400).json({ error: 'El título no puede superar 120 caracteres.' });
    }
    if (contenido.trim().length > 5000) {
      return res.status(400).json({ error: 'El contenido no puede superar 5000 caracteres.' });
    }

    const db = await readDB();
    const idx = db.notas.findIndex(n => n.id === req.params.id);

    if (idx === -1) return res.status(404).json({ error: 'Nota no encontrada.' });

    // IDOR: verificar que la nota pertenece al usuario autenticado
    if (db.notas[idx].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acceso denegado.' });
    }

    db.notas[idx] = {
      ...db.notas[idx],
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      updated_at: new Date().toISOString(),
    };

    await writeDB(db);
    res.json(db.notas[idx]);
  } catch (err) {
    console.error('[update]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// DELETE /api/notes/:id — prevención de IDOR
exports.remove = async (req, res) => {
  try {
    const db = await readDB();
    const nota = db.notas.find(n => n.id === req.params.id);

    if (!nota) return res.status(404).json({ error: 'Nota no encontrada.' });

    // IDOR: verificar que la nota pertenece al usuario autenticado
    if (nota.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acceso denegado.' });
    }

    db.notas = db.notas.filter(n => n.id !== req.params.id);
    await writeDB(db);

    res.json({ message: 'Nota eliminada correctamente.' });
  } catch (err) {
    console.error('[remove]', err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
