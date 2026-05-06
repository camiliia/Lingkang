import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { api, clearToken, fileToDataUrl, getToken, setToken } from "./lib/api";

const DEMO_ACCOUNT = {
  email: "demo@lingkang.local",
  password: "123456",
};

const DEMO_TOKEN = "lingkang-demo-token";

const DEMO_USER = {
  id: "demo-user",
  email: DEMO_ACCOUNT.email,
  name: "Demo User",
};

const DEMO_PROFILE = {
  id: "demo-profile",
  name: "Demo Patient",
  gender: "unknown",
  age: 35,
};

const NAV_TABS = [
  { id: "home", label: "首页", icon: "home" },
  { id: "trend", label: "趋势", icon: "trend" },
  { id: "scan", label: "灵拍", icon: "scan" },
  { id: "remind", label: "提醒", icon: "bell" },
  { id: "circle", label: "社区", icon: "users" },
];

const HERO_SLIDES = [
  {
    image: "/images/carousel-ward-rounds.png",
    label: "查房与随访",
    title: "一次拍照，病历自动归档",
    desc: "检查单、处方、病程记录和提醒任务都能自动整理到对应页面。",
  },
  {
    image: "/images/carousel-consultation.png",
    label: "门诊问诊",
    title: "门诊资料一屏看懂",
    desc: "医院、科室、医生、药品、指标和复查时间自动整理。",
  },
  {
    image: "/images/carousel-hospital.png",
    label: "医院管理",
    title: "面向持续随访的健康中枢",
    desc: "病历、用药、提醒和社区经验彼此同步更新。",
  },
];

const DEMO_RECORDS = [
  {
    id: "demo-record-1",
    visitDate: "2026-04-28",
    hospital: "市中心医院",
    department: "心内科",
    doctor: "张医生",
    title: "门诊复诊 - 血压与睡眠评估",
    summary: "血压波动较前减轻，建议继续记录晨起血压并保持规律服药。",
    followUpDate: "2026-05-12",
  },
  {
    id: "demo-record-2",
    visitDate: "2026-04-20",
    hospital: "市第二人民医院",
    department: "内分泌科",
    doctor: "李医生",
    title: "糖代谢复查",
    summary: "空腹血糖接近控制目标，建议调整晚餐结构并继续复查。",
    followUpDate: "2026-05-18",
  },
  {
    id: "demo-record-3",
    visitDate: "2026-04-08",
    hospital: "康复医学中心",
    department: "康复科",
    doctor: "王医生",
    title: "术后康复随访",
    summary: "关节活动度有所改善，建议增加步行训练并注意休息。",
    followUpDate: "2026-05-20",
  },
];

const DEMO_MEDICATIONS = [
  {
    id: "demo-med-1",
    title: "缬沙坦片",
    note: "每日一次，早晨服用，监测血压变化。",
    primary: "80mg",
    secondary: "1次/日",
    startDate: "2026-04-28",
  },
  {
    id: "demo-med-2",
    title: "阿托伐他汀钙片",
    note: "晚餐后服用，关注肝功能与饮食搭配。",
    primary: "20mg",
    secondary: "1次/日",
    startDate: "2026-04-20",
  },
  {
    id: "demo-med-3",
    title: "维生素D3",
    note: "睡前口服，帮助骨代谢恢复。",
    primary: "1粒",
    secondary: "1次/日",
    startDate: "2026-04-08",
  },
];

const DEMO_METRICS = [
  {
    id: "metric-1",
    metricType: "血压",
    value: "132/84",
    date: "2026-04-28",
    note: "晨起稳定，波动较前减少。",
  },
  {
    id: "metric-2",
    metricType: "空腹血糖",
    value: "6.1",
    date: "2026-04-29",
    note: "早餐前测量，保持记录。",
  },
  {
    id: "metric-3",
    metricType: "心率",
    value: "76",
    date: "2026-04-30",
    note: "静息状态下平稳。",
  },
  {
    id: "metric-4",
    metricType: "睡眠时长",
    value: "7.2",
    date: "2026-05-01",
    note: "夜间睡眠较完整。",
  },
  {
    id: "metric-5",
    metricType: "餐后血糖",
    value: "8.3",
    date: "2026-05-02",
    note: "午餐后两小时测量。",
  },
  {
    id: "metric-6",
    metricType: "血氧饱和度",
    value: "98",
    date: "2026-05-03",
    note: "指尖测量，读数稳定。",
  },
  {
    id: "metric-7",
    metricType: "体温",
    value: "36.6",
    date: "2026-05-03",
    note: "无发热表现。",
  },
  {
    id: "metric-8",
    metricType: "步数",
    value: "8421",
    date: "2026-05-03",
    note: "傍晚散步后记录。",
  },
  {
    id: "metric-9",
    metricType: "呼吸频率",
    value: "18",
    date: "2026-05-03",
    note: "安静状态下测量。",
  },
];

const METRIC_DEPARTMENT_CATALOG = [
  {
    id: "cardiology",
    name: "心血管内科",
    icon: "blood-pressure",
    note: "血压、心率、血脂与心功能随访",
    groups: [
      {
        id: "pressure",
        name: "血压管理",
        metrics: [
          { key: "blood", name: "血压", unit: "mmHg", keywords: ["血压"], normal: "长期趋势更重要", note: "适合高血压、胸闷和心内科复诊患者。", tone: "primary", icon: "blood-pressure", base: 131, amplitude: 4.6, min: 114, max: 146, decimals: 0, value: "132/84" },
          { key: "pulse-pressure", name: "脉压差", unit: "mmHg", keywords: ["脉压"], normal: "结合年龄判断", note: "用于辅助观察血管弹性和血压结构。", tone: "muted", icon: "pulse", base: 48, amplitude: 3.1, min: 34, max: 66, decimals: 0 },
        ],
      },
      {
        id: "rhythm",
        name: "心率节律",
        metrics: [
          { key: "heart", name: "心率", unit: "次/分", keywords: ["心率", "脉搏"], normal: "静息状态观察", note: "适合和睡眠、运动、服药时间一起看。", tone: "slate", icon: "pulse", base: 74, amplitude: 3.4, min: 60, max: 92, decimals: 0, value: "76" },
          { key: "ecg", name: "心电图结论", unit: "", keywords: ["心电图"], normal: "以医生判读为准", note: "记录复诊时的心电图摘要。", tone: "primary", icon: "heart", base: 1, amplitude: 0.2, min: 0, max: 2, decimals: 0 },
        ],
      },
      {
        id: "lipid",
        name: "血脂随访",
        metrics: [
          { key: "ldl", name: "低密度脂蛋白", unit: "mmol/L", keywords: ["低密度", "LDL"], normal: "按风险分层", note: "心血管风险评估常用指标。", tone: "warn", icon: "trend", base: 2.6, amplitude: 0.28, min: 1.4, max: 4.2, decimals: 1 },
          { key: "tg", name: "甘油三酯", unit: "mmol/L", keywords: ["甘油三酯"], normal: "结合饮食判断", note: "适合复查血脂和饮食干预时查看。", tone: "warn", icon: "trend", base: 1.7, amplitude: 0.22, min: 0.7, max: 3.2, decimals: 1 },
        ],
      },
    ],
  },
  {
    id: "endocrine",
    name: "内分泌科",
    icon: "glucose",
    note: "血糖、糖化血红蛋白与甲状腺",
    groups: [
      {
        id: "glucose",
        name: "血糖控制",
        metrics: [
          { key: "fasting-glucose", name: "空腹血糖", unit: "mmol/L", keywords: ["空腹血糖", "血糖", "糖"], normal: "餐前对照", note: "更适合糖尿病、血糖异常或内分泌复诊患者。", tone: "ok", icon: "glucose", base: 6.1, amplitude: 0.34, min: 4.6, max: 7.8, decimals: 1, value: "6.1" },
          { key: "post-glucose", name: "餐后血糖", unit: "mmol/L", keywords: ["餐后血糖", "餐后", "血糖"], normal: "餐后两小时", note: "只有需要控糖或医生要求时重点记录。", tone: "ok", icon: "glucose", base: 8.1, amplitude: 0.55, min: 5.8, max: 11.2, decimals: 1, value: "8.3" },
          { key: "hba1c", name: "糖化血红蛋白", unit: "%", keywords: ["糖化"], normal: "长期控制", note: "反映近阶段整体控糖情况。", tone: "ok", icon: "glucose", base: 6.6, amplitude: 0.25, min: 4.8, max: 9.2, decimals: 1 },
        ],
      },
      {
        id: "thyroid",
        name: "甲状腺",
        metrics: [
          { key: "tsh", name: "促甲状腺激素", unit: "mIU/L", keywords: ["TSH", "促甲状腺"], normal: "按报告范围", note: "甲状腺复查时关注。", tone: "muted", icon: "trend", base: 2.4, amplitude: 0.42, min: 0.2, max: 6.0, decimals: 2 },
          { key: "ft4", name: "游离甲状腺素", unit: "pmol/L", keywords: ["FT4", "游离甲状腺素"], normal: "按报告范围", note: "需结合 TSH 与症状判断。", tone: "muted", icon: "trend", base: 15.2, amplitude: 0.8, min: 8, max: 25, decimals: 1 },
        ],
      },
    ],
  },
  {
    id: "respiratory",
    name: "呼吸内科",
    icon: "oxygen",
    note: "血氧、呼吸频率与肺功能",
    groups: [
      {
        id: "oxygen",
        name: "氧合状态",
        metrics: [
          { key: "oxygen", name: "血氧饱和度", unit: "%", keywords: ["血氧"], normal: "指尖测量", note: "适合呼吸道疾病、胸闷或术后观察。", tone: "muted", icon: "oxygen", base: 98, amplitude: 0.5, min: 95, max: 100, decimals: 1, value: "98" },
          { key: "breath-rate", name: "呼吸频率", unit: "次/分", keywords: ["呼吸频率", "呼吸"], normal: "安静状态", note: "用于观察呼吸状态变化。", tone: "muted", icon: "breath", base: 18, amplitude: 1.4, min: 12, max: 26, decimals: 0, value: "18" },
        ],
      },
      {
        id: "lung",
        name: "肺功能",
        metrics: [
          { key: "pef", name: "峰流速", unit: "L/min", keywords: ["峰流速", "PEF"], normal: "按个人基线", note: "哮喘或慢阻肺随访时可记录。", tone: "primary", icon: "breath", base: 420, amplitude: 28, min: 240, max: 620, decimals: 0 },
          { key: "fev1", name: "FEV1", unit: "%", keywords: ["FEV1"], normal: "肺功能报告", note: "以医院肺功能报告为准。", tone: "primary", icon: "breath", base: 82, amplitude: 5, min: 45, max: 110, decimals: 0 },
        ],
      },
    ],
  },
  {
    id: "digestive",
    name: "消化内科",
    icon: "records",
    note: "肝功能、胃肠症状与营养状态",
    groups: [
      {
        id: "liver",
        name: "肝功能",
        metrics: [
          { key: "alt", name: "谷丙转氨酶", unit: "U/L", keywords: ["谷丙", "ALT"], normal: "按报告范围", note: "肝功能复查常见指标。", tone: "warn", icon: "trend", base: 32, amplitude: 6, min: 8, max: 80, decimals: 0 },
          { key: "bilirubin", name: "总胆红素", unit: "μmol/L", keywords: ["胆红素"], normal: "按报告范围", note: "需结合肝胆情况判断。", tone: "warn", icon: "trend", base: 14, amplitude: 2.2, min: 4, max: 30, decimals: 1 },
        ],
      },
      {
        id: "digest-symptom",
        name: "胃肠症状",
        metrics: [
          { key: "abdomen-pain", name: "腹痛评分", unit: "分", keywords: ["腹痛"], normal: "0-10 分", note: "用于记录症状变化，不替代诊断。", tone: "slate", icon: "records", base: 3, amplitude: 1.2, min: 0, max: 10, decimals: 0 },
          { key: "stool", name: "排便情况", unit: "次/日", keywords: ["排便"], normal: "结合个体差异", note: "消化随访可记录。", tone: "slate", icon: "records", base: 1, amplitude: 0.5, min: 0, max: 5, decimals: 0 },
        ],
      },
    ],
  },
  {
    id: "nephrology",
    name: "肾内科",
    icon: "records",
    note: "肾功能、电解质与尿检",
    groups: [
      {
        id: "kidney",
        name: "肾功能",
        metrics: [
          { key: "creatinine", name: "肌酐", unit: "μmol/L", keywords: ["肌酐"], normal: "按报告范围", note: "肾功能随访常用指标。", tone: "primary", icon: "trend", base: 72, amplitude: 6.2, min: 38, max: 130, decimals: 0 },
          { key: "egfr", name: "eGFR", unit: "ml/min", keywords: ["eGFR"], normal: "按年龄判断", note: "用于肾功能分期参考。", tone: "primary", icon: "trend", base: 92, amplitude: 5.5, min: 40, max: 130, decimals: 0 },
        ],
      },
      {
        id: "urine",
        name: "尿检",
        metrics: [
          { key: "urine-protein", name: "尿蛋白", unit: "", keywords: ["尿蛋白"], normal: "按报告结果", note: "需要结合尿检报告判断。", tone: "muted", icon: "records", base: 1, amplitude: 0.4, min: 0, max: 3, decimals: 0 },
          { key: "potassium", name: "血钾", unit: "mmol/L", keywords: ["血钾"], normal: "电解质", note: "肾内科及用药调整时常关注。", tone: "warn", icon: "trend", base: 4.2, amplitude: 0.22, min: 3.2, max: 5.8, decimals: 1 },
        ],
      },
    ],
  },
  {
    id: "neurology",
    name: "神经内科",
    icon: "sleep",
    note: "睡眠、头痛、认知与神经症状",
    groups: [
      {
        id: "sleep",
        name: "睡眠状态",
        metrics: [
          { key: "sleep", name: "睡眠时长", unit: "h", keywords: ["睡眠"], normal: "按个人作息", note: "不是所有患者都必须记录，适合睡眠问题或神经内科随访。", tone: "warn", icon: "sleep", base: 7, amplitude: 0.55, min: 5.4, max: 8.8, decimals: 1, value: "7.2" },
          { key: "headache", name: "头痛评分", unit: "分", keywords: ["头痛"], normal: "0-10 分", note: "用于记录头痛发作和缓解趋势。", tone: "slate", icon: "pulse", base: 3.2, amplitude: 1.6, min: 0, max: 10, decimals: 0 },
        ],
      },
    ],
  },
  {
    id: "rehab",
    name: "骨科康复",
    icon: "steps",
    note: "疼痛、活动度和训练恢复",
    groups: [
      {
        id: "training",
        name: "康复训练",
        metrics: [
          { key: "steps", name: "步数", unit: "步", keywords: ["步数"], normal: "逐步增加", note: "适合康复训练和活动能力观察。", tone: "ok", icon: "steps", base: 7800, amplitude: 900, min: 1800, max: 12000, decimals: 0, value: "8421" },
          { key: "pain", name: "疼痛评分", unit: "分", keywords: ["疼痛"], normal: "0-10 分", note: "训练前后对照更有意义。", tone: "warn", icon: "pulse", base: 3.1, amplitude: 1.3, min: 0, max: 10, decimals: 0 },
          { key: "rom", name: "关节活动度", unit: "°", keywords: ["活动度"], normal: "按部位判断", note: "康复复诊时可记录。", tone: "ok", icon: "trend", base: 92, amplitude: 6.4, min: 40, max: 140, decimals: 0 },
        ],
      },
    ],
  },
  {
    id: "general",
    name: "全科体检",
    icon: "heart",
    note: "通用生命体征和基础检查",
    groups: [
      {
        id: "vital",
        name: "生命体征",
        metrics: [
          { key: "temperature", name: "体温", unit: "℃", keywords: ["体温"], normal: "发热筛查", note: "发热、感染或术后观察可记录。", tone: "warn", icon: "temperature", base: 36.6, amplitude: 0.24, min: 35.8, max: 38.5, decimals: 1, value: "36.6" },
          { key: "weight-note", name: "饮食记录", unit: "", keywords: ["饮食"], normal: "按医嘱", note: "用于关联症状和指标变化。", tone: "muted", icon: "records", base: 1, amplitude: 0.2, min: 0, max: 2, decimals: 0 },
        ],
      },
    ],
  },
];

const DEMO_REMINDERS = [
  {
    id: "demo-rem-1",
    title: "复查血压",
    type: "复查",
    dueDate: "2026-05-12",
    note: "带上最近 7 天血压记录。",
    completed: false,
  },
  {
    id: "demo-rem-2",
    title: "补充药物",
    type: "用药",
    dueDate: "2026-05-06",
    note: "检查余量，提前续方。",
    completed: false,
  },
  {
    id: "demo-rem-3",
    title: "门诊随访",
    type: "随访",
    dueDate: "2026-05-18",
    note: "上午 9 点就诊，记得带检查单。",
    completed: false,
  },
  {
    id: "demo-rem-4",
    title: "空腹血糖复测",
    type: "检测",
    dueDate: "2026-05-02",
    note: "已上传复测结果，等待医生复核。",
    completed: true,
  },
];

