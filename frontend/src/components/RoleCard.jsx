export default function RoleCard({ title, scope, modules }) {
  return (
    <article className="role-card">
      <div className="role-card__header">
        <h2>{title}</h2>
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
