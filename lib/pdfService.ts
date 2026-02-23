import jsPDF from 'jspdf'

interface PDFData {
  analysis: string
  email?: string
}

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  pageBg:    [12,  8,  18] as [number,number,number],
  cardBg:    [28, 18,  40] as [number,number,number],
  headerBg:  [35, 15,  50] as [number,number,number],
  accent:    [244, 63,  94] as [number,number,number],
  accent2:   [192,132, 252] as [number,number,number],
  white:     [255,255, 255] as [number,number,number],
  muted:     [160,145, 180] as [number,number,number],
  body:      [200,190, 215] as [number,number,number],
  rose:      [251,113, 133] as [number,number,number],
  green:     [ 52,211, 153] as [number,number,number],
}

const MARGIN = 18
const SECTION_ICONS: Record<string, string> = {
  'TON PATTERN UNIQUE':              '01',
  "D'OU CA VIENT":                   '02',
  'POURQUOI TU REPETES':             '03',
  'CE QUI TE RETIENT':               '04',
  'TES 5 VALEURS NON-NEGOCIABLES':   '05',
  'LA REPONSE A TA QUESTION':        '06',
  'TON CHEMIN DE TRANSFORMATION':    '07',
}

// Normalize section title to match our keys (remove accents for matching)
function normalizeTitle(t: string): string {
  return t
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['']/g, "'")
    .trim()
}

// ── Parser ────────────────────────────────────────────────────────────────────

type BlockType = 'section' | 'body' | 'bold' | 'italic' | 'quote' | 'value' | 'etape' | 'space'

interface Block {
  type: BlockType
  text: string
  valueNum?: string
  valueLines?: string[]
}

function stripMarkdown(s: string): string {
  return s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .trim()
}

function parseAnalysis(raw: string): Block[] {
  const result: Block[] = []
  const lines = raw.split('\n')
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    // Blank line or separator
    if (trimmed === '' || trimmed === '---') {
      result.push({ type: 'space', text: '' })
      i++
      continue
    }

    // ## Section header
    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^##\s*/, '').trim()
      result.push({ type: 'section', text: title })
      i++
      continue
    }

    // VALEUR card: **VALEUR #N : TITLE**
    const valMatch = trimmed.match(/^\*\*VALEUR\s*#?(\d+)\s*[:-]\s*(.+?)\*\*\s*$/)
    if (valMatch) {
      const num = valMatch[1]
      const title = valMatch[2].trim()
      const valueLines: string[] = []
      i++
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].trim().startsWith('**VALEUR') &&
        !lines[i].trim().startsWith('## ') &&
        lines[i].trim() !== '---'
      ) {
        const vl = stripMarkdown(lines[i])
          .replace(/^[*-]\s*/, '')
          .trim()
        if (vl) valueLines.push(vl)
        i++
      }
      result.push({ type: 'value', text: title, valueNum: num, valueLines })
      continue
    }

    // ÉTAPE: **ÉTAPE N : ...**
    const etapeMatch = trimmed.match(/^\*\*(ÉTAPE|ETAPE)\s*\d+[^*]*\*\*/)
    if (etapeMatch) {
      result.push({ type: 'etape', text: stripMarkdown(trimmed) })
      i++
      continue
    }

    // Quote block: **"..."** or standalone "..."
    const quoteBold = trimmed.match(/^\*\*"(.+?)"\*\*$/)
    if (quoteBold) {
      result.push({ type: 'quote', text: quoteBold[1] })
      i++
      continue
    }
    const quoteRaw = trimmed.match(/^"(.+?)"$/)
    if (quoteRaw) {
      result.push({ type: 'quote', text: quoteRaw[1] })
      i++
      continue
    }

    // Italic only: *...*
    const italicOnly = trimmed.match(/^\*([^*].+?)\*$/)
    if (italicOnly) {
      result.push({ type: 'italic', text: italicOnly[1] })
      i++
      continue
    }

    // Bold (not value, not etape): **...**
    const boldOnly = trimmed.match(/^\*\*(.+?)\*\*$/)
    if (boldOnly) {
      result.push({ type: 'bold', text: boldOnly[1] })
      i++
      continue
    }

    // Regular body text
    const cleaned = stripMarkdown(trimmed)
    if (cleaned) result.push({ type: 'body', text: cleaned })
    i++
  }

  return result
}

