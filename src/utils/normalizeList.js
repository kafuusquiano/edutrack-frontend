/**
 * Extrae el array de cualquier forma de respuesta Axios/backend:
 * [], { data: [] }, { content: [] }, { data: { content: [] } }
 */
const normalizeList = (res) => {
  if (!res) return []
  if (Array.isArray(res)) return res
  const d = res.data ?? res
  if (Array.isArray(d)) return d
  if (Array.isArray(d?.content)) return d.content
  return []
}

export default normalizeList