const DEMO_POSTS = [
  {
    id: "post-1",
    role: "患者",
    author: "晨间记录",
    avatar: "晨",
    topic: "记录",
    title: "我把药盒、血压本和复查单放到一起了，顺手多了。",
    summary: "以前总是找不到病历，现在每天拍完就自动归档，复查当天也不容易漏东西。",
    content:
      "这两周我把药盒、检查单和门诊小票都放进同一个文件夹里。每次拍照上传之后，系统会自动识别医院、时间和药品名称，提醒页也会同步出现下次复查时间。整个过程比手工录入轻松很多。",
    coverType: "text",
    accent: "ice",
    tags: ["病历整理", "复查", "记录"],
    stats: { likes: 136, comments: 24, views: 1320 },
    time: "1 小时前",
    comments: [
      { author: "心内科张医生", role: "医生", text: "这种整理方式很实用，尤其适合长期随访患者。", time: "15 分钟前" },
      { author: "用户小林", role: "患者", text: "我也打算把每次检查都按日期归档。", time: "8 分钟前" },
      { author: "门诊护士", role: "医护", text: "复查前把检查单拍一下，找资料会快很多。", time: "6 分钟前" },
      { author: "家属小周", role: "患者", text: "我家里人看这个页面也能立刻知道该带什么。", time: "3 分钟前" },
      { author: "康复治疗师", role: "康复", text: "记录越清楚，后续调整动作越容易。", time: "2 分钟前" },
    ],
  },
  {
    id: "post-2",
    role: "医生",
    author: "李医生",
    avatar: "李",
    topic: "门诊",
    title: "门诊里最有价值的不是说得多，而是把资料先理顺。",
    summary: "病历、用药和复查时间连接起来之后，患者回家也能持续看懂自己的情况。",
    content:
      "门诊时间很短，最重要的是把上一次的检查结果、当前用药和下次复查安排连成一条线。病历系统如果能在拍照后直接完成分类整理，医生和患者都会省很多重复沟通。",
    coverType: "image",
    image: "/images/community-consultation.png",
    tags: ["门诊", "随访", "病历"],
    stats: { likes: 214, comments: 36, views: 2088 },
    time: "3 小时前",
    comments: [
      { author: "康复护士", role: "医护", text: "资料完整以后，随访提醒也更准确。", time: "1 小时前" },
      { author: "患者阿文", role: "患者", text: "我最怕重复说病史，这种系统很省心。", time: "47 分钟前" },
      { author: "内科住院医", role: "医生", text: "尤其适合慢病管理，后续可以继续补充指标趋势。", time: "19 分钟前" },
      { author: "随访专员", role: "医护", text: "门诊后自动生成摘要，患者回去也更好回忆。", time: "14 分钟前" },
      { author: "用户晴天", role: "患者", text: "我之前总忘记带药盒，现在先拍照再出门。", time: "7 分钟前" },
      { author: "全科门诊", role: "医生", text: "如果后续还能自动补充检验结果，会更完整。", time: "刚刚" },
    ],
  },
  {
    id: "post-3",
    role: "患者",
    author: "控糖日记",
    avatar: "糖",
    topic: "饮食",
    title: "早餐前后测血糖，真的能看出那顿饭有没有吃对。",
    summary: "把早餐、加餐和餐后血糖摆在一起，波动会更直观。",
    content:
      "我把早饭拍下来之后，在社区里看别人的搭配方式，再对照自己的血糖曲线。不是每顿都要很复杂，稳定、清淡、规律更重要。现在用系统记录下来后，趋势图一眼就能看出哪天吃得重了。",
    coverType: "image",
    image: "/images/community-glucose-home.png",
    tags: ["控糖", "早餐", "生活方式"],
    stats: { likes: 182, comments: 29, views: 1644 },
    time: "5 小时前",
    comments: [
      { author: "营养师", role: "医护", text: "先固定主食量，再观察两小时血糖更容易判断。", time: "3 小时前" },
      { author: "用户阿橙", role: "患者", text: "我也是把早餐照片和血糖一起保存。", time: "2 小时前" },
      { author: "糖友小唐", role: "患者", text: "面包和粥对我影响差别特别明显。", time: "1 小时前" },
      { author: "门诊医生", role: "医生", text: "早餐记录越稳定，曲线越容易看懂。", time: "42 分钟前" },
      { author: "家属阿姨", role: "患者", text: "现在做饭也会顺手拍一下，挺方便的。", time: "26 分钟前" },
    ],
  },
  {
    id: "post-4",
    role: "护士",
    author: "夜班护士",
    avatar: "护",
    topic: "用药",
    title: "夜间服药和睡眠记录最好放在同一条提醒里。",
    summary: "提醒和记录联动后，患者更容易坚持，也不容易忘。",
    content:
      "一些复查和用药是围绕作息走的。把夜间服药、睡前测量和第二天的复查提醒放在同一个任务里，患者打开手机就知道下一步该做什么。系统自动关联到提醒页以后，执行起来更顺。",
    coverType: "image",
    image: "/images/community-sleep-reminder.png",
    tags: ["提醒", "睡眠", "用药"],
    stats: { likes: 97, comments: 18, views: 892 },
    time: "昨天",
    comments: [
      { author: "患者小许", role: "患者", text: "我现在都会把晚上那次药和闹钟绑在一起。", time: "7 小时前" },
      { author: "全科医生", role: "医生", text: "提醒越简单，执行率通常越高。", time: "4 小时前" },
      { author: "夜间值班护士", role: "医护", text: "睡前提醒最好只保留一条主任务。", time: "3 小时前" },
      { author: "用户小白", role: "患者", text: "我把提醒设成固定文案以后就没漏过。", time: "2 小时前" },
      { author: "门诊随访", role: "医生", text: "这种组合提醒很适合做成模板。", time: "1 小时前" },
    ],
  },
  {
    id: "post-5",
    role: "康复",
    author: "康复训练",
    avatar: "康",
    topic: "康复",
    title: "每天 15 分钟步行，身体反馈会比想象里更明显。",
    summary: "运动、心率、睡眠和情绪都能看出变化。",
    content:
      "康复期不用追求很高强度，先把步行、拉伸和基础动作坚持下来。配合趋势图查看心率和睡眠，很多患者会更有持续训练的信心。",
    coverType: "image",
    image: "/images/community-walk-health.png",
    tags: ["康复", "运动", "心率"],
    stats: { likes: 165, comments: 21, views: 1210 },
    time: "昨天",
    comments: [
      { author: "康复患者", role: "患者", text: "我从 10 分钟开始，现在能走到 20 分钟了。", time: "12 小时前" },
      { author: "康复师", role: "康复", text: "步行要先稳，再慢慢加时长。", time: "10 小时前" },
      { author: "病友阿晨", role: "患者", text: "我会把步数和心率一起看，感觉更直观。", time: "8 小时前" },
      { author: "医生助理", role: "医护", text: "训练后记一下疲劳感，复查时很有用。", time: "6 小时前" },
      { author: "家属小陆", role: "患者", text: "每天饭后走一走，家里人也更安心。", time: "4 小时前" },
    ],
  },
  {
    id: "post-6",
    role: "患者",
    author: "家属陪诊",
    avatar: "家",
    topic: "记录",
    title: "带家属一起看复查时间，少漏一次就少担心一次。",
    summary: "复查、药物和检查清单一起看，家里人也能跟上节奏。",
    content:
      "家属最怕的是信息分散。把病历摘要、药物列表和下次复查时间整合到一个界面之后，陪诊的人也能快速知道要带什么、什么时候到医院。",
    coverType: "text",
    accent: "paper",
    tags: ["家属", "陪诊", "复查"],
    stats: { likes: 123, comments: 26, views: 1016 },
    time: "2 天前",
    comments: [
      { author: "陪诊家属", role: "患者", text: "我最需要这种一页看懂的视图。", time: "1 天前" },
      { author: "门诊护士", role: "医护", text: "复查单和提醒放一起，效率会高很多。", time: "22 小时前" },
      { author: "患者小黎", role: "患者", text: "家属能直接看懂日期和药名，确实省事。", time: "20 小时前" },
      { author: "内科医生", role: "医生", text: "陪诊时最怕遗漏，这种排版更稳妥。", time: "18 小时前" },
      { author: "妈妈陪诊", role: "患者", text: "我已经把下次复查时间记进手机日历了。", time: "12 小时前" },
    ],
  },
  {
    id: "post-7",
    role: "患者",
    author: "步数管理",
    avatar: "步",
    topic: "康复",
    title: "吃饭和走路都记录下来，恢复节奏就会更清楚。",
    summary: "连续 7 天记录后，晚餐量、步数和睡眠能明显对上。",
    content:
      "我现在会把晚餐拍一下，再补充当天步数和睡眠。不是为了严格打分，而是为了知道哪些天更容易吃重、哪些时候散步真的帮得上忙。看趋势图很直观。",
    coverType: "image",
    image: "/images/community-meal-planning.png",
    tags: ["康复", "饮食", "趋势"],
    stats: { likes: 143, comments: 19, views: 1135 },
    time: "2 天前",
    comments: [
      { author: "营养师", role: "医护", text: "把饮食、步数和睡眠放在一起看，更容易找到触发点。", time: "1 天前" },
      { author: "康复患者", role: "患者", text: "我发现饭后走 20 分钟，比单看步数更有用。", time: "22 小时前" },
      { author: "医生助理", role: "医护", text: "连续七天看下来，规律会非常清楚。", time: "18 小时前" },
      { author: "用户小江", role: "患者", text: "晚上少吃一点，第二天状态确实会轻一些。", time: "15 小时前" },
      { author: "社区用户", role: "患者", text: "这种简单记录我能坚持下来。", time: "11 小时前" },
      { author: "康复师", role: "康复", text: "恢复期更适合看趋势，不需要一条数据就下结论。", time: "9 小时前" },
    ],
  },
  {
    id: "post-8",
    role: "医生",
    author: "心内科随访",
    avatar: "心",
    topic: "检查",
    title: "血压不是看一次，而是看连续几天的走势。",
    summary: "连续监测能帮助判断干预是不是有效。",
    content:
      "单次血压不一定能说明问题，尤其是情绪、作息和服药时间都会影响数值。系统里如果能把连续几天的血压曲线和复查时间放在一起，医生判断起来会更完整。",
    coverType: "image",
    image: "/images/community-blood-pressure.png",
    tags: ["血压", "随访", "趋势"],
    stats: { likes: 201, comments: 30, views: 1760 },
    time: "3 天前",
    comments: [
      { author: "患者小余", role: "患者", text: "我现在每天固定早上测一次，曲线更好看懂。", time: "2 天前" },
      { author: "医学生", role: "医生", text: "连续数据比单点更有临床意义。", time: "1 天前" },
      { author: "门诊护士", role: "医护", text: "早晚固定时间测，记录价值会更高。", time: "23 小时前" },
      { author: "用户老孙", role: "患者", text: "我会把当天心情也顺手记一下。", time: "20 小时前" },
      { author: "心内科住院医", role: "医生", text: "如果能看到服药时间，判断会更完整。", time: "17 小时前" },
    ],
  },
];

