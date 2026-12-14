import { MockFailure, type MockRoute } from './adapter'
import { getAccountType } from './account'
import { listsFor, records, statistics, TOKEN, userFor, workspaces } from './fixtures'

const emptyPage = (perPage = 15) => ({
  data: [],
  meta: { current_page: 1, per_page: perPage, total: 0, last_page: 1 },
})

const paginate = <T>(items: T[], query: Record<string, unknown>) => {
  const perPage = Number(query.per_page) || 15
  const page = Math.max(1, Number(query.page) || 1)
  const total = items.length

  return {
    data: items.slice((page - 1) * perPage, page * perPage),
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      last_page: Math.max(1, Math.ceil(total / perPage)),
    },
  }
}

const workspaceBySlug = (slug: string) => {
  const found = workspaces.find((item) => item.slug === slug)

  if (!found) throw new MockFailure(404, 'Workspace not found.')

  return found
}

const dashboard = (slug?: string) => ({
  user: {
    ...userFor(getAccountType()),
    ...(slug ? { selected_workspace_id: workspaceBySlug(slug).id } : {}),
  },
  workspaces,
})

const session = () => ({
  status: 'authenticated',
  token: TOKEN,
  user: userFor(getAccountType()),
})

export const routes: MockRoute[] = [
  // Any identifier and password signs in, so the login screen can be previewed too.
  { method: 'post', path: /^auth\/login$/, protected: false, handler: session },
  { method: 'post', path: /^auth\/logout$/, protected: false, handler: () => ({}) },

  { method: 'get', path: /^workspaces\/dashboard$/, handler: () => dashboard() },
  {
    method: 'get',
    path: /^workspaces\/([^/]+)\/dashboard$/,
    handler: ({ params }) => dashboard(params[0]),
  },
  {
    method: 'get',
    path: /^workspaces\/([^/]+)\/statistics$/,
    handler: ({ params }) => (workspaceBySlug(params[0]!), statistics),
  },
  {
    method: 'get',
    path: /^workspaces\/([^/]+)\/dynamic-lists\/with-fields$/,
    handler: ({ params }) => (workspaceBySlug(params[0]!), { data: listsFor(getAccountType()) }),
  },
  {
    method: 'get',
    path: /^workspaces\/([^/]+)\/records$/,
    handler: ({ query }) =>
      paginate(
        records.filter((item) => item.dynamic_list_id === query.dynamic_list_id),
        query,
      ),
  },
]

/** What anything else answers: a list that is empty, or a plain acknowledgement for a write. */
export const fallback = (method: MockRoute['method']) => (method === 'get' ? emptyPage() : {})
