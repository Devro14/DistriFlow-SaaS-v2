// Vercel Function: seluruh request /api/* diarahkan ke sini (lihat rewrites di vercel.json).
// Aplikasi Express yang sama dengan versi EC2, hanya tidak memanggil app.listen()
// karena server dijalankan dan di-scale otomatis oleh Vercel (PaaS).
module.exports = require("../backend/src/app");
