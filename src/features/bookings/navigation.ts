export const groups = [
  ['Overview', [
    ['home', 'Home', '/dashboard'],
    ['calendar', 'Bookings', '/bookings'],
    ['chat', 'Messages', '/dashboard/messages'],
    ['chart', 'Analytics', '/dashboard/analytics'],
  ]],
  ['Main', [
    ['shake', 'Brands & Work', '/bookings/brands'],
    ['bolt', 'DM Automation', '/dashboard/dm-automation'],
    ['media', 'Scheduling Posts', '/dashboard/scheduling-posts'],
  ]],
  ['More', [
    ['wallet', 'Wallet & Earnings', '/dashboard/wallet'],
    ['book', 'Learn & Earn', '/dashboard/learn'],
  ]],
] as const

export const navigation = groups.flatMap(([, links]) => [...links])
export function activeRoute(pathname: string) {
  const path = pathname.replace(/\/$/, '')
  if (path.startsWith('/bookings/') && path !== '/bookings/brands') return '/bookings'
  return path
}

