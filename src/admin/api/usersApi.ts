import { adminRequest, toQueryString } from './client';
import { ADMIN_API } from './endpoints';
import { unwrapList } from './response';
import { USE_MOCK_FALLBACK, logMockFallback, mockUsers, nextId } from './mockData';
import { missingField, okField } from '../types/backend';
import type {
  AdminApiListResult,
  AdminUserStorePayload,
  AdminUserTableRow,
  AdminUserUpdatePayload,
  AdminUsersListQuery,
} from '../types/models';

function mapUser(raw: Record<string, unknown>): AdminUserTableRow {
  const pkg = raw.package as { name?: string } | null | undefined;
  const planName =
    (typeof raw.package_name === 'string' && raw.package_name) ||
    (typeof pkg?.name === 'string' && pkg.name) ||
    null;

  const phone =
    (typeof raw.contact_phone === 'string' && raw.contact_phone) ||
    (typeof raw.phone === 'string' && raw.phone) ||
    null;

  const status =
    typeof raw.status === 'string'
      ? raw.status.charAt(0).toUpperCase() + raw.status.slice(1)
      : null;

  // last_payment is not present on GET /admin/users responses (verified live).
  const lastPayment = typeof raw.last_payment === 'string' ? raw.last_payment : null;

  return {
    id: String(raw.id ?? ''),
    name: typeof raw.name === 'string' ? okField(raw.name) : missingField(),
    email: typeof raw.email === 'string' ? okField(raw.email) : missingField(),
    phone: phone ? okField(phone) : missingField(),
    plan: planName
      ? okField(planName.charAt(0).toUpperCase() + planName.slice(1))
      : missingField(),
    status: status ? okField(status) : missingField(),
    lastPayment: lastPayment ? okField(lastPayment) : missingField(),
  };
}

function mockUsersResult(): AdminApiListResult<AdminUserTableRow> {
  const items = mockUsers.map(mapUser);
  return { items, total: items.length, backendMissing: false, message: '' };
}

export async function fetchAdminUsers(
  query: AdminUsersListQuery = {}
): Promise<AdminApiListResult<AdminUserTableRow>> {
  try {
    const qs = toQueryString({
      page: query.page,
      search: query.search,
      role: query.role,
      package: query.package,
      limit: query.limit ?? 50,
    });
    const json = await adminRequest<unknown>(`${ADMIN_API.users.list}${qs}`);
    const { items, meta } = unwrapList<Record<string, unknown>>(json);

    if (!items.length && USE_MOCK_FALLBACK) return mockUsersResult();

    return {
      items: items.map(mapUser),
      total: meta.total ?? items.length,
      backendMissing: false,
      message: '',
      meta,
    };
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback('GET /admin/users', error);
    return mockUsersResult();
  }
}

export async function storeAdminUser(payload: AdminUserStorePayload): Promise<void> {
  try {
    await adminRequest(ADMIN_API.users.store, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback('POST /admin/users', error);
    mockUsers.unshift({
      id: nextId(),
      name: payload.name,
      email: payload.email,
      package_name: 'basic',
      status: 'active',
      last_payment: new Date().toISOString().slice(0, 10),
    });
  }
}

export async function updateAdminUser(
  id: string | number,
  payload: AdminUserUpdatePayload
): Promise<void> {
  try {
    await adminRequest(ADMIN_API.users.update(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback(`PATCH /admin/users/${id}`, error);
    const user = mockUsers.find((item) => String(item.id) === String(id));
    if (user) Object.assign(user, { name: payload.name, email: payload.email });
  }
}

export async function deleteAdminUser(id: string | number): Promise<void> {
  try {
    await adminRequest(ADMIN_API.users.remove(id), { method: 'DELETE' });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback(`DELETE /admin/users/${id}`, error);
    const index = mockUsers.findIndex((item) => String(item.id) === String(id));
    if (index >= 0) mockUsers.splice(index, 1);
  }
}
