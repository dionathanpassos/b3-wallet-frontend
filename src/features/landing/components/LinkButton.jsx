import { Link } from 'react-router-dom';

const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const sizes = { md: 'min-h-11 px-5 text-sm', lg: 'min-h-12 px-6 text-base' };
const variants = {
  primary: 'bg-brand text-white hover:bg-brand/90',
  secondary: 'border border-line bg-surface text-ink hover:bg-soft',
  light: 'bg-white text-sidebar-to hover:bg-white/90',
  outlineLight: 'border border-white/35 text-white hover:bg-white/10',
};

export default function LinkButton({ to, href, variant = 'primary', size = 'md', className = '', children, ...props }) {
  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  return <a href={href} className={classes} {...props}>{children}</a>;
}
