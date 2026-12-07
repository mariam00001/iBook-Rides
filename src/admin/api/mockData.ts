/**
 * Temporary mock data for the Admin module while the backend is not ready.
 *
 * Records use the same raw shape the backend returns, so they go through the
 * normal mappers. When a request fails or returns no rows, the API layer
 * serves these instead of showing an error.
 *
 * Turn off with VITE_ADMIN_MOCK_FALLBACK=false once the backend is ready.
 */

export const USE_MOCK_FALLBACK =
  (import.meta.env.VITE_ADMIN_MOCK_FALLBACK as string | undefined) !== 'false';

type Raw = Record<string, unknown>;

function isoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

let nextMockId = 1000;
export function nextId(): number {
  nextMockId += 1;
  return nextMockId;
}

export function logMockFallback(action: string, error: unknown): void {
  // Keep a trace in the console for developers; nothing is shown in the UI.
  console.warn(`[admin mock] ${action} failed, using mock data instead.`, error);
}

export const mockUsers: Raw[] = [
  { id: 1, name: 'Skyline Limo', email: 'info@skylinelimo.com', contact_phone: '+1 212 555 0142', package_name: 'premium', status: 'active', last_payment: isoDate(-3) },
  { id: 2, name: 'Metro Rides', email: 'contact@metrorides.com', contact_phone: '+1 646 555 0178', package_name: 'basic', status: 'active', last_payment: isoDate(-6) },
  { id: 3, name: 'Elite Chauffeurs', email: 'hello@elitechauffeurs.com', contact_phone: '+1 917 555 0113', package_name: 'enterprise', status: 'active', last_payment: isoDate(-9) },
  { id: 4, name: 'Coastal Transfers', email: 'ops@coastaltransfers.com', contact_phone: '+1 305 555 0190', package_name: 'basic', status: 'inactive', last_payment: isoDate(-12) },
  { id: 5, name: 'Golden Gate Cars', email: 'support@goldengatecars.com', contact_phone: '+1 415 555 0127', package_name: 'premium', status: 'active', last_payment: isoDate(-15) },
  { id: 6, name: 'Urban Shuttle Co', email: 'team@urbanshuttle.com', contact_phone: '+1 312 555 0164', package_name: 'trial', status: 'active', last_payment: isoDate(-18) },
  { id: 7, name: 'Prestige Transport', email: 'bookings@prestigetransport.com', contact_phone: '+1 702 555 0181', package_name: 'enterprise', status: 'active', last_payment: isoDate(-21) },
  { id: 8, name: 'Blue Line Taxi', email: 'admin@bluelinetaxi.com', contact_phone: '+1 617 555 0109', package_name: 'basic', status: 'inactive', last_payment: isoDate(-24) },
  { id: 9, name: 'Harbor Car Service', email: 'office@harborcars.com', contact_phone: '+1 206 555 0155', package_name: 'premium', status: 'active', last_payment: isoDate(-27) },
  { id: 10, name: 'Summit Executive', email: 'info@summitexec.com', contact_phone: '+1 303 555 0136', package_name: 'basic', status: 'active', last_payment: isoDate(-30) },
];

const ALL_FEATURES = {
  unlimited_booking: true,
  online_booking_form_accessible: true,
  instant_price_quoting_facility: true,
  revenue_report_visibility: true,
  merchant_account_accessible: true,
  invoicing: true,
  driver_scheduling: true,
  local_and_global_affiliates: true,
  peak_hour_facility: true,
  track_flight_status: true,
  avail_promo_code: true,
  google_calendar_synchronization: true,
};

export const mockPackages: Raw[] = [
  {
    id: 1, name: 'trial', description: 'Try iBook Rides free for 14 days', price: 0, duration_days: 14, users_count: 1,
    features: { unlimited_booking: true, online_booking_form_accessible: true },
  },
  {
    id: 2, name: 'basic', description: 'Essential booking tools for small fleets', price: 49, duration_days: 30, users_count: 3,
    features: { unlimited_booking: true, online_booking_form_accessible: true, instant_price_quoting_facility: true, invoicing: true },
  },
  {
    id: 3, name: 'premium', description: 'Advanced tools for growing companies', price: 99, duration_days: 30, users_count: 10,
    features: { ...ALL_FEATURES, local_and_global_affiliates: false, google_calendar_synchronization: false },
  },
  {
    id: 4, name: 'enterprise', description: 'Everything included for large operators', price: 199, duration_days: 30, users_count: 50,
    features: ALL_FEATURES,
  },
  {
    id: 5, name: 'basic', description: 'Essential booking tools, billed yearly', price: 490, duration_days: 365, users_count: 3,
    features: { unlimited_booking: true, online_booking_form_accessible: true, instant_price_quoting_facility: true, invoicing: true },
  },
  {
    id: 6, name: 'premium', description: 'Advanced tools, billed yearly', price: 990, duration_days: 365, users_count: 10,
    features: { ...ALL_FEATURES, local_and_global_affiliates: false, google_calendar_synchronization: false },
  },
];

function txUser(user: Raw, extra: Raw): Raw {
  return { ...user, ...extra };
}