const EXTRA_COMMUNITY_POSTS = [
  {
    id: "post-9",
    role: "患者",
    author: "病历抽屉",
    avatar: "历",
    topic: "记录",
    title: "2026 年开始，我把每张检查单都先拍一张再收起来。",
    summary: "手机里有一份清晰记录，线下原件就不容易翻乱。",
    content:
      "以前复查前总要翻抽屉，现在会先用手机拍下检查单、发票和门诊小结。系统把时间、医院、科室先提出来，我再核对一遍，后面找病历快很多。封面就是家里随手拍的资料夹，不需要很正式，但信息要清楚。",
    coverType: "image",
    image: "/images/community-home-records.png",
    tags: ["病历整理", "家庭记录", "复查"],
    stats: { likes: 176, comments: 32, views: 1488, saves: 41 },
    time: "2 小时前",
    comments: [
      { author: "随访护士", role: "医护", text: "原件保存好，电子记录方便日常查看，两边结合最稳。", time: "35 分钟前" },
      { author: "用户小夏", role: "患者", text: "我也是先拍照，复查当天不用临时找。", time: "22 分钟前" },
      { author: "门诊医生", role: "医生", text: "日期和医院先整理出来，问诊效率会高很多。", time: "10 分钟前" },
    ],
  },
  {
    id: "post-10",
    role: "医生",
    author: "全科门诊",
    avatar: "全",
    topic: "门诊",
    title: "普通门诊复查前，把最近三件事说清楚就够了。",
    summary: "症状变化、正在吃的药、最近一次检查结果，是最需要提前准备的内容。",
    content:
      "很多患者来门诊时会紧张，反而忘记重点。建议提前把最近的症状变化、药品名称和检查结果整理成一段短摘要。系统如果能把拍照识别结果直接写到病历和用药里，门诊沟通会更集中。",
    coverType: "image",
    image: "/images/carousel-consultation.png",
    tags: ["门诊", "复查", "资料准备"],
    stats: { likes: 238, comments: 44, views: 2306, saves: 87 },
    time: "4 小时前",
    comments: [
      { author: "患者阿南", role: "患者", text: "我每次都会忘记药名，提前拍药盒真的有用。", time: "2 小时前" },
      { author: "护士小顾", role: "医护", text: "最好再带上最近一次检验报告，医生判断更快。", time: "1 小时前" },
      { author: "心内科医生", role: "医生", text: "三件事准备好，复诊质量会提升很多。", time: "28 分钟前" },
    ],
  },
  {
    id: "post-11",
    role: "营养师",
    author: "清淡餐盘",
    avatar: "餐",
    topic: "饮食",
    title: "术后恢复期的午餐不用复杂，关键是稳定和好消化。",
    summary: "一份主食、一份优质蛋白、两份蔬菜，比追求花样更重要。",
    content:
      "恢复期的饮食记录可以拍得很日常，不需要摆盘。更有价值的是连续记录几天，看饱腹感、血糖和睡眠有没有变化。系统里把饮食照片和指标趋势放一起，能帮助患者找到适合自己的节奏。",
    coverType: "text",
    accent: "paper",
    coverText: "术后午餐\n清淡稳定",
    tags: ["饮食", "恢复期", "指标观察"],
    stats: { likes: 191, comments: 27, views: 1690, saves: 62 },
    time: "6 小时前",
    comments: [
      { author: "患者小禾", role: "患者", text: "我发现清淡一点，下午精神会好很多。", time: "3 小时前" },
      { author: "内分泌医生", role: "医生", text: "饮食记录和餐后指标一起看，参考价值更高。", time: "1 小时前" },
      { author: "家属阿敏", role: "患者", text: "这种搭配家里做起来也不麻烦。", time: "40 分钟前" },
    ],
  },
  {
    id: "post-12",
    role: "护士",
    author: "提醒模板",
    avatar: "醒",
    topic: "记录",
    title: "一分钟看懂：复查提醒怎么写才不容易漏东西。",
    summary: "把时间、地点、要带的资料写到同一条提醒里。",
    content:
      "提醒不是越多越好，而是要足够明确。复查前建议写清楚医院、科室、时间和要带的资料。识别病历时如果发现下次复查日期，就应该自动生成提醒，用户只需要确认一下。",
    coverType: "video",
    image: "/images/community-reminder.png",
    videoDuration: "00:42",
    tags: ["提醒", "复查", "视频"],
    stats: { likes: 168, comments: 23, views: 1422, saves: 58 },
    time: "昨天",
    comments: [
      { author: "用户小许", role: "患者", text: "视频里的模板很适合直接照着写。", time: "12 小时前" },
      { author: "门诊护士", role: "医护", text: "把资料清单写进去，现场少跑很多趟。", time: "9 小时前" },
      { author: "家属小梁", role: "患者", text: "我给老人设置提醒时会加上交通时间。", time: "7 小时前" },
    ],
  },
  {
    id: "post-13",
    role: "患者",
    author: "餐后两小时",
    avatar: "糖",
    topic: "饮食",
    title: "同样是早餐，换一种主食后曲线真的不一样。",
    summary: "连续记录几天比只看一次血糖更有参考价值。",
    content:
      "我最近把早餐照片和餐后两小时血糖都记录下来。米粥、面包、杂粮饭对我的影响差别挺明显。不是说某一种一定不能吃，而是要看自己的曲线反应。社区里看到别人分享，也能给自己一些参考。",
    coverType: "image",
    image: "/images/community-glucose.png",
    tags: ["控糖", "早餐", "餐后指标"],
    stats: { likes: 221, comments: 38, views: 2020, saves: 76 },
    time: "昨天",
    comments: [
      { author: "营养师", role: "医护", text: "主食量和进餐时间尽量固定，曲线才更容易比较。", time: "11 小时前" },
      { author: "糖友阿峰", role: "患者", text: "我也是粥影响最明显，现在会少量吃。", time: "8 小时前" },
      { author: "内分泌门诊", role: "医生", text: "连续数据能帮助判断饮食调整是否有效。", time: "6 小时前" },
    ],
  },
  {
    id: "post-14",
    role: "医生",
    author: "内分泌随访",
    avatar: "糖",
    topic: "饮食",
    title: "控糖记录别只写数值，也要写当时吃了什么。",
    summary: "数值加场景，医生更容易判断原因。",
    content:
      "单独看一个血糖值，很难判断是饮食、运动、药物还是睡眠影响。建议在记录里补一句当天的进食和活动情况。系统如果能把图片、文字和指标放在一起，复诊时会更容易回顾。",
    coverType: "text",
    accent: "ice",
    coverText: "数值 + 场景\n才看得懂波动",
    tags: ["控糖", "随访", "记录"],
    stats: { likes: 174, comments: 26, views: 1355, saves: 69 },
    time: "2 天前",
    comments: [
      { author: "患者小芮", role: "患者", text: "我以前只记数字，现在会顺手补一句吃了什么。", time: "1 天前" },
      { author: "营养师", role: "医护", text: "这个习惯非常实用，尤其是餐后波动明显的人。", time: "22 小时前" },
      { author: "用户阿青", role: "患者", text: "文字封面这个提醒很直接。", time: "18 小时前" },
    ],
  },
  {
    id: "post-15",
    role: "药师",
    author: "用药核对",
    avatar: "药",
    topic: "用药",
    title: "药盒正面和处方一起拍，后面核对剂量会轻松很多。",
    summary: "药名、规格、频次最好放在同一次记录里。",
    content:
      "很多药名长得很像，拍照时建议把药盒正面、处方用法和医生备注放在同一次上传里。识别出来后进入用药列表，复查时就能快速核对有没有漏服、换药或重复用药。",
    coverType: "text",
    accent: "soft",
    coverText: "药盒 + 处方\n一起核对",
    tags: ["用药", "药盒", "处方"],
    stats: { likes: 156, comments: 31, views: 1286, saves: 53 },
    time: "2 天前",
    comments: [
      { author: "患者老周", role: "患者", text: "我家里药太多，这种记录方式确实能减少混乱。", time: "1 天前" },
      { author: "门诊药师", role: "医护", text: "规格和频次一定要一起核对。", time: "20 小时前" },
      { author: "家属小柯", role: "患者", text: "我会把停药时间也写到备注里。", time: "15 小时前" },
    ],
  },
  {
    id: "post-16",
    role: "患者",
    author: "药盒清单",
    avatar: "药",
    topic: "用药",
    title: "把早晚药分开拍，提醒页会更好用。",
    summary: "同一天的药物如果分时间段记录，执行起来更清楚。",
    content:
      "我把早上吃的药和晚上吃的药分开拍，标题也写得比较直白。这样提醒页里看起来更清楚，不会把晚上的药误以为早上要吃。药物变化后，再更新一次列表就行。",
    coverType: "text",
    accent: "soft",
    coverText: "早 / 晚\n分开记录",
    tags: ["用药", "提醒", "药物管理"],
    stats: { likes: 132, comments: 22, views: 980, saves: 47 },
    time: "3 天前",
    comments: [
      { author: "护士小林", role: "医护", text: "分时段记录对老年患者很友好。", time: "2 天前" },
      { author: "用户小北", role: "患者", text: "我也会用早晚两个药盒。", time: "1 天前" },
      { author: "全科医生", role: "医生", text: "如果能同步到提醒，执行率会更高。", time: "19 小时前" },
    ],
  },
  {
    id: "post-17",
    role: "医生",
    author: "影像复诊",
    avatar: "影",
    topic: "检查",
    title: "CT 或影像报告上传后，先看结论，也别忽略复查建议。",
    summary: "报告结论、对比变化、复查时间都应该按项目保存。",
    content:
      "影像报告里常见的关键点包括检查部位、报告结论、是否建议复查、下一步处理建议。患者上传报告后，如果系统只保存整段文字，后续很难联动提醒。更合理的做法是识别复查日期并同步到提醒页。",
    coverType: "image",
    image: "/images/community-cardiology.png",
    tags: ["影像", "CT", "复查建议"],
    stats: { likes: 187, comments: 33, views: 1642, saves: 71 },
    time: "3 天前",
    comments: [
      { author: "患者阿敏", role: "患者", text: "报告里复查时间我经常看漏。", time: "2 天前" },
      { author: "放射科医生", role: "医生", text: "对比变化和结论都要一起看。", time: "1 天前" },
      { author: "陪诊家属", role: "患者", text: "自动生成提醒对家属很重要。", time: "16 小时前" },
    ],
  },
  {
    id: "post-18",
    role: "患者",
    author: "报告截图",
    avatar: "片",
    topic: "检查",
    title: "报告单拍得不完美也没关系，但关键文字要完整。",
    summary: "手机随手拍的报告，保持边缘完整和文字清楚就够用。",
    content:
      "我上传过几张不太正式的报告照片，后来发现最重要的是不要切掉结论和日期。照片不需要特别像宣传图，像普通手机拍的也没问题，只要能识别到医院、检查项目和结果。",
    coverType: "text",
    accent: "paper",
    coverText: "结论 / 日期 / 医院\n别切掉",
    tags: ["影像", "报告单", "拍照"],
    stats: { likes: 118, comments: 20, views: 910, saves: 35 },
    time: "4 天前",
    comments: [
      { author: "门诊护士", role: "医护", text: "边缘完整比拍得漂亮更重要。", time: "3 天前" },
      { author: "用户阿诚", role: "患者", text: "我之前就把日期拍漏了。", time: "2 天前" },
      { author: "影像医生", role: "医生", text: "报告结论区域一定要清晰。", time: "1 天前" },
    ],
  },
  {
    id: "post-19",
    role: "家属",
    author: "陪诊清单",
    avatar: "陪",
    topic: "记录",
    title: "陪老人复查时，我会提前把病历、药盒和身份证放同一个袋子。",
    summary: "家属能看到提醒和病历摘要，陪诊当天就不会慌。",
    content:
      "陪诊最怕临时找东西。现在我会提前一天看提醒页，把要带的资料列出来。病历系统里能看到最近一次诊断、用药和复查安排，对家属来说非常实用。",
    coverType: "image",
    image: "/images/community-family-followup.png",
    tags: ["陪诊", "家属", "复查"],
    stats: { likes: 164, comments: 29, views: 1260, saves: 52 },
    time: "4 天前",
    comments: [
      { author: "患者家属", role: "患者", text: "我也会提前一天把袋子准备好。", time: "3 天前" },
      { author: "门诊护士", role: "医护", text: "陪诊前把药盒带上，医生核对会方便很多。", time: "2 天前" },
      { author: "社区用户", role: "患者", text: "提醒页如果能共享给家属就更好了。", time: "1 天前" },
    ],
  },
  {
    id: "post-20",
    role: "患者",
    author: "抽血复查",
    avatar: "检",
    topic: "检查",
    title: "抽血报告别只看箭头，最好连医生建议一起保存。",
    summary: "异常指标、参考范围和处理建议都需要放在同一次记录里。",
    content:
      "报告里的上升下降箭头很显眼，但真正有用的是结合症状和医生建议。上传报告后，我会确认系统有没有识别指标名称、数值和检查日期，后面看趋势才不会断。",
    coverType: "image",
    image: "/images/carousel-hospital.png",
    tags: ["检查", "指标", "趋势"],
    stats: { likes: 149, comments: 24, views: 1198, saves: 46 },
    time: "5 天前",
    comments: [
      { author: "检验科医生", role: "医生", text: "参考范围和检测单位也要一起保留。", time: "4 天前" },
      { author: "患者小丁", role: "患者", text: "我之前只看箭头，后来才知道要看趋势。", time: "3 天前" },
      { author: "随访护士", role: "医护", text: "连续几次报告放一起更容易判断。", time: "2 天前" },
    ],
  },
  {
    id: "post-21",
    role: "医生",
    author: "检验随访",
    avatar: "检",
    topic: "检查",
    title: "复查指标变好了，也要确认是否达到医生设定的目标。",
    summary: "趋势改善不等于可以自行停药，建议带着记录复诊。",
    content:
      "很多指标看起来在改善，但是否达到目标还要结合诊断、年龄、合并症和用药情况。系统记录连续指标后，医生可以更快判断是否需要调整方案。患者不要只凭一次结果自行改药。",
    coverType: "text",
    accent: "ice",
    coverText: "趋势变好\n也要复诊确认",
    tags: ["检查", "指标", "复查"],
    stats: { likes: 205, comments: 35, views: 1884, saves: 92 },
    time: "5 天前",
    comments: [
      { author: "患者阿明", role: "患者", text: "这个提醒很必要，我以前差点自己停药。", time: "4 天前" },
      { author: "药师", role: "医护", text: "调整药物一定要和医生确认。", time: "3 天前" },
      { author: "心内科医生", role: "医生", text: "趋势只是依据之一，还要看整体风险。", time: "2 天前" },
    ],
  },
  {
    id: "post-22",
    role: "康复",
    author: "居家康复",
    avatar: "康",
    topic: "康复",
    title: "居家康复动作可以拍短视频，复诊时更好说明问题。",
    summary: "疼痛点、活动范围和动作完成度，比单纯口述更直观。",
    content:
      "康复训练不是只看做没做，还要看动作是否标准。患者可以录一段很短的视频，复诊时给医生或康复师看。系统支持视频类帖子后，也适合社区里分享安全的日常训练经验。",
    coverType: "video",
    image: "/images/community-rehab-home.png",
    videoDuration: "00:58",
    tags: ["康复", "视频", "训练"],
    stats: { likes: 186, comments: 28, views: 1526, saves: 64 },
    time: "6 天前",
    comments: [
      { author: "康复师", role: "康复", text: "短视频能看到动作代偿，比文字更直观。", time: "5 天前" },
      { author: "患者小苏", role: "患者", text: "我会记录疼痛最明显的动作。", time: "4 天前" },
      { author: "骨科医生", role: "医生", text: "视频只需要清楚，不需要拍得很正式。", time: "3 天前" },
    ],
  },
  {
    id: "post-23",
    role: "患者",
    author: "晨起血压",
    avatar: "压",
    topic: "检查",
    title: "我把晨起血压和昨晚睡眠放一起看，波动原因更清楚。",
    summary: "血压记录加上作息备注，医生更容易判断。",
    content:
      "同样是早上测血压，如果前一天睡得很差，结果可能会偏高。我现在会在记录里加一句睡眠情况，趋势图看起来更有解释。复查时医生也会问这些细节。",
    coverType: "text",
    accent: "ice",
    coverText: "晨起血压\n看睡眠备注",
    tags: ["血压", "睡眠", "趋势"],
    stats: { likes: 172, comments: 25, views: 1390, saves: 55 },
    time: "6 天前",
    comments: [
      { author: "心内科护士", role: "医护", text: "作息备注很有价值，尤其是波动明显时。", time: "5 天前" },
      { author: "用户老韩", role: "患者", text: "我发现睡不好那天确实容易偏高。", time: "4 天前" },
      { author: "全科医生", role: "医生", text: "记录时尽量固定时间和姿势。", time: "3 天前" },
    ],
  },
  {
    id: "post-24",
    role: "患者",
    author: "周药盒",
    avatar: "药",
    topic: "用药",
    title: "把一周药盒放在餐桌边，早晚真的不容易忘。",
    summary: "药盒、备注和温水放一起，家里人也能看懂当天安排。",
    content:
      "我以前经常分不清早晚药，现在会把一周药盒、医生备注和温水放在固定位置。拍照上传以后，用药页会更清楚，提醒页也能按时间补上。照片不用拍得很正式，像平时随手记录就很好。",
    coverType: "image",
    image: "/images/community-daily-pillbox.png",
    tags: ["用药", "药盒", "日常记录"],
    stats: { likes: 142, comments: 18, views: 1046, saves: 39 },
    time: "刚刚",
    comments: [
      { author: "门诊药师", role: "医护", text: "药盒和备注一起拍，后续核对剂量会方便很多。", time: "8 分钟前" },
      { author: "用户小石", role: "患者", text: "固定放餐桌这个办法我也在用。", time: "5 分钟前" },
      { author: "家属阿宁", role: "患者", text: "老人看药盒比看长文字更直接。", time: "2 分钟前" },
    ],
  },
  {
    id: "post-25",
    role: "患者",
    author: "候诊小记",
    avatar: "诊",
    topic: "门诊",
    title: "等叫号的时候，我会先把要问医生的三件事写下来。",
    summary: "症状变化、正在吃的药、最近一次检查结果，提前整理就不慌。",
    content:
      "门诊候诊时间其实很适合整理资料。我会把最近的症状变化、药物清单和检查单拍一下，再写三条要问医生的问题。这样进诊室后不会遗漏重点，医生也能更快看懂情况。",
    coverType: "image",
    image: "/images/community-daily-waiting.png",
    tags: ["门诊", "候诊", "复查准备"],
    stats: { likes: 186, comments: 27, views: 1398, saves: 58 },
    time: "22 分钟前",
    comments: [
      { author: "全科医生", role: "医生", text: "提前列问题很实用，门诊沟通会更集中。", time: "12 分钟前" },
      { author: "患者阿秋", role: "患者", text: "我每次候诊也会先翻一下提醒页。", time: "7 分钟前" },
      { author: "门诊护士", role: "医护", text: "检查单和药盒照片提前准备好，叫号后不会手忙脚乱。", time: "3 分钟前" },
    ],
  },
  {
    id: "post-26",
    role: "患者",
    author: "客厅血压",
    avatar: "压",
    topic: "检查",
    title: "客厅里固定一个测血压的位置，数据会稳定很多。",
    summary: "同一时间、同一姿势、同一位置，连续记录更有参考价值。",
    content:
      "我发现血压想看趋势，就尽量固定测量方式。现在每天早上坐在客厅同一个位置测，再把数值和备注写进系统。连续几天后，波动原因比单看一次更容易判断。",
    coverType: "image",
    image: "/images/community-daily-bp-monitor.png",
    tags: ["血压", "居家测量", "趋势"],
    stats: { likes: 159, comments: 21, views: 1168, saves: 46 },
    time: "41 分钟前",
    comments: [
      { author: "心内科护士", role: "医护", text: "固定姿势和时间非常重要，记录质量会高很多。", time: "25 分钟前" },
      { author: "用户老许", role: "患者", text: "我现在也不边走边测了，确实稳定些。", time: "16 分钟前" },
      { author: "全科医生", role: "医生", text: "如果能加上睡眠和服药时间，判断会更完整。", time: "9 分钟前" },
    ],
  },
  {
    id: "post-27",
    role: "患者",
    author: "清淡午餐",
    avatar: "餐",
    topic: "饮食",
    title: "恢复期午餐不用拍得好看，清淡和规律更重要。",
    summary: "米饭、蒸蛋、青菜和水果，连续记录几天就能看出身体反馈。",
    content:
      "这几天午餐都吃得比较简单，拍照主要是为了和下午状态、睡眠、血糖一起对照。不是每顿都要像食谱，能坚持记录才有价值。社区里看到别人的日常餐，也能给自己一点参考。",
    coverType: "image",
    image: "/images/community-daily-light-meal.png",
    tags: ["饮食", "恢复期", "餐后记录"],
    stats: { likes: 203, comments: 34, views: 1712, saves: 82 },
    time: "1 小时前",
    comments: [
      { author: "营养师", role: "医护", text: "恢复期饮食重点是稳定、好消化和足够蛋白。", time: "45 分钟前" },
      { author: "患者小禾", role: "患者", text: "这种家常饭看起来更容易照着做。", time: "31 分钟前" },
      { author: "内分泌医生", role: "医生", text: "餐后状态和血糖一起记录，参考意义更大。", time: "18 分钟前" },
    ],
  },
  {
    id: "post-28",
    role: "医生",
    author: "门诊复诊",
    avatar: "诊",
    topic: "门诊",
    title: "复诊时最省时间的做法：先让医生看到最近一次变化。",
    summary: "把最近报告、用药调整和不舒服的地方放在前面。",
    content:
      "患者准备资料时不用把所有内容都讲一遍，可以先把最近一次检查、药物有没有变化、症状有没有加重放在前面。系统自动整理出摘要后，复诊沟通会更清楚。",
    coverType: "text",
    accent: "ice",
    coverText: "复诊先说\n最近变化",
    tags: ["门诊", "复诊", "摘要"],
    stats: { likes: 176, comments: 20, views: 1216, saves: 61 },
    time: "1 小时前",
    comments: [
      { author: "患者阿文", role: "患者", text: "我每次都怕说不到重点，这个方法好记。", time: "50 分钟前" },
      { author: "随访护士", role: "医护", text: "摘要越短越清楚，医生越容易快速判断。", time: "29 分钟前" },
      { author: "用户晴天", role: "患者", text: "下次我就按这个顺序准备。", time: "12 分钟前" },
    ],
  },
  {
    id: "post-29",
    role: "家属",
    author: "冰箱便签",
    avatar: "家",
    topic: "记录",
    title: "我把复查日期贴在冰箱上，也同步到手机提醒。",
    summary: "纸质便签给家里人看，手机提醒防止自己忘。",
    content:
      "家里老人不一定每天看手机，所以我会把复查日期写在冰箱便签上，同时在提醒页里创建任务。这样家属和患者都能看到同一件事，不会只有一个人记得。",
    coverType: "text",
    accent: "paper",
    coverText: "冰箱便签 + 手机提醒\n双保险",
    tags: ["家属", "提醒", "复查"],
    stats: { likes: 128, comments: 17, views: 884, saves: 33 },
    time: "2 小时前",
    comments: [
      { author: "陪诊家属", role: "患者", text: "这个办法很适合家里老人。", time: "1 小时前" },
      { author: "门诊护士", role: "医护", text: "纸质和手机一起用，确实更稳妥。", time: "42 分钟前" },
      { author: "患者小林", role: "患者", text: "我会把要带的检查单也写在便签上。", time: "26 分钟前" },
    ],
  },
  {
    id: "post-30",
    role: "药师",
    author: "药袋核对",
    avatar: "药",
    topic: "用药",
    title: "拿到新药别急着收起来，先拍药袋和用法。",
    summary: "药名、剂量、次数和开始日期最好一次记录完整。",
    content:
      "药物管理最容易出错的是规格和次数。建议拿到新药后先拍药袋、药盒和处方备注，确认识别结果再保存到用药列表。下次复诊时，医生也能快速看到当前方案。",
    coverType: "text",
    accent: "soft",
    coverText: "新药到手\n先拍用法",
    tags: ["用药", "药袋", "核对"],
    stats: { likes: 151, comments: 24, views: 1092, saves: 57 },
    time: "2 小时前",
    comments: [
      { author: "患者老周", role: "患者", text: "我以前总把一天几次记混。", time: "1 小时前" },
      { author: "门诊药师", role: "医护", text: "规格和频次必须一起核对，不能只看药名。", time: "48 分钟前" },
      { author: "家属小郑", role: "患者", text: "保存到用药列表后确实好查。", time: "20 分钟前" },
    ],
  },
  {
    id: "post-31",
    role: "康复",
    author: "饭后散步",
    avatar: "走",
    topic: "康复",
    title: "饭后散步不用追求步数，先看身体有没有舒服一点。",
    summary: "恢复期更适合看连续状态，而不是一天的数据。",
    content:
      "很多人一开始会盯着步数，但恢复期更建议先看疲劳感、心率和睡眠有没有变化。每天饭后走一小段，再结合趋势图观察，身体反馈会更真实。",
    coverType: "image",
    image: "/images/community-walk-health.png",
    tags: ["康复", "散步", "趋势"],
    stats: { likes: 169, comments: 22, views: 1254, saves: 49 },
    time: "3 小时前",
    comments: [
      { author: "康复师", role: "康复", text: "先建立习惯，再慢慢增加时间。", time: "2 小时前" },
      { author: "患者阿晨", role: "患者", text: "我现在饭后走十分钟就很够了。", time: "1 小时前" },
      { author: "医生助理", role: "医护", text: "如果有胸闷或明显不适，要及时停止并咨询医生。", time: "36 分钟前" },
    ],
  },
];

const REMINDER_TEMPLATES = [
  { title: "复查提醒", type: "复查", note: "带上最近一次检查单。" },
  { title: "服药提醒", type: "用药", note: "按时服药并记录反应。" },
  { title: "回访提醒", type: "随访", note: "和医生确认恢复情况。" },
  { title: "检测提醒", type: "检测", note: "补测血压或血糖。" },
];

const COMMUNITY_TOPICS = ["推荐", "记录", "门诊", "饮食", "用药", "检查", "康复"];

const CHART_COLORS = ["#18527f", "#2d7db6", "#20856f", "#b6843b", "#7b5f9e", "#b65d4a"];

const emptyProfile = {
  id: "",
  name: "未选择档案",
  gender: "",
  birthDate: "",
  conditions: "",
  allergies: "",
};

const resourceMeta = {
  meds: {
    title: "用药管理",
    subtitle: "识别到的药品、剂量和频次会同步到这里。",
    empty: "暂无用药记录",
  },
  reminders: {
    title: "提醒管理",
    subtitle: "复查时间、服药安排和随访任务会自动出现。",
    empty: "暂无提醒任务",
  },
};

function normalizeList(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

function normalizeReminderItem(item = {}) {
  return {
    ...item,
    profileId: item.profileId || item.profile_id || item.profile || "",
    title: item.title || item.name || "未命名提醒",
    type: item.type || "复查",
    dueDate: item.dueDate || item.due_date || item.date || "",
    note: item.note || item.description || "",
    completed: Boolean(item.completed),
  };
}

function openPicker(inputRef) {
  const input = inputRef.current;
  if (!input) return false;

  try {
    input.value = "";
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.click();
    }
    return true;
  } catch {
    try {
      input.click();
      return true;
    } catch {
      return false;
    }
  }
}

function stopMediaStream(stream) {
  stream?.getTracks?.().forEach((track) => track.stop());
}

function todayText() {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).format(new Date());
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function buildRecordTitle(record) {
  return record?.title || [record?.hospital, record?.department].filter(Boolean).join(" · ") || "未命名病历";
}

function metricName(metric) {
  return metric?.metricType || metric?.name || metric?.title || metric?.item || "健康指标";
}

