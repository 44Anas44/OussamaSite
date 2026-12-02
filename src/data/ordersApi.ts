import { apiEndpoint, readApiJson } from './contentApi';

export type OrderStatus = 'pending' | 'ready' | 'completed' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export interface OrderPickup {
  locationId: string;
  name: string;
  address: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
}

export interface Order {
  id: string;
  reference: string;
  status: OrderStatus;
  customer: OrderCustomer;
  pickup: OrderPickup;
  items: OrderItem[];
  itemCount: number;
  total: number;
  currency: string;
  language: 'en' | 'fr';
  createdAt: string;
  updatedAt: string;
  statusHistory: OrderStatusEvent[];
}

export interface OrderCounts {
  all: number;
  pending: number;
  ready: number;
  completed: number;
  cancelled: number;
}

export interface CreateOrderInput {
  customer: {
    name: string;
    email: string;
    phone: string;
    notes?: string;
  };
  pickupLocationId: string;
  items: { productId: string; qty: number }[];
  language: 'en' | 'fr';
}

export interface OrdersQuery {
  status?: OrderStatus | 'all';
  q?: string;
  limit?: number;
  offset?: number;
}

export interface OrdersPage {
  orders: Order[];
  total: number;
  counts: OrderCounts;
  limit: number;
  offset: number;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const response = await fetch(apiEndpoint('/api/orders'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await readApiJson<{ order: Order }>(response);
  return data.order;
}

export async function fetchOrders(query: OrdersQuery = {}): Promise<OrdersPage> {
  const params = new URLSearchParams();
  if (query.status && query.status !== 'all') params.set('status', query.status);
  if (query.q) params.set('q', query.q);
  if (query.limit) params.set('limit', String(query.limit));
  if (query.offset) params.set('offset', String(query.offset));

  const response = await fetch(apiEndpoint(`/api/orders?${params.toString()}`), {
    credentials: 'include'
  });
  return readApiJson<OrdersPage>(response);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const response = await fetch(apiEndpoint(`/api/orders/${encodeURIComponent(id)}`), {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const data = await readApiJson<{ order: Order }>(response);
  return data.order;
}

export async function deleteOrder(id: string): Promise<void> {
  const response = await fetch(apiEndpoint(`/api/orders/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    credentials: 'include'
  });
  await readApiJson<{ ok: boolean }>(response);
}
