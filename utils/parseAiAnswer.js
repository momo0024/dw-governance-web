/**
 * 从大模型最终回答的文本中提取 SQL 代码块与图表 JSON 代码块，
 * 剩余纯文本用于正常展示。图表 JSON 解析失败时静默忽略，不影响文本展示。
 */
export function parseAiAnswer(content) {
  if (!content) return { text: '', sql: null, chart: null }

  let text = content

  const chartMatch = text.match(/```chart-json\s*([\s\S]*?)```/i)
  let chart = null
  if (chartMatch) {
    try {
      const parsed = JSON.parse(chartMatch[1].trim())
      if (parsed && Array.isArray(parsed.data) && parsed.data.length) {
        chart = parsed
      }
    } catch {
      chart = null
    }
    text = text.replace(chartMatch[0], '')
  }

  const sqlMatch = text.match(/```sql\s*([\s\S]*?)```/i)
  let sql = null
  if (sqlMatch) {
    sql = sqlMatch[1].trim()
    text = text.replace(sqlMatch[0], '')
  }

  return { text: text.trim(), sql, chart }
}
