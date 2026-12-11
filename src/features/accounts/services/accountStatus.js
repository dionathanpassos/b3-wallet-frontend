export function isAccountActive(account) {
  const status = String(account?.status ?? '').toUpperCase();
  if (status === 'ACTIVE') return true;
  if (status === 'INACTIVE') return false;
  return account?.active ?? account?.isActive ?? true;
}
