'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, Mail, Heart, Sparkles, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { generateAnalysisPDF } from '@/lib/pdfService'

// ── Markdown renderer ─────────────────────────────────────────────────────────
function renderAnalysis(text: string): React.ReactNode[] {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let key = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      elements.push(<div key={key++} style={{ height: 10 }} />)
      continue
    }

    // ## Section header
    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^##\s*/, '')
      elements.push(
        <div key={key++} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          margin: '32px 0 16px',
          padding: '12px 16px',
          background: 'rgba(244,63,94,0.08)',
          borderLeft: '3px solid #f43f5e',
          borderRadius: '0 8px 8px 0',
        }}>
          <span style={{ fontWeight: 700, fontSize: 13, color: '#fb7185', letterSpacing: '0.05em', textTransform: 'uppercase' as const }}>
            {title}
          </span>
        </div>
      )
      continue
    }

    // VALEUR card: **VALEUR #N : ...**
    const valMatch = trimmed.match(/^\*\*VALEUR\s*#?(\d+)\s*[:-]\s*(.+?)\*\*/)
    if (valMatch) {
      const num = valMatch[1]
      const title = valMatch[2]
      // collect following lines until next blank or section
      const bodyLines: string[] = []
      i++
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('**VALEUR') && !lines[i].startsWith('## ')) {
        const stripped = lines[i].trim()
          .replace(/\*\*(.+?)\*\*/g, '$1')
          .replace(/\*(.+?)\*/g, '$1')
        if (stripped) bodyLines.push(stripped)
        i++
      }
      i-- // back one so loop increment lands correctly
      elements.push(
        <div key={key++} style={{
          margin: '10px 0',
          padding: '16px 18px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(244,63,94,0.2)',
          borderTop: '2px solid #f43f5e',
          borderRadius: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              background: 'linear-gradient(135deg, #f43f5e, #ec4899)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 800, color: 'white', flexShrink: 0,
            }}>
              {num}
            </div>
            <span style={{ fontWeight: 700, color: '#fb7185', fontSize: 13, textTransform: 'uppercase' as const, letterSpacing: '0.03em' }}>
              {title}
            </span>
          </div>
          {bodyLines.map((bl, bi) => (
            <p key={bi} style={{ fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.55)', marginBottom: 4 }}>{bl}</p>
          ))}
        </div>
      )
      continue
    }

    // ÉTAPE: **ÉTAPE N : ...**
    const etapeMatch = trimmed.match(/^\*\*(ÉTAPE|ETAPE)\s*\d+[^*]*\*\*/)
    if (etapeMatch) {
      const title = trimmed.replace(/\*\*/g, '')
      elements.push(
        <div key={key++} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          margin: '16px 0 6px',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f43f5e', flexShrink: 0 }} />
          <span style={{ fontWeight: 700, color: '#fb7185', fontSize: 14 }}>{title}</span>
        </div>
      )
      continue
    }

    // Quote block: **"..."**
    const quoteMatch = trimmed.match(/^\*\*"(.+?)"\*\*$/)
    if (quoteMatch) {
      elements.push(
        <div key={key++} style={{
          margin: '16px 0',
          padding: '14px 18px',
          background: 'rgba(192,132,252,0.08)',
          borderLeft: '3px solid #c084fc',
          borderRadius: '0 8px 8px 0',
          fontStyle: 'italic' as const,
          fontSize: 14,
          color: 'rgba(255,255,255,0.75)',
          lineHeight: 1.7,
        }}>
          "{quoteMatch[1]}"
        </div>
      )
      continue
    }

    // Italic line: *...*
    const italicMatch = trimmed.match(/^\*([^*].+?)\*$/)
    if (italicMatch) {
      elements.push(
        <p key={key++} style={{ fontStyle: 'italic' as const, color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 1.7, margin: '4px 0' }}>
          {italicMatch[1]}
        </p>
      )
      continue
    }

    // Bold line: **...**
    const boldMatch = trimmed.match(/^\*\*(.+?)\*\*$/)
    if (boldMatch) {
      elements.push(
        <p key={key++} style={{ fontWeight: 700, color: 'white', fontSize: 14, margin: '8px 0 4px' }}>
          {boldMatch[1]}
        </p>
      )
      continue
    }

    // Regular paragraph — inline bold/italic parsing
    const parsed = trimmed
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:white;font-weight:700">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em style="color:rgba(255,255,255,0.55);font-style:italic">$1</em>')

    elements.push(
      <p
        key={key++}
        style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(255,255,255,0.6)', margin: '4px 0' }}
        dangerouslySetInnerHTML={{ __html: parsed }}
      />
    )
  }

  return elements
}

