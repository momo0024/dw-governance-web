/**
 * 大模型调用层：封装 OpenAI 兼容 Chat Completions 协议，直接从浏览器发起请求。
 *
 * 原型说明：由于当前仅为前端原型、无后端服务，用户在"AI 设置"页自行配置的
 * API Key 只保存在浏览器 localStorage，请求也直接从浏览器发往模型服务商，
 * 不会经过本项目的任何服务器。生产环境建议改为经由后端代理转发，避免
 * API Key 暴露在前端、并规避浏览器跨域限制。
 */
import { useAiSettingsStore } from '~/stores/aiSettings'
import { buildSchemaPrompt, resolveTable, checkFieldAccess, mockQueryRows } from './permissionEngine'

async function chatCompletion({ baseURL, apiKey, model, messages, temperature = 0.3, jsonMode = false }) {
  if (!apiKey) throw new Error('请先在"AI 设置"页配置大模型 API Key')
  if (!baseURL) throw new Error('请先在"AI 设置"页配置 API Base URL')
  if (!model) throw new Error('请先在"AI 设置"页配置模型名称')

  const url = `${baseURL.replace(/\/+$/, '')}/chat/completions`
  const body = { model, messages, temperature }
  if (jsonMode) body.response_format = { type: 'json_object' }

  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    })
  } catch (err) {
    throw new Error(`无法连接大模型服务，请检查 Base URL 或网络/跨域设置：${err.message}`)
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`大模型接口请求失败（HTTP ${res.status}）：${text.slice(0, 300) || res.statusText}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content?.trim() || ''
}

function currentSettings(override) {
  if (override && override.apiKey) return override
  const store = useAiSettingsStore()
  if (!store.loaded) store.load()
  return { baseURL: store.baseURL, apiKey: store.apiKey, model: store.model }
}

/** 测试连接：settings 传入时用于"AI 设置"页保存前测试，不传则使用已保存配置 */
export async function testConnection(settings) {
  const cfg = currentSettings(settings)
  return chatCompletion({
    ...cfg,
    messages: [{ role: 'user', content: '请只回复 OK 两个字符，不要输出任何其他内容。' }],
    temperature: 0
  })
}

const EXTRACT_SYSTEM_PROMPT = `你是数据治理平台的自然语言理解助手。以下是当前平台的数据库、表、字段元数据（仅结构说明，不包含任何真实数据）：

{schema}

请根据用户的问题，从以上元数据中识别用户想查询的数据库(database，填数据库标识如 dw_prod)、表名(table，填表的真实名称如 dw_order_fact)、
涉及字段(fields，数组；若用户想看全部字段或未指定具体字段，填 ["*"])，以及用户期望的输出形式(outputType，取值只能是 table、sql、chart 三者之一，未明确说明时默认 table)。
如果问题与上面任何一张表都无关，或你无法确定具体的表，请将 table 设为 null。
只允许输出严格 JSON，不要输出任何解释性文字、不要使用 markdown 代码块包裹，格式如下：
{"database":"库标识或null","table":"表名或null","fields":["字段1","字段2"],"outputType":"table"}`

async function extractIntent(question) {
  const schema = buildSchemaPrompt()
  const content = await chatCompletion({
    ...currentSettings(),
    messages: [
      { role: 'system', content: EXTRACT_SYSTEM_PROMPT.replace('{schema}', schema) },
      { role: 'user', content: question }
    ],
    temperature: 0,
    jsonMode: true
  })

  try {
    const cleaned = content.replace(/^```json\s*|^```\s*|```$/g, '').trim()
    const parsed = JSON.parse(cleaned)
    return {
      database: parsed.database || null,
      table: parsed.table || null,
      fields: Array.isArray(parsed.fields) && parsed.fields.length ? parsed.fields : ['*'],
      outputType: ['table', 'sql', 'chart'].includes(parsed.outputType) ? parsed.outputType : 'table'
    }
  } catch {
    return { database: null, table: null, fields: ['*'], outputType: 'table' }
  }
}