function metricNumber(metric) {
  const raw =
    metric?.value ??
    metric?.metricValue ??
    metric?.result ??
    metric?.primary ??
    metric?.numericValue ??
    "";
  const match = String(raw).match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function metricUnit(metric) {
  const raw = String(metric?.value ?? metric?.result ?? metric?.primary ?? "");
  if (raw.includes("/")) return "";
  if (raw.includes("mmHg")) return "mmHg";
  if (raw.includes("mg")) return "mg";
  if (raw.includes("%")) return "%";
  if (metric?.metricType?.includes("体温")) return "℃";
  if (metric?.metricType?.includes("血氧")) return "%";
  if (metric?.metricType?.includes("睡眠")) return "h";
  if (metric?.metricType?.includes("步数")) return "步";
  if (metric?.metricType?.includes("呼吸")) return "次/分";
  if (raw.includes("次")) return "";
  if (raw.includes("kg")) return "kg";
  if (raw.includes("h")) return "h";
  if (Number.isFinite(metricNumber(metric))) return metric?.metricType?.includes("血糖") ? "mmol/L" : "";
  return "";
}

function metricIconName(metricOrName) {
  const name = typeof metricOrName === "string" ? metricOrName : metricName(metricOrName);
  if (name.includes("血压")) return "blood-pressure";
  if (name.includes("血糖") || name.includes("糖")) return "glucose";
  if (name.includes("血氧") || name.includes("氧饱")) return "oxygen";
  if (name.includes("心率") || name.includes("脉搏")) return "pulse";
  if (name.includes("睡眠")) return "sleep";
  if (name.includes("体温")) return "temperature";
  if (name.includes("呼吸")) return "breath";
  if (name.includes("步数") || name.includes("运动")) return "steps";
  return "trend";
}

function buildSeriesFromMetrics(metrics, keywords, fallback) {
  const matched = metrics
    .filter((item) => keywords.some((keyword) => metricName(item).includes(keyword)))
    .slice(-fallback.length)
    .map((item, index) => ({
      label: item.date?.slice?.(5) || item.createdAt?.slice?.(5, 10) || fallback[index]?.label || `${index + 1}`,
      value: metricNumber(item) ?? fallback[index]?.value ?? 0,
    }));

  if (matched.length >= 2) return matched;
  return fallback;
}

function buildMetricBuckets(metrics) {
  const source = metrics.length ? metrics : DEMO_METRICS;
  const latestByKeyword = (keywords) =>
    [...source].reverse().find((item) => keywords.some((keyword) => metricName(item).includes(keyword)));

  const scoreFromValue = (metric, target, scale, fallback = 76) => {
    const value = metricNumber(metric);
    if (!Number.isFinite(value)) return fallback;
    return clampNumber(Math.round(100 - Math.abs(value - target) * scale), 18, 100);
  };

  const blood = latestByKeyword(["血压"]);
  const glucose = latestByKeyword(["血糖", "糖"]);
  const oxygen = latestByKeyword(["血氧", "氧饱"]);
  const sleep = latestByKeyword(["睡眠"]);
  const heart = latestByKeyword(["心率", "脉搏"]);

  const bloodRaw = String(blood?.value || "");
  let bloodScore = 84;
  if (bloodRaw.includes("/")) {
    const [sysRaw, diaRaw] = bloodRaw.split("/");
    const sys = Number(sysRaw);
    const dia = Number(diaRaw);
    if (Number.isFinite(sys) && Number.isFinite(dia)) {
      bloodScore = clampNumber(Math.round(100 - Math.abs(sys - 125) * 1.15 - Math.abs(dia - 80) * 1.5), 18, 100);
    }
  } else {
    bloodScore = scoreFromValue(blood, 125, 1.35, 84);
  }

  return [
    {
      name: "血压",
      value: bloodScore,
      note: blood?.value ? `${blood.value} · ${blood.note || "连续几天都比较平稳"}` : "连续几天都比较平稳",
    },
    {
      name: "血糖",
      value: scoreFromValue(glucose, 6.1, 12.5, 80),
      note: glucose?.value ? `${glucose.value} · ${glucose.note || "餐前餐后可继续对照"}` : "餐前餐后可继续对照",
    },
    {
      name: "血氧",
      value: scoreFromValue(oxygen, 98, 10, 90),
      note: oxygen?.value ? `${oxygen.value} · ${oxygen.note || "呼吸状态正常"}` : "呼吸状态正常",
    },
    {
      name: "睡眠",
      value: scoreFromValue(sleep, 7.2, 8, 78),
      note: sleep?.value ? `${sleep.value} · ${sleep.note || "作息越稳，曲线越平"}` : "作息越稳，曲线越平",
    },
    {
      name: "心率",
      value: scoreFromValue(heart, 72, 2.8, 82),
      note: heart?.value ? `${heart.value} · ${heart.note || "静息状态下较平稳"}` : "静息状态下较平稳",
    },
  ];
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatTrendLabel(index, total) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (total - 1 - index));
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}`;
}

function buildDenseSeries(metrics, keywords, config) {
  const source = (metrics.length ? metrics : DEMO_METRICS).filter((item) =>
    keywords.some((keyword) => metricName(item).includes(keyword)),
  );
  const count = config.count || 40;
  const decimals = Number.isInteger(config.decimals) ? config.decimals : 1;
  const min = Number.isFinite(config.min) ? config.min : 0;
  const max = Number.isFinite(config.max) ? config.max : Number.MAX_SAFE_INTEGER;
  const base = Number.isFinite(config.base) ? config.base : 0;
  const amplitude = Number.isFinite(config.amplitude) ? config.amplitude : 1;
  const drift = Number.isFinite(config.drift) ? config.drift : 0;
  const waveA = Number.isFinite(config.waveA) ? config.waveA : 4.5;
  const waveB = Number.isFinite(config.waveB) ? config.waveB : 8.2;
  const injected = source
    .map((item) => metricNumber(item))
    .filter((value) => Number.isFinite(value))
    .slice(-Math.max(6, Math.ceil(count / 8)));

  const seed = injected.length ? injected[injected.length - 1] : base;
  const values = Array.from({ length: count }, (_, index) => {
    const wave = Math.sin(index / waveA) * amplitude + Math.cos(index / waveB) * amplitude * 0.45;
    const slope = drift * (index - (count - 1) / 2);
    const value = clampNumber(seed + wave + slope, min, max);
    return Number(value.toFixed(decimals));
  });

  if (injected.length > 1) {
    const step = (count - 1) / (injected.length - 1);
    injected.forEach((value, index) => {
      const position = Math.round(index * step);
      values[position] = Number(clampNumber(value, min, max).toFixed(decimals));
    });
  }

  return values.map((value, index) => ({
    label: formatTrendLabel(index, count),
    value,
  }));
}

const METRIC_DEPARTMENT_ALIASES = {
  cardiology: ["心内科", "心血管", "高血压", "冠心病", "胸闷"],
  endocrine: ["内分泌", "糖尿病", "血糖", "甲状腺", "代谢"],
  respiratory: ["呼吸", "肺", "哮喘", "慢阻肺", "胸片"],
  digestive: ["消化", "肝胆", "胃肠", "肝功能"],
  nephrology: ["肾", "尿检", "肌酐", "电解质"],
  neurology: ["神经", "睡眠", "头痛", "眩晕"],
  rehab: ["骨科", "康复", "关节", "术后"],
  general: ["全科", "体检", "普通门诊", "健康管理"],
};

function flattenMetricCatalog(catalog = METRIC_DEPARTMENT_CATALOG) {
  return catalog.flatMap((department) =>
    department.groups.flatMap((group) =>
      group.metrics.map((metric) => ({
        ...metric,
        departmentId: department.id,
        departmentName: department.name,
        departmentIcon: department.icon,
        departmentNote: department.note,
        groupId: group.id,
        groupName: group.name,
      })),
    ),
  );
}

function metricDefinitionMatches(definition, text) {
  const keywords = definition.keywords || [];
  const haystack = [
    definition.name,
    definition.departmentName,
    definition.groupName,
    definition.normal,
    definition.note,
    definition.unit,
    ...keywords,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(text.toLowerCase());
}

function latestMetricForDefinition(metrics, definition) {
  const keywords = definition?.keywords?.length ? definition.keywords : [definition?.name].filter(Boolean);
  const source = metrics.length ? metrics : DEMO_METRICS;
  return [...source].reverse().find((item) => keywords.some((keyword) => metricName(item).includes(keyword)));
}

function buildSeriesForMetric(metrics, definition) {
  const keywords = definition?.keywords?.length ? definition.keywords : [definition?.name || ""];
  return buildDenseSeries(metrics, keywords, {
    count: definition?.count || 64,
    base: definition?.base ?? 0,
    amplitude: definition?.amplitude ?? 1,
    drift: definition?.drift ?? 0.006,
    min: definition?.min ?? 0,
    max: definition?.max ?? Number.MAX_SAFE_INTEGER,
    decimals: Number.isInteger(definition?.decimals) ? definition.decimals : 1,
    waveA: definition?.waveA ?? 4.2,
    waveB: definition?.waveB ?? 8.6,
  });
}

function displayMetricValue(metrics, definition, series) {
  const latest = latestMetricForDefinition(metrics, definition);
  const directValue = latest?.value || latest?.primary || latest?.result || definition?.value;
  if (directValue) return String(directValue);
  const lastValue = series?.[series.length - 1]?.value;
  if (!Number.isFinite(Number(lastValue))) return "--";
  const decimals = Number.isInteger(definition?.decimals) ? definition.decimals : 1;
  return Number(lastValue).toFixed(decimals);
}

function metricHistoryRows(metrics, definition, series) {
  const keywords = definition?.keywords?.length ? definition.keywords : [definition?.name || ""];
  const realRows = (metrics.length ? metrics : DEMO_METRICS)
    .filter((item) => keywords.some((keyword) => metricName(item).includes(keyword)))
    .slice(-8)
    .reverse()
    .map((item) => ({
      label: formatDate(item.date || item.createdAt?.slice?.(0, 10) || ""),
      value: item.value || item.primary || item.result || "--",
      note: item.note || item.summary || "已写入健康档案",
    }));

  if (realRows.length >= 3) return realRows;
  return (series || [])
    .slice(-8)
    .reverse()
    .map((point) => ({
      label: point.label,
      value: `${point.value}${definition?.unit ? ` ${definition.unit}` : ""}`,
      note: definition?.normal || "连续随访记录",
    }));
}

function inferRelatedDepartmentIds(records) {
  const sourceText = records
    .map((record) => [record.department, record.title, record.summary, record.hospital].filter(Boolean).join(" "))
    .join(" ");
  if (!sourceText) return [];
  return METRIC_DEPARTMENT_CATALOG.filter((department) => {
    const aliases = METRIC_DEPARTMENT_ALIASES[department.id] || [];
    return [department.name, ...aliases].some((keyword) => sourceText.includes(keyword));
  }).map((department) => department.id);
}

function buildAiMetricContext(metrics) {
  return flattenMetricCatalog().map((definition) => {
    const series = buildSeriesForMetric(metrics, definition);
    return {
      department: definition.departmentName,
      group: definition.groupName,
      name: definition.name,
      unit: definition.unit,
      normal: definition.normal,
      note: definition.note,
      currentValue: displayMetricValue(metrics, definition, series),
      recentTrend: series.slice(-8),
    };
  });
}

function buildSuggestedSummary(extract) {
  const record = extract?.record || {};
  const meds = extract?.medications || [];
  const reminders = extract?.reminders || [];
  return [
    record.hospital ? `医院：${record.hospital}` : "医院：待识别",
    record.department ? `科室：${record.department}` : "科室：待识别",
    record.doctor ? `医生：${record.doctor}` : "医生：待识别",
    meds.length ? `药品：${meds.length} 条` : "药品：待识别",
    reminders.length ? `提醒：${reminders.length} 条` : "提醒：待识别",
  ];
}

export default function App() {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const cameraCanvasRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const cameraInputId = useId();
  const libraryInputId = useId();

  const [activeTab, setActiveTab] = useState("home");
  const [health, setHealth] = useState(null);
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [currentProfileId, setCurrentProfileId] = useState("");
  const [data, setData] = useState({ records: [], medications: [], metrics: [], reminders: [] });
  const [reminderListTouched, setReminderListTouched] = useState(false);
  const [hiddenReminderIds, setHiddenReminderIds] = useState([]);
  const [extract, setExtract] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [status, setStatus] = useState("待上传");
  const [profileCreatorOpen, setProfileCreatorOpen] = useState(false);
  const [pendingUploadAction, setPendingUploadAction] = useState("");
  const [profileDraft, setProfileDraft] = useState({
    name: "",
    gender: "",
    birthDate: "",
    phone: "",
    conditions: "",
    allergies: "",
    note: "",
  });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [loginForm, setLoginForm] = useState({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [qaQuestion, setQaQuestion] = useState("");
  const [qaAnswer, setQaAnswer] = useState("");
  const [qaBusy, setQaBusy] = useState(false);
  const [qaMessages, setQaMessages] = useState([
    {
      role: "assistant",
      content: "可以直接问我这次病历、用药、复查提醒或指标变化，我会结合当前档案给你建议。",
      time: "现在",
    },
  ]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderDraft, setReminderDraft] = useState({
    title: "",
    type: "复查",
    dueDate: "",
    note: "",
  });
  const [posts, setPosts] = useState([...DEMO_POSTS, ...EXTRA_COMMUNITY_POSTS]);
  const [postFilter, setPostFilter] = useState("推荐");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [postDraft, setPostDraft] = useState({
    title: "",
    summary: "",
    role: "患者",
    topic: "记录",
    mediaUrl: "",
    mediaType: "text",
    mediaName: "",
  });
  const [commentText, setCommentText] = useState("");

  const currentProfile = useMemo(
    () => profiles.find((item) => item.id === currentProfileId) || profiles[0] || emptyProfile,
    [currentProfileId, profiles],
  );

  const displayData = useMemo(
    () => {
      if (currentProfile?.id !== DEMO_PROFILE.id) {
        return data;
      }

      const demoReminders = reminderListTouched
        ? []
        : DEMO_REMINDERS.filter((item) => !hiddenReminderIds.includes(item.id));

      return {
        records: data.records.length ? data.records : DEMO_RECORDS,
        medications: data.medications.length ? data.medications : DEMO_MEDICATIONS,
        metrics: data.metrics.length ? data.metrics : DEMO_METRICS,
        reminders: data.reminders.length ? data.reminders : demoReminders,
      };
    },
    [currentProfile?.id, data, hiddenReminderIds, reminderListTouched],
  );

  const counts = {
    records: displayData.records.length,
    medications: displayData.medications.length,
    metrics: displayData.metrics.length,
    reminders: displayData.reminders.filter((item) => !item.completed).length,
  };

  const selectedPost = posts.find((item) => item.id === selectedPostId) || null;

  function requireProfileBeforeUpload(action) {
    if (!currentProfile?.id) {
      setPendingUploadAction(action);
      setProfileCreatorOpen(true);
      setActiveTab("scan");
      showNotice("请先创建档案，保存基本信息后继续上传");
      return false;
    }
    return true;
  }

  const startCameraCapture = async () => {
    if (busy) return;
    setActiveTab("scan");

    if (!navigator.mediaDevices?.getUserMedia) {
      showNotice("请使用系统拍照继续");
      if (!openPicker(cameraInputRef)) {
        setCameraError("");
        setCameraOpen(true);
      }
      return;
    }

    try {
      setStatus("待上传");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1600 },
          height: { ideal: 2200 },
        },
        audio: false,
      });
      setCameraError("");
      setCameraStream(stream);
      setCameraOpen(true);
      setStatus("待上传");
    } catch (error) {
      setCameraError("");
      setStatus("待上传");
      showNotice("请使用系统拍照继续");
      if (!openPicker(cameraInputRef)) {
        setCameraError("");
        setCameraOpen(true);
      }
    }
  };

  const openCamera = async () => {
    if (!requireProfileBeforeUpload("camera")) return;
    await startCameraCapture();
  };

  const openLibrary = () => {
    if (!requireProfileBeforeUpload("library")) return;
    openPicker(fileInputRef);
  };

  useEffect(() => {
    boot();
  }, []);

  useEffect(() => {
    if (!cameraOpen || !cameraStream || !cameraVideoRef.current) return;
    cameraVideoRef.current.srcObject = cameraStream;
    cameraVideoRef.current.play().catch(() => {
      setCameraError("视频预览启动失败，请检查摄像头权限。");
    });
  }, [cameraOpen, cameraStream]);

  useEffect(() => () => stopMediaStream(cameraStream), [cameraStream]);

  useEffect(() => {
    setExtract(null);
    setOcrText("");
    setReminderListTouched(false);
    setHiddenReminderIds([]);
    if (currentProfile?.id) {
      loadResources(currentProfile.id);
    } else {
      setData({ records: [], medications: [], metrics: [], reminders: [] });
    }
  }, [currentProfile?.id]);

  useEffect(() => {
    if (!user) return undefined;
    checkDueReminders(displayData.reminders);
    const timer = window.setInterval(() => checkDueReminders(displayData.reminders), 60000);
    return () => window.clearInterval(timer);
  }, [user, displayData.reminders, notificationPermission]);

  async function boot() {
    try {
      setHealth(await api.health());
    } catch {
      setHealth({ ok: false, app: "服务未连接" });
    }

    const token = getToken();
    if (!token) return;

    if (token === DEMO_TOKEN) {
      setUser(DEMO_USER);
      setProfiles([DEMO_PROFILE]);
      setCurrentProfileId(DEMO_PROFILE.id);
      setData({ records: [], medications: [], metrics: [], reminders: [] });
      return;
    }

    try {
      const me = await api.me();
      setUser(me?.user || me);
      await loadProfiles();
    } catch (error) {
      clearToken();
      showNotice(error.message);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const email = loginForm.email.trim();
      const password = loginForm.password;

      if (email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
        setToken(DEMO_TOKEN);
        setUser(DEMO_USER);
        setProfiles([DEMO_PROFILE]);
        setCurrentProfileId(DEMO_PROFILE.id);
        setData({ records: [], medications: [], metrics: [], reminders: [] });
        showNotice("Demo account signed in");
        return;
      }

      const result = await api.login(loginForm);
      const token = result.token || result.accessToken || result.access_token || result.jwt;
      if (!token) throw new Error("登录成功但返回信息不完整，请稍后再试。");

      setToken(token);
      setUser(result.user || { email: loginForm.email, name: "已登录用户" });
      showNotice("登录成功，正在同步档案");

      void loadProfiles().catch((error) => {
        showNotice(`登录成功，档案同步失败：${error.message}`);
      });
    } catch (error) {
      showNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    const name = registerForm.name.trim();
    const email = registerForm.email.trim();
    const password = registerForm.password;

    if (!email) {
      showNotice("请填写注册账号");
      return;
    }

    if (password.length < 6) {
      showNotice("密码至少 6 位");
      return;
    }

    if (password !== registerForm.confirmPassword) {
      showNotice("两次输入的密码不一致");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: name || email,
        email,
        username: email,
        password,
      };
      const result = await api.register(payload);
      const token = result?.token || result?.accessToken || result?.access_token || result?.jwt;

      setLoginForm({ email, password });
      setRegisterForm({ name: "", email: "", password: "", confirmPassword: "" });

      if (token) {
        setToken(token);
        setUser(result.user || { email, name: name || "已注册用户" });
        showNotice("注册成功，正在同步档案");
        void loadProfiles().catch((error) => {
          showNotice(`注册成功，档案同步失败：${error.message}`);
        });
      } else {
        setAuthMode("login");
        showNotice("注册成功，请登录");
      }
    } catch (error) {
      showNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadProfiles() {
    const list = normalizeList(await api.list("profiles"));
    setProfiles(list);
    setCurrentProfileId((prev) => prev || list[0]?.id || "");
  }

  async function createProfile(event) {
    event.preventDefault();
    const name = profileDraft.name.trim();
    if (!name) {
      showNotice("请填写档案姓名");
      return;
    }

    setBusy(true);
    try {
      const created = await api.create("profiles", {
        name,
        gender: profileDraft.gender,
        birthDate: profileDraft.birthDate,
        phone: profileDraft.phone.trim(),
        conditions: profileDraft.conditions.trim(),
        allergies: profileDraft.allergies.trim(),
        note: profileDraft.note.trim(),
      });
      const profile = created?.data || created;
      const profileId = profile?.id;
      if (!profileId) throw new Error("档案创建成功但返回信息不完整");

      setProfiles((prev) => {
        const rest = prev.filter((item) => item.id !== profileId);
        return [...rest, profile];
      });
      setCurrentProfileId(profileId);
      setData({ records: [], medications: [], metrics: [], reminders: [] });
      setProfileDraft({ name: "", gender: "", birthDate: "", phone: "", conditions: "", allergies: "", note: "" });
      setProfileCreatorOpen(false);
      showNotice("档案已创建");

      const nextAction = pendingUploadAction;
      setPendingUploadAction("");
      if (nextAction === "camera") {
        window.setTimeout(() => startCameraCapture(), 0);
      } else if (nextAction === "library") {
        window.setTimeout(() => openPicker(fileInputRef), 0);
      }
    } catch (error) {
      showNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadResources(profileId) {
    setBusy(true);
    try {
      const [records, medications, metrics, reminders] = await Promise.all([
        api.list("records", profileId),
        api.list("medications", profileId),
        api.list("metrics", profileId),
        api.list("reminders", profileId),
      ]);

      setData({
        records: normalizeList(records),
        medications: normalizeList(medications),
        metrics: normalizeList(metrics),
        reminders: normalizeList(reminders).map(normalizeReminderItem),
      });
    } catch (error) {
      showNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function processFiles(files) {
    if (!files.length || !currentProfile?.id) {
      setPendingUploadAction("library");
      setProfileCreatorOpen(true);
      showNotice("请先创建档案，保存基本信息后继续上传");
      return;
    }

    setBusy(true);
    setExtract(null);
    setOcrText("");
    setStatus("上传中");

    try {
      await Promise.all(files.map((file) => api.upload(file)));

      const images = [];
      for (const file of files.slice(0, 6)) {
        if (file.type.startsWith("image/")) {
          images.push({ name: file.name, dataUrl: await fileToDataUrl(file) });
        }
      }

      if (!images.length) {
        showNotice("PDF 已上传；如需自动识别，请上传清晰图片");
        setStatus("等待图片识别");
        return;
      }

      setStatus("正在识别文字");
      const visionResult = await api.vision(images);
      const text = visionResult.text || visionResult.ocrText || "";
      setOcrText(text);

      setStatus("正在整理信息");
      const extractionResult = await api.extractRecord(currentProfile, text);
      setExtract(extractionResult.extraction || extractionResult);
      setStatus("等待确认");
      showNotice("识别完成，请确认保存到健康档案");
      setActiveTab("scan");
    } catch (error) {
      showNotice(error.message);
      setStatus("处理失败");
    } finally {
      setBusy(false);
    }
  }

  async function handleFileChange(event) {
    const files = Array.from(event.target.files || []);
    try {
      await processFiles(files);
    } finally {
      event.target.value = "";
    }
  }

  function closeCamera() {
    stopMediaStream(cameraStream);
    setCameraStream(null);
    setCameraOpen(false);
    setCameraError("");
  }

  async function captureCameraPhoto() {
    const video = cameraVideoRef.current;
    const canvas = cameraCanvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      showNotice("相机画面尚未准备好");
      return;
    }

    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, width, height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) {
      showNotice("拍照失败，请重试");
      return;
    }

    const file = new File([blob], `lingkang-camera-${Date.now()}.jpg`, { type: "image/jpeg" });
    closeCamera();
    await processFiles([file]);
  }

  async function applyExtraction() {
    if (!extract || !currentProfile?.id) return;
    setBusy(true);
    setStatus("写入中");

    try {
      const profileId = currentProfile.id;
      if (extract.record) {
        await api.create("records", { ...extract.record, profileId, ocrText });
      }

      await Promise.all([
        ...(extract.medications || []).map((item) => api.create("medications", { ...item, profileId })),
        ...(extract.metrics || []).map((item) => api.create("metrics", { ...item, profileId })),
        ...(extract.reminders || []).map((item) => api.create("reminders", { ...item, profileId })),
      ]);

      await loadResources(profileId);
      setExtract(null);
      setStatus("已同步");
      showNotice("病历、用药、指标和提醒已同步更新");
      if ((extract.reminders || []).length) {
        notifyUser("灵康提醒已创建", "复查或随访任务已写入提醒页。");
        setActiveTab("remind");
      }
    } catch (error) {
      showNotice(error.message);
      setStatus("写入失败");
    } finally {
      setBusy(false);
    }
  }

  async function askAi(event) {
    event.preventDefault();
    const question = qaQuestion.trim();
    if (!question) return;
    const userMessage = { role: "user", content: question, time: "刚刚" };
    setQaMessages((prev) => [...prev, userMessage]);
    setQaQuestion("");
    setBusy(true);
    setQaBusy(true);
    setQaAnswer("");

    try {
      const result = await api.qa({
        profile: currentProfile,
        records: displayData.records,
        metrics: displayData.metrics,
        metricCatalog: METRIC_DEPARTMENT_CATALOG,
        availableMetrics: buildAiMetricContext(displayData.metrics),
        medications: displayData.medications,
        reminders: displayData.reminders,
        history: qaMessages.map((item) => ({ role: item.role, content: item.content })),
        ocrText,
        question,
      });
      const answer = result.answer || "暂时没有生成回答，请稍后再试。";
      setQaAnswer(answer);
      setQaMessages((prev) => [...prev, { role: "assistant", content: answer, time: "刚刚" }]);
    } catch (error) {
      showNotice(error.message);
      setQaMessages((prev) => [
        ...prev,
        { role: "assistant", content: "暂时没有收到问诊回复，请确认服务和网络正常后再试。", time: "刚刚", tone: "error" },
      ]);
    } finally {
      setQaBusy(false);
      setBusy(false);
    }
  }

  function showNotice(message) {
    setNotice(message);
    window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(""), 2600);
  }

  async function enableNotifications() {
    if (typeof Notification === "undefined") {
      setNotificationPermission("unsupported");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === "granted") {
        notifyUser("灵康提醒已开启", "到期复查和随访任务会在本机浏览器中提示。");
      } else {
        showNotice("通知权限未开启，可在浏览器设置里手动打开");
      }
    } catch (error) {
      showNotice(error.message);
    }
  }

  function notifyUser(title, body) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      new Notification(title, {
        body,
        tag: "lingkang-reminder",
        icon: "/images/carousel-hospital.png",
      });
    } catch {
      // in-app browsers may still block native notifications
    }
  }

  function checkDueReminders(reminders) {
    if (notificationPermission !== "granted") return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    reminders
      .filter((item) => item.dueDate && !item.completed)
      .forEach((item) => {
        const due = new Date(`${item.dueDate}T00:00:00`);
        if (Number.isNaN(due.getTime()) || due > today) return;

        const key = `lingkang_notified_${item.id || item.title}_${item.dueDate}`;
        try {
          if (window.localStorage?.getItem(key)) return;
          window.localStorage?.setItem(key, "1");
        } catch {
          // ignore storage errors
        }
        notifyUser(item.title || "灵康提醒", item.note || `计划日期：${item.dueDate}`);
      });
  }

  async function addReminder(event) {
    event.preventDefault();
    if (reminderBusy) return;

    const profileId = currentProfile?.id;
    const title = reminderDraft.title.trim();
    const dueDate = reminderDraft.dueDate;
    const type = reminderDraft.type || "复查";
    const note = reminderDraft.note.trim();

    if (!profileId) {
      showNotice("请先选择档案");
      return;
    }

    if (!title) {
      showNotice("请填写提醒标题");
      return;
    }

    if (!dueDate) {
      showNotice("请选择提醒日期");
      return;
    }

    const payload = {
      profileId,
      title,
      type,
      dueDate,
      note,
      completed: false,
    };
    const localId = `local-rem-${Date.now()}`;
    const optimisticReminder = normalizeReminderItem({
      id: localId,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pending: true,
    });

    setData((prev) => ({
      ...prev,
      reminders: [optimisticReminder, ...prev.reminders],
    }));
    setReminderListTouched(true);
    setReminderDraft({ title: "", type: "复查", dueDate: "", note: "" });
    setReminderBusy(true);

    try {
      const created = await api.create("reminders", payload);
      const savedReminder = normalizeReminderItem({
        ...optimisticReminder,
        ...(created || {}),
        pending: false,
      });
      setData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((item) => (item.id === localId ? savedReminder : item)),
      }));
      showNotice("提醒已保存");
      if (notificationPermission === "granted") {
        notifyUser("提醒已保存", `${title}：${formatDate(dueDate)}`);
      }
    } catch (error) {
      setData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((item) =>
          item.id === localId ? { ...item, pending: false, localOnly: true } : item,
        ),
      }));
      showNotice(error?.message ? "提醒已加入当前列表，稍后同步" : "提醒已加入当前列表");
    } finally {
      setReminderBusy(false);
    }
  }

  async function toggleReminder(item) {
    const next = !item.completed;
    setReminderListTouched(true);
    setData((prev) => ({
      ...prev,
      reminders: (prev.reminders.length ? prev.reminders : displayData.reminders).map((row) =>
        row.id === item.id ? { ...row, completed: next } : row,
      ),
    }));

    try {
      await api.update("reminders", item.id, { ...item, completed: next });
    } catch {
      // keep local optimistic state
    }
  }

  async function deleteReminder(item) {
    const itemId = String(item.id || "");
    const isDemo = itemId.startsWith("demo-rem-");
    const canSync = itemId && !isDemo && !itemId.startsWith("local-") && !item.localOnly;

    setReminderListTouched(true);
    if (isDemo) {
      setHiddenReminderIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
    }
    setData((prev) => {
      const source = prev.reminders.length ? prev.reminders : displayData.reminders;
      return {
        ...prev,
        reminders: source.filter((row) => row.id !== item.id),
      };
    });

    if (!canSync) {
      showNotice("提醒已删除");
      return;
    }

    try {
      await api.delete("reminders", item.id);
      showNotice("提醒已删除");
    } catch {
      showNotice("已从当前列表删除，稍后同步");
    }
  }

  function publishPost(event) {
    event.preventDefault();
    const title = postDraft.title.trim();
    const summary = postDraft.summary.trim();

    if (!title) {
      showNotice("请填写帖子标题");
      return;
    }

    const hasMedia = Boolean(postDraft.mediaUrl);
    const isVideo = hasMedia && postDraft.mediaType === "video";

    const created = {
      id: `post-${Date.now()}`,
      role: postDraft.role,
      author: postDraft.role === "医生" ? "门诊医生" : "患者日记",
      avatar: postDraft.role === "医生" ? "医" : "记",
      topic: postDraft.topic,
      title,
      summary: summary || "这是一条新的日常医疗动态。",
      content:
        summary ||
        "系统支持图片封面、文字封面和日常化分享，适合患者和医生共同发布病历、饮食、随访和康复记录。",
      coverType: hasMedia ? (isVideo ? "video" : "image") : "text",
      image: hasMedia && !isVideo ? postDraft.mediaUrl : "",
      video: isVideo ? postDraft.mediaUrl : "",
      videoDuration: isVideo ? "本地视频" : "",
      accent: "soft",
      tags: [postDraft.topic, postDraft.role, isVideo ? "视频" : hasMedia ? "照片" : "文字"],
      stats: { likes: 0, comments: 0, views: 0, saves: 0 },
      time: "刚刚",
      comments: [],
    };

    setPosts((prev) => [created, ...prev]);
    setSelectedPostId(created.id);
    setPostDraft({ title: "", summary: "", role: "患者", topic: "记录", mediaUrl: "", mediaType: "text", mediaName: "" });
    showNotice("动态已发布到社区");
  }

  function addComment(event) {
    event.preventDefault();
    if (!selectedPost || !commentText.trim()) return;

    const comment = {
      author: currentProfile?.name || "访客",
      role: "用户",
      text: commentText.trim(),
      time: "刚刚",
    };

    setPosts((prev) =>
      prev.map((item) =>
        item.id === selectedPost.id
          ? {
              ...item,
              stats: { ...item.stats, comments: getPostCommentCount(item) + 1 },
              comments: [comment, ...item.comments],
            }
          : item,
      ),
    );
    setCommentText("");
    showNotice("评论已发布");
  }

  const communityPosts = useMemo(() => {
    if (postFilter === "推荐") return posts;
    return posts.filter((item) => item.topic === postFilter || item.role === postFilter);
  }, [postFilter, posts]);

  if (!user) {
    return (
      <div className="app-shell auth-shell">
        <LoginPanel
          mode={authMode}
          setMode={setAuthMode}
          form={loginForm}
          setForm={setLoginForm}
          registerForm={registerForm}
          setRegisterForm={setRegisterForm}
          onSubmit={handleLogin}
          onRegister={handleRegister}
          busy={busy}
          health={health}
          apiBase={api.baseUrl}
        />
        {notice && <div className="notice">{notice}</div>}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <input
        id={cameraInputId}
        ref={cameraInputRef}
        className="picker-input"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
      />
      <input
        id={libraryInputId}
        ref={fileInputRef}
        className="picker-input"
        type="file"
        accept="image/*,.pdf"
        multiple
        onChange={handleFileChange}
      />

      {profileCreatorOpen && (
        <ProfileCreatorModal
          draft={profileDraft}
          setDraft={setProfileDraft}
          busy={busy}
          pendingUploadAction={pendingUploadAction}
          onSubmit={createProfile}
          onClose={() => {
            setProfileCreatorOpen(false);
            setPendingUploadAction("");
          }}
        />
      )}

      <header className="app-header">
        <div className="brand-cluster">
          <LogoMark mini />
          <div>
            <p className="eyebrow">灵康医疗病历</p>
            <span className="header-sub">病历管理</span>
          </div>
        </div>
        <div className="header-actions">
          <label className="profile-chip">
            <span>档案</span>
            <select value={currentProfile?.id || ""} onChange={(event) => setCurrentProfileId(event.target.value)}>
              {!profiles.length && <option value="">未创建</option>}
              {profiles.map((profile) => (
                <option value={profile.id} key={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setProfileCreatorOpen(true)}>
            新建
          </button>
          <span className={`server-state ${health?.ok ? "is-online" : ""}`}>{health?.ok ? "在线" : "离线"}</span>
          <button
            type="button"
            onClick={() => {
              clearToken();
              setUser(null);
              setProfiles([]);
            }}
          >
            退出
          </button>
        </div>
      </header>

      {activeTab === "home" && (
        <HomeView
          counts={counts}
          data={displayData}
          busy={busy}
          status={status}
          fileInputRef={fileInputRef}
          cameraInputRef={cameraInputRef}
          cameraInputId={cameraInputId}
          libraryInputId={libraryInputId}
          onFileChange={handleFileChange}
          onOpenCamera={openCamera}
          onOpenLibrary={openLibrary}
          extract={extract}
          onApply={applyExtraction}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === "trend" && (
        <TrendView
          metrics={displayData.metrics}
          records={displayData.records}
          setActiveTab={setActiveTab}
          setQaQuestion={setQaQuestion}
        />
      )}

      {activeTab === "scan" && (
        <ScanView
          busy={busy}
          status={status}
          fileInputRef={fileInputRef}
          cameraInputRef={cameraInputRef}
          cameraInputId={cameraInputId}
          libraryInputId={libraryInputId}
          onFileChange={handleFileChange}
          onOpenCamera={openCamera}
          onOpenLibrary={openLibrary}
          extract={extract}
          ocrText={ocrText}
          qaQuestion={qaQuestion}
          setQaQuestion={setQaQuestion}
          qaAnswer={qaAnswer}
          qaMessages={qaMessages}
          qaBusy={qaBusy}
          onAskAi={askAi}
          onApply={applyExtraction}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === "remind" && (
        <ReminderView
          meta={resourceMeta.reminders}
          reminders={displayData.reminders}
          notificationPermission={notificationPermission}
          onEnableNotifications={enableNotifications}
          reminderDraft={reminderDraft}
          setReminderDraft={setReminderDraft}
          reminderBusy={reminderBusy}
          onAddReminder={addReminder}
          onToggleReminder={toggleReminder}
          onDeleteReminder={deleteReminder}
        />
      )}

      {activeTab === "circle" && (
        <CommunityView
          topics={COMMUNITY_TOPICS}
          posts={communityPosts}
          filter={postFilter}
          setFilter={setPostFilter}
          selectedPost={selectedPost}
          setSelectedPostId={setSelectedPostId}
          postDraft={postDraft}
          setPostDraft={setPostDraft}
          publishPost={publishPost}
          commentText={commentText}
          setCommentText={setCommentText}
          onAddComment={addComment}
        />
      )}

      <nav className="bottom-nav" aria-label="主导航">
        {NAV_TABS.map((tab) => (
          <button
            type="button"
            className={`${activeTab === tab.id ? "active" : ""} ${tab.id === "scan" ? "center" : ""}`}
            key={tab.id}
            onClick={() => {
              if (tab.id === "scan") {
                openCamera();
                return;
              }
              setActiveTab(tab.id);
            }}
          >
            <Icon name={tab.icon} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {cameraOpen && (
        <CameraCaptureModal
          videoRef={cameraVideoRef}
          canvasRef={cameraCanvasRef}
          busy={busy}
          canCapture={Boolean(cameraStream)}
          onCapture={captureCameraPhoto}
          onClose={closeCamera}
          onFallback={() => {
            closeCamera();
            openPicker(cameraInputRef);
          }}
        />
      )}

      {notice && <div className="notice">{notice}</div>}
    </div>
  );
}

function LogoMark({ mini = false }) {
  return (
    <span className={`brand-mark ${mini ? "brand-mark-mini" : ""}`} aria-hidden="true">
      <img src="/images/logo-lingkang.svg" alt="" />
    </span>
  );
}

function LoginPanel({
  mode,
  setMode,
  form,
  setForm,
  registerForm,
  setRegisterForm,
  onSubmit,
  onRegister,
  busy,
  health,
  apiBase,
}) {
  const isRegister = mode === "register";

  return (
    <main className="login-layout">
      <section className="login-hero">
        <div className="login-brand-row">
          <LogoMark />
          <span className={`server-state ${health?.ok ? "is-online" : ""}`}>{health?.ok ? "在线" : "离线"}</span>
        </div>
        <p className="eyebrow">灵康病历</p>
        <h1>个人医疗档案</h1>
        <p>病历、用药、复查提醒统一管理。</p>
      </section>

      <form className="panel login-panel" onSubmit={isRegister ? onRegister : onSubmit}>
        <div className="section-head compact">
          <div>
            <h2>{isRegister ? "注册账号" : "登录"}</h2>
            <p>{isRegister ? "创建后即可管理个人病历档案。" : "进入你的个人医疗档案。"}</p>
          </div>
        </div>

        <div className="auth-switch" role="tablist" aria-label="账号操作">
          <button
            type="button"
            className={!isRegister ? "active" : ""}
            onClick={() => setMode("login")}
            aria-selected={!isRegister}
          >
            登录
          </button>
          <button
            type="button"
            className={isRegister ? "active" : ""}
            onClick={() => setMode("register")}
            aria-selected={isRegister}
          >
            注册
          </button>
        </div>

        <div className="form-grid">
          {isRegister ? (
            <>
              <label>
                姓名
                <input
                  value={registerForm.name}
                  onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })}
                  placeholder="请输入姓名"
                  autoComplete="name"
                />
              </label>
              <label>
                账号
                <input
                  value={registerForm.email}
                  onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })}
                  placeholder="请输入邮箱或账号"
                  autoComplete="username"
                />
              </label>
              <label>
                密码
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
                  placeholder="至少 6 位"
                  autoComplete="new-password"
                />
              </label>
              <label>
                确认密码
                <input
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={(event) => setRegisterForm({ ...registerForm, confirmPassword: event.target.value })}
                  placeholder="再次输入密码"
                  autoComplete="new-password"
                />
              </label>
            </>
          ) : (
            <>
              <label>
                账号
                <input
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="请输入邮箱或账号"
                  autoComplete="username"
                />
              </label>
              <label>
                密码
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                />
              </label>
            </>
          )}
          <button type="submit" className="primary-btn block" disabled={busy}>
            {busy ? (isRegister ? "注册中" : "登录中") : isRegister ? "创建账号" : "进入"}
          </button>
          <button type="button" className="auth-link-btn" onClick={() => setMode(isRegister ? "login" : "register")}>
            {isRegister ? "已有账号，去登录" : "还没有账号？注册账号"}
          </button>
          <p className="login-service">
            服务{health?.ok ? "已连接" : "未连接"} · {apiBase.replace(/^https?:\/\//, "").replace(/\/api$/, "")}
          </p>
        </div>
      </form>
    </main>
  );
}

function HomeView({
  counts,
  data,
  busy,
  status,
  onOpenCamera,
  onOpenLibrary,
  extract,
  onApply,
  setActiveTab,
}) {
  const toDateValue = (value, fallback = 0) => {
    const parsed = Date.parse(value || "");
    return Number.isNaN(parsed) ? fallback : parsed;
  };
  const sortedRecords = data.records
    .slice()
    .sort((a, b) => toDateValue(b.visitDate || b.createdAt) - toDateValue(a.visitDate || a.createdAt));
  const sortedMetrics = data.metrics
    .slice()
    .sort((a, b) => toDateValue(b.date || b.createdAt) - toDateValue(a.date || a.createdAt));
  const pendingReminders = data.reminders
    .filter((item) => !item.completed)
    .sort((a, b) => toDateValue(a.dueDate, Number.MAX_SAFE_INTEGER) - toDateValue(b.dueDate, Number.MAX_SAFE_INTEGER));

  const latestRecord = sortedRecords[0];
  const latestMetric = sortedMetrics[0];
  const latestMedication = data.medications[0];
  const nextReminder = pendingReminders[0] || data.reminders[0];
  const metricText = latestMetric
    ? `${metricName(latestMetric)} ${latestMetric.value || latestMetric.primary || "--"}${metricUnit(latestMetric)}`
    : "等待检查结果";
  const homeShortcuts = [
    { label: "趋势", note: "身体数据", icon: "trend", tab: "trend", tone: "blue" },
    { label: "提醒", note: `${pendingReminders.length} 条待办`, icon: "bell", tab: "remind", tone: "amber" },
    { label: "问诊", note: "病历对话", icon: "message", tab: "scan", tone: "violet" },
    { label: "社区", note: "经验分享", icon: "users", tab: "circle", tone: "green" },
  ];

  return (
    <section className="page-stack">
      <HeroCarousel />

      <section className="panel home-workbench">
        <div className="workbench-head">
          <div>
            <p className="eyebrow">今日工作台</p>
            <h2>病历录入、提醒和身体数据一屏处理</h2>
          </div>
          <button type="button" className="home-search" onClick={() => setActiveTab("scan")}>
            <Icon name="search" />
            <span>查病历</span>
          </button>
        </div>

        <div className="workbench-main">
          <div className="capture-console">
            <div className="capture-icon">
              <Icon name="scan" />
            </div>
            <div className="capture-copy">
              <span>重点入口</span>
              <strong>拍照录入</strong>
              <p>处方、检查单、报告单拍下后自动整理到档案。</p>
            </div>
            <div className="capture-actions">
              <button type="button" className={`primary-btn file-trigger ${busy ? "is-disabled" : ""}`} onClick={onOpenCamera} disabled={busy}>
                {busy ? status : "立即拍照"}
              </button>
              <button type="button" className={`secondary-btn file-trigger ${busy ? "is-disabled" : ""}`} onClick={onOpenLibrary} disabled={busy}>
                相册导入
              </button>
            </div>
          </div>

          <button type="button" className="next-card" onClick={() => setActiveTab("remind")}>
            <span>下次提醒</span>
            <strong>{nextReminder?.title || "暂无提醒"}</strong>
            <p>{nextReminder?.dueDate ? `${formatDate(nextReminder.dueDate)} · ${nextReminder.note || "按时处理"}` : "识别到复查时间后会出现在这里"}</p>
          </button>
        </div>

        <div className="shortcut-strip">
          {homeShortcuts.map((item) => (
            <button type="button" className={`shortcut-pill tone-${item.tone}`} key={item.label} onClick={() => setActiveTab(item.tab)}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
              <small>{item.note}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="summary-grid">
        <MetricBox value={counts.records} label="病历" note={latestRecord ? formatDate(latestRecord.visitDate) : "等待录入"} icon="records" tone="primary" />
        <MetricBox value={counts.medications} label="用药" note={latestMedication?.title || "暂无用药"} icon="heart" tone="teal" />
        <MetricBox value={counts.metrics} label="指标" note={metricText} icon="trend" tone="amber" />
        <MetricBox value={counts.reminders} label="提醒" note={`${pendingReminders.length} 条待处理`} icon="calendar" tone="violet" />
      </section>

      <section className="panel home-activity-panel">
        <div className="section-head compact">
          <div>
            <h2>最近动态</h2>
            <p>病历、用药和复查会同步更新。</p>
          </div>
          <button type="button" onClick={() => setActiveTab("scan")}>
            录入
          </button>
        </div>
        <div className="activity-grid">
          <div className="activity-column">
            <div className="activity-title">
              <Icon name="records" />
              <span>最近病历</span>
            </div>
            {sortedRecords.slice(0, 2).map((record) => (
              <button type="button" className="activity-row" key={record.id} onClick={() => setActiveTab("trend")}>
                <time>{formatDate(record.visitDate) || "日期未填"}</time>
                <strong>{buildRecordTitle(record)}</strong>
                <small>{record.summary || record.diseaseType || "暂无摘要"}</small>
              </button>
            ))}
          </div>

          <div className="activity-column">
            <div className="activity-title">
              <Icon name="bell" />
              <span>待办提醒</span>
            </div>
            {(pendingReminders.length ? pendingReminders : data.reminders).slice(0, 2).map((reminder) => (
              <button type="button" className="activity-row reminder" key={reminder.id} onClick={() => setActiveTab("remind")}>
                <time>{formatDate(reminder.dueDate) || "时间未填"}</time>
                <strong>{reminder.title || "未命名提醒"}</strong>
                <small>{reminder.note || reminder.type || "按时处理"}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      {extract ? (
        <ExtractionPanel extract={extract} onApply={onApply} busy={busy} />
      ) : null}
    </section>
  );
}

function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  const active = HERO_SLIDES[activeIndex];

  return (
    <section className="hero-carousel" aria-label="医院与查房轮播图">
      <div className="hero-track" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
        {HERO_SLIDES.map((slide) => (
          <article className="hero-slide" key={slide.image}>
            <img src={slide.image} alt={slide.label} />
          </article>
        ))}
      </div>
      <div className="hero-shade" />
      <div className="hero-copy">
        <span>{active.label}</span>
        <h2>{active.title}</h2>
        <p>{active.desc}</p>
      </div>
      <div className="hero-dots">
        {HERO_SLIDES.map((slide, index) => (
          <button
            type="button"
            key={slide.image}
            className={index === activeIndex ? "active" : ""}
            aria-label={`查看${slide.label}`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}

function MetricBox({ value, label, note, icon = "records", tone = "primary" }) {
  return (
    <div className={`metric-box tone-${tone}`}>
      <div className="metric-icon">
        <Icon name={icon} />
      </div>
      <strong>{value}</strong>
      <span>{label}</span>
      <small>{note}</small>
    </div>
  );
}

function ExtractionPanel({ extract, onApply, busy }) {
  const record = extract.record || {};
  const links = [
    ["病历", record ? 1 : 0],
    ["用药", extract.medications?.length || 0],
    ["指标", extract.metrics?.length || 0],
    ["提醒", extract.reminders?.length || 0],
  ];

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>识别结果确认</h2>
          <p>确认后会保存到病历、用药、指标和提醒页面。</p>
        </div>
        <span>待确认</span>
      </div>
      <div className="fact-list">
        <Fact label="标题" value={buildRecordTitle(record)} />
        <Fact label="就诊时间" value={record.visitDate || "未识别"} />
        <Fact label="医院科室" value={[record.hospital, record.department].filter(Boolean).join(" · ") || "未识别"} />
        <Fact label="医生" value={record.doctor || "未识别"} />
        <Fact label="复查时间" value={record.followUpDate || extract.reminders?.[0]?.dueDate || "未识别"} />
      </div>
      <div className="link-grid">
        {links.map(([label, count]) => (
          <div className="link-cell" key={label}>
            <strong>{count}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="extract-summary">
        {buildSuggestedSummary(extract).map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <button type="button" className="primary-btn block" onClick={onApply} disabled={busy}>
        确认并同步
      </button>
    </section>
  );
}

function RecentPanel({ data, setActiveTab }) {
  const latest = data.records[0];
  const nextReminder = data.reminders.find((item) => !item.completed) || data.reminders[0];

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>最近联动</h2>
          <p>新上传内容会同步影响摘要、用药、提醒和问答。</p>
        </div>
        <span>自动更新</span>
      </div>
      <div className="action-list">
        <button type="button" onClick={() => setActiveTab("trend")}>
          <strong>{latest ? buildRecordTitle(latest) : "暂无最新病历"}</strong>
          <span>{latest?.visitDate || "上传病历后会生成记录"}</span>
        </button>
        <button type="button" onClick={() => setActiveTab("remind")}>
          <strong>{nextReminder?.title || "暂无复查提醒"}</strong>
          <span>{nextReminder?.dueDate || "识别到时间后会自动生成提醒"}</span>
        </button>
      </div>
    </section>
  );
}

function TrendView({ metrics, records, setActiveTab, setQaQuestion }) {
  const catalogMetrics = useMemo(() => flattenMetricCatalog(), []);
  const relatedDepartmentIds = useMemo(() => inferRelatedDepartmentIds(records), [records]);
  const orderedDepartments = useMemo(() => {
    if (!relatedDepartmentIds.length) return METRIC_DEPARTMENT_CATALOG;
    return [...METRIC_DEPARTMENT_CATALOG].sort((a, b) => {
      const aIndex = relatedDepartmentIds.indexOf(a.id);
      const bIndex = relatedDepartmentIds.indexOf(b.id);
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });
  }, [relatedDepartmentIds]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedMetricKey, setSelectedMetricKey] = useState("");
  const [metricSearch, setMetricSearch] = useState("");
  const detailRef = useRef(null);
  const searchText = metricSearch.trim();

  const selectedDepartment =
    METRIC_DEPARTMENT_CATALOG.find((department) => department.id === selectedDepartmentId) || null;
  const selectedGroup =
    selectedDepartment?.groups.find((group) => group.id === selectedGroupId) || selectedDepartment?.groups[0] || null;
  const visibleMetricDefinitions = useMemo(() => {
    if (searchText) {
      return catalogMetrics.filter((definition) => metricDefinitionMatches(definition, searchText));
    }
    if (!selectedDepartment || !selectedGroup) return [];
    return catalogMetrics.filter(
      (definition) => definition.departmentId === selectedDepartment.id && definition.groupId === selectedGroup.id,
    );
  }, [catalogMetrics, searchText, selectedDepartment, selectedGroup]);
  const visibleMetricKey = visibleMetricDefinitions.map((definition) => definition.key).join("|");
  const selectedMetricDefinition =
    visibleMetricDefinitions.find((definition) => definition.key === selectedMetricKey) || visibleMetricDefinitions[0] || null;
  const selectedSeries = useMemo(
    () => (selectedMetricDefinition ? buildSeriesForMetric(metrics, selectedMetricDefinition) : []),
    [metrics, selectedMetricDefinition?.key],
  );
  const selectedValue = selectedMetricDefinition ? displayMetricValue(metrics, selectedMetricDefinition, selectedSeries) : "--";
  const historyRows = useMemo(
    () => (selectedMetricDefinition ? metricHistoryRows(metrics, selectedMetricDefinition, selectedSeries) : []),
    [metrics, selectedMetricDefinition?.key, selectedSeries],
  );
  const latestValue = Number(selectedSeries[selectedSeries.length - 1]?.value ?? 0);
  const previousValue = Number(selectedSeries[selectedSeries.length - 2]?.value ?? latestValue);
  const deltaValue = latestValue - previousValue;
  const decimals = Number.isInteger(selectedMetricDefinition?.decimals) ? selectedMetricDefinition.decimals : 1;
  const threshold = decimals > 0 ? 0.1 : 1;
  const deltaText =
    Math.abs(deltaValue) <= threshold
      ? "变化平稳"
      : `${deltaValue > 0 ? "较前上升" : "较前回落"} ${Math.abs(deltaValue).toFixed(decimals)}`;
  const trendSnapshotDefinitions = useMemo(() => {
    const priorityKeys = [
      "blood",
      "fasting-glucose",
      "oxygen",
      "heart",
      "creatinine",
      "ldl",
      "alt",
      "hba1c",
      "sleep",
      "potassium",
      "steps",
      "tsh",
    ];
    const related = relatedDepartmentIds.length
      ? catalogMetrics.filter((definition) => relatedDepartmentIds.includes(definition.departmentId))
      : [];
    const merged = [
      ...priorityKeys.map((key) => catalogMetrics.find((definition) => definition.key === key)).filter(Boolean),
      ...related,
      ...catalogMetrics,
    ];
    const used = new Set();
    return merged.filter((definition) => {
      if (used.has(definition.key)) return false;
      used.add(definition.key);
      return true;
    }).slice(0, 9);
  }, [catalogMetrics, relatedDepartmentIds]);
  const primarySnapshotDefinition = trendSnapshotDefinitions[0] || selectedMetricDefinition;
  const primarySnapshotSeries = useMemo(
    () => (primarySnapshotDefinition ? buildSeriesForMetric(metrics, primarySnapshotDefinition) : []),
    [metrics, primarySnapshotDefinition?.key],
  );
  const primarySnapshotValue = primarySnapshotDefinition
    ? displayMetricValue(metrics, primarySnapshotDefinition, primarySnapshotSeries)
    : "--";
  const snapshotRows = useMemo(
    () =>
      trendSnapshotDefinitions.slice(1, 7).map((definition) => {
        const series = buildSeriesForMetric(metrics, definition);
        return {
          definition,
          value: displayMetricValue(metrics, definition, series),
        };
      }),
    [metrics, trendSnapshotDefinitions],
  );
  const showHealthOverview = !selectedDepartment && !searchText;
  const showMetricDirectory = Boolean(searchText || selectedDepartment);

  useEffect(() => {
    if (!selectedDepartment) {
      if (selectedGroupId) setSelectedGroupId("");
      return;
    }
    if (selectedDepartment.groups.length && !selectedDepartment.groups.some((group) => group.id === selectedGroupId)) {
      setSelectedGroupId(selectedDepartment.groups[0].id);
    }
  }, [selectedDepartment, selectedGroupId]);

  useEffect(() => {
    if (visibleMetricDefinitions.length && !visibleMetricDefinitions.some((definition) => definition.key === selectedMetricKey)) {
      setSelectedMetricKey(visibleMetricDefinitions[0].key);
      return;
    }
    if (!visibleMetricDefinitions.length && selectedMetricKey) {
      setSelectedMetricKey("");
    }
  }, [selectedMetricKey, visibleMetricDefinitions, visibleMetricKey]);

  function askAboutMetric() {
    if (!selectedMetricDefinition) return;
    setQaQuestion?.(`请结合我的病历和近期指标，帮我解读${selectedMetricDefinition.name}最近是否稳定。`);
    setActiveTab?.("scan");
  }

  function selectMetric(key) {
    const definition = catalogMetrics.find((item) => item.key === key);
    if (definition) {
      setMetricSearch("");
      setSelectedDepartmentId(definition.departmentId);
      setSelectedGroupId(definition.groupId);
    }
    setSelectedMetricKey(key);
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 20);
  }

  return (
    <section className="page-stack trend-page">
      <section className="panel metric-filter-sticky">
        <div className="metric-filter-head">
          <div>
            <h2>指标中心</h2>
            <p>选择科室，查看常用项目。</p>
          </div>
          <button type="button" onClick={askAboutMetric} disabled={!selectedMetricDefinition}>
            <Icon name="message" />
            解读
          </button>
        </div>
        <label className="metric-search-box">
          <Icon name="search" />
          <input
            value={metricSearch}
            onChange={(event) => setMetricSearch(event.target.value)}
            placeholder="搜索血压、肌酐、糖化、睡眠..."
            aria-label="搜索健康指标"
          />
          {metricSearch ? (
            <button type="button" onClick={() => setMetricSearch("")} aria-label="清空搜索">
              清除
            </button>
          ) : null}
        </label>
        <div className="department-strip" aria-label="科室选择">
          {orderedDepartments.map((department) => {
            const active = selectedDepartment?.id === department.id && !searchText;
            const related = relatedDepartmentIds.includes(department.id);
            return (
              <button
                type="button"
                key={department.id}
                className={`${active ? "active" : ""} ${related ? "is-related" : ""}`}
                onClick={() => {
                  setMetricSearch("");
                  if (selectedDepartmentId === department.id) {
                    setSelectedDepartmentId("");
                    setSelectedGroupId("");
                    setSelectedMetricKey("");
                    return;
                  }
                  setSelectedDepartmentId(department.id);
                }}
              >
                <span className="department-icon">
                  <Icon name={department.icon} />
                </span>
                <strong>{department.name}</strong>
                <small>{related ? "就诊相关" : department.note.split("、")[0]}</small>
              </button>
            );
          })}
        </div>
        {!searchText && selectedDepartment ? (
          <div className="metric-group-strip" aria-label="指标小类">
            {selectedDepartment.groups.map((group) => (
              <button
                type="button"
                key={group.id}
                className={selectedGroup?.id === group.id ? "active" : ""}
                onClick={() => setSelectedGroupId(group.id)}
              >
                {group.name}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {showHealthOverview && primarySnapshotDefinition ? (
        <section className="panel home-vitals-panel trend-vitals-panel">
          <div className="section-head compact">
            <div>
              <h2>健康数据总览</h2>
              <p>常用指标和近期变化集中查看。</p>
            </div>
          </div>
          <div className="home-vitals-grid trend-vitals-grid">
            <button
              type="button"
              className="home-vital-chart trend-vital-chart"
              onClick={() => selectMetric(primarySnapshotDefinition.key)}
            >
              <div className="vital-chart-head">
                <div>
                  <span>{primarySnapshotDefinition.name}趋势</span>
                  <strong>
                    {primarySnapshotValue}
                    {primarySnapshotDefinition.unit ? <small>{primarySnapshotDefinition.unit}</small> : null}
                  </strong>
                </div>
                <em>近期记录</em>
              </div>
              <MiniLineChart series={primarySnapshotSeries} compact tone={primarySnapshotDefinition.tone || "primary"} />
            </button>
            <div className="home-vital-list trend-vital-list">
              {snapshotRows.map(({ definition, value }) => (
                <button
                  type="button"
                  className={`vital-mini-row tone-${definition.tone || "primary"}`}
                  key={definition.key}
                  onClick={() => selectMetric(definition.key)}
                >
                  <span className="vital-mini-title">
                    <Icon name={definition.icon || definition.departmentIcon || "trend"} />
                    {definition.name}
                  </span>
                  <strong>
                    {value}
                    {definition.unit ? <small>{definition.unit}</small> : null}
                  </strong>
                  <small>{definition.departmentName} · {definition.groupName}</small>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {showMetricDirectory ? (
        <section className="panel metric-directory-panel">
          <div className="section-head compact">
            <div>
              <h2>{searchText ? "搜索结果" : selectedDepartment?.name || "指标目录"}</h2>
              <p>{searchText ? "匹配科室、小类和指标名称。" : selectedDepartment?.note}</p>
            </div>
          </div>
          {visibleMetricDefinitions.length ? (
            <div className="indicator-grid">
              {visibleMetricDefinitions.map((definition) => {
                const series = buildSeriesForMetric(metrics, definition);
                const active = selectedMetricDefinition?.key === definition.key;
                return (
                  <button
                    type="button"
                    className={`indicator-card ${definition.tone || "primary"} ${active ? "active" : ""}`}
                    key={`${definition.departmentId}-${definition.groupId}-${definition.key}`}
                    onClick={() => selectMetric(definition.key)}
                    aria-pressed={active}
                  >
                    <span className={`spark-icon ${definition.tone || "primary"}`}>
                      <Icon name={definition.icon || definition.departmentIcon || "trend"} />
                    </span>
                    <span className="indicator-copy">
                      <strong>{definition.name}</strong>
                      <small>{definition.departmentName} · {definition.groupName}</small>
                    </span>
                    <b>
                      {displayMetricValue(metrics, definition, series)}
                      {definition.unit ? <small>{definition.unit}</small> : null}
                    </b>
                    <em>{definition.normal}</em>
                  </button>
                );
              })}
            </div>
          ) : (
            <Empty text="没有匹配指标" hint="可以换成科室、检查项目或常见简称继续搜索。" />
          )}
        </section>
      ) : null}

      {selectedMetricDefinition ? (
        <section className="panel indicator-detail-panel" ref={detailRef}>
          <div className="indicator-detail-head">
            <span className={`spark-icon ${selectedMetricDefinition.tone || "primary"}`}>
              <Icon name={selectedMetricDefinition.icon || selectedMetricDefinition.departmentIcon || "trend"} />
            </span>
            <div>
              <h2>{selectedMetricDefinition.name}</h2>
              <p>
                {selectedMetricDefinition.departmentName} · {selectedMetricDefinition.groupName} · {selectedMetricDefinition.normal}
              </p>
            </div>
            <strong>
              {selectedValue}
              {selectedMetricDefinition.unit ? <small>{selectedMetricDefinition.unit}</small> : null}
            </strong>
          </div>
          <MiniLineChart series={selectedSeries} large tone={selectedMetricDefinition.tone || "primary"} />
          <div className="indicator-insight-grid">
            <div>
              <span>近期变化</span>
              <strong className={deltaValue > threshold ? "trend-up" : deltaValue < -threshold ? "trend-down" : ""}>{deltaText}</strong>
            </div>
            <div>
              <span>关注科室</span>
              <strong>{selectedMetricDefinition.departmentName}</strong>
            </div>
            <div>
              <span>记录建议</span>
              <strong>{selectedMetricDefinition.note}</strong>
            </div>
          </div>
          <div className="metric-history-list">
            {historyRows.map((row, index) => (
              <article key={`${row.label}-${index}`}>
                <time>{row.label}</time>
                <strong>{row.value}</strong>
                <span>{row.note}</span>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel trend-record-panel">
        <div className="section-head compact">
          <div>
            <h2>关联病历</h2>
            <p>指标会跟随识别结果和就诊记录更新。</p>
          </div>
        </div>
        {records.length ? (
          <div className="record-list trend-record-grid">
            {records.slice(0, 4).map((record) => (
              <article className="record-item" key={record.id}>
                <div className="record-card-head">
                  <span className="resource-icon record">
                    <Icon name="records" />
                  </span>
                  <div>
                    <time>{formatDate(record.visitDate) || "未填写日期"}</time>
                    <h3>{buildRecordTitle(record)}</h3>
                  </div>
                </div>
                <p>{record.summary || "暂无摘要"}</p>
              </article>
            ))}
          </div>
        ) : (
          <Empty text="暂无关联病历" hint="上传病历后，科室和指标目录会自动关联。" />
        )}
      </section>
    </section>
  );
}

function MiniLineChart({ series, large = false, compact = false, tone = "primary" }) {
  const values = series.map((item) => Number(item.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const gradientId = useId().replace(/:/g, "");
  const points = series.map((item, index) => {
    const x = 16 + (index * 268) / Math.max(series.length - 1, 1);
    const y = 112 - ((Number(item.value) - min) / range) * 78;
    return { ...item, x, y };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  const [activeIndex, setActiveIndex] = useState(Math.max(points.length - 1, 0));
  const activePoint = points[activeIndex] || points[points.length - 1] || points[0] || { x: 16, y: 112, label: "", value: 0 };
  const strokeColor = {
    primary: "#18527f",
    ok: "#176b55",
    warn: "#8f5f18",
    muted: "#6f7f91",
    slate: "#4f647a",
  }[tone] || "#18527f";
  const activeValue = Number(activePoint.value);
  const previousValue = Number(points[Math.max(activeIndex - 1, 0)]?.value ?? activeValue);
  const change = activeValue - previousValue;

  useEffect(() => {
    setActiveIndex(Math.max(points.length - 1, 0));
  }, [series]); // keep the latest point visible when the series changes

  function moveActivePoint(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const viewX = ((event.clientX - rect.left) / rect.width) * 300;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    points.forEach((point, index) => {
      const distance = Math.abs(point.x - viewX);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveIndex(nearestIndex);
  }

  return (
    <div className={`line-chart ${large ? "is-large" : ""} ${compact ? "is-compact" : ""}`} style={{ "--chart-accent": strokeColor }}>
      <div
        className="line-chart-stage"
        onPointerMove={moveActivePoint}
        onPointerDown={moveActivePoint}
        onPointerEnter={moveActivePoint}
        onClick={moveActivePoint}
      >
        <svg viewBox="0 0 300 130" role="img" aria-label="健康指标趋势图">
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.03" />
            </linearGradient>
          </defs>
          {[32, 58, 84, 110].map((y) => (
            <line key={y} x1="16" x2="284" y1={y} y2={y} />
          ))}
          <polygon className="line-fill" points={`16,116 ${polyline} 284,116`} fill={`url(#${gradientId})`} />
          <polyline
            className="trend-line"
            points={polyline}
            fill="none"
            stroke={strokeColor}
            strokeWidth={large ? "3.1" : "2.6"}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line className="trend-focus-line" x1={activePoint.x} x2={activePoint.x} y1="24" y2="116" />
          {points.map((point, index) => {
            const showPoint = !compact || index % 4 === 0 || index === activeIndex || index === points.length - 1;
            if (!showPoint) return null;
            return (
              <circle
                key={`${point.label}-${point.value}`}
                cx={point.x}
                cy={point.y}
                r={index === activeIndex ? (large ? "3.8" : "3.3") : compact ? "1.2" : "1.8"}
                className={index === activeIndex ? "is-active" : ""}
                fill="#fff"
                stroke={strokeColor}
              />
            );
          })}
        </svg>
        <div
          className="chart-tooltip"
          style={{
            left: `${(activePoint.x / 300) * 100}%`,
            top: `${(activePoint.y / 130) * 100}%`,
          }}
        >
          <strong>{activePoint.label}</strong>
          <span>{activePoint.value}</span>
          <small>{change === 0 ? "较前持平" : `${change > 0 ? "较前上升" : "较前下降"} ${Math.abs(change).toFixed(1)}`}</small>
        </div>
      </div>
      {large && (
        <div className="chart-axis">
          {series
            .filter((_, index) => series.length <= 12 || index % 5 === 0 || index === series.length - 1)
            .map((item) => (
              <span key={`${item.label}-${item.value}`}>{item.label}</span>
            ))}
        </div>
      )}
    </div>
  );
}

