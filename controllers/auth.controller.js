const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
 
const { readDB, writeDB } = require("../utils/db");
 
const SECRET = "secreto";
 
exports.register = async (req, res) => {
  const { email, password } = req.body;
 
  const db = readDB();
 
  const exists = db.usuarios.find(u => u.email === email);
 
  if (exists) {
    return res.status(400).json({ error: "Usuario ya existe" });
  }
 
  const hashed = await bcrypt.hash(password, 10);
 
  const user = {
    id: uuidv4(),
    email,
    password: hashed,
    created_at: new Date()
  };
 
  db.usuarios.push(user);
 
  writeDB(db);
 
  res.json({ message: "Usuario creado" });
};
 
exports.login = async (req, res) => {
  const { email, password } = req.body;
 
  const db = readDB();
 
  const user = db.usuarios.find(u => u.email === email);
 
  if (!user) {
    return res.status(400).json({ error: "Credenciales incorrectas" });
  }
 
  const valid = await bcrypt.compare(password, user.password);
 
  if (!valid) {
    return res.status(400).json({ error: "Credenciales incorrectas" });
  }
 
  const token = jwt.sign({ userId: user.id }, SECRET);
 
  res.json({ token });
};