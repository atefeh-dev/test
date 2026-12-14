// What the mock API serves. Plain data in the backend's JSON shapes: the `dev` layer may not import
// the modules' types, so these are checked by the app itself the moment it renders them.

const CREATED = '2026-01-12T09:30:00.000Z'
const UPDATED = '2026-11-28T14:05:00.000Z'

import { ACCOUNT_TYPES, type MockAccountType } from './account'

export const TOKEN = 'mock-token'

export const userFor = (accountType: MockAccountType) => ({
  id: 'usr_01',
  first_name: 'Ali',
  last_name: 'Hariri',
  full_name: 'Ali Hariri',
  email: 'ali.hariri@example.com',
  phone: null,
  email_verified_at: CREATED,
  profile_completed_at: CREATED,
  selected_workspace_id: 'wsp_adobe',
  account_type: accountType,
  // The administrator is the master user: Templates and Management are theirs alone.
  is_master: accountType === 'administrator',
  created_at: CREATED,
  updated_at: UPDATED,
})

// A plain tile with the workspace's initial, so the preview carries no real company's logo.
const tile = (letter: string, color: string) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><rect width='20' height='20' rx='4' fill='%23${color}'/><text x='10' y='14.5' font-size='12' font-weight='700' text-anchor='middle' fill='white' font-family='Inter,sans-serif'>${letter}</text></svg>`

export const workspaces = [
  {
    id: 'wsp_adobe',
    name: 'Adobe',
    slug: 'adobe',
    logo_url: tile('A', 'e5322d'),
    created_at: CREATED,
    updated_at: UPDATED,
  },
  {
    id: 'wsp_northwind',
    name: 'Northwind Legal',
    slug: 'northwind',
    created_at: CREATED,
    updated_at: UPDATED,
  },
]

type FieldKind = 'text' | 'number' | 'note'

const field = (
  listId: string,
  order: number,
  key: string,
  name: string,
  type: FieldKind = 'text',
) => ({
  id: `${listId}_${key}`,
  key,
  name,
  type,
  order,
  is_active: true,
  is_protected: order === 1,
  schema: { required: order === 1, is_column: order <= 3, is_label: order === 1 },
  created_at: CREATED,
  updated_at: UPDATED,
})

const list = (id: string, slug: string, name: string, fields: [string, string, FieldKind?][]) => ({
  id,
  slug,
  name,
  is_active: true,
  is_public: false,
  is_protected: true,
  add_to_new_workspaces: true,
  created_at: CREATED,
  updated_at: UPDATED,
  fields: fields.map(([key, label, type], index) => field(id, index + 1, key, label, type)),
})

// The "Records" lists of the sidebar, in the order Figma draws them.
const allLists = [
  list('lst_people', 'people', 'People', [
    ['name', 'Full name'],
    ['email', 'Email'],
    ['phone', 'Phone'],
  ]),
  list('lst_companies', 'companies', 'Companies', [
    ['name', 'Company name'],
    ['industry', 'Industry'],
    ['website', 'Website'],
  ]),
  list('lst_products', 'products', 'Products', [
    ['name', 'Product name'],
    ['sku', 'SKU'],
    ['price', 'Price', 'number'],
  ]),
  list('lst_services', 'services', 'Services', [
    ['name', 'Service name'],
    ['rate', 'Hourly rate', 'number'],
    ['description', 'Description', 'note'],
  ]),
  list('lst_government', 'government-list', 'Government List', [
    ['name', 'Agency'],
    ['city', 'City'],
  ]),
]

const record = (listId: string, index: number, fields: Record<string, unknown>) => ({
  id: `rec_${listId}_${index}`,
  workspace_id: 'wsp_adobe',
  dynamic_list_id: listId,
  created_by: 'usr_01',
  title: String(fields.name),
  fields,
  created_at: CREATED,
  updated_at: UPDATED,
})

/** What each plan opens: Free has two lists, Lite four, and Pro and above all five. */
export const listsFor = (accountType: MockAccountType) => {
  const count = [2, 4, 5, 5, 5][ACCOUNT_TYPES.indexOf(accountType)]!

  return allLists.slice(0, count)
}

export const records = [
  record('lst_people', 1, {
    name: 'Maryam Karimi',
    email: 'maryam.karimi@example.com',
    phone: '+98 912 555 0148',
  }),
  record('lst_people', 2, {
    name: 'Daniel Moore',
    email: 'daniel.moore@example.com',
    phone: '+1 415 555 0132',
  }),
  record('lst_people', 3, {
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+44 20 7946 0958',
  }),
  record('lst_people', 4, {
    name: 'Lucas Meyer',
    email: 'lucas.meyer@example.com',
    phone: '+49 30 555 0176',
  }),
  record('lst_companies', 1, {
    name: 'Adobe Inc.',
    industry: 'Software',
    website: 'https://www.adobe.com',
  }),
  record('lst_companies', 2, {
    name: 'Northwind Traders',
    industry: 'Wholesale',
    website: 'https://northwind.example.com',
  }),
  record('lst_companies', 3, {
    name: 'Globex Corporation',
    industry: 'Manufacturing',
    website: 'https://globex.example.com',
  }),
  record('lst_products', 1, { name: 'Acrobat Pro', sku: 'ACR-PRO-01', price: 239.88 }),
  record('lst_products', 2, { name: 'Document Cloud Team', sku: 'DOC-TEAM-05', price: 359.88 }),
  record('lst_services', 1, {
    name: 'Contract drafting',
    rate: 180,
    description: 'Drafting and revision of commercial contracts.',
  }),
  record('lst_services', 2, {
    name: 'Legal review',
    rate: 220,
    description: 'Second-pair-of-eyes review before signing.',
  }),
  record('lst_government', 1, { name: 'Companies Registration Office', city: 'Tehran' }),
]

export const statistics = {
  companies_count: records.filter((item) => item.dynamic_list_id === 'lst_companies').length,
  people_count: records.filter((item) => item.dynamic_list_id === 'lst_people').length,
  documents_count: 24,
  templates_count: 12,
}
