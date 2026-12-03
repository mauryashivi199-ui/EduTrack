export default function RoleCard({ title, scope, icon, modules }) {
  return (
    <article className="role-card">
      <div className="role-card__header">
        <div className="role-card__title">
          {icon && <span className="role-card__icon">{icon}</span>}
          <h2>{title}</h2>
        </div>
        <span className="role-card__badge">{scope}</span>
      </div>
      <ul>
        {modules.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}
