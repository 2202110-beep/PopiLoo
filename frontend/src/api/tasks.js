const BASE = "/api/tasks";

function getCSRFToken() {
  const match = document.cookie.match(/csrftoken=([^;]+)/);
  return match ? match[1] : "";
}

const headers = () => ({
  "Content-Type": "application/json",
  "X-CSRFToken": getCSRFToken(),
});

export async function getTasks() {
  const res = await fetch(`${BASE}/`);
  if (!res.ok) throw new Error("Error al obtener tareas");
  return res.json();
}

export async function createTask(data) {
  const res = await fetch(`${BASE}/`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear tarea");
  return res.json();
}

export async function updateTask(id, data) {
  const res = await fetch(`${BASE}/${id}/`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar tarea");
  return res.json();
}

export async function deleteTask(id) {
  const res = await fetch(`${BASE}/${id}/`, {
    method: "DELETE",
    headers: headers(),
  });
  if (!res.ok) throw new Error("Error al eliminar tarea");
}
