import crypto from 'node:crypto';
import { ObjectId } from 'mongodb';
import { config } from './config.js';
import { getDatabase } from './db.js';
import { readContent } from './content.js';

export const ORDER_STATUSES = ['pending', 'ready', 'completed', 'cancelled'];

const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_ITEMS = 50;
const MAX_QTY_PER_ITEM = 99;

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function roundMoney(value) {
  return Math.round(value * 1000) / 1000;
}

function generateReference() {
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (const byte of bytes) {
    suffix += REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length];
  }
  return `RSV-${suffix}`;
}

function toIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function serializeOrder(document) {
  const { _id, createdAt, updatedAt, statusHistory, ...rest } = document;
  return {
    id: String(_id),
    ...rest,
    createdAt: toIso(createdAt),
    updatedAt: toIso(updatedAt),
    statusHistory: Array.isArray(statusHistory)
      ? statusHistory.map((entry) => ({ status: entry.status, at: toIso(entry.at) }))
      : []
  };
}

function ordersCollection() {
  const db = getDatabase();
  if (!db) {
    throw httpError(503, 'Orders are unavailable because MongoDB is not configured.');
  }
  return db.collection(config.ordersCollection);
}

function parseItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw httpError(400, 'Your cart is empty.');
  }
  if (rawItems.length > MAX_ITEMS) {
    throw httpError(400, 'The order contains too many different products.');
  }

  const quantities = new Map();
  for (const raw of rawItems) {
    const productId = text(raw?.productId);
    const qty = Number(raw?.qty);
    if (!productId) {
      throw httpError(400, 'One of the cart items is missing its product.');
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
      throw httpError(400, 'Each product quantity must be a whole number between 1 and 99.');
    }
    const next = (quantities.get(productId) ?? 0) + qty;
    if (next > MAX_QTY_PER_ITEM) {
      throw httpError(400, `You can order at most ${MAX_QTY_PER_ITEM} units of a product.`);
    }
    quantities.set(productId, next);
  }
  return quantities;
}

function validateCustomer(rawCustomer) {
  const name = text(rawCustomer?.name);
  const email = text(rawCustomer?.email).toLowerCase();
  const phone = text(rawCustomer?.phone);
  const notes = text(rawCustomer?.notes);

  if (name.length < 2 || name.length > 120) {
    throw httpError(400, 'Please enter the name for the pickup.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    throw httpError(400, 'Please enter a valid email address.');
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 5 || phone.length > 40) {
    throw httpError(400, 'Please enter a valid phone number.');
  }
  if (notes.length > 1000) {
    throw httpError(400, 'The notes must be 1000 characters or fewer.');
  }

  return { name, email, phone, notes };
}

export async function createOrder(payload) {
  const collection = ordersCollection();
  const customer = validateCustomer(payload?.customer);
  const pickupLocationId = text(payload?.pickupLocationId);
  if (!pickupLocationId) {
    throw httpError(400, 'Please choose a pickup location.');
  }

  const quantities = parseItems(payload?.items);
  const { content } = await readContent();
  if (!content || !Array.isArray(content.locations) || !Array.isArray(content.products)) {
    throw httpError(
      409,
      'The shop catalogue has not been published yet. Please try again later.'
    );
  }

  const location = content.locations.find((item) => item.id === pickupLocationId);
  if (!location) {
    throw httpError(400, 'That pickup location is no longer available.');
  }

  const items = [];
  for (const [productId, qty] of quantities) {
    const product = content.products.find((item) => item.id === productId);
    if (!product) {
      throw httpError(409, 'One of the products in your cart is no longer available.');
    }
    const available = Number(product.stock?.[pickupLocationId] ?? 0);
    if (qty > available) {
      throw httpError(
        409,
        `Only ${available} × ${product.name} available at ${location.name}. Adjust your cart and try again.`
      );
    }
    const unitPrice = Number(product.price);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw httpError(409, `The price for ${product.name} is not available.`);
    }
    items.push({
      productId,
      name: product.name,
      unitPrice,
      qty,
      lineTotal: roundMoney(unitPrice * qty)
    });
  }

  const now = new Date();
  const document = {
    reference: generateReference(),
    status: 'pending',
    customer,
    pickup: {
      locationId: location.id,
      name: location.name,
      address: location.address
    },
    items,
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
    total: roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0)),
    currency: 'TND',
    language: payload?.language === 'fr' ? 'fr' : 'en',
    createdAt: now,
    updatedAt: now,
    statusHistory: [{ status: 'pending', at: now }]
  };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const result = await collection.insertOne(document);
      return serializeOrder({ ...document, _id: result.insertedId });
    } catch (error) {
      if (error?.code === 11000) {
        document.reference = generateReference();
        continue;
      }
      throw error;
    }
  }

  throw httpError(500, 'Could not create a unique order reference. Please try again.');
}

export async function listOrders(params = {}) {
  const collection = ordersCollection();

  const status = text(params.status).toLowerCase();
  if (status && status !== 'all' && !ORDER_STATUSES.includes(status)) {
    throw httpError(400, 'Unknown order status.');
  }

  const query = text(params.q).slice(0, 120);
  const limit = Math.min(200, Math.max(1, Number.parseInt(params.limit, 10) || 50));
  const offset = Math.min(100000, Math.max(0, Number.parseInt(params.offset, 10) || 0));

  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (query) {
    const regex = new RegExp(escapeRegex(query), 'i');
    filter.$or = [
      { reference: regex },
      { 'customer.name': regex },
      { 'customer.email': regex },
      { 'customer.phone': regex }
    ];
  }

  const [documents, total, grouped] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).toArray(),
    collection.countDocuments(filter),
    collection.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray()
  ]);

  const counts = { all: 0, pending: 0, ready: 0, completed: 0, cancelled: 0 };
  for (const entry of grouped) {
    if (ORDER_STATUSES.includes(entry._id)) {
      counts[entry._id] = entry.count;
      counts.all += entry.count;
    }
  }

  return {
    orders: documents.map(serializeOrder),
    total,
    counts,
    limit,
    offset
  };
}

export async function updateOrder(id, patch) {
  if (!ObjectId.isValid(id)) {
    throw httpError(400, 'That order could not be found.');
  }
  const status = text(patch?.status).toLowerCase();
  if (!ORDER_STATUSES.includes(status)) {
    throw httpError(400, 'Choose a valid order status.');
  }

  const collection = ordersCollection();
  const objectId = new ObjectId(id);
  const existing = await collection.findOne({ _id: objectId });
  if (!existing) {
    throw httpError(404, 'That order could not be found.');
  }

  const now = new Date();
  const changed = existing.status !== status;
  await collection.updateOne(
    { _id: objectId },
    {
      $set: { status, updatedAt: now },
      ...(changed ? { $push: { statusHistory: { status, at: now } } } : {})
    }
  );

  const updated = await collection.findOne({ _id: objectId });
  return serializeOrder(updated);
}

export async function deleteOrder(id) {
  if (!ObjectId.isValid(id)) {
    throw httpError(400, 'That order could not be found.');
  }
  const result = await ordersCollection().deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) {
    throw httpError(404, 'That order could not be found.');
  }
  return { ok: true };
}