function polarToCartesian(cx, cy, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeDonutSegment(cx, cy, outerRadius, innerRadius, startAngle, endAngle) {
  const startOuter = polarToCartesian(cx, cy, outerRadius, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, endAngle);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;

  return [
    "M",
    startOuter.x,
    startOuter.y,
    "A",
    outerRadius,
    outerRadius,
    0,
    largeArc,
    0,
    endOuter.x,
    endOuter.y,
    "L",
    endInner.x,
    endInner.y,
    "A",
    innerRadius,
    innerRadius,
    0,
    largeArc,
    1,
    startInner.x,
    startInner.y,
    "Z",
  ].join(" ");
}

function RingChart({ groups, activeIndex, onSelectGroup }) {
  const total = groups.reduce((sum, item) => sum + item.value, 0) || 1;
  const activeGroup = groups[activeIndex] || groups[0] || null;
  let cursor = -90;
  const ringSegments = groups.map((group, index) => {
    const sweep = (group.value / total) * 360;
    const startAngle = cursor;
    const endAngle = cursor + sweep;
    cursor = endAngle;
    const middle = startAngle + sweep / 2;
    const dx = index === activeIndex ? Math.cos((middle - 90) * (Math.PI / 180)) * 7 : 0;
    const dy = index === activeIndex ? Math.sin((middle - 90) * (Math.PI / 180)) * 7 : 0;
    return {
      ...group,
      startAngle,
      endAngle,
      middle,
      dx,
      dy,
    };
  });

  return (
    <button
      type="button"
      className="ring-chart"
      aria-label={`查看${activeGroup?.name || "指标分类"}`}
      onClick={() => onSelectGroup((activeIndex + 1) % Math.max(groups.length, 1))}
    >
      <svg viewBox="0 0 240 240" role="img" aria-label="指标分类图">
        <defs>
          {ringSegments.map((group, index) => (
            <linearGradient id={`ring-grad-${index}`} key={`ring-grad-${group.name}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity="1" />
              <stop offset="100%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity="0.72" />
            </linearGradient>
          ))}
        </defs>
        <ellipse cx="120" cy="134" rx="76" ry="22" className="ring-shadow" />
        <g transform="translate(0, 6)">
          {ringSegments.map((group, index) => {
            const path = describeDonutSegment(120, 118, 86, 50, group.startAngle, group.endAngle);
            const isActive = index === activeIndex;
            return (
              <g key={group.name} transform={`translate(${group.dx}, ${group.dy})`}>
                <path
                  d={path}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                  opacity="0.18"
                  transform="translate(0, 4)"
                />
                <path
                  d={path}
                  fill={`url(#ring-grad-${index})`}
                  className={`ring-segment ${isActive ? "is-active" : "is-muted"}`}
                />
              </g>
            );
          })}
        </g>
        <circle cx="120" cy="124" r="42" className="ring-core" />
      </svg>
      <div>
        <strong>{activeGroup?.value ?? total}</strong>
        <span>{activeGroup?.name || "健康画像"}</span>
      </div>
    </button>
  );
}

function ScanView({
  busy,
  status,
  fileInputRef,
  cameraInputRef,
  cameraInputId,
  libraryInputId,
  onFileChange,
  onOpenCamera,
  onOpenLibrary,
  extract,
  ocrText,
  qaQuestion,
  setQaQuestion,
  qaMessages,
  qaBusy,
  onAskAi,
  onApply,
}) {
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ block: "end" });
  }, [qaMessages, qaBusy]);

  return (
    <section className="page-stack">
      <section className="panel scan-hero">
        <div className="section-head">
          <div>
            <h2>拍照识别</h2>
            <p>拍一下病历、处方、检查单，系统会帮你整理到对应页面。</p>
          </div>
          <span>{status}</span>
        </div>
        <div className="scan-grid">
          <div className="scan-steps">
            <div>
              <b>1</b>
              <span>拍照或上传</span>
            </div>
            <div>
              <b>2</b>
              <span>识别文字</span>
            </div>
            <div>
              <b>3</b>
              <span>整理信息</span>
            </div>
            <div>
              <b>4</b>
              <span>保存档案</span>
            </div>
          </div>
          <div className="upload-actions">
            <button type="button" className={`primary-btn file-trigger ${busy ? "is-disabled" : ""}`} onClick={onOpenCamera} disabled={busy}>
              拍照
            </button>
            <button type="button" className={`secondary-btn file-trigger ${busy ? "is-disabled" : ""}`} onClick={onOpenLibrary} disabled={busy}>
              导入
            </button>
          </div>
        </div>
      </section>

      {extract ? <ExtractionPanel extract={extract} onApply={onApply} busy={busy} /> : null}

      <section className="panel ai-chat-panel">
        <div className="section-head compact">
          <div>
            <h2>灵康问诊</h2>
            <p>可以连续提问，围绕病历、用药、复查和指标变化查看建议。</p>
          </div>
        </div>
        <div className="chat-window" role="log" aria-label="灵康问诊记录">
          {qaMessages.map((message, index) => (
            <article className={`chat-bubble ${message.role === "user" ? "is-user" : "is-ai"} ${message.tone === "error" ? "is-error" : ""}`} key={`${message.role}-${index}`}>
              <span>{message.role === "user" ? "我" : "灵康问诊"}</span>
              <p>{message.content}</p>
              <small>{message.time}</small>
            </article>
          ))}
          {qaBusy && (
            <article className="chat-bubble is-ai is-thinking">
              <span>灵康问诊</span>
              <p>正在结合病历和提醒整理建议...</p>
              <small>请稍候</small>
            </article>
          )}
          <div ref={chatEndRef} />
        </div>
        <form className="chat-input-bar" onSubmit={onAskAi}>
          <input
            value={qaQuestion}
            onChange={(event) => setQaQuestion(event.target.value)}
            placeholder="例如：我下次复查前要注意什么？"
            disabled={busy || qaBusy}
          />
          <button type="submit" disabled={busy || qaBusy || !qaQuestion.trim()}>
            发送
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-head compact">
          <div>
            <h2>识别文字</h2>
            <p>拍照或上传后，识别出的文字会保存在这里，方便核对。</p>
          </div>
        </div>
        {ocrText ? <div className="ocr-box">{ocrText}</div> : <Empty text="暂无识别内容" hint="拍照或上传图片后，这里会显示识别出的文字。" />}
      </section>
    </section>
  );
}

