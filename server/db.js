import dns from 'node:dns';
import { MongoClient } from 'mongodb';
import { config, hasMongo } from './config.js';

let client = null;
let database = null;

const PUBLIC_DNS = ['1.1.1.1', '8.8.8.8'];

async function ensureSrvDns(uri) {
  if (!uri.startsWith('mongodb+srv://')) return;
  const host = uri.slice('mongodb+srv://'.length).split('/')[0].split('@').pop();
  const resolve = () =>
    new Promise((resolvePromise, rejectPromise) => {
      dns.resolveSrv(`_mongodb._tcp.${host}`, (error) => (error ? rejectPromise(error) : resolvePromise()));
    });

  try {
    await resolve();
  } catch {
    // Some local Windows setups point Node's resolver at a DNS server that
    // refuses SRV queries (e.g. 127.0.0.1). Atlas SRV URIs need one, so fall
    // back to public resolvers. Hosted environments resolve normally.
    try {
      dns.setServers(PUBLIC_DNS);
      console.warn(`[db] Local DNS refused the MongoDB SRV lookup; using ${PUBLIC_DNS.join(', ')} instead.`);
    } catch (error) {
      console.warn('[db] Could not switch DNS servers:', error.message);
    }
  }
}

export async function connectDatabase() {
  if (!hasMongo) {
    console.warn('[db] MONGODB_URI is not set; the API will run without persistence.');
    return false;
  }

  await ensureSrvDns(config.mongoUri);

  client = new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  database = client.db(config.mongoDb);
  await database.command({ ping: 1 });
  await database
    .collection(config.ordersCollection)
    .createIndexes([
      { key: { reference: 1 }, name: 'reference_unique', unique: true },
      { key: { createdAt: -1 }, name: 'createdAt_desc' },
      { key: { status: 1, createdAt: -1 }, name: 'status_createdAt' }
    ])
    .catch((error) => {
      console.warn('[db] Could not create order indexes:', error.message);
    });
  console.log(`[db] Connected to MongoDB database "${config.mongoDb}".`);
  return true;
}

export function getDatabase() {
  return database;
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}
