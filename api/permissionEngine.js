/**
 * 本地权限校验 + mock 查询引擎。
 *
 * AI 问答流程中，大模型只负责"理解自然语言、抽取意图、组织回答语言"，
 * 是否有权限访问对应库/表/字段、以及最终返回的数据行，全部由本模块在
 * 浏览器本地完成校验和生成，绝不信任大模型自身的判断，避免"模型越权作答"。
 */
import { DATABASES, generateTables, generateColumns, applyFieldPermissions } from '~/stores/catalog'

/**
 * 生成供大模型理解的库表字段结构说明（仅元数据，不含任何真实业务数据），
 * 用于自然语言意图抽取阶段的 system prompt。
 */
export function buildSchemaPrompt() {
  const lines = []
  for (const db of DATABASES) {
    const tables = generateTables(db.value, 3).filter(t => t.assetType === 'table')
    if (!tables.length) continue
    lines.push(`数据库 [${db.value}]（${db.label}，类型：${db.type}）：`)
    for (const t of tables) {
      const cols = generateColumns(t.id).map(c => c.name).join(', ')
      lines.push(`  - 表 ${t.name}：字段 [${cols}]`)
    }
  }
  return lines.join('\n')
}

/**
 * 校验目标表是否存在、当前账号是否有访问权限。
 * 注意：这里用真实的 accessLevel 重新枚举一遍库表，不使用意图抽取阶段
 * 大模型"顺手"给出的任何权限相关字段。
 */
export function resolveTable(databaseValue, tableName, accessLevel) {
  if (!databaseValue || !tableName) return { status: 'not_found' }

  const db = DATABASES.find(d => d.value === databaseValue) || DATABASES.find(d => generateTables(d.value, 3).some(t => t.name === tableName))
  if (!db) return { status: 'not_found' }

  const tables = generateTables(db.value, accessLevel)
  const table = tables.find(t => t.name === tableName)
  if (!table) return { status: 'not_found' }
  if (table.assetType !== 'table') return { status: 'not_found' }
  if (!table.hasAccess) return { status: 'no_permission', table }

  return { status: 'ok', table }
}

/**
 * 校验请求的字段列表：区分"未知字段"（大模型幻觉出的字段名）、
 * "绝密不可见字段"，并返回真正可以查询的列（已应用脱敏标注）。
 */
export function checkFieldAccess(tableId, requestedFields) {
  const columns = applyFieldPermissions(tableId, generateColumns(tableId))
  const columnMap = new Map(columns.map(c => [c.name, c]))

  const isWildcard = !requestedFields || requestedFields.length === 0 || requestedFields.includes('*')

  const unknownFields = isWildcard ? [] : requestedFields.filter(f => !columnMap.has(f))
  const forbiddenFields = isWildcard
    ? columns.filter(c => c.permission === 'forbidden').map(c => c.name)
    : requestedFields.filter(f => columnMap.get(f)?.permission === 'forbidden')

  const requested = isWildcard
    ? columns.filter(c => c.permission !== 'forbidden')
    : requestedFields.map(f => columnMap.get(f)).filter(c => c && c.permission !== 'forbidden')

  return { columns, requested, unknownFields, forbiddenFields, isWildcard }
}

/**
 * 生成一批确定性的 mock 行数据。脱敏字段直接返回脱敏样例值（与目录页展示一致），
 * 数值/编号类字段按行号做小幅度变化，避免每一行数据完全相同。
 */
export function mockQueryRows(columns, rowCount = 6) {
  return Array.from({ length: rowCount }, (_, i) => {
    const row = {}
    columns.forEach((col) => {
      row[col.name] = generateCellValue(col, i)
    })
    return row
  })
}

function generateCellValue(col, seed) {
  if (col.permission === 'masked') return col.example

  const base = col.example ?? ''
  if (typeof base === 'string' && /^-?\d+(\.\d+)?$/.test(base)) {
    const num = Number(base)
    const factor = 1 + (seed - Math.floor(6 / 2)) * 0.06
    return base.includes('.') ? (num * factor).toFixed(2) : String(Math.max(0, Math.round(num * factor)))
  }

  if (col.name === 'id' || col.name.endsWith('_id') || col.name.endsWith('_no')) {
    return `${base}${seed === 0 ? '' : seed}`
  }

  return base
}