// ── PDF renderer ─────────────────────────────────────────────────────────────

class PDFRenderer {
  doc: jsPDF
  pageW: number
  pageH: number
  cW: number      // content width
  y: number
  pageCount: number

  constructor() {
    this.doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    this.pageW = this.doc.internal.pageSize.getWidth()
    this.pageH = this.doc.internal.pageSize.getHeight()
    this.cW = this.pageW - MARGIN * 2
    this.y = MARGIN
    this.pageCount = 1
  }

  // ── Utilities ──

  bg() {
    this.doc.setFillColor(...C.pageBg)
    this.doc.rect(0, 0, this.pageW, this.pageH, 'F')
  }

  footer() {
    const fy = this.pageH - 9
    this.doc.setDrawColor(50, 35, 65)
    this.doc.setLineWidth(0.25)
    this.doc.line(MARGIN, fy - 3, this.pageW - MARGIN, fy - 3)
    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(6.5)
    this.doc.setTextColor(...C.muted)
    this.doc.text('Mes Socles Relationnels  •  Rapport Personnalisé', MARGIN, fy)
    this.doc.text(`${this.pageCount}`, this.pageW - MARGIN, fy, { align: 'right' })
  }

  newPage() {
    this.doc.addPage()
    this.pageCount++
    this.bg()
    this.footer()
    this.y = MARGIN + 6
  }

  check(needed: number) {
    if (this.y + needed > this.pageH - MARGIN - 14) this.newPage()
  }

  space(mm = 4) { this.y += mm }

  // ── Cover page ──

  cover(email?: string) {
    this.bg()

    // Header block
    this.doc.setFillColor(...C.headerBg)
    this.doc.rect(0, 0, this.pageW, 80, 'F')

    // Accent bar
    this.doc.setFillColor(...C.accent)
    this.doc.rect(0, 0, this.pageW, 3, 'F')

    // Decorative circles
    this.doc.setFillColor(244, 63, 94)
    this.doc.setGState(this.doc.GState({ opacity: 0.05 }))
    this.doc.circle(this.pageW - 15, 15, 55, 'F')
    this.doc.circle(0, 85, 35, 'F')
    this.doc.setGState(this.doc.GState({ opacity: 1 }))

    // Title
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(30)
    this.doc.setTextColor(...C.white)
    this.doc.text('Mes Socles', this.pageW / 2, 32, { align: 'center' })
    this.doc.setTextColor(...C.rose)
    this.doc.text('Relationnels', this.pageW / 2, 46, { align: 'center' })

    // Subtitle
    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(9.5)
    this.doc.setTextColor(200, 180, 215)
    this.doc.text('Ton rapport d\'analyse personnalisé', this.pageW / 2, 58, { align: 'center' })

    // Separator
    this.doc.setDrawColor(...C.accent)
    this.doc.setLineWidth(0.5)
    this.doc.line(MARGIN + 25, 68, this.pageW - MARGIN - 25, 68)

    // Date
    const date = new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
    this.doc.setFontSize(7.5)
    this.doc.setTextColor(...C.muted)
    this.doc.text(`Généré le ${date}`, this.pageW / 2, 75, { align: 'center' })

    // Table of contents
    this.y = 90
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(8)
    this.doc.setTextColor(...C.muted)
    this.doc.text('CONTENU DE TON RAPPORT', MARGIN, this.y)
    this.y += 7

    const toc = [
      "01 — TON PATTERN UNIQUE",
      "02 — D'OÙ ÇA VIENT",
      "03 — POURQUOI TU RÉPÈTES",
      "04 — CE QUI TE RETIENT",
      "05 — TES 5 VALEURS NON-NÉGOCIABLES",
      "06 — LA RÉPONSE À TA QUESTION",
      "07 — TON CHEMIN DE TRANSFORMATION",
    ]

    for (const item of toc) {
      this.doc.setFillColor(38, 22, 55)
      this.doc.roundedRect(MARGIN, this.y - 3.5, this.cW, 8.5, 2, 2, 'F')
      this.doc.setFont('helvetica', 'normal')
      this.doc.setFontSize(8.5)
      this.doc.setTextColor(220, 210, 235)
      this.doc.text(item, MARGIN + 5, this.y + 1.5)
      this.y += 11
    }

    // Confidential badge
    this.y += 4
    this.doc.setFillColor(18, 38, 28)
    this.doc.roundedRect(MARGIN, this.y - 3, this.cW, 13, 3, 3, 'F')
    this.doc.setDrawColor(...C.green)
    this.doc.setLineWidth(0.3)
    this.doc.roundedRect(MARGIN, this.y - 3, this.cW, 13, 3, 3, 'S')
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(7.5)
    this.doc.setTextColor(...C.green)
    this.doc.text('CONFIDENTIEL  •  Généré uniquement pour toi', MARGIN + 5, this.y + 1.5)
    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(7.5)
    this.doc.setTextColor(130, 195, 160)
    this.doc.text('Ce rapport utilise tes propres mots et est unique.', MARGIN + 5, this.y + 6.5)

    if (email) {
      this.y += 18
      this.doc.setFont('helvetica', 'normal')
      this.doc.setFontSize(7.5)
      this.doc.setTextColor(...C.muted)
      this.doc.text(`Rapport de : ${email}`, MARGIN, this.y)
    }

    this.footer()
  }

