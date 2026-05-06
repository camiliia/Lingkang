$ErrorActionPreference = 'Stop'

$outDir = 'D:\Electronic Medical Record\docs\AI工具使用说明'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$rows = @(
  [pscustomobject]@{
    No='1'
    Tool='ChatGPT 网页端 / 客户端，2026年3月12日'
    Purpose='日常学习询问：了解 OCR 在病历图片文字识别中的基本原理和适用边界。'
    Prompt='我在学习医疗健康管理系统的原理，想了解 OCR 是怎样把病历照片里的文字识别出来的，可以用通俗一点的方式解释吗？'
    Reply='AI 从图像清晰度、文字区域定位、字符识别、版面理解、识别误差和人工核对等角度解释了 OCR 的一般原理。'
    Edit='人工整理为学习笔记表述，保留原理解释、局限性和人工核对要求。'
    Ratio='约60%。只采纳原理解释和边界提醒，未形成代码成果或可直接提交的软件成果。'
  },
  [pscustomobject]@{
    No='2'
    Tool='ChatGPT 网页端 / 客户端，2026年3月20日'
    Purpose='日常学习询问：理解病历文本结构化提取的概念流程。'
    Prompt='病历照片识别成文字以后，系统一般是怎么理解里面的姓名、日期、科室、药品和检查项目这些信息的？'
    Reply='AI 说明了文本清理、关键词识别、医学实体理解、字段归类、上下文判断、置信度提示和人工确认等概念。'
    Edit='人工改写为技术原理描述，强调结构化结果需要人工复核，不把 AI 输出作为实现依据。'
    Ratio='约55%。用于帮助理解结构化信息抽取原理，没有直接生成项目代码或模块成果。'
  },
  [pscustomobject]@{
    No='3'
    Tool='ChatGPT 网页端 / 客户端，2026年3月28日'
    Purpose='日常学习询问：理解病历、用药、提醒和健康指标之间的信息关联原理。'
    Prompt='健康管理系统里，病历记录、用药安排、复查提醒、血压血糖这些指标为什么能放在一起关联理解？'
    Reply='AI 从同一用户档案、时间线、结构化记录、事件关联、状态变化和人工确认等角度说明信息关联。'
    Edit='人工删除工程实现词汇，保留信息组织、时间顺序和业务关联的学习说明。'
    Ratio='约60%。采纳原理性说明，不涉及软件实现成果。'
  },
  [pscustomobject]@{
    No='4'
    Tool='ChatGPT 网页端 / 客户端，2026年4月8日'
    Purpose='日常学习询问：理解健康趋势观察的统计与医学安全边界。'
    Prompt='为什么血压、血糖这类健康指标通常更适合看一段时间的趋势，而不是只看某一次测量结果？'
    Reply='AI 解释了单次数据受作息、情绪、饮食、测量条件影响较大，连续记录可辅助观察波动趋势，但不能替代医生诊断。'
    Edit='人工保留趋势观察原理，补充“不作诊断结论”的限定，删除过度判断的表述。'
    Ratio='约65%。用于完善学习理解和文档表达，没有形成代码或软件成果。'
  },
  [pscustomobject]@{
    No='5'
    Tool='ChatGPT 网页端 / 客户端，2026年4月16日'
    Purpose='日常学习询问：了解医疗健康类作品中隐私保护和人工复核的必要性。'
    Prompt='医疗健康类系统为什么特别强调隐私保护、少展示敏感信息，以及让用户或医生进行人工复核？'
    Reply='AI 从个人敏感信息、数据最小化、误识别风险、人工确认、非诊断定位和责任边界等方面进行解释。'
    Edit='人工改写为参赛文档可使用的原则说明，避免写成软件开发方案。'
    Ratio='约70%。采纳原则性表述，没有直接产出功能、代码或配置成果。'
  }
)