function ProfileCreatorModal({ draft, setDraft, busy, pendingUploadAction, onSubmit, onClose }) {
  const afterText = pendingUploadAction ? "保存后会继续刚才的上传操作。" : "创建后资料会单独归入这个档案。";

  return (
    <div className="profile-create-layer" role="dialog" aria-modal="true" aria-label="创建档案">
      <form className="profile-create-sheet" onSubmit={onSubmit}>
        <div className="compose-sheet-head">
          <div>
            <h2>创建档案</h2>
            <p>{afterText}</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy}>
            关闭
          </button>
        </div>
        <div className="profile-create-grid">
          <label>
            <span>姓名</span>
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="请输入姓名或档案名称"
              autoFocus
            />
          </label>
          <label>
            <span>性别</span>
            <select value={draft.gender} onChange={(event) => setDraft({ ...draft, gender: event.target.value })}>
              <option value="">未填写</option>
              <option value="male">男</option>
              <option value="female">女</option>
              <option value="unknown">其他</option>
            </select>
          </label>
          <label>
            <span>出生日期</span>
            <input
              type="date"
              value={draft.birthDate}
              onChange={(event) => setDraft({ ...draft, birthDate: event.target.value })}
            />
          </label>
          <label>
            <span>手机号</span>
            <input
              value={draft.phone}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
              placeholder="选填"
            />
          </label>
          <label className="wide">
            <span>基础疾病</span>
            <input
              value={draft.conditions}
              onChange={(event) => setDraft({ ...draft, conditions: event.target.value })}
              placeholder="如高血压、糖尿病，选填"
            />
          </label>
          <label className="wide">
            <span>过敏史</span>
            <input
              value={draft.allergies}
              onChange={(event) => setDraft({ ...draft, allergies: event.target.value })}
              placeholder="如青霉素过敏，选填"
            />
          </label>
          <label className="wide">
            <span>备注</span>
            <textarea
              value={draft.note}
              onChange={(event) => setDraft({ ...draft, note: event.target.value })}
              placeholder="可填写照护人、常用医院等信息"
              rows={3}
            />
          </label>
        </div>
        <div className="profile-create-actions">
          <button type="button" className="secondary-btn" onClick={onClose} disabled={busy}>
            取消
          </button>
          <button type="submit" className="primary-btn" disabled={busy || !draft.name.trim()}>
            {busy ? "保存中" : "保存档案"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CameraCaptureModal({ videoRef, canvasRef, busy, canCapture, onCapture, onClose, onFallback }) {
  return (
    <div className="camera-layer" role="dialog" aria-modal="true" aria-label="拍照录入病历">
      <section className="camera-sheet">
        <div className="camera-head">
          <div>
            <h2>拍照录入</h2>
            <p>对准病历、处方或检查单，保持文字清晰后拍摄。</p>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭拍照">
            关闭
          </button>
        </div>
        <div className="camera-preview">
          <video ref={videoRef} playsInline muted autoPlay />
          <div className="camera-frame">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <canvas ref={canvasRef} className="camera-canvas" />
        <div className="camera-actions">
          <button type="button" className="secondary-btn" onClick={onFallback} disabled={busy}>
            系统拍照
          </button>
          <button type="button" className="camera-shutter" onClick={onCapture} disabled={busy || !canCapture} aria-label="拍摄照片">
            <span />
          </button>
          <button type="button" className="primary-btn" onClick={onCapture} disabled={busy || !canCapture}>
            识别
          </button>
        </div>
      </section>
    </div>
  );
}

function ReminderView({
  meta,
  reminders,
  notificationPermission,
  onEnableNotifications,
  reminderDraft,
  setReminderDraft,
  reminderBusy,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}) {
  const permissionText = {
    granted: "手机提醒已开启",
    denied: "通知权限已关闭",
    default: "尚未开启手机提醒",
    unsupported: "站内提醒已开启",
  }[notificationPermission || "default"];
  const pendingReminders = reminders.filter((item) => !item.completed);
  const completedReminders = reminders.filter((item) => item.completed);
  const urgentCount = pendingReminders.filter((item) => {
    const diff = getReminderDayDiff(item.dueDate);
    return typeof diff === "number" && diff <= 1;
  }).length;
  const [composerOpen, setComposerOpen] = useState(false);

  return (
    <section className="page-stack">
      <section className="panel reminder-panel reminder-overview">
        <div className="section-head">
          <div>
            <h2>{meta.title}</h2>
            <p>{meta.subtitle}</p>
          </div>
          <span>{pendingReminders.length} 待办</span>
        </div>
        <div className="reminder-status-strip">
          <div className="reminder-status-card pending">
            <span>待处理</span>
            <strong>{pendingReminders.length}</strong>
          </div>
          <div className="reminder-status-card urgent">
            <span>近期待办</span>
            <strong>{urgentCount}</strong>
          </div>
          <div className="reminder-status-card done">
            <span>已完成</span>
            <strong>{completedReminders.length}</strong>
          </div>
        </div>
        <div className="reminder-permission">
          <div>
            <strong>{permissionText}</strong>
            <p>到期复查、服药和随访任务会及时提醒。</p>
          </div>
          <button type="button" onClick={onEnableNotifications} disabled={notificationPermission === "granted"}>
            {notificationPermission === "granted" ? "已开启" : "开启"}
          </button>
        </div>
        <button type="button" className="reminder-create-entry" onClick={() => setComposerOpen((open) => !open)}>
          <span>
            <Icon name="calendar" />
          </span>
          <div>
            <strong>新增提醒</strong>
            <small>复查、服药、回访或检测</small>
          </div>
          <b>{composerOpen ? "收起" : "添加"}</b>
        </button>
      </section>

      {composerOpen ? (
        <section className="panel reminder-panel reminder-compose">
          <div className="section-head compact">
            <div>
              <h2>新增提醒</h2>
              <p>手动创建或补充识别结果。</p>
            </div>
            <button type="button" className="plain-close-btn" onClick={() => setComposerOpen(false)}>
              关闭
            </button>
          </div>
          <form className="reminder-form" onSubmit={onAddReminder} noValidate>
            <label>
              标题
              <input
                value={reminderDraft.title}
                onChange={(event) => setReminderDraft({ ...reminderDraft, title: event.target.value })}
                placeholder="例如：下周复查"
                required
              />
            </label>
            <label>
              类型
              <select
                value={reminderDraft.type}
                onChange={(event) => setReminderDraft({ ...reminderDraft, type: event.target.value })}
              >
                {["复查", "用药", "随访", "检测"].map((type) => (
                  <option value={type} key={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              日期
              <input
                type="date"
                value={reminderDraft.dueDate}
                onChange={(event) => setReminderDraft({ ...reminderDraft, dueDate: event.target.value })}
                required
              />
            </label>
            <label>
              备注
              <textarea
                rows={3}
                value={reminderDraft.note}
                onChange={(event) => setReminderDraft({ ...reminderDraft, note: event.target.value })}
                placeholder="例如：带上最近 7 天的血压记录"
              />
            </label>
            <div className="template-strip">
              {REMINDER_TEMPLATES.map((item) => (
                <button
                  type="button"
                  key={item.title}
                  onClick={() =>
                    setReminderDraft({
                      title: item.title,
                      type: item.type,
                      dueDate: reminderDraft.dueDate,
                      note: item.note,
                    })
                  }
                >
                  {item.title}
                </button>
              ))}
            </div>
            <button type="submit" className="primary-btn block" disabled={reminderBusy}>
              {reminderBusy ? "保存中" : "保存提醒"}
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel reminder-panel reminder-board">
        <div className="section-head compact reminder-list-head">
          <div>
            <h2>待办事项</h2>
            <p>点击状态切换，横滑任务可删除。</p>
          </div>
          <span>完成 {completedReminders.length}</span>
        </div>
        {reminders.length ? (
          <div className="reminder-task-list">
            {pendingReminders.length ? (
              <div className="reminder-task-group">
                <div className="reminder-group-title">
                  <span>未完成</span>
                  <b>{pendingReminders.length}</b>
                </div>
                {pendingReminders.map((item) => (
                  <ReminderTaskItem
                    item={item}
                    key={item.id}
                    onToggle={onToggleReminder}
                    onDelete={onDeleteReminder}
                  />
                ))}
              </div>
            ) : null}
            {completedReminders.length ? (
              <div className="reminder-task-group completed">
                <div className="reminder-group-title">
                  <span>已完成</span>
                  <b>{completedReminders.length}</b>
                </div>
                {completedReminders.map((item) => (
                  <ReminderTaskItem
                    item={item}
                    key={item.id}
                    onToggle={onToggleReminder}
                    onDelete={onDeleteReminder}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <Empty text={meta.empty} hint="识别到复查时间后，这里会自动生成提醒。" />
        )}
      </section>
    </section>
  );
}

function ReminderTaskItem({ item, onToggle, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const touchStartRef = useRef(null);
  const tone = getReminderTone(item);
  const iconName = getReminderTypeIcon(item.type);
  const statusText = getReminderStatusText(item);
  const helperText = item.pending ? "正在保存" : item.localOnly ? "已加入当前列表" : item.note || item.type || "暂无备注";

  function handleTouchStart(event) {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event) {
    const start = touchStartRef.current;
    const touch = event.changedTouches?.[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    setIsOpen(deltaX < 0 ? true : !isOpen);
  }

  function handleToggle(event) {
    event.stopPropagation();
    setIsOpen(false);
    onToggle(item);
  }

  function handleDelete(event) {
    event.stopPropagation();
    setIsOpen(false);
    onDelete(item);
  }

  return (
    <div
      className={`reminder-swipe ${isOpen ? "is-open" : ""}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button type="button" className="reminder-delete" onClick={handleDelete} aria-label={`删除${item.title || "提醒"}`}>
        <Icon name="trash" />
        <span>删除</span>
      </button>
      <article className={`reminder-task is-${tone} ${item.completed ? "is-completed" : ""}`}>
        <div className="task-icon">
          <Icon name={item.completed ? "check" : iconName} />
        </div>
        <div className="task-content">
          <div className="task-title-row">
            <h3>{item.title || "未命名提醒"}</h3>
            <span className="task-type">{item.type || "提醒"}</span>
          </div>
          <p>{helperText}</p>
          <div className="task-meta">
            <span>{formatDate(item.dueDate) || "未定日期"}</span>
            <b>{statusText}</b>
          </div>
        </div>
        <button
          type="button"
          className={`task-check ${item.completed ? "is-done" : ""}`}
          onClick={handleToggle}
          aria-label={item.completed ? "设为未完成" : "设为已完成"}
        >
          <Icon name={item.completed ? "check" : "bell"} />
        </button>
      </article>
    </div>
  );
}

function getReminderDayDiff(dueDate) {
  if (!dueDate) return null;
  const due = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}

function getReminderTone(item) {
  if (item.completed) return "done";
  const diff = getReminderDayDiff(item.dueDate);
  if (typeof diff !== "number") return "normal";
  if (diff < 0) return "overdue";
  if (diff <= 1) return "urgent";
  if (diff <= 3) return "soon";
  return "normal";
}

function getReminderStatusText(item) {
  if (item.completed) return "已完成";
  const diff = getReminderDayDiff(item.dueDate);
  if (typeof diff !== "number") return "待安排";
  if (diff < 0) return `逾期 ${Math.abs(diff)} 天`;
  if (diff === 0) return "今天";
  if (diff === 1) return "明天";
  if (diff <= 7) return `${diff} 天后`;
  return "待处理";
}

function getReminderTypeIcon(type = "") {
  if (type.includes("用药")) return "pill";
  if (type.includes("检测")) return "pulse";
  if (type.includes("随访")) return "users";
  return "calendar";
}

const DAILY_COMMENT_POOL = [
  { author: "小林", role: "患者", text: "我也会把检查单先拍下来，复查当天找资料快很多。", location: "成都" },
  { author: "清晨记录", role: "患者", text: "这种整理方式挺适合长期随访，日期一清楚就不容易漏。", location: "杭州" },
  { author: "陪诊小周", role: "家属", text: "家里老人复查前我会先看一遍提醒，心里更有数。", location: "重庆" },
  { author: "门诊护士", role: "医护", text: "报告、药盒、复查时间放在一起，现场沟通会省很多时间。", location: "天津" },
  { author: "全科医生", role: "医生", text: "连续记录比单次结果更有参考价值，尤其是慢病管理。", location: "上海" },
  { author: "阿南", role: "患者", text: "我以前总忘记药名，现在拍药盒以后方便多了。", location: "广州" },
  { author: "营养师小陈", role: "医护", text: "饮食照片和指标放一起看，很多波动原因会更清楚。", location: "南京" },
  { author: "复查日记", role: "患者", text: "提醒里写清楚医院和科室，出门前检查一遍就够了。", location: "武汉" },
  { author: "康复治疗师", role: "康复", text: "恢复期不要只看一天数据，连续一周的变化更重要。", location: "苏州" },
  { author: "家属阿敏", role: "家属", text: "这个页面家属也能看懂，该带什么一眼就清楚。", location: "宁波" },
  { author: "用户小禾", role: "患者", text: "我现在会把报告结论和医生建议一起保存，回家再看也不乱。", location: "厦门" },
  { author: "心内科医生", role: "医生", text: "血压、用药时间和作息放在一起看，会更容易判断。", location: "北京" },
  { author: "药师小顾", role: "医护", text: "药名和规格最好一起拍，后面核对剂量不会混。", location: "西安" },
  { author: "病历抽屉", role: "患者", text: "我家里也有一堆单子，先拍照归档真的省事。", location: "长沙" },
  { author: "慢病随访", role: "医生", text: "能自动生成提醒很关键，很多患者就是漏在复查时间上。", location: "青岛" },
  { author: "用户阿青", role: "患者", text: "文字不用写太多，能把重点保存下来就很好。", location: "福州" },
];

function getPostCommentCount(post) {
  const statCount = Number(post?.stats?.comments);
  const listCount = post?.comments?.length || 0;
  return Math.max(Number.isFinite(statCount) ? statCount : 0, listCount);
}

function buildDisplayComments(post) {
  const targetCount = getPostCommentCount(post);
  const realComments = post?.comments || [];
  return Array.from({ length: targetCount }, (_, index) => {
    const fallback = DAILY_COMMENT_POOL[(index + String(post?.id || "").length) % DAILY_COMMENT_POOL.length];
    const comment = realComments[index] || fallback;
    return {
      author: comment.author,
      role: comment.role || "患者",
      text: comment.text,
      time: comment.time || (index < 3 ? `${(index + 1) * 6} 分钟前` : index < 12 ? `${index + 1} 小时前` : "昨天"),
      location: comment.location || fallback.location,
      likes: comment.likes ?? Math.max(2, Math.round((targetCount * 8 + index * 13) % 186)),
      avatar: comment.avatar || comment.author?.slice?.(0, 1) || "评",
    };
  });
}

function CommunityView({
  topics,
  posts,
  filter,
  setFilter,
  selectedPost,
  setSelectedPostId,
  postDraft,
  setPostDraft,
  publishPost,
  commentText,
  setCommentText,
  onAddComment,
}) {
  const [composerOpen, setComposerOpen] = useState(false);

  function handlePostMediaChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPostDraft({
      ...postDraft,
      mediaUrl: url,
      mediaType: file.type.startsWith("video/") ? "video" : "image",
      mediaName: file.name,
    });
    event.target.value = "";
  }

  function clearPostMedia() {
    setPostDraft({ ...postDraft, mediaUrl: "", mediaType: "text", mediaName: "" });
  }

  function handlePublishSubmit(event) {
    const hasTitle = Boolean(postDraft.title.trim());
    publishPost(event);
    if (hasTitle) setComposerOpen(false);
  }

  const postColumns = [[], []];
  posts.forEach((post, index) => {
    postColumns[index % 2].push(post);
  });

  if (selectedPost) {
    const displayComments = buildDisplayComments(selectedPost);
    const detailPost = {
      ...selectedPost,
      comments: displayComments,
      stats: { ...(selectedPost.stats || {}), comments: displayComments.length },
    };

    return (
      <section className="page-stack community-page community-detail-page">
        <button type="button" className="back-btn" onClick={() => setSelectedPostId(null)}>
          返回社区
        </button>
        <article className="post-detail">
          <PostCover post={selectedPost} large />
          <div className="post-head">
            <div>
              <span className="role-chip">{selectedPost.role}</span>
              <h2>{selectedPost.title}</h2>
              <p>{selectedPost.summary}</p>
            </div>
            <div className="post-meta">
              <strong>{selectedPost.author}</strong>
              <span>{selectedPost.time}</span>
            </div>
          </div>

          <div className="post-tags">
            {selectedPost.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="post-content">{selectedPost.content}</div>

          <PostStats post={detailPost} />

          <div className="comment-panel">
            <div className="comment-panel-head">
              <div>
                <h2>评论 {displayComments.length}</h2>
                <p>日常交流和复查经验</p>
              </div>
            </div>

            <form className="comment-quick-form" onSubmit={onAddComment}>
              <input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="说点什么..."
              />
              <button type="submit" disabled={!commentText.trim()}>
                发送
              </button>
            </form>

            <div className="comment-list">
              {displayComments.map((comment, index) => (
                <article key={`${selectedPost.id}-${index}`}>
                  <div className="comment-avatar">{comment.avatar}</div>
                  <div className="comment-main">
                    <div className="comment-author-row">
                      <strong>{comment.author}</strong>
                      <span>{comment.role}</span>
                    </div>
                    <p>{comment.text}</p>
                    <div className="comment-action-row">
                      <small>{comment.time} {comment.location}</small>
                      <button type="button">回复</button>
                      <span>
                        <Icon name="heart" />
                        {comment.likes}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="page-stack community-page">
      <section className="community-composer">
        <div className="section-head compact">
          <div>
            <h2>医疗社区</h2>
            <p>门诊、饮食、用药和康复记录。</p>
          </div>
          <button type="button" className="community-publish-action" onClick={() => setComposerOpen(true)} aria-label="发布动态">
            <i className="publish-plus-mark" aria-hidden="true">
              <Icon name="plus" />
            </i>
            <b>发布</b>
          </button>
        </div>
      </section>

      <div className="topic-strip">
        {topics.map((topic) => (
          <button type="button" key={topic} className={filter === topic ? "active-chip" : ""} onClick={() => setFilter(topic)}>
            {topic}
          </button>
        ))}
      </div>

      <section className="community-grid" aria-label="医疗社区帖子">
        {postColumns.map((column, columnIndex) => (
          <div className="community-column" key={`community-column-${columnIndex}`}>
            {column.map((post) => (
              <CommunityPostCard post={post} key={post.id} onOpen={() => setSelectedPostId(post.id)} />
            ))}
          </div>
        ))}
      </section>

      {composerOpen ? (
          <section className="community-compose-sheet community-compose-popover">
            <div className="compose-sheet-head">
              <div>
                <h2>发布动态</h2>
                <p>分享记录</p>
              </div>
              <button type="button" onClick={() => setComposerOpen(false)} aria-label="关闭发布面板">
                关闭
              </button>
            </div>
            <form onSubmit={handlePublishSubmit} className="post-form">
              <div className="post-form-grid">
                <label>
                  身份
                  <select value={postDraft.role} onChange={(event) => setPostDraft({ ...postDraft, role: event.target.value })}>
                    {["患者", "医生", "护士", "康复"].map((role) => (
                      <option value={role} key={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  话题
                  <select value={postDraft.topic} onChange={(event) => setPostDraft({ ...postDraft, topic: event.target.value })}>
                    {topics.filter((item) => item !== "推荐").map((topic) => (
                      <option value={topic} key={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                标题
                <input
                  value={postDraft.title}
                  onChange={(event) => setPostDraft({ ...postDraft, title: event.target.value })}
                  placeholder="例如：今天复查回来，医生让我继续记录血压"
                />
              </label>
              <label>
                内容
                <textarea
                  rows={2}
                  value={postDraft.summary}
                  onChange={(event) => setPostDraft({ ...postDraft, summary: event.target.value })}
                  placeholder="写下门诊、饮食、用药或康复记录"
                />
              </label>
              <div className="media-tools">
                <label className="media-upload">
                  <input type="file" accept="image/*,video/*" onChange={handlePostMediaChange} />
                  <Icon name="upload" />
                  <span>添加图片/视频</span>
                </label>
                {postDraft.mediaUrl && (
                  <div className="post-media-preview">
                    {postDraft.mediaType === "video" ? (
                      <video src={postDraft.mediaUrl} muted playsInline controls />
                    ) : (
                      <img src={postDraft.mediaUrl} alt={postDraft.mediaName || "帖子封面"} />
                    )}
                    <div>
                      <strong>{postDraft.mediaType === "video" ? "视频封面" : "图片封面"}</strong>
                      <span>{postDraft.mediaName || "已选择媒体"}</span>
                    </div>
                    <button type="button" onClick={clearPostMedia}>
                      移除
                    </button>
                  </div>
                )}
              </div>
              <button type="submit" className="primary-btn block">
                发布动态
              </button>
            </form>
          </section>
      ) : null}
    </section>
  );
}

function CommunityPostCard({ post, onOpen }) {
  return (
    <article className="post-card" onClick={onOpen}>
      <PostCover post={post} />
      <div className="post-card-body">
        <span className="role-chip">{post.role}</span>
        <h3>{post.title}</h3>
        <p>{post.summary}</p>
        <div className="post-card-meta">
          <strong>{post.author}</strong>
          <span>{post.time}</span>
        </div>
        <PostStats post={post} compact />
      </div>
    </article>
  );
}

function PostStats({ post, compact = false }) {
  const stats = post.stats || {};
  const saves = stats.saves ?? stats.favorites ?? Math.max(0, Math.round((stats.likes || 0) * 0.32));
  const commentCount = getPostCommentCount(post);

  return (
    <div className={`${compact ? "post-card-stats" : "post-stats"} post-stat-row`}>
      <span>
        <Icon name="heart" />
        {stats.likes || 0}
      </span>
      <span>
        <Icon name="message" />
        {commentCount}
      </span>
      <span>
        <Icon name="bookmark" />
        {saves}
      </span>
      {!compact && (
        <span>
          <Icon name="eye" />
          {stats.views || 0}
        </span>
      )}
    </div>
  );
}

function PostCover({ post, large = false }) {
  if (post.coverType === "video") {
    return (
      <div className={`post-cover post-cover-video ${large ? "is-large" : ""}`}>
        {post.video ? (
          <video src={post.video} poster={post.image || undefined} controls={large} muted={!large} playsInline preload="metadata" />
        ) : post.image ? (
          <img src={post.image} alt={post.title} />
        ) : (
          <div className="post-video-fallback">
            <Icon name="video" />
          </div>
        )}
        <span className="video-badge">
          <Icon name="play" />
          {post.videoDuration || "视频"}
        </span>
      </div>
    );
  }

  if (post.coverType === "image" && post.image) {
    return (
      <div className={`post-cover ${large ? "is-large" : ""}`}>
        <img src={post.image} alt={post.title} />
      </div>
    );
  }

  const text = post.coverText || post.title;
  return (
    <div className={`post-cover post-cover-text ${large ? "is-large" : ""} ${post.accent ? `accent-${post.accent}` : ""}`}>
      <span>{post.topic}</span>
      <strong>{text}</strong>
      <small>{post.role}</small>
    </div>
  );
}

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.72",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke",
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4.2 10.8 12 4.6l7.8 6.2" />
          <path d="M6.3 9.8v9.1c0 .7.5 1.2 1.2 1.2h9c.7 0 1.2-.5 1.2-1.2V9.8" />
          <path d="M9.7 20.1v-5.2h4.6v5.2" />
          <path d="M12 8.5v3.4" />
          <path d="M10.3 10.2h3.4" />
        </svg>
      );
    case "trend":
      return (
        <svg {...common}>
          <rect x="4.3" y="4.7" width="15.4" height="14.6" rx="2.3" />
          <path d="M7.3 15.7 10 12.4l2.5 1.9 4.2-5.5" />
          <path d="M14.8 8.8h1.9v2" />
          <circle cx="10" cy="12.4" r="1" fill="currentColor" stroke="none" />
          <circle cx="12.5" cy="14.3" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "scan":
      return (
        <svg {...common}>
          <path d="M7.2 4.8H5.1v2.4" />
          <path d="M18.9 7.2V4.8h-2.1" />
          <path d="M5.1 16.8v2.4h2.1" />
          <path d="M16.8 19.2h2.1v-2.4" />
          <rect x="8.3" y="7.5" width="7.4" height="9" rx="1.7" />
          <path d="M10.3 10.3h3.4" />
          <path d="M10.3 12.6h3.1" />
          <path d="M7.4 12h9.2" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.6" cy="10.6" r="5.6" />
          <path d="m15.1 15.1 4.1 4.1" />
          <path d="M8.4 10.6h4.4" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 7.1v9.8" />
          <path d="M7.1 12h9.8" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M12 4.5c-2.8 0-5 2.2-5 5v2.4c0 .8-.2 1.6-.7 2.3l-1 1.6h13.4l-1-1.6c-.5-.7-.7-1.5-.7-2.3V9.5c0-2.8-2.2-5-5-5Z" />
          <path d="M9.9 18.8a2.1 2.1 0 0 0 4.2 0" />
          <path d="M17.5 5.8c.9.5 1.5 1.3 1.8 2.3" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5.2 12.4 4.1 4 9.5-9.2" />
          <path d="M19.1 12a7.1 7.1 0 1 1-2.1-5" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M5.6 7.2h12.8" />
          <path d="M9.1 7.2V5.3h5.8v1.9" />
          <path d="m8 10.1.5 8.2c0 .7.6 1.2 1.3 1.2h4.4c.7 0 1.2-.5 1.3-1.2l.5-8.2" />
          <path d="M10.4 11.5v5.1" />
          <path d="M13.6 11.5v5.1" />
        </svg>
      );
    case "pill":
      return (
        <svg {...common}>
          <path d="M9.1 14.9 14.9 9.1" />
          <rect x="4.8" y="8.2" width="14.4" height="7.6" rx="3.8" transform="rotate(-45 12 12)" />
          <path d="M15.2 16.6h3.7" />
          <path d="M17.1 14.7v3.8" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <circle cx="9.2" cy="8.3" r="2.5" />
          <path d="M4.8 19a4.9 4.9 0 0 1 8.8-3" />
          <circle cx="16.1" cy="9.4" r="2.1" />
          <path d="M13.7 19a4.3 4.3 0 0 1 5.8-3.6" />
        </svg>
      );
    case "records":
      return (
        <svg {...common}>
          <path d="M6.2 3.9h8.6l3.3 3.3v12.9H6.2z" />
          <path d="M14.8 3.9v3.4h3.3" />
          <path d="M9 11h6" />
          <path d="M9 13.7h5.3" />
          <path d="M9 16.4h3.7" />
          <path d="M11.1 8.2h2.1" />
          <path d="M12.2 7.1v2.1" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="4.4" y="5.2" width="15.2" height="14.2" rx="2.4" />
          <path d="M8.2 3.9v3.2" />
          <path d="M15.8 3.9v3.2" />
          <path d="M4.4 9h15.2" />
          <path d="m8.2 14.5 1.8 1.8 4.2-4.4" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <path d="M8.1 16.7H7.2a3.5 3.5 0 0 1-.5-7 5.2 5.2 0 0 1 10.1 1.5h.3a2.7 2.7 0 0 1 0 5.5h-1.1" />
          <path d="M12 16.3V8.1" />
          <path d="m8.9 11.1 3.1-3 3.1 3" />
          <path d="M8.7 19.4h6.6" />
        </svg>
      );
    case "pie":
      return (
        <svg {...common}>
          <path d="M11.8 4.5a7.5 7.5 0 1 0 7.5 7.5h-7.5z" />
          <path d="M13.4 3.9v6.5h6.5a6.5 6.5 0 0 0-6.5-6.5Z" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 19.3s-6.8-4.1-8.2-8.1C2.9 8.6 4.5 6.1 7 6.1c1.5 0 2.8.8 3.6 2 0.8-1.2 2.1-2 3.6-2 2.5 0 4.1 2.5 3.2 5.1C18.8 15.2 12 19.3 12 19.3Z" />
        </svg>
      );
    case "message":
      return (
        <svg {...common}>
          <path d="M5.2 6.2h13.6v9.1H9.5l-4.3 3.2V6.2Z" />
          <path d="M8.6 10.2h6.8" />
          <path d="M8.6 13h4.8" />
        </svg>
      );
    case "bookmark":
      return (
        <svg {...common}>
          <path d="M7.2 4.8h9.6v15l-4.8-2.9-4.8 2.9V4.8Z" />
        </svg>
      );
    case "eye":
      return (
        <svg {...common}>
          <path d="M3.9 12s2.8-5.1 8.1-5.1 8.1 5.1 8.1 5.1-2.8 5.1-8.1 5.1S3.9 12 3.9 12Z" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
    case "play":
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <path d="M8.5 5.7v12.6L18 12 8.5 5.7Z" />
        </svg>
      );
    case "video":
      return (
        <svg {...common}>
          <rect x="4.5" y="6.8" width="11.2" height="10.4" rx="2" />
          <path d="m15.7 10 4-2.3v8.6l-4-2.3" />
        </svg>
      );
    case "blood-pressure":
      return (
        <svg {...common}>
          <rect x="4.8" y="5.8" width="14.4" height="10.8" rx="2.2" />
          <path d="M7.6 12h2.3l1.1-2.5 2 5 1.2-2.5h2.2" />
          <path d="M9.2 19h5.6" />
          <path d="M12 16.6V19" />
        </svg>
      );
    case "glucose":
      return (
        <svg {...common}>
          <path d="M12 3.9s5.3 5.8 5.3 10a5.3 5.3 0 0 1-10.6 0c0-4.2 5.3-10 5.3-10Z" />
          <path d="M9.7 13h4.6" />
          <path d="M12 10.7v4.6" />
        </svg>
      );
    case "oxygen":
      return (
        <svg {...common}>
          <circle cx="10.1" cy="11.1" r="4.3" />
          <path d="M15 15.9h4.1" />
          <path d="M17.1 13.8v4.1" />
          <path d="M7.4 11.1a2.7 2.7 0 0 1 5.4 0" />
        </svg>
      );
    case "sleep":
      return (
        <svg {...common}>
          <path d="M16.6 16.8A7.1 7.1 0 0 1 8.8 6.1 7.3 7.3 0 1 0 16.6 16.8Z" />
          <path d="M17.4 5.4h2.6l-2.8 3h2.9" />
          <path d="M13.9 4.1h1.8l-2 2.2h2" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...common}>
          <path d="M12 19.1s-6.5-4-7.8-7.8C3.4 8.9 4.9 6.6 7.2 6.6c1.5 0 2.7.8 3.4 2 0.7-1.2 1.9-2 3.4-2 2.3 0 3.8 2.3 3 4.7" />
          <path d="M6.4 13.2h3l1-2.1 2.1 4.6 1.2-2.5h3.9" />
        </svg>
      );
    case "temperature":
      return (
        <svg {...common}>
          <path d="M10.2 14.2V6.8a2.8 2.8 0 0 1 5.6 0v7.4a4.2 4.2 0 1 1-5.6 0Z" />
          <path d="M13 8.2h3.1" />
          <path d="M13 11h3.1" />
          <circle cx="13" cy="17" r="1.3" />
        </svg>
      );
    case "breath":
      return (
        <svg {...common}>
          <path d="M11.7 11.6c-1.4-2.1-2.9-3.2-4.6-3.2-1.7 0-3 1.4-3 3.2v5.7c0 1 .8 1.8 1.8 1.8 2.5 0 4.5-2.1 5.8-5.7" />
          <path d="M12.3 11.6c1.4-2.1 2.9-3.2 4.6-3.2 1.7 0 3 1.4 3 3.2v5.7c0 1-.8 1.8-1.8 1.8-2.5 0-4.5-2.1-5.8-5.7" />
          <path d="M12 4.8v8.4" />
        </svg>
      );
    case "steps":
      return (
        <svg {...common}>
          <path d="M8.2 5.1c1.3-.3 2.5.7 2.3 2l-.4 2.5c-.2 1.1-1.1 1.9-2.2 1.9-1.4 0-2.5-1.2-2.2-2.6l.4-2.2c.1-.8.9-1.4 2.1-1.6Z" />
          <path d="M15.8 12.5c1.3-.3 2.5.7 2.3 2l-.4 2.5c-.2 1.1-1.1 1.9-2.2 1.9-1.4 0-2.5-1.2-2.2-2.6l.4-2.2c.1-.8.9-1.4 2.1-1.6Z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

function Fact({ label, value }) {
  return (
    <div className="fact-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Empty({ text, hint }) {
  return (
    <div className="empty-state">
      <strong>{text}</strong>
      <span>{hint}</span>
    </div>
  );
}
