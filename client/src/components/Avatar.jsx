export default function Avatar({ user, size = 'md' }) {
  const initials = user?.name?.split(' ').slice(-2).map((word) => word[0]).join('').toUpperCase() || '?';
  return <span className={`avatar avatar-${size}`} style={{ background: user?.avatarColor || '#5b5bd6' }}>{initials}</span>;
}