const ANSWER_SYSTEM_PROMPT = `你是数据治理平台的数据分析助手，请基于给定的查询结果 JSON 数据直接回答用户的问题。
要求：
1. 使用简体中文回答，语言简洁清晰，可以附一小段分析或总结，不要逐字复述所有数据行。
2. 如果 outputType 是 "sql"，请在回答中给出一段符合 ANSI SQL 风格、可读的查询语句（用三个反引号加 sql 包裹），并简要解释这段 SQL 的作用。
3. 如果 outputType 是 "chart"，请在回答末尾额外追加一个代码块（用三个反引号加 chart-json 包裹），内容为严格 JSON，形如
   {"type":"bar","xField":"字段名","yField":"字段名","data":[{"字段名":"值", "字段名2": 数值}]}，type 仅可为 bar、line、pie 之一，data 直接复用提供给你的查询结果行。
4. 不要虚构数据中不存在的字段名或数值，只能使用下面提供的 columns 与 rows。
5. 不要在回答中提及你是大模型、也不要解释你的推理过程。`

async function generateAnswer({ question, tableName, columns, rows, outputType }) {
  const payload = {
    tableName,
    outputType,
    columns: columns.map(c => ({ name: c.name, comment: c.comment })),
    rows
  }
  return chatCompletion({
    ...currentSettings(),
    messages: [
      { role: 'system', content: ANSWER_SYSTEM_PROMPT },
      { role: 'user', content: `用户问题：${question}\n\n查询结果 JSON：${JSON.stringify(payload)}` }
    ],
    temperature: 0.3
  })
}

/**
 * AI 问答主流程：
 * 1. 调用大模型抽取问题涉及的库/表/字段/期望输出形式
 * 2. 本地权限引擎二次校验（不信任模型判断）：表不存在 / 无权限 / 字段绝密不可见
 * 3. 校验通过后，本地生成 mock 查询结果（已应用脱敏规则）
 * 4. 调用大模型基于查询结果生成最终自然语言回答（含表格数据/SQL/图表数据）
 */
export async function runAiQuery(question, accessLevel) {
  const intent = await extractIntent(question)

  if (!intent.table) {
    return {
      status: 'not_found',
      answer: '抱歉，未能在当前数据目录中找到与您问题相关的数据表，请换个说法描述，或确认相关数据是否已经接入。'
    }
  }

  const tableResult = resolveTable(intent.database, intent.table, accessLevel)
  if (tableResult.status === 'not_found') {
    return { status: 'not_found', answer: `抱歉，未找到表「${intent.table}」，请确认表名是否正确，或换个方式描述您的问题。` }
  }
  if (tableResult.status === 'no_permission') {
    return {
      status: 'no_permission',
      answer: `抱歉，您当前账号没有访问表「${intent.table}」的权限。如确有业务需要，请前往权限审计系统提交数据权限申请。`
    }
  }

  const { requested, unknownFields, forbiddenFields, isWildcard } = checkFieldAccess(tableResult.table.id, intent.fields)

  if (forbiddenFields.length && !isWildcard) {
    return {
      status: 'no_permission',
      answer: `抱歉，字段「${forbiddenFields.join('、')}」为绝密字段，您没有查看权限；如需查询表中其他字段，可以换个问法只询问这些字段。`
    }
  }

  if (!requested.length) {
    return { status: 'not_found', answer: '抱歉，未能在该表中识别到您想查询的有效字段，请重新描述您的问题。' }
  }

  const rows = mockQueryRows(requested)
  const answer = await generateAnswer({
    question,
    tableName: tableResult.table.name,
    columns: requested,
    rows,
    outputType: intent.outputType
  })

  return {
    status: 'ok',
    answer,
    tableName: tableResult.table.name,
    columns: requested,
    rows,
    outputType: intent.outputType,
    unknownFields
  }
}
