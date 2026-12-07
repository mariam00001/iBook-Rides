import { adminRequest, toQueryString } from './client';
import { ADMIN_API } from './endpoints';
import { unwrapList } from './response';
import { USE_MOCK_FALLBACK, logMockFallback, mockSettings, nextId } from './mockData';
import { missingField, okField } from '../types/backend';
import type {
  AdminApiListResult,
  AdminSettingPayload,
  AdminSettingRow,
} from '../types/models';

function mapSetting(raw: Record<string, unknown>): AdminSettingRow {
  let valueText: string | null = null;
  if (typeof raw.value === 'string') valueText = raw.value;
  else if (raw.value != null) valueText = JSON.stringify(raw.value);

  return {
    id: String(raw.key ?? raw.id ?? ''),
    label: typeof raw.label === 'string' ? okField(raw.label) : missingField(),
    group: typeof raw.group === 'string' ? okField(raw.group) : missingField(),
    key: typeof raw.key === 'string' ? okField(raw.key) : missingField(),
    value: valueText ? okField(valueText) : missingField(),
  };
}

function mockSettingsResult(): AdminApiListResult<AdminSettingRow> {
  const items = mockSettings.map(mapSetting);
  return { items, total: items.length, backendMissing: false, message: '' };
}

export async function fetchAdminSettings(
  search?: string
): Promise<AdminApiListResult<AdminSettingRow>> {
  try {
    const qs = toQueryString({ search });
    const json = await adminRequest<unknown>(`${ADMIN_API.settings.list}${qs}`);
    const { items, meta } = unwrapList<Record<string, unknown>>(json);

    if (!items.length && USE_MOCK_FALLBACK) return mockSettingsResult();

    return {
      items: items.map(mapSetting),
      total: meta.total ?? items.length,
      backendMissing: false,
      message: '',
      meta,
    };
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback('GET /admin/settings', error);
    return mockSettingsResult();
  }
}

function saveMockSetting(payload: AdminSettingPayload): void {
  const existing = mockSettings.find((item) => item.key === payload.key);
  if (existing) Object.assign(existing, payload);
  else mockSettings.push({ id: nextId(), ...payload });
}

export async function storeAdminSetting(payload: AdminSettingPayload): Promise<void> {
  try {
    await adminRequest(ADMIN_API.settings.store, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback('POST /admin/settings', error);
    saveMockSetting(payload);
  }
}

export async function updateAdminSetting(
  key: string,
  payload: AdminSettingPayload
): Promise<void> {
  try {
    await adminRequest(ADMIN_API.settings.update(key), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback(`PATCH /admin/settings/${key}`, error);
    saveMockSetting(payload);
  }
}

export async function deleteAdminSetting(key: string): Promise<void> {
  try {
    await adminRequest(ADMIN_API.settings.remove(key), { method: 'DELETE' });
  } catch (error) {
    if (!USE_MOCK_FALLBACK) throw error;
    logMockFallback(`DELETE /admin/settings/${key}`, error);
    const index = mockSettings.findIndex((item) => item.key === key);
    if (index >= 0) mockSettings.splice(index, 1);
  }
}