  // ── Section header ──

  sectionHeader(raw: string) {
    const normalized = normalizeTitle(raw)
    const num = SECTION_ICONS[normalized] || '—'

    this.check(20)
    this.space(3)

    // Background band
    this.doc.setFillColor(38, 20, 55)
    this.doc.roundedRect(MARGIN, this.y, this.cW, 13, 2, 2, 'F')

    // Accent left bar
    this.doc.setFillColor(...C.accent)
    this.doc.roundedRect(MARGIN, this.y, 3, 13, 1, 1, 'F')

    // Number
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(7)
    this.doc.setTextColor(...C.rose)
    this.doc.text(num, MARGIN + 9, this.y + 8.5, { align: 'center' })

    // Title
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(10.5)
    this.doc.setTextColor(...C.white)
    this.doc.text(raw.toUpperCase(), MARGIN + 16, this.y + 8.5)

    this.y += 17
  }

  // ── Body text ──

  body(text: string) {
    const lines = this.doc.splitTextToSize(text, this.cW)
    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(9.5)
    this.doc.setTextColor(...C.body)
    for (const l of lines) {
      this.check(6)
      this.doc.text(l, MARGIN, this.y)
      this.y += 5.8
    }
  }

  // ── Bold text ──

  bold(text: string) {
    const lines = this.doc.splitTextToSize(text, this.cW)
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(9.5)
    this.doc.setTextColor(...C.white)
    for (const l of lines) {
      this.check(6)
      this.doc.text(l, MARGIN, this.y)
      this.y += 5.8
    }
  }

  // ── Italic text ──

  italic(text: string) {
    const lines = this.doc.splitTextToSize(text, this.cW)
    this.doc.setFont('helvetica', 'italic')
    this.doc.setFontSize(9)
    this.doc.setTextColor(...C.muted)
    for (const l of lines) {
      this.check(6)
      this.doc.text(l, MARGIN, this.y)
      this.y += 5.5
    }
  }

  // ── Quote block ──

