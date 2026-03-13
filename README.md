# Gestor de Notas Privadas

Aplicación web de notas personales con autenticación JWT, protección contra IDOR y almacenamiento en JSON. Desarrollada con Node.js + Express.

---

## Requisitos previos

Antes de empezar, necesitas tener instalado **Node.js** en tu equipo.

### Comprobar si ya lo tienes

Abre una terminal (cmd o PowerShell) y escribe:

```
node --version
npm --version
```

Si ves números de versión (ej. `v20.x.x`), ya lo tienes. Salta al paso siguiente.

### Instalar Node.js (si no lo tienes)

1. Ve a https://nodejs.org
2. Descarga la versión **LTS** (la recomendada)
3. Ejecuta el instalador y sigue los pasos (siguiente, siguiente, instalar)
4. Cierra y vuelve a abrir la terminal
5. Verifica con `node --version`

---

## Instalación del proyecto

### 1. Clonar o descargar el repositorio

**Opción A — Con Git:**
```
git clone https://github.com/Cesarauneg/Hackaton-Gestor-de-Notas.git
cd Hackaton-Gestor-de-Notas
```

**Opción B — Sin Git:**
Descarga el ZIP desde GitHub → botón verde "Code" → "Download ZIP". Extrae la carpeta y ábrela en la terminal:
```
cd ruta\donde\extrajiste\Hackaton-Gestor-de-Notas
```

### 2. Instalar las dependencias

Dentro de la carpeta del proyecto ejecuta:

```
npm install
```

Esto descarga todas las librerías necesarias (Express, bcrypt, jsonwebtoken, cors, etc.) en una carpeta `node_modules`. Puede tardar unos segundos.

### 3. Arrancar el servidor

```
node server.js
```

Si todo va bien verás:
```
Servidor corriendo en http://localhost:3000
```

---

## Uso de la aplicación

Abre tu navegador y ve a:

```
http://localhost:3000
```

Te redirigirá automáticamente a la pantalla de login. Desde ahí puedes:

- **Registrarte** con un nombre de usuario, correo y contraseña (mínimo 8 caracteres)
- **Iniciar sesión** para acceder a tus notas
- **Crear, editar y eliminar** notas privadas

Para cerrar el servidor pulsa `Ctrl + C` en la terminal.

---

## Estructura del proyecto

```
Hackaton-Gestor-de-Notas/
│
├── data/
│   └── db.json                  ← Base de datos (archivo JSON)
│
├── public/
│   ├── auth.html                ← Pantalla de login y registro
│   ├── notes-list.html          ← Listado de notas
│   └── note-editor.html         ← Editor de notas
│
├── routes/
│   ├── auth.routes.js           ← Rutas de autenticación
│   └── notes.routes.js          ← Rutas de notas (protegidas)
│
├── controllers/
│   ├── auth.controller.js       ← Lógica de registro y login
│   └── notes.controller.js      ← Lógica CRUD de notas
│
├── middleware/
│   └── auth.middleware.js       ← Verificación del token JWT
│
├── utils/
│   └── db.js                    ← Lectura/escritura del archivo JSON
│
├── server.js                    ← Punto de entrada del servidor
└── package.json                 ← Dependencias y scripts
```

---

## API REST — Endpoints disponibles

Estos son todos los endpoints de la API. Útiles para testear con curl, Postman o Burp Suite.

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar un nuevo usuario |
| POST | `/api/auth/login` | Iniciar sesión y obtener token JWT |

### Notas (requieren token)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/notes` | Listar todas las notas del usuario |
| POST | `/api/notes` | Crear una nueva nota |
| GET | `/api/notes/:id` | Ver una nota concreta |
| PUT | `/api/notes/:id` | Editar una nota |
| DELETE | `/api/notes/:id` | Eliminar una nota |

> El token se envía en la cabecera: `Authorization: Bearer <token>`

---

## Testeo con curl (terminal)

> **Usuarios de Windows:** usa `cmd` (no PowerShell). Los ejemplos de abajo usan la sintaxis de cmd.

### 1. Registrar usuario

```
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"ana\",\"email\":\"ana@test.com\",\"password\":\"12345678\"}"
```

Respuesta esperada:
```json
{ "message": "Cuenta creada correctamente." }
```

### 2. Iniciar sesión

```
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"ana@test.com\",\"password\":\"12345678\"}"
```

