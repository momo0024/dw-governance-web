/**
 * 模拟"当前登录账号"在权限审计系统（permission-audit-platform）中被分配的字段级权限 / 脱敏规则。
 *
 * 数据结构与审计系统 api/rule.js 中的 field_permission、masking 规则字段命名保持一致，
 * 便于后续两个系统接入同一套真实鉴权后端时，能直接复用规则数据，无需转换。
 *
 * level: 'visible' 可见 | 'masked' 脱敏展示 | 'forbidden' 绝密不可见
 */
export const FIELD_PERMISSION_RULES = [
  // 财务结算表：结算单号/银行账号等敏感字段脱敏或不可见
  { tableId: 'dw-003', field: 'settlement_no', level: 'masked', maskedExample: 'ST2412****78' },
  { tableId: 'dw-003', field: 'bank_account', level: 'forbidden' },
  { tableId: 'dw-003', field: 'settle_amount', level: 'masked', maskedExample: '***.**' },

  // 用户风险评分表：绝密字段（即使表本身可见，核心评分字段仍不可见）
  { tableId: 'dw-004', field: 'risk_score', level: 'forbidden' },

  // 订单事实表：金额脱敏
  { tableId: 'dw-002', field: 'amount', level: 'masked', maskedExample: '***.**' },

  // CRM客户信息：手机号脱敏，身份证号绝密不可见
  { tableId: 'oc-001', field: 'phone', level: 'masked', maskedExample: '138****1234' },
  { tableId: 'oc-001', field: 'id_card', level: 'forbidden' },

  // 客户联系记录：通话内容不可见
  { tableId: 'oc-002', field: 'call_content', level: 'forbidden' },

  // 风控黑名单：证件号不可见
  { tableId: 'dr-001', field: 'id_card_no', level: 'forbidden' }
]

export function getFieldPermission(tableId, field) {
  return FIELD_PERMISSION_RULES.find((r) => r.tableId === tableId && r.field === field)
    || { tableId, field, level: 'visible' }
}

/** 获取某张表的全部字段权限规则（用于批量标注列表） */
export function getTableFieldRules(tableId) {
  return FIELD_PERMISSION_RULES.filter((r) => r.tableId === tableId)
}
