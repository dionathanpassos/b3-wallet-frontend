function decode(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(json);
  } catch {
    return {};
  }
}

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/**
 * Monta os dados do usuário. Ordem de prioridade:
 *  1. claims do JWT (email, firstName, lastName / given_name, family_name / name)
 *  2. `hint` (perfil guardado no login/cadastro)
 *  3. nome derivado do e-mail
 * O `sub` só é usado se for um e-mail: no seu token ele parece ser o id do usuário ("1").
 */
export function userFromToken(token, hint = {}) {
  const c = decode(token);
  const subEmail = typeof c.sub === 'string' && c.sub.includes('@') ? c.sub : '';
  const email = c.email || hint.email || subEmail || '';
  // `name` pode vir só com o primeiro nome ou completo; nesse caso separamos primeiro e último.
  const parts = typeof c.name === 'string' ? c.name.trim().split(/\s+/).filter(Boolean) : [];
  const firstName =
    c.firstName || c.given_name || parts[0] || hint.firstName || capitalize(email.split('@')[0]) || 'Investidor';
  const lastName =
    c.lastName || c.family_name || (parts.length > 1 ? parts[parts.length - 1] : '') || hint.lastName || '';
  const initials = (firstName.charAt(0) + (lastName.charAt(0) || firstName.charAt(1) || '')).toUpperCase();
  return { email, firstName, lastName, fullName: `${firstName} ${lastName}`.trim(), initials };
}
