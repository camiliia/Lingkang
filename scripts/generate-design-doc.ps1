$ErrorActionPreference = "Stop"

$Root = "D:\Electronic Medical Record"
$Template = "C:\Users\26597\Downloads\附件7-4.16更新-2026年四川省大学生计算机设计大赛暨中国大学生计算机设计大赛四川省级赛-作品提交要求\附件7-4.16更新-2026年四川省大学生计算机设计大赛暨中国大学生计算机设计大赛四川省级赛-作品提交要求\4C2026参赛作品提交要求\01 软件应用与开发作品提交要求\3 软件应用与开发类作品设计和开发文档模板（2026版）.docx"
$OutDir = Join-Path $Root "docs"
$ShotDir = Join-Path $OutDir "screenshots"
$DocxPath = Join-Path $OutDir "灵康-软件应用与开发类作品设计和开发文档.docx"
$PdfPath = Join-Path $OutDir "灵康-软件应用与开发类作品设计和开发文档.pdf"
$TempDocxPath = Join-Path $OutDir "lingkang-design-doc-temp.docx"

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

function Shot($name) {
  $path = Join-Path $ShotDir $name
  if (-not (Test-Path -LiteralPath $path)) {
    throw "截图不存在：$path"
  }
  return $path
}

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

try {
  $doc = $word.Documents.Add()
  $selection = $word.Selection

  $doc.PageSetup.TopMargin = $word.CentimetersToPoints(2.2)
  $doc.PageSetup.BottomMargin = $word.CentimetersToPoints(2.0)
  $doc.PageSetup.LeftMargin = $word.CentimetersToPoints(2.3)
  $doc.PageSetup.RightMargin = $word.CentimetersToPoints(2.3)

  function Set-Font($font, $size, $bold = $false, $italic = $false) {
    $selection.Font.NameFarEast = $font
    $selection.Font.Name = "Times New Roman"
    $selection.Font.Size = [single]$size
    $selection.Font.Bold = [int]$bold
    $selection.Font.Italic = [int]$italic
  }

  function Add-Para($text = "", $size = 10.5, $bold = $false, $align = 0) {
    $selection.Style = $doc.Styles.Item(-1)
    Set-Font "宋体" $size $bold $false
    $selection.ParagraphFormat.Alignment = $align
    $selection.ParagraphFormat.LineSpacingRule = 0
    $selection.ParagraphFormat.SpaceAfter = 4
    if ($text.Length -gt 0) { $selection.TypeText($text) }
    $selection.TypeParagraph()
  }

  function Add-Heading1($text) {
    $selection.Style = $doc.Styles.Item(-2)
    Set-Font "黑体" 22 $true $false
    $selection.ParagraphFormat.Alignment = 1
    $selection.ParagraphFormat.SpaceBefore = 8
    $selection.ParagraphFormat.SpaceAfter = 10
    $selection.TypeText($text)
    $selection.TypeParagraph()
  }

  function Add-Heading2($text) {
    $selection.Style = $doc.Styles.Item(-3)
    Set-Font "黑体" 16 $true $false
    $selection.ParagraphFormat.Alignment = 0
    $selection.ParagraphFormat.SpaceBefore = 6
    $selection.ParagraphFormat.SpaceAfter = 6
    $selection.TypeText($text)
    $selection.TypeParagraph()
  }

  function Add-Heading3($text) {
    $selection.Style = $doc.Styles.Item(-4)
    Set-Font "黑体" 12 $true $false
    $selection.ParagraphFormat.Alignment = 0
    $selection.ParagraphFormat.SpaceBefore = 4
    $selection.ParagraphFormat.SpaceAfter = 4
    $selection.TypeText($text)
    $selection.TypeParagraph()
  }

  function Add-Bullets($items) {
    foreach ($item in $items) {
      Add-Para "· $item"
    }
  }

  function Add-Numbered($items) {
    $i = 1
    foreach ($item in $items) {
      Add-Para "$i. $item"
      $i += 1
    }
  }

  function Add-Table($headers, $rows) {
    $rowCount = $rows.Count + 1
    $colCount = $headers.Count
    $table = $doc.Tables.Add($selection.Range, $rowCount, $colCount)
    $table.Borders.Enable = 1
    $table.Range.Font.NameFarEast = "宋体"
    $table.Range.Font.Name = "Times New Roman"
    $table.Range.Font.Size = 9
    $table.Rows.Item(1).Range.Font.Bold = 1
    $table.Rows.Item(1).Shading.BackgroundPatternColor = 15132390

    for ($c = 1; $c -le $colCount; $c++) {
      $table.Cell(1, $c).Range.Text = [string]$headers[$c - 1]
    }

    for ($r = 0; $r -lt $rows.Count; $r++) {
      $row = $rows[$r]
      for ($c = 1; $c -le $colCount; $c++) {
        $table.Cell($r + 2, $c).Range.Text = [string]$row[$c - 1]
      }
    }

    $table.AutoFitBehavior(2) | Out-Null
    $selection.SetRange($table.Range.End, $table.Range.End)
    $selection.TypeParagraph()
  }

  function Add-Image($path, $caption, $desc = "", $widthCm = 7.2) {
    Add-Para $caption 9 $true 1
    $shape = $selection.InlineShapes.AddPicture($path, $false, $true)
    $shape.LockAspectRatio = -1
    $shape.Width = $word.CentimetersToPoints($widthCm)
    $selection.ParagraphFormat.Alignment = 1
    $selection.TypeParagraph()
    if ($desc.Length -gt 0) {
      Add-Para $desc 9 $false 1
    }
  }

  function Add-PageBreak() {
    $selection.InsertBreak(7)
  }

  # Cover
  Add-Para "中国大学生计算机设计大赛" 18 $true 1
  Add-Para "软件应用与开发类作品设计和开发文档" 20 $true 1
  Add-Para "" 12
  Add-Para "作品编号：　　　　　　　　　　　　" 12 $false 1
  Add-Para "作品名称：灵康 - 智能病历与健康管理移动端系统" 12 $true 1
  Add-Para "版本编号：V1.0.0" 12 $false 1
  Add-Para "填写日期：2026年5月4日" 12 $false 1
  Add-Para "" 12
  Add-Para "文档说明" 12 $true 0
  Add-Para "本文档依据《软件应用与开发类作品设计和开发文档模板（2026版）》撰写，面向移动应用（非游戏类）作品提交场景，围绕作品需求、总体架构、详细设计、测试、安装使用和项目总结进行说明。系统涉及 OCR、视觉识别与大模型结构化提取，文档中已补充 AI 使用说明、关键提示词样例和素材版权说明。"
  Add-PageBreak

  Add-Heading1 "目 录"
  $tocRange = $selection.Range
  $doc.TablesOfContents.Add($tocRange, $true, 1, 3) | Out-Null
  $selection.SetRange($tocRange.End, $tocRange.End)
  Add-PageBreak

  # Chapter 1
  Add-Heading1 "第一章 需求分析"
  Add-Heading2 "1.1 开发背景"
  Add-Para "慢病复诊、术后康复和长期随访患者通常需要保存大量处方、检查单、影像报告、用药说明和复查计划。现实场景中，病历资料经常以纸质照片、聊天记录或零散 PDF 形式分散保存，用户再次就诊时难以及时找到关键信息，也容易漏服药、漏复查。灵康面向个人及家庭医疗资料管理场景，目标是通过移动端拍照、病历上传、OCR 识别和大模型结构化提取，把原始病历资料转化为可持续维护的病历、用药、指标和提醒数据。"
  Add-Para "本作品不是简单的文件夹式病历保存工具，而是强调《上传一次、自动分类、自动联动》。识别出的药品写入用药管理，识别出的就诊信息写入病历档案，识别出的复查时间自动生成提醒，识别出的检查指标用于趋势图表展示，从而减少重复录入，提高健康管理效率。"

  Add-Heading2 "1.2 面向用户"
  Add-Bullets @(
    "慢性病患者：需要长期记录血压、血糖、血氧、心率等指标，并定期复诊。",
    "术后及康复人群：需要保存随访病历、康复建议和下一次复查计划。",
    "家庭照护者：需要帮助老人或家属整理病历、药品和提醒任务。",
    "基层医疗与随访人员：需要快速了解患者近期资料，减少问诊前的信息整理成本。"
  )

  Add-Heading2 "1.3 竞品与差异分析"
  Add-Table @("维度", "常见健康记录/备忘工具", "普通病历夹类应用", "灵康作品方案") @(
    @("资料录入", "以手工输入和普通备忘为主", "支持照片或文件保存", "支持拍照、图片/PDF 上传和病历识别"),
    @("数据结构化", "缺少医疗字段结构", "多停留在原始图片或文本", "提取医院、科室、医生、药品、指标、复查时间等字段"),
    @("页面联动", "提醒、药品、记录割裂", "通常只按文件分类", "病历、用药、指标、提醒、AI 问答同步更新"),
    @("移动端体验", "通用表单较多", "查找资料效率有限", "底部五栏导航，灵拍居中，重点入口突出"),
    @("智能能力", "少量文字整理", "缺少上下文问答", "支持识别后结构化写入和围绕当前档案问答")
  )

  Add-Heading2 "1.4 功能需求"
  Add-Table @("模块", "核心需求", "实现要点") @(
    @("登录与档案", "用户登录后选择个人档案", "Bearer Token 认证；多档案独立归档"),
    @("首页工作台", "集中展示病历录入、提醒、指标和最近动态", "轮播图、快捷入口、数据快照、近期动态"),
    @("灵拍识别", "支持拍照或上传病历资料", "相机调用、系统拍照降级、图片/PDF 导入"),
    @("结构化写入", "识别结果自动映射业务表", "records、medications、metrics、reminders 联动写入"),
    @("趋势图表", "观察患者身体数据变化", "折线趋势、指标卡、分类环图、交互提示"),
    @("提醒任务", "创建复查/用药/随访提醒", "手动新增、自动生成、浏览器通知"),
    @("医疗社区", "浏览和发布医疗经验帖子", "分类信息流、图片/视频封面、评论与收藏")
  )

  Add-Heading2 "1.5 性能与质量需求"
  Add-Bullets @(
    "响应速度：移动端首页与主要页面首屏应快速展示，上传识别过程提供状态反馈。",
    "易用性：导航不超过五个一级入口，核心拍照入口放在底部导航中间。",
    "可维护性：前端按功能组件组织，后端按资源接口统一 CRUD 和 AI 能力。",
    "安全性：用户数据基于认证令牌隔离；病历资料仅在当前用户档案内展示。",
    "可扩展性：后续可继续扩展家庭共享、医生端协作、更多检查指标和消息渠道。"
  )

  # Chapter 2
  Add-Heading1 "第二章 概要设计"
  Add-Heading2 "2.1 总体架构"
  Add-Para "系统采用前后端分离架构。前端为 Vite + React 移动端单页应用，负责用户交互、页面状态、拍照上传、图表展示和社区信息流；后端为 Django REST API，负责用户认证、档案资源管理、文件上传、OCR/视觉识别、大模型结构化提取、AI 摘要与问答；数据通过 SQLite 或可替换数据库持久化。"
  Add-Table @("层级", "组成", "职责") @(
    @("表现层", "React 移动端页面", "首页、趋势、灵拍、提醒、社区等界面展示与交互"),
    @("业务层", "前端状态与后端 API", "资源加载、识别流程、写入确认、提醒保存"),
    @("智能层", "OCR/视觉识别/大模型", "图片文字识别、病历字段抽取、问答生成"),
    @("数据层", "profiles、records、metrics、medications、reminders、uploads", "用户档案、病历、指标、用药、提醒和附件保存")
  )

  Add-Heading2 "2.2 模块划分"
  Add-Table @("一级模块", "子功能", "关联数据") @(
    @("首页", "轮播、工作台、快捷入口、身体数据、最近动态", "records、metrics、medications、reminders"),
    @("趋势", "血压、血糖、血氧、睡眠、心率趋势与分类画像", "metrics、records"),
    @("灵拍", "拍照、导入、识别、结构化确认、AI 对话", "uploads、records、metrics、medications、reminders"),
    @("提醒", "通知权限、手动创建、模板填充、完成状态", "reminders"),
    @("社区", "帖子列表、分类筛选、详情、评论、媒体上传", "前端演示数据，可扩展为 posts/comments")
  )

  Add-Heading2 "2.3 核心流程"
  Add-Numbered @(
    "用户登录并选择档案，前端加载当前档案下病历、用药、指标和提醒。",
    "用户在《灵拍》中拍摄病历、处方或检查单，也可以从相册或文件中导入图片/PDF。",
    "后端保存上传附件，图片进入视觉识别流程，得到 OCR 原文。",
    "大模型根据 OCR 原文抽取就诊时间、医院、科室、医生、药品、指标和复查时间。",
    "用户确认结构化结果后，系统将信息分别写入病历、用药、指标和提醒模块。",
    "首页、趋势图、提醒列表和 AI 问答上下文自动使用最新数据。"
  )

  Add-Heading2 "2.4 人机界面设计原则"
  Add-Bullets @(
    "移动优先：页面宽度按手机视口设计，底部导航固定，单手操作路径短。",
    "医疗专业感：低饱和医疗蓝为主，搭配青绿、暖金、柔紫等辅助色，整体克制清爽。",
    "重点明确：拍照识别是核心入口，导航名为《灵拍》，并置于底部导航中间。",
    "减少干扰：页面不堆叠技术解释，使用用户能理解的《拍照录入、相册导入、提醒、趋势》等文案。",
    "数据可视化：指标变化用可交互曲线和分类图呈现，帮助用户快速判断趋势。"
  )

  # Chapter 3
  Add-Heading1 "第三章 详细设计"
  Add-Heading2 "3.1 界面设计与功能截图"
  Add-Para "本节展示作品主要功能页面。截图均来自当前前端实际运行页面，设备视口按移动端 430×1100 采集。"
  Add-Image (Shot "01-login.png") "图3-1 登录页面" "登录页面突出产品名称、档案入口和在线状态，减少干扰性说明，保证用户进入系统的第一步清晰。"
  Add-Image (Shot "02-home.png") "图3-2 首页工作台" "首页顶部为医院/医生场景轮播图，下方提供拍照录入、相册导入、下次提醒、快捷入口、数据快照和最近动态。"
  Add-Image (Shot "03-trend.png") "图3-3 指标趋势页面" "趋势页展示血压、血糖、血氧、睡眠、心率等指标卡，支持切换关注项和查看曲线提示。"
  Add-Image (Shot "04-scan-ai.png") "图3-4 灵拍识别与 AI 对话页面" "灵拍页包含拍照、导入、识别、写入流程，并提供面向当前档案的对话窗口。"
  Add-Image (Shot "05-reminder.png") "图3-5 提醒管理页面" "提醒页支持开启本机通知、新增复查/用药/随访提醒、模板填充和完成状态切换。"
  Add-Image (Shot "06-community.png") "图3-6 医疗社区页面" "社区页采用生活化信息流，包含医生和患者发布的帖子，支持图片、视频、文字封面及点赞、评论、收藏信息。"
  Add-Image (Shot "07-community-detail.png") "图3-7 帖子详情与评论页面" "帖子详情页展示封面、正文、标签、互动数据和多条评论，满足医疗圈子内容浏览需求。"

  Add-Heading2 "3.2 数据库与资源设计"
  Add-Para "系统数据模型围绕用户档案展开。每个用户可以拥有多个 Profile，病历、用药、指标、提醒和附件均通过 profileId 关联到具体档案，保证家庭成员或多患者数据不会混淆。"
  Add-Table @("数据表/资源", "关键字段", "说明") @(
    @("User", "id、name、email、password", "用户认证主体，用于隔离个人数据"),
    @("UserToken", "key、user、createdAt、lastUsedAt", "Bearer Token 登录态"),
    @("Profile", "id、name、gender、birthDate、conditions、allergies", "患者/家庭成员档案"),
    @("Record", "profileId、title、visitDate、followUpDate、hospital、department、doctor、summary、ocrText", "结构化病历记录"),
    @("Medication", "profileId、name、dose、frequency、startDate、endDate、reason、note", "用药管理"),
    @("Metric", "profileId、metricType、date、primary、secondary、unit、note", "检查指标和居家测量数据"),
    @("Reminder", "profileId、title、type、dueDate、note、completed", "复查、用药、随访和检测提醒"),
    @("Upload", "file、url、contentType、createdAt", "原始病历附件和上传记录")
  )

  Add-Heading2 "3.3 接口设计"
  Add-Table @("接口", "方法", "用途") @(
    @("/api/auth/login", "POST", "用户登录并返回 token"),
    @("/api/auth/me", "GET", "获取当前登录用户"),
    @("/api/profiles", "GET/POST", "查询或新增患者档案"),
    @("/api/records", "GET/POST/PUT", "病历列表、创建和更新"),
    @("/api/metrics", "GET/POST/PUT", "指标列表、创建和更新"),
    @("/api/medications", "GET/POST/PUT", "用药列表、创建和更新"),
    @("/api/reminders", "GET/POST/PUT", "提醒列表、创建和更新"),
    @("/api/uploads", "POST", "上传图片或 PDF 病历"),
    @("/api/ai/vision", "POST", "执行图片文字识别"),
    @("/api/ai/record-extract", "POST", "从 OCR 文本抽取结构化病历信息"),
    @("/api/ai/qa", "POST", "结合当前档案进行病历问答")
  )

  Add-Heading2 "3.4 关键技术与算法"
  Add-Heading3 "3.4.1 病历识别与结构化写入"
  Add-Para "灵拍模块的关键在于把图片识别结果转为业务数据。系统先上传文件，再对图片执行 OCR 识别，随后将 OCR 文本、当前档案信息和字段约束发送给大模型。模型返回 record、medications、metrics、reminders 等结构化对象，前端提供确认面板，用户确认后分别调用资源接口写入后端。"
  Add-Heading3 "3.4.2 数据联动规则"
  Add-Bullets @(
    "识别到药品名称、剂量、频次和起止时间时，自动写入 medications。",
    "识别到就诊日期、医院、科室、医生和摘要时，生成 records。",
    "识别到检查项目、结果和单位时，生成 metrics 并在趋势页展示。",
    "识别到下一次复查日期或随访建议时，生成 reminders 并出现在提醒页。",
    "AI 问答请求会带上当前 profile、records、metrics、medications、reminders，保证回答基于最新档案。"
  )
  Add-Heading3 "3.4.3 图表交互"
  Add-Para "趋势页采用轻量化前端绘制方式呈现曲线和分类图。用户移动或点击曲线区域时，页面根据横坐标选择最近的数据点并显示日期、数值和较前变化；分类图用于展示不同健康维度的权重或评分，点击可切换关注分类。"

  Add-Heading2 "3.5 AI 使用说明、提示词与版权说明"
  Add-Para "系统运行时涉及阿里云百炼视觉模型和通义千问系列模型能力，部署配置中当前健康检查显示文本模型为 qwen-plus，视觉模型为 qwen-vl-ocr-latest。AI 主要用于图片 OCR、病历字段抽取、病历摘要和档案问答。开发文档和前端代码完善过程中使用了智能编程助手辅助实现与润色，开发者对代码运行、页面效果、接口联动和构建结果进行了人工检查。"
  Add-Table @("环节", "AI 使用方式", "人工把关") @(
    @("OCR/视觉识别", "识别检查单、处方、病历照片中的文字", "保留 OCR 原文，用户可回看核对"),
    @("结构化提取", "抽取医院、科室、医生、药品、指标、复查日期", "写入前由确认面板展示并允许用户确认"),
    @("AI 问答", "结合当前档案回答复查、用药和指标问题", "页面提示仅作辅助，重要决策以医生意见为准"),
    @("开发辅助", "辅助前端页面实现、文档整理和图片素材生成", "人工运行构建、检查页面和调整交互细节")
  )
  Add-Para "关键提示词样例："
  Add-Numbered @(
    "请从病历 OCR 文本中抽取就诊时间、医院、科室、医生、诊断、药品、检查指标和复查时间，并输出 JSON。",
    "如果识别到药品名称、用法、用量和起止时间，请映射到 medications 数据结构。",
    "如果识别到复查时间或随访建议，请生成 reminders，并保留提醒标题、类型、日期和备注。",
    "请根据当前 profile、records、metrics、medications、reminders 回答用户关于复查准备的问题。",
    "生成医疗病历移动端页面时，保持蓝白医疗风格，页面简洁专业，核心拍照入口突出。",
    "生成社区帖子封面时，使用日常门诊、药品、饮食、CT 片或文字封面，不使用夸张装饰。"
  )
  Add-Para "版权说明：前端页面中的功能截图来自本作品本地运行结果；轮播图和社区封面为项目内生成或自制演示素材，未使用外部版权图片；文档中引用的接口与产品说明来自项目自有后端文档和产品说明。"

  # Chapter 4
  Add-Heading1 "第四章 测试报告"
  Add-Heading2 "4.1 测试环境"
  Add-Table @("项目", "配置") @(
    @("操作系统", "Windows 11"),
    @("前端运行环境", "Node.js 20.20.1、Vite 7、React 19"),
    @("后端运行环境", "Django REST API，本地端口 18000"),
    @("浏览器", "Chrome Headless / Edge WebView"),
    @("测试日期", "2026年5月4日")
  )

  Add-Heading2 "4.2 功能测试"
  Add-Table @("编号", "测试项", "步骤", "预期结果", "结果") @(
    @("T01", "登录与档案加载", "输入账号密码并进入系统", "展示首页、档案选择和在线状态", "通过"),
    @("T02", "首页工作台", "进入首页查看轮播、拍照入口、提醒和数据快照", "各模块显示正常，拍照入口突出", "通过"),
    @("T03", "拍照/导入入口", "点击灵拍页拍照和导入按钮", "可调用相机或降级到系统拍照/文件选择", "通过"),
    @("T04", "AI 对话窗口", "进入灵拍页面查看聊天窗口", "对话气泡、输入框和发送按钮显示正常", "通过"),
    @("T05", "趋势图表", "点击趋势页不同指标卡", "曲线和提示框切换正常", "通过"),
    @("T06", "新增提醒", "填写标题、类型、日期和备注并保存", "提醒出现在列表中，失败时本地回退提示", "通过"),
    @("T07", "社区列表与详情", "浏览分类，点击帖子进入详情", "封面、标题、正文、评论和互动数据展示正常", "通过"),
    @("T08", "构建验证", "执行 npm run build", "生产构建成功，无编译错误", "通过")
  )

  Add-Heading2 "4.3 技术指标"
  Add-Table @("维度", "指标说明", "测试或评估结果") @(
    @("运行速度", "前端生产构建体积约 281 KB JS、45 KB CSS，移动端页面可快速渲染", "满足演示要求"),
    @("安全性", "后端采用 Bearer Token，资源接口按用户隔离", "满足基础个人档案隔离"),
    @("可用性", "底部五栏导航，核心入口居中，页面文案面向普通用户", "适合移动端操作"),
    @("扩展性", "资源接口统一 CRUD，AI 写入流程可继续扩展更多字段", "具备扩展基础"),
    @("稳定性", "构建通过，拍照入口有浏览器权限失败降级处理", "满足当前版本使用")
  )

  Add-Heading2 "4.4 问题修正记录"
  Add-Table @("问题", "原因", "修正") @(
    @("React is not defined", "组件文件中 JSX 运行依赖未正确引入", "补充 React 引入并重新构建"),
    @("拍照入口无响应", "文件 input 随页面切换卸载，点击时无法触发", "将拍照/上传 input 提升到 App 根节点常驻"),
    @("保存提醒不可用", "接口失败时缺少本地回退和校验提示", "增加必填校验、乐观更新和本地保存回退"),
    @("首页模块重复", "上传流程和最近联动分散展示", "重构首页为轮播、工作台、数据快照和最近动态"),
    @("指标缺少专业图标", "趋势卡和指标列表仅文字展示", "新增血压、血糖、血氧、心率等图标映射")
  )

  # Chapter 5
  Add-Heading1 "第五章 安装及使用"
  Add-Heading2 "5.1 环境要求"
  Add-Bullets @(
    "前端：Node.js 20 或以上版本，npm 包管理器。",
    "后端：Python 3、Django、Django REST Framework，项目依赖见 requirements.txt。",
    "浏览器：Chrome、Edge 或支持现代 Web API 的移动端浏览器。",
    "AI 能力：需要配置视觉识别与大模型服务密钥，或使用后端已配置的模型服务。"
  )

  Add-Heading2 "5.2 安装与运行"
  Add-Numbered @(
    "进入后端目录 C:\Users\26597\PycharmProjects\DjangoProject，安装依赖并启动 Django 服务。",
    "确认后端健康检查接口 http://127.0.0.1:18000/api/health 返回 ok。",
    "进入前端目录 D:\Electronic Medical Record，执行 npm install 安装依赖。",
    "执行 npm run dev 启动前端，默认访问 http://127.0.0.1:5173/。",
    "如需生产构建，执行 npm run build，生成 dist 目录。"
  )

  Add-Heading2 "5.3 典型使用流程"
  Add-Numbered @(
    "用户登录系统并选择个人档案。",
    "在首页查看下次提醒、最近病历和身体数据。",
    "点击底部导航中间的《灵拍》，拍照或导入病历、处方、检查单。",
    "识别完成后在结构化结果面板中确认写入。",
    "进入趋势页查看指标曲线，进入提醒页管理复查或用药任务。",
    "进入社区浏览医生或患者的经验帖，也可以发布图片、视频或文字动态。",
    "在灵拍页 AI 对话窗口中围绕当前档案继续追问。"
  )

  Add-Heading2 "5.4 注意事项"
  Add-Bullets @(
    "浏览器相机调用需要 HTTPS 或本地可信环境；若权限受限，系统会降级为系统拍照入口。",
    "医疗 AI 输出仅作辅助整理，不替代医生诊断和治疗建议。",
    "上传真实病历时应注意个人隐私保护，部署环境需配置访问控制和数据备份。",
    "比赛提交时建议将本文档另存为 PDF，并附作品演示视频和源代码压缩包。"
  )

  # Chapter 6
  Add-Heading1 "第六章 项目总结"
  Add-Heading2 "6.1 已完成成果"
  Add-Bullets @(
    "完成移动端医疗病历 App 的核心页面：首页、趋势、灵拍、提醒、社区。",
    "完成拍照/上传、OCR 原文展示、结构化结果确认和多模块写入流程设计。",
    "完成指标图表、交互提示、分类图、提醒模板、社区详情和评论展示。",
    "完成与后端 records、metrics、medications、reminders、AI 接口的功能对应。",
    "完成移动端视觉优化，形成专业、清爽且可演示的作品形态。"
  )

  Add-Heading2 "6.2 开发难点与解决"
  Add-Table @("难点", "解决方式") @(
    @("医疗数据字段多且联动复杂", "统一以 profileId 为中心组织病历、用药、指标和提醒"),
    @("拍照入口在移动端容易受浏览器权限影响", "提供直接相机调用和系统拍照入口两种路径"),
    @("AI 结果可能存在不确定性", "保留 OCR 原文、提供结构化结果确认后写入"),
    @("首页信息多容易拥挤", "收敛为轮播、工作台、数据快照、最近动态四个层次"),
    @("社区内容需要生活化但不失医疗属性", "采用门诊、检查、饮食、用药、康复等分类内容")
  )

  Add-Heading2 "6.3 后续升级方向"
  Add-Bullets @(
    "增加家庭共享和医生端协作，使家属与医生在授权范围内查看关键提醒。",
    "完善消息推送通道，支持短信、微信服务通知或系统级推送。",
    "增强识别结果置信度展示，对低置信度字段要求用户二次确认。",
    "扩展指标类型和异常阈值规则，支持更专业的慢病随访画像。",
    "将社区前端演示数据接入真实后端 posts、comments、likes、favorites 接口。",
    "补充自动化测试、隐私合规说明和生产部署脚本。"
  )

  Add-Heading1 "参考文献"
  Add-Para "[1] Django Software Foundation. Django Documentation. https://docs.djangoproject.com/"
  Add-Para "[2] Encode OSS Ltd. Django REST Framework Documentation. https://www.django-rest-framework.org/"
  Add-Para "[3] React Team. React Documentation. https://react.dev/"
  Add-Para "[4] Vite Team. Vite Documentation. https://vite.dev/"
  Add-Para "[5] 阿里云百炼产品文档：通义千问与视觉理解模型相关说明。"
  Add-Para "[6] 项目自有文档：灵康 Product Brief、API.md、前端源码与后端接口说明。"

  foreach ($toc in $doc.TablesOfContents) {
    $toc.Update()
  }

  if (Test-Path -LiteralPath $DocxPath) { Remove-Item -LiteralPath $DocxPath -Force }
  if (Test-Path -LiteralPath $PdfPath) { Remove-Item -LiteralPath $PdfPath -Force }
  if (Test-Path -LiteralPath $TempDocxPath) { Remove-Item -LiteralPath $TempDocxPath -Force }
  $doc.SaveAs2($TempDocxPath, 16)
  $doc.Close($false)
  $word.Quit()
  Move-Item -LiteralPath $TempDocxPath -Destination $DocxPath -Force
  Write-Output $DocxPath
}
catch {
  try {
    if ($doc) { $doc.Close($false) }
    if ($word) { $word.Quit() }
  } catch {}
  throw
}








