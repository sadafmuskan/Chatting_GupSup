export function Avatar({ user, size = 40, online = false }) {
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.35 }}
      title={user.name}
    >
      <span>{user.initials}</span>
      {online && <span className="avatar-dot" />}
    </div>
  );
}
