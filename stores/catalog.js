import { defineStore } from 'pinia'
import { getFieldPermission } from '~/mock/permissionProfile'

export const DATABASES = [
  { value: 'dw_prod', label: '数据仓库（DW）', type: 'Hive', dataSourceId: 'ds-dw' },
  { value: 'dmart_sales', label: '销售数据集市', type: 'MySQL', dataSourceId: 'ds-sales' },
  { value: 'dmart_risk', label: '风控数据集市', type: 'MySQL', dataSourceId: 'ds-risk' },
  { value: 'ods_erp', label: 'ERP原始数据（ODS）', type: 'MySQL', dataSourceId: 'ds-erp' },
  { value: 'ods_crm', label: 'CRM原始数据（ODS）', type: 'MySQL', dataSourceId: 'ds-crm' }
]

export function generateTables(db, accessLevel) {
  const definitions = {
    dw_prod: [
      { id: 'dw-001', name: 'dw_user_behavior', assetType: 'table', accessLevel: 'public', description: '用户行为宽表，汇聚全渠道行为数据', owner: '张三', rowCount: '1.2亿行', updateCycle: '每日T+1' },
      { id: 'dw-002', name: 'dw_order_fact', assetType: 'table', accessLevel: 'internal', description: '订单事实表，全量订单数据', owner: '李四', rowCount: '8500万行', updateCycle: '每小时' },
      { id: 'dw-003', name: 'dw_finance_settlement', assetType: 'table', accessLevel: 'confidential', description: '财务结算明细，包含金融敏感数据', owner: '财务部', rowCount: '230万行', updateCycle: '每日' },
      { id: 'dw-004', name: 'dw_user_risk_score', assetType: 'table', accessLevel: 'secret', description: '用户风险评分模型输出', owner: '风控部', rowCount: '600万行', updateCycle: '每小时' },
      { id: 'dw-005', name: 'dw_product_dim', assetType: 'table', accessLevel: 'public', description: '商品维度表', owner: '张三', rowCount: '18万行', updateCycle: '每日' },
      { id: 'dw-006', name: 'dw_channel_summary', assetType: 'table', accessLevel: 'internal', description: '渠道汇总统计', owner: '王五', rowCount: '3.4万行', updateCycle: '每日T+1' }
    ],
    dmart_sales: [
      { id: 'ds-001', name: 'sales_daily_report', assetType: 'table', accessLevel: 'internal', description: '销售日报汇总表', owner: '王五', rowCount: '365行/年', updateCycle: '每日' },
      { id: 'ds-002', name: 'sales_region_stat', assetType: 'table', accessLevel: 'public', description: '区域销售统计', owner: '王五', rowCount: '1.2万行', updateCycle: '每日' },
      { id: 'ds-file-001', name: 'Q4_2024_销售分析报告.xlsx', assetType: 'file', fileType: 'xlsx', accessLevel: 'confidential', description: '2024年Q4销售分析报告', owner: '销售总监', fileSize: '2.4 MB', updateCycle: '季度' }
    ],
    dmart_risk: [
      { id: 'dr-001', name: 'risk_black_list', assetType: 'table', accessLevel: 'confidential', description: '风险黑名单汇总', owner: '风控部', rowCount: '12万行', updateCycle: '实时' },
      { id: 'dr-002', name: 'risk_alert_log', assetType: 'table', accessLevel: 'secret', description: '风险预警日志（绝密）', owner: '风控部', rowCount: '500万行', updateCycle: '实时' },
      { id: 'dr-file-001', name: '风控模型参数_v2.3.pdf', assetType: 'file', fileType: 'pdf', accessLevel: 'secret', description: '风控模型核心参数文档', owner: '风控部', fileSize: '1.8 MB', updateCycle: '不定期' }
    ],
    ods_erp: [
      { id: 'oe-001', name: 'ods_erp_invoice', assetType: 'table', accessLevel: 'internal', description: 'ERP发票原始数据', owner: '财务部', rowCount: '80万行', updateCycle: '每日' },
      { id: 'oe-002', name: 'ods_erp_vendor', assetType: 'table', accessLevel: 'internal', description: '供应商基础信息', owner: '采购部', rowCount: '2.4万行', updateCycle: '每日' }
    ],
    ods_crm: [
      { id: 'oc-001', name: 'ods_crm_customer', assetType: 'table', accessLevel: 'internal', description: 'CRM客户基础信息', owner: '客服部', rowCount: '320万行', updateCycle: '实时' },
      { id: 'oc-002', name: 'ods_crm_contact_log', assetType: 'table', accessLevel: 'confidential', description: '客户联系记录，含通话详情', owner: '客服部', rowCount: '1500万行', updateCycle: '实时' },
      { id: 'oc-file-001', name: '客户画像分析_2024年度.pptx', assetType: 'file', fileType: 'pptx', accessLevel: 'confidential', description: '年度客户画像分析报告', owner: '数据部', fileSize: '5.6 MB', updateCycle: '年度' }
    ]
  }

  const tables = definitions[db] || []
  const now = '2024-12-20 08:30:00'

  return tables
    .filter(t => t.accessLevel !== 'secret')
    .map(t => {
      let hasAccess = false
      if (t.accessLevel === 'public') hasAccess = true
      else if (t.accessLevel === 'internal') hasAccess = accessLevel >= 1
      else if (t.accessLevel === 'confidential') hasAccess = accessLevel >= 2

      return {
        ...t,
        database: db,
        hasAccess,
        canView: hasAccess,
        canDownload: hasAccess && accessLevel >= 2,
        updatedAt: now
      }
    })
}

