// Konfigurasi aplikasi (Twelve-Factor III: Config)
// Semua nilai yang berbeda antar-deploy (laptop, Vercel Preview, Vercel Production, EC2)
// dibaca dari environment variable, BUKAN ditulis langsung di kode.
// - Development : isi di file .env (salin dari .env.example), dimuat oleh `npm run dev`
// - Production  : isi di Vercel → Settings → Environment Variables
// Kode yang sama bisa dipakai di semua deploy; yang berubah hanya environment-nya.

const env = process.env;

// Mode aplikasi: APP_ENV diisi manual; di Vercel otomatis ikut VERCEL_ENV (production / preview).
const APP_ENV = env.APP_ENV || env.VERCEL_ENV || env.NODE_ENV || "development";
const IS_PRODUCTION = APP_ENV === "production";

function toInt(name, fallback, min, max) {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new Error(`Config ${name} harus bilangan bulat ${min}–${max}, sekarang: "${raw}"`);
  }
  return n;
}

const DEV_SECRET = "distriflow-dev-secret-hanya-untuk-laptop";

const config = Object.freeze({
  appName: env.APP_NAME || "DistriFlow",
  appVersion: require("../../package.json").version,
  appEnv: APP_ENV,
  isProduction: IS_PRODUCTION,
  port: toInt("PORT", 3000, 1, 65535),
  timezone: env.APP_TZ || "Asia/Jakarta",
  corsOrigin: env.CORS_ORIGIN || "*",
  jwtSecret: env.JWT_SECRET || (IS_PRODUCTION ? "" : DEV_SECRET),
  sessionMinutes: toInt("SESSION_TTL_MINUTES", 30, 5, 480),   // FR-02 SKPL: default 30 menit
  loginMaxFailed: toInt("LOGIN_MAX_FAILED", 5, 3, 10),         // salah password sebelum akun dikunci
  loginLockMinutes: toInt("LOGIN_LOCK_MINUTES", 5, 1, 60),     // lama akun terkunci
  // Nilai yang aman diketahui front-end (tanpa secret), dikirim lewat GET /api/config
  publicView() {
    return { app_name: this.appName, version: this.appVersion, env: this.appEnv, timezone: this.timezone, session_minutes: this.sessionMinutes };
  },
});

// Fail fast: di production aplikasi tidak boleh jalan dengan secret bawaan
if (IS_PRODUCTION && !config.jwtSecret) {
  throw new Error("JWT_SECRET wajib diisi pada environment production (Vercel → Settings → Environment Variables).");
}
if (!env.JWT_SECRET) {
  console.warn(`[config] JWT_SECRET belum diatur, memakai secret development (mode: ${APP_ENV}).`);
}

module.exports = config;