export default function ResultsPage() {
  const router = useRouter()
  const [analysis, setAnalysis] = useState('')
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    const savedAnalysis = localStorage.getItem('analysisResult')
    const savedEmail = localStorage.getItem('userEmail')
    if (!savedAnalysis) { toast.error('Analyse non trouvée'); router.push('/questionnaire'); return }
    setAnalysis(savedAnalysis)
    if (savedEmail) setEmail(savedEmail)
    setIsLoading(false)
  }, [router])

  const handleDownloadPDF = () => {
    try {
      setIsDownloading(true)
      generateAnalysisPDF({ analysis, email })
      toast.success('PDF téléchargé !')
    } catch (err) {
      console.error(err)
      toast.error('Erreur lors de la génération du PDF')
    } finally {
      setIsDownloading(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0a14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#f43f5e', animation: 'spin 0.8s linear infinite', margin: '0 auto 24px' }} />
          <h2 style={{ fontSize: 20, fontWeight: 600, color: 'white', marginBottom: 8 }}>Chargement de votre analyse…</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Un instant</p>
        </div>
      </div>
    )
  }

  const steps = [
    { num: 1, title: 'Relisez cette analyse', desc: 'Prenez le temps de vraiment intégrer ce que nous avons repéré dans vos réponses.' },
    { num: 2, title: 'Identifiez vos patterns', desc: 'Les répétitions que vous avez repérées vous indiqueront le travail à faire.' },
    { num: 3, title: "Passez à l'action", desc: 'Utilisez ces insights pour créer de nouvelles relations plus saines.' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#0f0a14', color: 'white' }}>

      {/* blobs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 600, height: 600, borderRadius: '50%', background: 'rgba(136,19,55,0.2)', filter: 'blur(130px)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: 500, height: 500, borderRadius: '50%', background: 'rgba(88,28,135,0.2)', filter: 'blur(100px)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 10, maxWidth: 860, margin: '0 auto', padding: '2.5rem clamp(1.5rem, 5vw, 4rem)' }}>

        {/* Back */}
        <button
          onClick={() => router.push('/questionnaire')}
          style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.4)', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 32, transition: 'color 0.2s' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Retour au questionnaire
        </button>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399', fontSize: 13, fontWeight: 600, marginBottom: 24 }}>
            <CheckCircle style={{ width: 14, height: 14 }} />
            Analyse complète
          </div>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
            Ce que nous avons compris
            <span style={{ display: 'block', background: 'linear-gradient(135deg,#fb7185,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              de votre situation
            </span>
          </h1>
        </motion.div>

        {/* Analysis card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          style={{ border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, background: 'rgba(255,255,255,0.02)', padding: '2rem', marginBottom: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <Sparkles style={{ width: 18, height: 18, color: '#fbbf24' }} />
            <span style={{ fontWeight: 600, color: 'white', fontSize: 16 }}>Analyse personnalisée</span>
          </div>
          <div style={{ lineHeight: 1.8, fontSize: 15 }}>
            {renderAnalysis(analysis)}
          </div>
          {email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 32, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
              <Mail style={{ width: 14, height: 14 }} />
              Envoi prévu à : <span style={{ color: 'rgba(255,255,255,0.55)', marginLeft: 4 }}>{email}</span>
            </div>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 40 }}
        >
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '14px 24px', borderRadius: 999,
              background: isDownloading ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg,#f43f5e,#ec4899)',
              color: isDownloading ? 'rgba(255,255,255,0.4)' : 'white',
              fontWeight: 600, fontSize: 14, border: 'none',
              cursor: isDownloading ? 'not-allowed' : 'pointer',
              boxShadow: isDownloading ? 'none' : '0 4px 20px rgba(244,63,94,0.25)',
              transition: 'all 0.2s',
            }}
          >
            {isDownloading
              ? <><Loader2 style={{ width: 15, height: 15, animation: 'spin 0.8s linear infinite' }} /> Génération…</>
              : <><Download style={{ width: 15, height: 15 }} /> Télécharger le PDF</>
            }
          </button>

          <button
            onClick={() => toast.success('Analyse envoyée à ' + email)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 24px', borderRadius: 999, background: 'transparent', color: 'rgba(255,255,255,0.65)', fontWeight: 600, fontSize: 14, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer' }}
          >
            <Mail style={{ width: 15, height: 15 }} />
            Envoyer par email
          </button>
        </motion.div>

        {/* Next steps */}
        <motion.div
          initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          style={{ border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, background: 'rgba(255,255,255,0.02)', padding: '2rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <Heart style={{ width: 18, height: 18, color: '#fb7185' }} />
            <span style={{ fontWeight: 700, color: 'white', fontSize: 16 }}>Prochaines étapes</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}
              >
                <div style={{ flexShrink: 0, width: 32, height: 32, borderRadius: '50%', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fb7185', fontSize: 12, fontWeight: 700 }}>
                  {step.num}
                </div>
                <div>
                  <h4 style={{ fontWeight: 600, color: 'white', fontSize: 14, marginBottom: 4 }}>{step.title}</h4>
                  <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 1.6 }}>{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  )
}