export function generateColumns(tableId) {
  const commonCols = [
    { name: 'id', type: 'BIGINT', comment: '主键ID，自增', example: '1001234', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
    { name: 'created_at', type: 'TIMESTAMP', comment: '记录创建时间', example: '2024-01-01 00:00:00', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
    { name: 'updated_at', type: 'TIMESTAMP', comment: '记录最后更新时间', example: '2024-12-20 08:30:00', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' }
  ]

  const specific = {
    'dw-001': [
      { name: 'user_id', type: 'VARCHAR(64)', comment: '用户唯一ID', example: 'uid_a1b2c3d4', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日T+1' },
      { name: 'session_id', type: 'VARCHAR(128)', comment: '会话ID', example: 'sess_20241220_001', nullable: true, updatedAt: '2024-12-20', updateCycle: '每日T+1' },
      { name: 'page_path', type: 'VARCHAR(500)', comment: '访问页面路径', example: '/product/detail/12345', nullable: true, updatedAt: '2024-12-20', updateCycle: '每日T+1' },
      { name: 'event_type', type: 'VARCHAR(50)', comment: '行为事件类型', example: 'page_view / click / purchase', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日T+1' },
      { name: 'event_cnt', type: 'INT', comment: '事件次数', example: '12', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日T+1' },
      { name: 'dt', type: 'DATE', comment: '数据日期分区', example: '2024-12-20', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日T+1' }
    ],
    'dw-002': [
      { name: 'order_no', type: 'VARCHAR(32)', comment: '订单编号', example: 'ORD20241220001', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' },
      { name: 'user_id', type: 'VARCHAR(64)', comment: '下单用户ID', example: 'uid_a1b2c3d4', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' },
      { name: 'amount', type: 'DECIMAL(18,2)', comment: '订单金额（元）', example: '299.00', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' },
      { name: 'status', type: 'TINYINT', comment: '订单状态 0-待支付 1-已支付 2-已完成 3-已取消', example: '1', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' }
    ],
    'dw-003': [
      { name: 'settlement_no', type: 'VARCHAR(32)', comment: '结算单号', example: 'ST20241220001', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日' },
      { name: 'merchant_id', type: 'VARCHAR(64)', comment: '商户ID', example: 'mch_88213456', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日' },
      { name: 'settle_amount', type: 'DECIMAL(18,2)', comment: '结算金额（元）', example: '128900.00', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日' },
      { name: 'bank_account', type: 'VARCHAR(32)', comment: '结算银行账号', example: '6222 0212 3456 7890', nullable: false, updatedAt: '2024-12-20', updateCycle: '每日' }
    ],
    'dw-004': [
      { name: 'user_id', type: 'VARCHAR(64)', comment: '用户唯一ID', example: 'uid_a1b2c3d4', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' },
      { name: 'risk_score', type: 'DECIMAL(6,2)', comment: '风险评分模型输出（0-100，越高越危险）', example: '86.50', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' },
      { name: 'risk_level', type: 'VARCHAR(16)', comment: '风险等级', example: 'HIGH / MEDIUM / LOW', nullable: false, updatedAt: '2024-12-20', updateCycle: '每小时' }
    ],
    'oc-001': [
      { name: 'customer_id', type: 'VARCHAR(64)', comment: '客户唯一ID', example: 'cus_10029384', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'customer_name', type: 'VARCHAR(64)', comment: '客户姓名', example: '陈**', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'phone', type: 'VARCHAR(20)', comment: '联系电话', example: '13812345678', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'id_card', type: 'VARCHAR(32)', comment: '身份证号', example: '110101199001011234', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'register_channel', type: 'VARCHAR(32)', comment: '注册渠道', example: 'APP / 小程序 / 官网', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' }
    ],
    'oc-002': [
      { name: 'customer_id', type: 'VARCHAR(64)', comment: '客户唯一ID', example: 'cus_10029384', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'contact_time', type: 'TIMESTAMP', comment: '联系时间', example: '2024-12-20 10:12:00', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'call_content', type: 'TEXT', comment: '通话内容摘要', example: '客户咨询账单问题...', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'channel', type: 'VARCHAR(16)', comment: '联系渠道', example: '电话 / 在线客服', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' }
    ],
    'dr-001': [
      { name: 'id_card_no', type: 'VARCHAR(32)', comment: '证件号码', example: '110101199001011234', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'blacklist_reason', type: 'VARCHAR(200)', comment: '拉黑原因', example: '多头借贷风险', nullable: true, updatedAt: '2024-12-20', updateCycle: '实时' },
      { name: 'risk_level', type: 'VARCHAR(16)', comment: '风险等级', example: 'HIGH', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' }
    ]
  }

  return [...(specific[tableId] || [
    { name: 'name', type: 'VARCHAR(255)', comment: '名称', example: '示例名称', nullable: true, updatedAt: '2024-12-20', updateCycle: '每日' },
    { name: 'value', type: 'DECIMAL(18,4)', comment: '数值指标', example: '1234.5678', nullable: true, updatedAt: '2024-12-20', updateCycle: '每日' },
    { name: 'status', type: 'TINYINT', comment: '状态标志位', example: '1', nullable: false, updatedAt: '2024-12-20', updateCycle: '实时' }
  ]), ...commonCols]
}

/**
 * 根据 mock/permissionProfile.js 中的字段级权限规则，为字段附加 permission 标记，
 * 绝密字段抹除示例值/说明，脱敏字段替换为脱敏后的示例值。
 */
export function applyFieldPermissions(tableId, columns) {
  return columns.map((col) => {
    const perm = getFieldPermission(tableId, col.name)
    if (perm.level === 'forbidden') {
      return { ...col, permission: 'forbidden', comment: '（无权限查看字段说明）', example: '******' }
    }
    if (perm.level === 'masked') {
      return { ...col, permission: 'masked', example: perm.maskedExample || '******' }
    }
    return { ...col, permission: 'visible' }
  })
}

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    databases: [],
    dbLoading: false,
    selectedDataSourceId: '',
    tables: [],
    tableLoading: false,
    tableTotal: 0,
    page: 1,
    pageSize: 20,
    searchKeyword: '',
    currentDetail: null,
    selectedDb: ''
  }),

  getters: {
    filteredTables(state) {
      const kw = state.searchKeyword.toLowerCase()
      const data = kw
        ? state.tables.filter(t => t.name.toLowerCase().includes(kw) || (t.description || '').toLowerCase().includes(kw))
        : state.tables
      const start = (state.page - 1) * state.pageSize
      return data.slice(start, start + state.pageSize)
    },

    databasesByDataSource(state) {
      if (!state.selectedDataSourceId) return []
      return DATABASES.filter(db => db.dataSourceId === state.selectedDataSourceId)
    }
  },

  actions: {
    async fetchDatabases() {
      this.dbLoading = true
      await new Promise(r => setTimeout(r, 300))
      this.databases = DATABASES
      this.dbLoading = false
    },

    selectDataSource(dataSourceId) {
      this.selectedDataSourceId = dataSourceId
      this.selectedDb = ''
      this.tables = []
      this.tableTotal = 0
    },

    async fetchTables(db, accessLevel = 1) {
      this.tableLoading = true
      this.selectedDb = db
      this.page = 1
      await new Promise(r => setTimeout(r, 500))
      this.tables = generateTables(db, accessLevel)
      this.tableTotal = this.tables.length
      this.tableLoading = false
    },

    async fetchDetail(id, accessLevel = 1) {
      await new Promise(r => setTimeout(r, 400))
      const all = Object.values(['dw_prod', 'dmart_sales', 'dmart_risk', 'ods_erp', 'ods_crm'])
        .flatMap(db => generateTables(db, accessLevel))

      const item = all.find(t => t.id === id)
      if (!item || !item.hasAccess) {
        this.currentDetail = null
        return
      }

      this.currentDetail = {
        ...item,
        columns: item.assetType === 'table' ? applyFieldPermissions(id, generateColumns(id)) : undefined
      }
    },

    setSearch(kw) {
      this.searchKeyword = kw
      this.page = 1
    }
  }
})
