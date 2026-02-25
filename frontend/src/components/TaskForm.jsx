import { useState, useEffect } from "react";

export default function TaskForm({ onSubmit, initial, onCancel }) {
  const [form, setForm] = useState({ titulo: "", descripcion: "", completada: false });

  useEffect(() => {
    if (initial) setForm(initial);
  }, [initial]);

  const handle = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    onSubmit(form);
    if (!initial) setForm({ titulo: "", descripcion: "", completada: false });
  };

  return (
    <form onSubmit={submit} style={s.form}>
      <input
        name="titulo"
        placeholder="Título de la tarea"
        value={form.titulo}
        onChange={handle}
        style={s.input}
        required
      />
      <textarea
        name="descripcion"
        placeholder="Descripción (opcional)"
        value={form.descripcion}
        onChange={handle}
        style={s.textarea}
        rows={3}
      />
      <div style={s.row}>
        <label style={s.check}>
          <input type="checkbox" name="completada" checked={form.completada} onChange={handle} />
          Completada
        </label>
        <div style={s.btns}>
          {onCancel && (
            <button type="button" onClick={onCancel} style={s.btnSecondary}>
              Cancelar
            </button>
          )}
          <button type="submit" style={s.btnPrimary}>
            {initial ? "Guardar cambios" : "Agregar tarea"}
          </button>
        </div>
      </div>
    </form>
  );
}

const s = {
  form: { display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.5rem" },
  input: { padding: "0.5rem 0.75rem", border: "1px solid #ccc", borderRadius: "6px", fontSize: "1rem" },
  textarea: { padding: "0.5rem 0.75rem", border: "1px solid #ccc", borderRadius: "6px", fontSize: "0.95rem", resize: "vertical" },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  check: { display: "flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" },
  btns: { display: "flex", gap: "0.5rem" },
  btnPrimary: { padding: "0.45rem 1rem", background: "#1a1a2e", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600 },
  btnSecondary: { padding: "0.45rem 1rem", background: "#eee", border: "1px solid #ccc", borderRadius: "6px", cursor: "pointer" },
};