export const mockTransactions: Raw[] = [
  { id: 101, amount: 99, payment_status: 'pending', due_date: isoDate(0),
    user: txUser(mockUsers[0], { site_url: 'skylinelimo.com', city: 'New York', state: 'NY', country: 'USA', zip_code: '10001' }),
    package: { name: 'premium' }, email_history: 'Reminder sent' },
  { id: 102, amount: 49, payment_status: 'pending', due_date: isoDate(0),
    user: txUser(mockUsers[1], { site_url: 'metrorides.com', city: 'Brooklyn', state: 'NY', country: 'USA', zip_code: '11201' }),
    package: { name: 'basic' }, email_history: 'Invoice sent' },
  { id: 103, amount: 199, payment_status: 'pending', due_date: isoDate(0),
    user: txUser(mockUsers[2], { site_url: 'elitechauffeurs.com', city: 'Jersey City', state: 'NJ', country: 'USA', zip_code: '07302' }),
    package: { name: 'enterprise' }, email_history: 'Invoice sent' },
  { id: 104, amount: 49, payment_status: 'failed', due_date: isoDate(-5),
    user: txUser(mockUsers[3], { site_url: 'coastaltransfers.com', city: 'Miami', state: 'FL', country: 'USA', zip_code: '33101' }),
    package: { name: 'basic' }, email_history: 'Invoice sent\nReminder sent\nFinal notice sent' },
  { id: 105, amount: 49, payment_status: 'pending', due_date: isoDate(-12),
    user: txUser(mockUsers[7], { site_url: 'bluelinetaxi.com', city: 'Boston', state: 'MA', country: 'USA', zip_code: '02108' }),
    package: { name: 'basic' }, email_history: 'Invoice sent\nReminder sent' },
  { id: 106, amount: 99, payment_status: 'completed', due_date: isoDate(-3),
    user: txUser(mockUsers[4], { site_url: 'goldengatecars.com', city: 'San Francisco', state: 'CA', country: 'USA', zip_code: '94103' }),
    package: { name: 'premium' }, email_history: 'Invoice sent\nReceipt sent' },
  { id: 107, amount: 199, payment_status: 'completed', due_date: isoDate(-8),
    user: txUser(mockUsers[6], { site_url: 'prestigetransport.com', city: 'Las Vegas', state: 'NV', country: 'USA', zip_code: '89101' }),
    package: { name: 'enterprise' }, email_history: 'Invoice sent\nReceipt sent' },
  { id: 108, amount: 99, payment_status: 'completed', due_date: isoDate(-15),
    user: txUser(mockUsers[8], { site_url: 'harborcars.com', city: 'Seattle', state: 'WA', country: 'USA', zip_code: '98101' }),
    package: { name: 'premium' }, email_history: 'Invoice sent\nReceipt sent' },
];

export const mockSettings: Raw[] = [
  {
    id: 1,
    key: 'merchant-account',
    label: 'Merchant Account',
    group: 'payments',
    value: { payment_gate: 'stripe', mode: 'test', currency_code: 'us', key: 'pk_test_mock_123456' },
  },
];

const GROWTH_POINTS: Record<string, { label: string; value: number }[]> = {
  '1M': [
    { label: 'Week 1', value: 120 },
    { label: 'Week 2', value: 148 },
    { label: 'Week 3', value: 171 },
    { label: 'Week 4', value: 196 },
  ],
  '3M': [
    { label: 'Oct', value: 410 },
    { label: 'Nov', value: 468 },
    { label: 'Dec', value: 532 },
  ],
  '6M': [
    { label: 'Jul', value: 280 },
    { label: 'Aug', value: 315 },
    { label: 'Sep', value: 362 },
    { label: 'Oct', value: 410 },
    { label: 'Nov', value: 468 },
    { label: 'Dec', value: 532 },
  ],
  '12M': [
    { label: 'Jan', value: 120 },
    { label: 'Feb', value: 138 },
    { label: 'Mar', value: 160 },
    { label: 'Apr', value: 184 },
    { label: 'May', value: 210 },
    { label: 'Jun', value: 245 },
    { label: 'Jul', value: 280 },
    { label: 'Aug', value: 315 },
    { label: 'Sep', value: 362 },
    { label: 'Oct', value: 410 },
    { label: 'Nov', value: 468 },
    { label: 'Dec', value: 532 },
  ],
};

export function mockDashboard(period: string): Raw {
  return {
    total_users: 1248,
    userGrowthPercent: 12.5,
    active_users: 1032,
    inactive_users: 148,
    trial_users: 68,
    total_revenue: 84520,
    revenueGrowthPercent: 8.3,
    this_month_revenue: 12340,
    last_month_revenue: 11395,
    subscriptionsByPlan: {
      total: 1180,
      growthPercent: 6.4,
      basicPlanCount: 620,
      premiumPlanCount: 410,
      enterprisePlanCount: 150,
    },
    subscriptionGrowth: {
      range: period,
      points: GROWTH_POINTS[period] || GROWTH_POINTS['1M'],
    },
    revenue_by_package: [
      { package_name: 'basic', revenue: 30380 },
      { package_name: 'premium', revenue: 40590 },
      { package_name: 'enterprise', revenue: 13550 },
    ],
  };
}
