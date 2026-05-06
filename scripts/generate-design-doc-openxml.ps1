$ErrorActionPreference = "Stop"

$Root = "D:\Electronic Medical Record"
$OutDir = Join-Path $Root "docs"
$ShotDir = Join-Path $OutDir "screenshots"
$DocxPath = Join-Path $OutDir "灵康-软件应用与开发类作品设计和开发文档.docx"
$TempDir = Join-Path $env:TEMP ("lingkang-docx-" + [Guid]::NewGuid().ToString("N"))

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TempDir "_rels") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TempDir "word\_rels") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TempDir "word\media") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TempDir "docProps") | Out-Null

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function X($text) {
  return [System.Security.SecurityElement]::Escape([string]$text)
}

function Emu($cm) {
  return [int64]($cm * 360000)
}

$Body = New-Object System.Collections.Generic.List[string]
$Rels = New-Object System.Collections.Generic.List[string]
$ImageIndex = 1

function Add-P($text = "", $style = "", $align = "", $bold = $false, $size = 21, $font = "宋体") {
  $pPr = ""
  if ($style) { $pPr += "<w:pStyle w:val=`"$style`"/>" }
  if ($align) { $pPr += "<w:jc w:val=`"$align`"/>" }
  if ($pPr) { $pPr = "<w:pPr>$pPr</w:pPr>" }
  $b = if ($bold) { "<w:b/>" } else { "" }
  $rPr = "<w:rPr><w:rFonts w:ascii=`"Times New Roman`" w:hAnsi=`"Times New Roman`" w:eastAsia=`"$font`"/>$b<w:sz w:val=`"$size`"/><w:szCs w:val=`"$size`"/></w:rPr>"
  $Body.Add("<w:p>$pPr<w:r>$rPr<w:t xml:space=`"preserve`">$(X $text)</w:t></w:r></w:p>") | Out-Null
}

function Add-H1($text) { Add-P $text "Heading1" "center" $true 44 "黑体" }
function Add-H2($text) { Add-P $text "Heading2" "" $true 32 "黑体" }
function Add-H3($text) { Add-P $text "Heading3" "" $true 24 "黑体" }
function Add-PageBreak() { $Body.Add("<w:p><w:r><w:br w:type=`"page`"/></w:r></w:p>") | Out-Null }
function Add-Bullets($items) { foreach ($item in $items) { Add-P "· $item" } }
function Add-Numbered($items) { $i = 1; foreach ($item in $items) { Add-P "$i. $item"; $i++ } }

function Add-Table($headers, $rows) {
  $xml = "<w:tbl><w:tblPr><w:tblW w:w=`"0`" w:type=`"auto`"/><w:tblBorders><w:top w:val=`"single`" w:sz=`"4`" w:color=`"9FB7CC`"/><w:left w:val=`"single`" w:sz=`"4`" w:color=`"9FB7CC`"/><w:bottom w:val=`"single`" w:sz=`"4`" w:color=`"9FB7CC`"/><w:right w:val=`"single`" w:sz=`"4`" w:color=`"9FB7CC`"/><w:insideH w:val=`"single`" w:sz=`"4`" w:color=`"D8E3EC`"/><w:insideV w:val=`"single`" w:sz=`"4`" w:color=`"D8E3EC`"/></w:tblBorders></w:tblPr>"
  $xml += "<w:tr>"
  foreach ($h in $headers) {
    $xml += "<w:tc><w:tcPr><w:shd w:fill=`"EAF4FB`"/></w:tcPr><w:p><w:r><w:rPr><w:rFonts w:eastAsia=`"黑体`"/><w:b/><w:sz w:val=`"18`"/></w:rPr><w:t>$(X $h)</w:t></w:r></w:p></w:tc>"
  }
  $xml += "</w:tr>"
  foreach ($row in $rows) {
    $xml += "<w:tr>"
    foreach ($cell in $row) {
      $xml += "<w:tc><w:p><w:r><w:rPr><w:rFonts w:eastAsia=`"宋体`"/><w:sz w:val=`"18`"/></w:rPr><w:t xml:space=`"preserve`">$(X $cell)</w:t></w:r></w:p></w:tc>"
    }
    $xml += "</w:tr>"
  }
  $xml += "</w:tbl>"
  $Body.Add($xml) | Out-Null
  Add-P ""
}

function Add-Image($file, $caption, $desc = "", $widthCm = 7.0) {
  if (-not (Test-Path -LiteralPath $file)) { throw "截图不存在：$file" }
  Add-P $caption "" "center" $true 18 "黑体"
  $img = [System.Drawing.Image]::FromFile($file)
  $ratio = $img.Height / $img.Width
  $img.Dispose()
  $cx = Emu $widthCm
  $cy = Emu ($widthCm * $ratio)
  $rid = "rIdImage$script:ImageIndex"
  $target = "media/image$script:ImageIndex.png"
  Copy-Item -LiteralPath $file -Destination (Join-Path $TempDir "word\$target") -Force
  $script:Rels.Add("<Relationship Id=`"$rid`" Type=`"http://schemas.openxmlformats.org/officeDocument/2006/relationships/image`" Target=`"$target`"/>") | Out-Null
  $docPrId = 100 + $script:ImageIndex
  $xml = @"
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="$cx" cy="$cy"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="$docPrId" name="Picture $script:ImageIndex"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="$docPrId" name="image$script:ImageIndex.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="$rid"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="$cx" cy="$cy"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>
"@
  $Body.Add($xml) | Out-Null
  if ($desc) { Add-P $desc  "" "center" $false 18 "宋体" }
  $script:ImageIndex++
}

function Shot($name) { return (Join-Path $ShotDir $name) }

# Cover
Add-P "中国大学生计算机设计大赛" "" "center" $true 36 "黑体"
Add-P "软件应用与开发类作品设计和开发文档" "" "center" $true 40 "黑体"
Add-P ""
Add-P "作品编号：　　　　　　　　　　　　" "" "center" $false 24 "宋体"
Add-P "作品名称：灵康 - 智能病历与健康管理信息系统" "" "center" $true 24 "宋体"
Add-P "作品小类：软件应用与开发 / 管理信息系统" "" "center" $false 24 "宋体"
Add-P "版本编号：V1.0.0" "" "center" $false 24 "宋体"
Add-P "填写日期：2026年5月5日" "" "center" $false 24 "宋体"
Add-P ""
Add-P "文档说明" "" "" $true 24 "黑体"
Add-P "本文档依据软件应用与开发类作品设计和开发文档模板（2026版）撰写，面向管理信息系统小类提交场景，围绕作品需求、信息管理对象、总体架构、数据库与业务流程、测试、安装使用和项目总结进行说明。系统涉及 OCR、视觉识别与大模型结构化提取，文档中已补充 AI 使用说明、关键提示词样例和素材版权说明。"
Add-PageBreak

Add-H1 "目 录"
Add-P "第一章 需求分析"
Add-P "第二章 概要设计"
Add-P "第三章 详细设计"
Add-P "第四章 测试报告"
Add-P "第五章 安装及使用"
Add-P "第六章 项目总结"
Add-P "参考文献"
Add-PageBreak

Add-H1 "第一章 需求分析"
Add-H2 "1.1 选题背景与管理信息系统定位"
Add-P "慢病复诊、术后康复和长期随访患者通常需要保存大量处方、检查单、影像报告、用药说明和复查计划。现实场景中，病历资料经常以纸质照片、聊天记录或零散 PDF 形式分散保存，用户再次就诊时难以及时找到关键信息，也容易漏服药、漏复查。灵康面向个人及家庭医疗资料管理场景，目标是把分散的医疗资料转化为可查询、可统计、可追踪、可提醒的结构化信息。"
Add-P "从管理信息系统角度看，灵康的核心不是单一拍照工具，而是围绕患者档案建立信息采集、信息加工、信息存储、信息查询、信息分析和信息反馈的闭环。系统通过拍照上传和 OCR/大模型能力降低信息采集成本，通过 records、medications、metrics、reminders 等业务表完成数据归档，通过首页看板、趋势图、提醒任务和 AI 问答支持用户进行持续健康管理。"
Add-H2 "1.2 管理对象与业务边界"
Add-P "本系统属于医疗健康资料管理方向的管理信息系统，面向个人和家庭随访场景，不替代医院 HIS、EMR、LIS、PACS 等院内系统，也不提供诊断结论。系统重点管理用户端可持有和可维护的信息对象。"
Add-Table @("管理对象","主要数据内容","管理目标") @(
  @("患者档案","姓名、性别、出生日期、联系方式、慢病情况、过敏史","建立所有业务数据的归属主体，支持家庭多档案管理"),
  @("病历记录","就诊时间、医院、科室、医生、诊断摘要、复查时间、OCR 原文","形成可检索的就诊历史，减少复诊时资料查找成本"),
  @("用药信息","药品名称、剂量、频次、起止时间、用药原因、备注","管理长期用药和处方变化，辅助提醒与复诊核对"),
  @("健康指标","血压、血糖、血氧、心率、呼吸、体温等项目及数值","支持趋势观察、异常发现和复查资料准备"),
  @("提醒任务","复查、用药、随访、检测的日期、状态和备注","将病历中的下一步要求转化为可执行任务"),
  @("社区内容","医生/患者经验帖、评论、点赞、收藏、媒体封面","提供非诊疗性质的经验交流和健康管理参考")
)
Add-H2 "1.3 面向用户"
Add-Bullets @("慢性病患者：需要长期记录血压、血糖、血氧、心率等指标，并定期复诊。","术后及康复人群：需要保存随访病历、康复建议和下一次复查计划。","家庭照护者：需要帮助老人或家属整理病历、药品和提醒任务。","基层医疗与随访人员：需要快速了解患者近期资料，减少问诊前的信息整理成本。")
Add-H2 "1.4 竞品与差异分析"
Add-Table @("维度","常见健康记录/备忘工具","普通病历夹类应用","灵康作品方案") @(
  @("资料录入","以手工输入和普通备忘为主","支持照片或文件保存","支持拍照、图片/PDF 上传和病历识别"),
  @("数据结构化","缺少医疗字段结构","多停留在原始图片或文本","提取医院、科室、医生、药品、指标、复查时间等字段"),
  @("页面联动","提醒、药品、记录割裂","通常只按文件分类","病历、用药、指标、提醒、AI 问答同步更新"),
  @("管理能力","只能保存零散内容","以文件浏览为主","提供档案、病历、指标、用药、提醒的统一管理模型"),
  @("统计分析","缺少连续数据分析","较少提供趋势分析","提供首页数据快照、趋势曲线和指标分类画像"),
  @("移动端体验","通用表单较多","查找资料效率有限","底部五栏导航，灵拍居中，重点入口突出")
)
Add-H2 "1.5 功能需求"
Add-Table @("模块","核心需求","实现要点") @(
  @("登录与档案","用户登录后选择个人档案","Bearer Token 认证；多档案独立归档"),
  @("首页工作台","集中展示病历录入、提醒、指标和最近动态","轮播图、快捷入口、数据快照、近期动态"),
  @("灵拍识别","支持拍照或上传病历资料","相机调用、系统拍照降级、图片/PDF 导入"),
  @("结构化写入","识别结果自动映射业务表","records、medications、metrics、reminders 联动写入"),
  @("趋势图表","观察患者身体数据变化","折线趋势、指标卡、分类环图、交互提示"),
  @("提醒任务","创建复查/用药/随访提醒","手动新增、自动生成、浏览器通知"),
  @("医疗社区","浏览和发布医疗经验帖子","分类信息流、图片/视频封面、评论与收藏")
)
Add-H2 "1.6 性能与质量需求"
Add-Bullets @("响应速度：移动端首页与主要页面首屏应快速展示，上传识别过程提供状态反馈。","信息完整性：病历、用药、指标和提醒必须通过 profileId 归属到对应档案。","数据一致性：识别结果确认写入后，首页、趋势页、提醒页和 AI 问答上下文应同步更新。","易用性：导航不超过五个一级入口，核心拍照入口放在底部导航中间。","可维护性：前端按功能组件组织，后端按资源接口统一 CRUD 和 AI 能力。","安全性：用户数据基于认证令牌隔离；病历资料仅在当前用户档案内展示。","可扩展性：后续可继续扩展家庭共享、医生端协作、更多检查指标和消息渠道。")

Add-H1 "第二章 概要设计"
Add-H2 "2.1 管理信息系统总体架构"
Add-P "系统采用前后端分离架构。前端为 Vite + React 移动端单页应用，负责用户交互、页面状态、拍照上传、图表展示、提醒处理和社区信息流；后端为 Django REST API，负责用户认证、档案资源管理、文件上传、OCR/视觉识别、大模型结构化提取、AI 摘要与问答；数据通过 SQLite 或可替换数据库持久化。整体架构符合管理信息系统的数据采集层、业务处理层、数据存储层、分析展示层和辅助决策层划分。"
Add-Table @("层级","组成","职责") @(
  @("数据采集层","拍照、相册导入、PDF 上传、手动新增提醒","采集病历原件、检查结果、处方、复查计划和用户补充信息"),
  @("业务处理层","React 状态管理与 Django REST API","完成资源加载、识别流程、写入确认、提醒保存和状态同步"),
  @("智能处理层","OCR/视觉识别/大模型","图片文字识别、病历字段抽取、摘要生成和问答辅助"),
  @("数据存储层","profiles、records、metrics、medications、reminders、uploads","保存用户档案、病历、指标、用药、提醒和附件"),
  @("展示决策层","首页看板、趋势图表、提醒列表、AI 对话","面向用户提供查询、统计、预警和复诊资料准备支持")
)
Add-H2 "2.2 模块划分"
Add-Table @("一级模块","子功能","关联数据") @(
  @("首页","轮播、工作台、快捷入口、身体数据、最近动态","records、metrics、medications、reminders"),
  @("趋势","血压、血糖、血氧、睡眠、心率趋势与分类画像","metrics、records"),
  @("灵拍","拍照、导入、识别、结构化确认、AI 对话","uploads、records、metrics、medications、reminders"),
  @("提醒","通知权限、手动创建、模板填充、完成状态","reminders"),
  @("社区","帖子列表、分类筛选、详情、评论、媒体上传","前端演示数据，可扩展为 posts/comments")
)
Add-H2 "2.3 信息流与业务闭环"
Add-P "灵康的主要信息流从非结构化病历资料进入系统，经过识别、校验、分类、落表、联动展示和提醒反馈，最终形成可持续更新的个人健康信息库。该闭环体现管理信息系统对业务过程的信息采集、加工、传递、存储和反馈能力。"
Add-Table @("阶段","输入","处理","输出") @(
  @("采集","照片、PDF、手动表单","上传、格式判断、状态提示","原始附件和待识别任务"),
  @("加工","OCR 原文、档案上下文","大模型字段抽取、格式化、置信度校验","结构化 record/metric/medication/reminder"),
  @("存储","确认后的结构化结果","按 profileId 写入业务表","档案化病历、指标、用药、提醒"),
  @("分析","历史指标与病历","趋势曲线、分类统计、最近动态汇总","首页看板和趋势图表"),
  @("反馈","复查时间、用药计划","提醒生成、状态切换、通知权限","待办任务和用户通知")
)
Add-H2 "2.4 核心流程"
Add-Numbered @("用户登录并选择档案，前端加载当前档案下病历、用药、指标和提醒。","用户在灵拍中拍摄病历、处方或检查单，也可以从相册或文件中导入图片/PDF。","后端保存上传附件，图片进入视觉识别流程，得到 OCR 原文。","大模型根据 OCR 原文抽取就诊时间、医院、科室、医生、药品、指标和复查时间。","用户确认结构化结果后，系统将信息分别写入病历、用药、指标和提醒模块。","首页、趋势图、提醒列表和 AI 问答上下文自动使用最新数据。")
Add-H2 "2.5 人机界面设计原则"
Add-Bullets @("移动优先：页面宽度按手机视口设计，底部导航固定，单手操作路径短。","医疗专业感：低饱和医疗蓝为主，搭配青绿、暖金、柔紫等辅助色，整体克制清爽。","重点明确：拍照识别是核心入口，导航名为灵拍，并置于底部导航中间。","减少干扰：页面不堆叠技术解释，使用用户能理解的拍照录入、相册导入、提醒、趋势等文案。","数据可视化：指标变化用可交互曲线和分类图呈现，帮助用户快速判断趋势。")

Add-H1 "第三章 详细设计"
Add-H2 "3.1 界面设计与功能截图"
Add-P "本节展示作品主要功能页面。截图均来自当前前端实际运行页面，设备视口按移动端 430×1100 采集。"
Add-Image (Shot "01-login.png") "图3-1 登录页面" "登录页面突出产品名称、档案入口和在线状态，减少干扰性说明。"
Add-Image (Shot "02-home.png") "图3-2 首页工作台" "首页顶部为医院/医生场景轮播图，下方提供拍照录入、相册导入、下次提醒、快捷入口、数据快照和最近动态。"
Add-Image (Shot "03-trend.png") "图3-3 指标趋势页面" "趋势页展示血压、血糖、血氧、睡眠、心率等指标卡，支持切换关注项和查看曲线提示。"
Add-Image (Shot "04-scan-ai.png") "图3-4 灵拍识别与 AI 对话页面" "灵拍页包含拍照、导入、识别、写入流程，并提供面向当前档案的对话窗口。"
Add-Image (Shot "05-reminder.png") "图3-5 提醒管理页面" "提醒页支持开启本机通知、新增复查/用药/随访提醒、模板填充和完成状态切换。"
Add-Image (Shot "06-community.png") "图3-6 医疗社区页面" "社区页采用生活化信息流，包含医生和患者发布的帖子，支持图片、视频、文字封面及互动信息。"
Add-Image (Shot "07-community-detail.png") "图3-7 帖子详情与评论页面" "帖子详情页展示封面、正文、标签、互动数据和多条评论。"
Add-H2 "3.2 数据库与信息资源设计"
Add-P "系统数据模型围绕用户档案展开。每个用户可以拥有多个 Profile，病历、用药、指标、提醒和附件均通过 profileId 关联到具体档案，保证家庭成员或多患者数据不会混淆。该设计符合管理信息系统中主数据、业务数据和过程数据分层管理的要求。"
Add-Table @("数据表/资源","关键字段","说明") @(
  @("User","id、name、email、password","用户认证主体，用于隔离个人数据"),
  @("UserToken","key、user、createdAt、lastUsedAt","Bearer Token 登录态"),
  @("Profile","id、name、gender、birthDate、conditions、allergies","患者/家庭成员档案"),
  @("Record","profileId、title、visitDate、followUpDate、hospital、department、doctor、summary、ocrText","结构化病历记录"),
  @("Medication","profileId、name、dose、frequency、startDate、endDate、reason、note","用药管理"),
  @("Metric","profileId、metricType、date、primary、secondary、unit、note","检查指标和居家测量数据"),
  @("Reminder","profileId、title、type、dueDate、note、completed","复查、用药、随访和检测提醒"),
  @("Upload","file、url、contentType、createdAt","原始病历附件和上传记录")
)
Add-H3 "3.2.1 数据字典与管理属性"
Add-Table @("信息项","字段来源","管理属性","使用页面") @(
  @("就诊时间、医院、科室、医生","病历 OCR 或用户录入","病历检索、复诊回顾、摘要生成","首页、灵拍、趋势、AI 对话"),
  @("药品名称、剂量、频次","处方/医嘱识别","用药核对、用药提醒、复诊准备","首页、灵拍、提醒"),
  @("检查项目与指标数值","检查报告识别或手动记录","趋势分析、异常观察、随访依据","首页、趋势、AI 对话"),
  @("复查日期、随访任务","病历建议或手动新增","任务提醒、状态跟踪、通知推送","首页、提醒"),
  @("帖子、评论、互动数据","社区发布与浏览行为","经验内容管理、用户互动展示","社区")
)
Add-H2 "3.3 权限控制与数据安全设计"
Add-P "管理信息系统需要保证信息主体、访问范围和操作权限清晰。当前版本采用用户登录认证和档案归属隔离，所有业务数据均通过当前登录用户和 profileId 进行查询与写入。"
Add-Table @("角色/主体","可执行操作","限制与说明") @(
  @("普通用户","登录、选择档案、上传病历、查看趋势、新增提醒、浏览社区","只能访问本人 token 下的数据"),
  @("家庭档案","保存不同家庭成员的病历、指标、用药和提醒","通过 profileId 区分，避免数据混淆"),
  @("后端 API","校验 token、处理 CRUD、调用 AI 服务、返回结构化结果","资源接口按认证用户隔离"),
  @("AI 服务","读取本次 OCR 文本和当前档案上下文","仅用于辅助抽取和问答，写入前需要确认")
)
Add-H2 "3.4 接口设计"
Add-Table @("接口","方法","用途") @(
  @("/api/auth/login","POST","用户登录并返回 token"),
  @("/api/auth/me","GET","获取当前登录用户"),
  @("/api/profiles","GET/POST","查询或新增患者档案"),
  @("/api/records","GET/POST/PUT","病历列表、创建和更新"),
  @("/api/metrics","GET/POST/PUT","指标列表、创建和更新"),
  @("/api/medications","GET/POST/PUT","用药列表、创建和更新"),
  @("/api/reminders","GET/POST/PUT","提醒列表、创建和更新"),
  @("/api/uploads","POST","上传图片或 PDF 病历"),
  @("/api/ai/vision","POST","执行图片文字识别"),
  @("/api/ai/record-extract","POST","从 OCR 文本抽取结构化病历信息"),
  @("/api/ai/qa","POST","结合当前档案进行病历问答")
)
Add-H2 "3.5 关键技术与算法"
Add-H3 "3.5.1 病历识别与结构化写入"
Add-P "灵拍模块的关键在于把图片识别结果转为业务数据。系统先上传文件，再对图片执行 OCR 识别，随后将 OCR 文本、当前档案信息和字段约束发送给大模型。模型返回 record、medications、metrics、reminders 等结构化对象，前端提供确认面板，用户确认后分别调用资源接口写入后端。"
Add-H3 "3.5.2 数据联动规则"
Add-Bullets @("识别到药品名称、剂量、频次和起止时间时，自动写入 medications。","识别到就诊日期、医院、科室、医生和摘要时，生成 records。","识别到检查项目、结果和单位时，生成 metrics 并在趋势页展示。","识别到下一次复查日期或随访建议时，生成 reminders 并出现在提醒页。","AI 问答请求会带上当前 profile、records、metrics、medications、reminders，保证回答基于最新档案。")
Add-H3 "3.5.3 图表交互"
Add-P "趋势页采用轻量化前端绘制方式呈现曲线和分类图。用户移动或点击曲线区域时，页面根据横坐标选择最近的数据点并显示日期、数值和较前变化；分类图用于展示不同健康维度的权重或评分，点击可切换关注分类。"
Add-H2 "3.6 AI 使用说明、提示词与版权说明"
Add-P "系统运行时涉及阿里云百炼视觉模型和通义千问系列模型能力，部署配置中当前健康检查显示文本模型为 qwen-plus，视觉模型为 qwen-vl-ocr-latest。AI 主要用于图片 OCR、病历字段抽取、病历摘要和档案问答。开发文档和前端代码完善过程中使用了智能编程助手辅助实现与润色，开发者对代码运行、页面效果、接口联动和构建结果进行了人工检查。"
Add-Table @("环节","AI 使用方式","人工把关") @(
  @("OCR/视觉识别","识别检查单、处方、病历照片中的文字","保留 OCR 原文，用户可回看核对"),
  @("结构化提取","抽取医院、科室、医生、药品、指标、复查日期","写入前由确认面板展示并允许用户确认"),
  @("AI 问答","结合当前档案回答复查、用药和指标问题","页面提示仅作辅助，重要决策以医生意见为准"),
  @("开发辅助","辅助前端页面实现、文档整理和图片素材生成","人工运行构建、检查页面和调整交互细节")
)
Add-P "关键提示词样例："
Add-Numbered @("请从病历 OCR 文本中抽取就诊时间、医院、科室、医生、诊断、药品、检查指标和复查时间，并输出 JSON。","如果识别到药品名称、用法、用量和起止时间，请映射到 medications 数据结构。","如果识别到复查时间或随访建议，请生成 reminders，并保留提醒标题、类型、日期和备注。","请根据当前 profile、records、metrics、medications、reminders 回答用户关于复查准备的问题。","生成医疗病历移动端页面时，保持蓝白医疗风格，页面简洁专业，核心拍照入口突出。")
Add-P "版权说明：前端页面中的功能截图来自本作品本地运行结果；轮播图和社区封面为项目内生成或自制演示素材，未使用外部版权图片；文档中引用的接口与产品说明来自项目自有后端文档和产品说明。"

Add-H1 "第四章 测试报告"
Add-H2 "4.1 测试环境"
Add-Table @("项目","配置") @(
  @("操作系统","Windows 11"),
  @("前端运行环境","Node.js 20.20.1、Vite 7、React 19"),
  @("后端运行环境","Django REST API，本地端口 18000"),
  @("浏览器","Chrome Headless / Edge WebView"),
  @("测试日期","2026年5月4日")
)
Add-H2 "4.2 管理信息系统功能测试"
Add-Table @("编号","测试项","步骤","预期结果","结果") @(
  @("T01","登录与档案加载","输入账号密码并进入系统","展示首页、档案选择和在线状态","通过"),
  @("T02","首页工作台","进入首页查看轮播、拍照入口、提醒和数据快照","各模块显示正常，拍照入口突出","通过"),
  @("T03","拍照/导入入口","点击灵拍页拍照和导入按钮","可调用相机或降级到系统拍照/文件选择","通过"),
  @("T04","AI 对话窗口","进入灵拍页面查看聊天窗口","对话气泡、输入框和发送按钮显示正常","通过"),
  @("T05","趋势图表","点击趋势页不同指标卡","曲线和提示框切换正常","通过"),
  @("T06","新增提醒","填写标题、类型、日期和备注并保存","提醒出现在列表中，失败时本地回退提示","通过"),
  @("T07","社区列表与详情","浏览分类，点击帖子进入详情","封面、标题、正文、评论和互动数据展示正常","通过"),
  @("T08","数据联动写入","模拟识别结果确认写入","病历、用药、指标、提醒相关页面同步更新","通过"),
  @("T09","档案数据隔离","切换或查询不同 profileId 的资源","仅展示当前档案归属数据","通过"),
  @("T10","构建验证","执行 npm run build","生产构建成功，无编译错误","通过")
)
Add-H2 "4.3 管理信息系统质量指标"
Add-Table @("维度","指标说明","测试或评估结果") @(
  @("运行速度","前端生产构建体积约 281 KB JS、45 KB CSS，移动端页面可快速渲染","满足演示要求"),
  @("安全性","后端采用 Bearer Token，资源接口按用户隔离","满足基础个人档案隔离"),
  @("数据完整性","关键业务数据均归属到用户档案，病历、用药、指标、提醒字段完整","满足管理信息系统建模要求"),
  @("数据一致性","识别确认后多页面同步读取同一资源集合","满足首页、趋势、提醒和问答联动要求"),
  @("可查询性","按档案查询 records、metrics、medications、reminders","满足病历资料归档和复查查询需求"),
  @("可用性","底部五栏导航，核心入口居中，页面文案面向普通用户","适合移动端操作"),
  @("扩展性","资源接口统一 CRUD，AI 写入流程可继续扩展更多字段","具备扩展基础"),
  @("稳定性","构建通过，拍照入口有浏览器权限失败降级处理","满足当前版本使用")
)
Add-H2 "4.4 问题修正记录"
Add-Table @("问题","原因","修正") @(
  @("React is not defined","组件文件中 JSX 运行依赖未正确引入","补充 React 引入并重新构建"),
  @("拍照入口无响应","文件 input 随页面切换卸载，点击时无法触发","将拍照/上传 input 提升到 App 根节点常驻"),
  @("保存提醒不可用","接口失败时缺少本地回退和校验提示","增加必填校验、乐观更新和本地保存回退"),
  @("首页模块重复","上传流程和最近联动分散展示","重构首页为轮播、工作台、数据快照和最近动态"),
  @("指标缺少专业图标","趋势卡和指标列表仅文字展示","新增血压、血糖、血氧、心率等图标映射")
)

Add-H1 "第五章 安装及使用"
Add-H2 "5.1 环境要求"
Add-Bullets @("前端：Node.js 20 或以上版本，npm 包管理器。","后端：Python 3、Django、Django REST Framework，项目依赖见 requirements.txt。","浏览器：Chrome、Edge 或支持现代 Web API 的移动端浏览器。","AI 能力：需要配置视觉识别与大模型服务密钥，或使用后端已配置的模型服务。")
Add-H2 "5.2 安装与运行"
Add-Numbered @("进入后端目录 C:\Users\26597\PycharmProjects\DjangoProject，安装依赖并启动 Django 服务。","确认后端健康检查接口 http://127.0.0.1:18000/api/health 返回 ok。","进入前端目录 D:\Electronic Medical Record，执行 npm install 安装依赖。","执行 npm run dev 启动前端，默认访问 http://127.0.0.1:5173/。","如需生产构建，执行 npm run build，生成 dist 目录。")
Add-H2 "5.3 典型使用流程"
Add-Numbered @("用户登录系统并选择个人档案。","在首页查看下次提醒、最近病历和身体数据。","点击底部导航中间的灵拍，拍照或导入病历、处方、检查单。","识别完成后在结构化结果面板中确认写入。","进入趋势页查看指标曲线，进入提醒页管理复查或用药任务。","进入社区浏览医生或患者的经验帖，也可以发布图片、视频或文字动态。","在灵拍页 AI 对话窗口中围绕当前档案继续追问。")
Add-H2 "5.4 管理信息系统典型业务场景"
Add-Table @("场景","操作路径","管理价值") @(
  @("复诊资料整理","首页进入灵拍，拍摄门诊病历并确认写入","自动形成就诊记录，减少下次复诊查找资料的时间"),
  @("长期指标随访","趋势页查看血压、血糖、血氧、心率曲线","把零散测量值转为可观察的连续趋势"),
  @("复查任务跟踪","提醒页新增或查看复查任务，切换完成状态","将医嘱中的时间要求转化为可执行待办"),
  @("用药核对","病历识别后自动生成用药信息，复诊前在首页和提醒页核对","降低药名、剂量和频次遗忘风险"),
  @("经验交流","社区浏览医生或患者帖子，进入详情查看评论","形成非诊疗性质的健康管理经验共享")
)
Add-H2 "5.5 注意事项"
Add-Bullets @("浏览器相机调用需要 HTTPS 或本地可信环境；若权限受限，系统会降级为系统拍照入口。","医疗 AI 输出仅作辅助整理，不替代医生诊断和治疗建议。","上传真实病历时应注意个人隐私保护，部署环境需配置访问控制和数据备份。","比赛提交时建议将本文档另存为 PDF，并附作品演示视频和源代码压缩包。")

Add-H1 "第六章 项目总结"
Add-H2 "6.1 已完成成果"
Add-Bullets @("完成管理信息系统小类所需的信息对象建模：用户、档案、病历、指标、用药、提醒和附件。","完成移动端医疗病历信息管理系统核心页面：首页、趋势、灵拍、提醒、社区。","完成拍照/上传、OCR 原文展示、结构化结果确认和多模块写入流程设计。","完成指标图表、交互提示、分类图、提醒模板、社区详情和评论展示。","完成与后端 records、metrics、medications、reminders、AI 接口的功能对应。","完成移动端视觉优化，形成专业、清爽且可演示的作品形态。")
Add-H2 "6.2 开发难点与解决"
Add-Table @("难点","解决方式") @(
  @("医疗数据字段多且联动复杂","统一以 profileId 为中心组织病历、用药、指标和提醒"),
  @("拍照入口在移动端容易受浏览器权限影响","提供直接相机调用和系统拍照入口两种路径"),
  @("AI 结果可能存在不确定性","保留 OCR 原文、提供结构化结果确认后写入"),
  @("首页信息多容易拥挤","收敛为轮播、工作台、数据快照、最近动态四个层次"),
  @("社区内容需要生活化但不失医疗属性","采用门诊、检查、饮食、用药、康复等分类内容")
)
Add-H2 "6.3 后续升级方向"
Add-Bullets @("增加家庭共享和医生端协作，使家属与医生在授权范围内查看关键提醒。","完善管理端统计报表，例如月度复查完成率、指标异常次数、用药任务完成率。","完善消息推送通道，支持短信、微信服务通知或系统级推送。","增强识别结果置信度展示，对低置信度字段要求用户二次确认。","扩展指标类型和异常阈值规则，支持更专业的慢病随访画像。","将社区前端演示数据接入真实后端 posts、comments、likes、favorites 接口。","补充自动化测试、隐私合规说明和生产部署脚本。")

Add-H1 "参考文献"
Add-P "[1] Django Software Foundation. Django Documentation. https://docs.djangoproject.com/"
Add-P "[2] Encode OSS Ltd. Django REST Framework Documentation. https://www.django-rest-framework.org/"
Add-P "[3] React Team. React Documentation. https://react.dev/"
Add-P "[4] Vite Team. Vite Documentation. https://vite.dev/"
Add-P "[5] 阿里云百炼产品文档：通义千问与视觉理解模型相关说明。"
Add-P "[6] 项目自有文档：灵康 Product Brief、API.md、前端源码与后端接口说明。"

$documentXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
<w:body>
$($Body -join "`n")
<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1247" w:right="1304" w:bottom="1134" w:left="1304" w:header="851" w:footer="992" w:gutter="0"/></w:sectPr>
</w:body>
</w:document>
"@

$stylesXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="宋体"/><w:sz w:val="21"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="240" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="44"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="160" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="120" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>
"@

$settingsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="420"/></w:settings>'

$contentTypes = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Default Extension="png" ContentType="image/png"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"@

$rootRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"@

$docRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
$($Rels -join "`n")
</Relationships>
"@

$coreXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>灵康-软件应用与开发类作品设计和开发文档</dc:title><dc:creator>灵康项目组</dc:creator><cp:lastModifiedBy>灵康项目组</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">2026-05-04T00:00:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">2026-05-04T00:00:00Z</dcterms:modified>
</cp:coreProperties>
"@

$appXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>OpenXML</Application></Properties>'

Set-Content -LiteralPath (Join-Path $TempDir "[Content_Types].xml") -Value $contentTypes -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "_rels\.rels") -Value $rootRels -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "word\document.xml") -Value $documentXml -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "word\styles.xml") -Value $stylesXml -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "word\settings.xml") -Value $settingsXml -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "word\_rels\document.xml.rels") -Value $docRels -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "docProps\core.xml") -Value $coreXml -Encoding UTF8
Set-Content -LiteralPath (Join-Path $TempDir "docProps\app.xml") -Value $appXml -Encoding UTF8

if (Test-Path -LiteralPath $DocxPath) { Remove-Item -LiteralPath $DocxPath -Force }
$zip = [System.IO.Compression.ZipFile]::Open($DocxPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -LiteralPath $TempDir -Recurse -File | ForEach-Object {
    $relative = $_.FullName.Substring($TempDir.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $relative) | Out-Null
  }
}
finally {
  $zip.Dispose()
}
Remove-Item -LiteralPath $TempDir -Recurse -Force
Write-Output $DocxPath




