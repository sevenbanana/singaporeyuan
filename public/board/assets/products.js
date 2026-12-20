/* ============================================================
   产品数据（和讲解内容分开放）
   讲解、配置原则、测算逻辑写成通用内容；具体产品、费率、案例数字只放这里。
   以后换保险公司或每年费率更新，只改这个文件。
   ============================================================ */
window.BOARD_PRODUCTS = {
  insurer: 'AIA Singapore',

  // 住院险（Integrated Shield Plan）参数：账单模拟器用
  ip: {
    name: 'AIA HealthShield Gold Max',
    rider: 'Max VitalHealth Pro',
    asOf: 'AIA 2025 年 10 月产品资料；2026 年 10 月附加险调整',
    deductible: 3500,         // 公立 A 级 / 私立的年度免赔额（主险）
    baseCopay: 0.10,          // 只买主险：共付 10%，不封顶
    riderCopay: 0.05,         // 附加险：共付 5%
    riderCap: 6000,           // 符合合作医生 / 预授权 / 急诊时，5% 部分每年封顶
    riderCoversDeductible: false, // 附加险不报销免赔额
    proRate: 0.70,            // 公立计划去私立医院：费用先按 70% 折算
    limits: { A: 1000000, B: 1000000, P: 1000000 }
  },

  // 意外险
  pa: {
    name: 'AIA Star Protector Plus',
    plans: {
      p2: { label: 'Plan 2', death: 35000, medical: 3000, cash: 50, edu: 17500, cosmetic: 5000, catastrophic: 1000, child5Premium: 239.12 },
      p3: { label: 'Plan 3', death: 100000, medical: 5000, cash: 100, edu: 50000, cosmetic: 15000, catastrophic: 1500, child5Premium: 488.69 }
    },
    asOf: '2026 年 7 月报价'
  },

  // 案例（已脱敏，数字取自给客户做过的方案页）
  cases: {
    child5: {
      who: '5 岁男孩 · 公民',
      date: '2026 年 7 月报价',
      privatePlan: { name: '私立住院险 + 意外险 Plan 3', premium: 1745.19, cash: 1245.19, medisave: 500, note: 'Gold Max A + VitalHealth Pro A + Cancer Care Pro；Star Protector Plus Plan 3' },
      publicPlan: { name: '公立住院险 + 意外险 Plan 2', premium: 722.12, cash: 402.12, medisave: 320, note: 'Gold Max B + VitalHealth Pro B；Star Protector Plus Plan 2' }
    },
    family5: {
      who: '五口之家 · 夫妻 51 / 52 岁 + 孩子 21 / 19 / 13 岁 · 公民 / PR',
      date: '2026 年 11 月',
      choice: '全家已有 MediShield Life，要决定升不升级、升公立还是私立'
    }
  }
};