Respuesta esperada:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": "uuid...", "username": "ana", "email": "ana@test.com" }
}
```

Copia el valor de `token`, lo necesitarás en las siguientes peticiones.

### 3. Crear una nota

Sustituye `TU_TOKEN` por el token obtenido en el paso anterior:

```
curl -X POST http://localhost:3000/api/notes -H "Content-Type: application/json" -H "Authorization: Bearer TU_TOKEN" -d "{\"titulo\":\"Mi primera nota\",\"contenido\":\"Contenido de prueba\"}"
```

Respuesta esperada:
```json
{
  "id": "550e8400-e29b-41d4-a716-...",
  "titulo": "Mi primera nota",
  "contenido": "Contenido de prueba",
  "user_id": "...",
  "created_at": "...",
  "updated_at": "..."
}
```

Copia el valor de `id` (es un UUID, no un número).

### 4. Ver una nota concreta

```
curl http://localhost:3000/api/notes/ID_DE_LA_NOTA -H "Authorization: Bearer TU_TOKEN"
```

Respuesta esperada: `200 OK` con los datos de la nota.

### 5. Listar todas las notas

```
curl http://localhost:3000/api/notes -H "Authorization: Bearer TU_TOKEN"
```

### 6. Editar una nota

```
curl -X PUT http://localhost:3000/api/notes/ID_DE_LA_NOTA -H "Content-Type: application/json" -H "Authorization: Bearer TU_TOKEN" -d "{\"titulo\":\"Título actualizado\",\"contenido\":\"Nuevo contenido\"}"
```

### 7. Eliminar una nota

```
curl -X DELETE http://localhost:3000/api/notes/ID_DE_LA_NOTA -H "Authorization: Bearer TU_TOKEN"
```

---

## Testeo de seguridad — Casos de ataque

Esta sección es especialmente relevante para estudiantes de ciberseguridad.

### Acceso sin token → 401 Unauthorized

```
curl http://localhost:3000/api/notes
```

Respuesta esperada:
```json
{ "error": "Token de autenticación requerido." }
```

### Token inválido → 401 Unauthorized

```
curl http://localhost:3000/api/notes -H "Authorization: Bearer tokenfalso123"
```

Respuesta esperada:
```json
{ "error": "Token inválido o expirado." }
```

### IDOR — Acceder a nota de otro usuario → 403 Forbidden

Crea dos usuarios (usuario A y usuario B), obtén el UUID de una nota del usuario A, e intenta leerla con el token del usuario B:

```
curl http://localhost:3000/api/notes/UUID_NOTA_USUARIO_A -H "Authorization: Bearer TOKEN_USUARIO_B"
```

Respuesta esperada:
```json
{ "error": "Acceso denegado." }
```

El servidor devuelve `403 Forbidden` aunque el UUID sea correcto, porque la nota no pertenece al usuario autenticado.

---

## Medidas de seguridad implementadas

| Vulnerabilidad | Protección aplicada |
|----------------|---------------------|
| Contraseñas en texto plano | `bcrypt` con 10 salt rounds |
| Robo de contraseña hasheada | Nunca se devuelve el campo `password` en respuestas |
| Tokens predecibles | JWT firmado con clave secreta · expira en 8h |
| IDOR (Insecure Direct Object Reference) | Cada operación verifica `nota.user_id === req.user.id` |
| IDs secuenciales predecibles | UUIDs generados con `crypto.randomUUID()` |
| Peticiones sin autenticar | Middleware verifica Bearer token en todas las rutas de notas |
| XSS en el listado | Función `escHtml()` escapa el contenido antes de renderizar |

---

## Solución de problemas comunes

**`npm` no funciona en PowerShell**

Usa `cmd` en lugar de PowerShell, o ejecuta directamente:
```
node server.js
```

**`Cannot GET /`**

El servidor no está corriendo. Asegúrate de ejecutar `node server.js` primero.

**`Error: Cannot find module 'cors'`**

Falta instalar dependencias. Ejecuta:
```
npm install
```

**El puerto 3000 ya está en uso**

Otro proceso ocupa ese puerto. Puedes cambiarlo así:
```
set PORT=3001 && node server.js
```
Luego accede a `http://localhost:3001`.

**Los cambios en `db.json` no se ven**

El archivo se actualiza automáticamente con cada operación. Puedes abrirlo con cualquier editor de texto para inspeccionar los datos.