  quote(text: string) {
    const iW = this.cW - 10
    const wrapped = this.doc.splitTextToSize(`"${text}"`, iW - 6)
    const h = wrapped.length * 6 + 12
    this.check(h + 6)
    this.space(3)

    this.doc.setFillColor(48, 24, 62)
    this.doc.roundedRect(MARGIN, this.y, this.cW, h, 3, 3, 'F')
    this.doc.setFillColor(...C.accent2)
    this.doc.rect(MARGIN, this.y, 3, h, 'F')

    this.doc.setFont('helvetica', 'bolditalic')
    this.doc.setFontSize(10)
    this.doc.setTextColor(220, 200, 240)
    let qy = this.y + 7
    for (const l of wrapped) {
      this.doc.text(l, MARGIN + 8, qy)
      qy += 6
    }
    this.y += h + 5
  }

  // ── Étape block ──

  etape(text: string) {
    this.check(10)
    this.space(4)
    // accent dot
    this.doc.setFillColor(...C.accent)
    this.doc.circle(MARGIN + 3, this.y - 1.5, 2, 'F')
    // text
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(9.5)
    this.doc.setTextColor(...C.rose)
    this.doc.text(text, MARGIN + 9, this.y)
    this.y += 7
  }

  // ── Value card ──

  valueCard(num: string, title: string, lines: string[]) {
    // Calculate height
    const innerW = this.cW - 14
    const allLines: string[] = []
    for (const l of lines) {
      const wrapped = this.doc.splitTextToSize(l, innerW)
      allLines.push(...wrapped)
    }
    const h = allLines.length * 5.5 + 18
    this.check(h + 6)
    this.space(3)

    // Card
    this.doc.setFillColor(...C.cardBg)
    this.doc.roundedRect(MARGIN, this.y, this.cW, h, 3, 3, 'F')

    // Top accent bar
    this.doc.setFillColor(...C.accent)
    this.doc.roundedRect(MARGIN, this.y, this.cW, 2, 1, 1, 'F')

    // Circle badge
    this.doc.setFillColor(...C.accent)
    this.doc.circle(MARGIN + 8, this.y + 9, 4.5, 'F')
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(7)
    this.doc.setTextColor(...C.white)
    this.doc.text(num, MARGIN + 8, this.y + 11, { align: 'center' })

    // Title
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(10)
    this.doc.setTextColor(...C.rose)
    const titleLines = this.doc.splitTextToSize(title, this.cW - 24)
    this.doc.text(titleLines[0], MARGIN + 16, this.y + 11)

    // Body
    let cy = this.y + 16
    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(8.5)
    this.doc.setTextColor(185, 170, 205)
    for (const l of allLines) {
      this.doc.text(l, MARGIN + 5, cy)
      cy += 5.5
    }

    this.y += h + 4
  }

  // ── Save ──

  save() {
    this.doc.save('mes-socles-relationnels.pdf')
  }
}

// ── Main export ───────────────────────────────────────────────────────────────

export function generateAnalysisPDF({ analysis, email }: PDFData): void {
  const pdf = new PDFRenderer()

  // Page 1: Cover
  pdf.cover(email)

  // Page 2+: Content
  pdf.newPage()

  const blocks = parseAnalysis(analysis)
  let spaceCount = 0

  for (const block of blocks) {
    if (block.type === 'space') {
      spaceCount++
      if (spaceCount <= 1) pdf.space(3)
      continue
    }
    spaceCount = 0

    switch (block.type) {
      case 'section':
        pdf.space(4)
        pdf.sectionHeader(block.text)
        break
      case 'body':
        pdf.body(block.text)
        break
      case 'bold':
        pdf.space(2)
        pdf.bold(block.text)
        break
      case 'italic':
        pdf.italic(block.text)
        break
      case 'quote':
        pdf.quote(block.text)
        break
      case 'etape':
        pdf.etape(block.text)
        break
      case 'value':
        pdf.valueCard(block.valueNum!, block.text, block.valueLines || [])
        break
    }
  }

  pdf.save()
}