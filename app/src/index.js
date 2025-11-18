const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const client = require('prom-client');   // 👈 librería de métricas
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const INSTANCE = process.env.INSTANCE || 'unknown';
const DB_HOST = process.env.DB_HOST || 'mongo';
const DB_NAME = process.env.DB_NAME || 'package_management';

let db, packagesCollection;

// --- 🔹 Configuración de métricas ---
const register = new client.Registry();
client.collectDefaultMetrics({ register }); // métricas de Node.js y proceso

// Contador de requests HTTP
const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Número total de requests HTTP',
  labelNames: ['method', 'route', 'status'],
});
register.registerMetric(httpRequests);

// Histograma de latencia
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duración de requests HTTP en segundos',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});
register.registerMetric(httpRequestDuration);

// Middleware para medir cada request
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    httpRequests.inc({ method: req.method, route: req.route?.path || req.path, status: res.statusCode });
    end({ method: req.method, route: req.route?.path || req.path, status: res.statusCode });
  });
  next();
});

// --- 🔹 Endpoints de tu app ---
async function connectDB() {
  const mongoClient = new MongoClient(`mongodb://${DB_HOST}:27017`);
  await mongoClient.connect();
  db = mongoClient.db(DB_NAME);
  packagesCollection = db.collection('packages');
  console.log(`Connected to MongoDB at ${DB_HOST}`);
}

app.post('/packages', async (req, res) => {
  const result = await packagesCollection.insertOne(req.body);
  res.status(201).json({ id: result.insertedId, ...req.body, instance: INSTANCE });
});

app.get('/packages/:id', async (req, res) => {
  try {
    const packageItem = await packagesCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!packageItem) return res.status(404).json({ error: 'Not found' });
    res.json(packageItem);
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID' });
  }
});

app.get('/ping', (req, res) => {
  res.json({ ok: true, instance: INSTANCE, db: DB_HOST });
});

// --- 🔹 Endpoint de métricas ---
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// --- 🔹 Arranque ---
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Running ${INSTANCE} on port ${PORT}`));
});
