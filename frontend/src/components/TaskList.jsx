import TaskForm from "./TaskForm";

export default function TaskList({ tasks, onToggle, onDelete, onEdit, editingId, onEditSubmit, onEditCancel }) {
  if (tasks.length === 0) {
    return <p style={s.empty}>No hay tareas todavía. Agrega una arriba.</p>;
  }

  return (
    <ul style={s.list}>
      {tasks.map((t) => (
        <li key={t.id} style={s.item}>
          {editingId === t.id ? (
            <TaskForm
              initial={{ titulo: t.titulo, descripcion: t.descripcion, completada: t.completada }}
              onSubmit={(data) => onEditSubmit(t.id, data)}
              onCancel={onEditCancel}
            />
          ) : (
            <div style={s.row}>
              <div style={s.info}>
                <span style={{ ...s.titulo, textDecoration: t.completada ? "line-through" : "none", opacity: t.completada ? 0.5 : 1 }}>
                  {t.titulo}
                </span>
                {t.descripcion && <span style={s.desc}>{t.descripcion}</span>}
              </div>
              <div style={s.actions}>
                <input type="checkbox" checked={t.completada} onChange={() => onToggle(t)} title="Marcar completada" />
                <button onClick={() => onEdit(t.id)} style={s.btnEdit}>Editar</button>
                <button onClick={() => onDelete(t.id)} style={s.btnDel}>Eliminar</button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

const s = {
  empty: { color: "#888", textAlign: "center", padding: "2rem 0" },
  list: { listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" },
  item: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: "8px", padding: "0.75rem 1rem" },
  row: { display: "flex", alignItems: "center", gap: "1rem" },
  info: { flex: 1, display: "flex", flexDirection: "column", gap: "0.2rem" },
  titulo: { fontWeight: 600, fontSize: "1rem" },
  desc: { color: "#666", fontSize: "0.875rem" },
  actions: { display: "flex", alignItems: "center", gap: "0.5rem" },
  btnEdit: { padding: "0.3rem 0.7rem", background: "#f0f0f0", border: "1px solid #ccc", borderRadius: "5px", cursor: "pointer", fontSize: "0.85rem" },
  btnDel: { padding: "0.3rem 0.7rem", background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: "5px", cursor: "pointer", fontSize: "0.85rem", color: "#b91c1c" },
};
