import { defineStore } from 'pinia'

/**
 * 数据源清单。ID 与权限审计系统（permission-audit-platform）保持一致的命名规则，
 * 方便后续两个系统接入同一套真实后端时，数据源/账号权限可以直接对齐。
 */
const DATA_SOURCES = [
  { id: 'ds-dw', name: '数据仓库集群', type: 'Hive', host: 'hive.internal:10000', status: 'online', remark: '全域数据仓库，汇聚各业务线明细与汇总数据' },
  { id: 'ds-sales', name: '销售数据集市', type: 'MySQL', host: 'mysql-sales.internal:3306', status: 'online', remark: '销售业务线数据集市' },
  { id: 'ds-risk', name: '风控数据集市', type: 'MySQL', host: 'mysql-risk.internal:3306', status: 'online', remark: '风控业务线数据集市，含高敏感数据' },
  { id: 'ds-erp', name: 'ERP原始库', type: 'PostgreSQL', host: 'pg-erp.internal:5432', status: 'online', remark: 'ERP系统原始同步库' },
  { id: 'ds-crm', name: 'CRM原始库', type: 'MySQL', host: 'mysql-crm.internal:3306', status: 'online', remark: 'CRM系统原始同步库' }
]

export const useDataSourceStore = defineStore('dataSource', {
  state: () => ({
    list: [],
    loading: false
  }),

  actions: {
    async fetchList() {
      this.loading = true
      await new Promise((r) => setTimeout(r, 300))
      this.list = DATA_SOURCES
      this.loading = false
    }
  }
})