function X([string]$s) { return [System.Security.SecurityElement]::Escape($s) }
function P([string]$text, [string]$style='') {
  $ppr = ''
  if ($style) { $ppr = "<w:pPr><w:pStyle w:val=`"$style`"/></w:pPr>" }
  $runs = New-Object System.Collections.Generic.List[string]
  $parts = $text -split "`n", 0, 'SimpleMatch'
  for ($i=0; $i -lt $parts.Count; $i++) {
    if ($i -gt 0) { $runs.Add('<w:r><w:br/></w:r>') }
    $runs.Add("<w:r><w:t xml:space=`"preserve`">$(X $parts[$i])</w:t></w:r>")
  }
  return "<w:p>$ppr$($runs -join '')</w:p>"
}
function Cell([string]$text, [string]$width='1800') {
  return "<w:tc><w:tcPr><w:tcW w:w=`"$width`" w:type=`"dxa`"/></w:tcPr>$(P $text)</w:tc>"
}
function RowXml([string[]]$cells, [string[]]$widths) {
  $items = New-Object System.Collections.Generic.List[string]
  for ($i=0; $i -lt $cells.Count; $i++) { $items.Add((Cell $cells[$i] $widths[$i])) }
  return "<w:tr>$($items -join '')</w:tr>"
}

$body = New-Object System.Collections.Generic.List[string]
$body.Add((P '中国大学生计算机设计大赛' 'Title'))
$body.Add((P 'AI工具使用说明（2026年版）' 'Title'))
$body.Add((P '作品编号：待填写    作品名称：灵康：智能病历与健康管理系统'))
$body.Add((P '填写声明：本说明仅登记本人在 2026 年 3 月至 4 月期间围绕技术原理进行的日常学习询问。AI 仅用于解释 OCR、结构化提取、信息关联、趋势观察、隐私保护等原理性知识；未直接提供项目代码、页面、接口、数据库、核心算法实现或可提交的软件成果。最终参赛作品内容由作者独立设计、整理、实现和审核。'))

$widths = @('520','2200','2600','2600','2500','2300','1900')
$header = @('序号','AI工具的名称、版本、访问方式（网页、API或客户端），使用时间','使用AI工具的环节与目的','关键提示词','AI回复的关键内容（在附录中给出佐证）','AI回复的人工修改说明','采纳比例与说明')
$table = New-Object System.Collections.Generic.List[string]
$table.Add('<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr>')
$table.Add((RowXml $header $widths))
foreach ($r in $rows) {
  $table.Add((RowXml @($r.No,$r.Tool,$r.Purpose,$r.Prompt,$r.Reply,$r.Edit,$r.Ratio) $widths))
}
$table.Add('</w:tbl>')
$body.Add(($table -join ''))

$body.Add((P '填写说明' 'Heading1'))
$body.Add((P '本文档按“日常学习询问技术原理”的方式填写。AI 对话只作为学习理解和文档表达参考，不构成作品开发过程、代码成果或系统实现证明。提交前请将附录中的截图占位替换为本人真实对话截图。'))
$body.Add((P '附录1：可用于真实截图的提问文本' 'Heading1'))
$body.Add((P '你可以在 ChatGPT 中逐条发送以下问题，得到回复后截图，并将截图粘贴到附录2对应位置。截图应包含你的问题、AI 回复、时间或对话上下文，且不应包含无关隐私信息。'))
foreach ($r in $rows) {
  $body.Add((P "序号$($r.No) 提问：$($r.Prompt)"))
}
$body.Add((P '附录2：AI 使用佐证材料（请粘贴本人真实对话截图）' 'Heading1'))
foreach ($r in $rows) {
  $body.Add((P "序号$($r.No) 的佐证材料：" 'Heading2'))
  $body.Add((P '【请在此处粘贴本人真实对话截图。截图内容应与上表该序号的学习提问、AI 回复关键内容相对应。】'))
  $body.Add((P ''))
}

$documentXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>
$($body -join "`r`n")
<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="900" w:right="720" w:bottom="900" w:left="720" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>
</w:body></w:document>
"@
$stylesXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Microsoft YaHei UI" w:eastAsia="微软雅黑" w:hAnsi="Microsoft YaHei UI"/><w:sz w:val="20"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:rFonts w:eastAsia="黑体"/><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>
"@
$contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
$relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
$docRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'

Add-Type -AssemblyName System.IO.Compression
function Add-ZipText($zip, [string]$name, [string]$text) {
  $entry=$zip.CreateEntry($name); $s=$entry.Open()
  try { $bytes=(New-Object Text.UTF8Encoding($false)).GetBytes($text); $s.Write($bytes,0,$bytes.Length) } finally { $s.Dispose() }
}

$outPath = Join-Path $outDir '灵康-AI工具使用说明（2026版-日常学习原理自然提问版）.docx'
if (Test-Path -LiteralPath $outPath) { Remove-Item -LiteralPath $outPath -Force }
$fs=[IO.File]::Open($outPath,[IO.FileMode]::CreateNew)
try {
  $zip=New-Object IO.Compression.ZipArchive($fs,[IO.Compression.ZipArchiveMode]::Create)
  try {
    Add-ZipText $zip '[Content_Types].xml' $contentTypesXml
    Add-ZipText $zip '_rels/.rels' $relsXml
    Add-ZipText $zip 'word/document.xml' $documentXml
    Add-ZipText $zip 'word/styles.xml' $stylesXml
    Add-ZipText $zip 'word/_rels/document.xml.rels' $docRelsXml
  } finally { $zip.Dispose() }
} finally { $fs.Dispose() }

Write-Output $outPath
