'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import EmailModal from '@/components/EmailModal'
import { questionnaireSections } from '@/lib/data'

interface Question {
  id: string | number
  title: string
  description: string
}

export default function QuestionnairePage() {
  const router = useRouter()
  const [currentModule, setCurrentModule] = useState(0)
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [analysis, setAnalysis] = useState<string>('')
  const modules = questionnaireSections

  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentModule])

  const currentModuleData = modules[currentModule]
  const isLastModule = currentModule === modules.length - 1
  const isFirstModule = currentModule === 0
  const progressPercent = ((currentModule + 1) / modules.length) * 100

  const handleResponseChange = (questionId: string | number, value: string) => {
    setResponses(prev => ({ ...prev, [questionId]: value }))
  }

  const isCurrentModuleComplete = () =>
    currentModuleData.questions.every(q => responses[q.id] && responses[q.id].trim() !== '')

  const handleNextModule = () => {
    if (isCurrentModuleComplete()) {
      if (isLastModule) handleSubmit()
      else { setCurrentModule(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    } else {
      toast.error('Veuillez répondre à toutes les questions obligatoires')
    }
  }

  const handlePreviousModule = () => {
    if (!isFirstModule) { setCurrentModule(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const allResponses = Object.entries(responses).map(([questionId, answer]) => {
        const question = modules.flatMap(m => m.questions).find(q => String(q.id) === questionId)
        return { questionId: parseInt(questionId), question: question?.title || '', answer }
      })

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses: allResponses })
      })
      const data = await res.json()

      if (data.success) {
        setAnalysis(data.analysis)
        localStorage.setItem('analysisResult', data.analysis)
        setShowEmailModal(true)
      } else {
        toast.error("Erreur lors de l'analyse des réponses")
      }
    } catch (e) {
      toast.error('Erreur lors de la soumission')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEmailSubmit = async (email: string) => {
    localStorage.setItem('userEmail', email)
    router.push('/results?source=questionnaire')
  }

  const renderQuestion = (question: Question) => (
    <textarea
      value={responses[question.id] || ''}
      onChange={e => handleResponseChange(question.id, e.target.value)}
      placeholder="Votre réponse..."
      rows={6}
      style={{
        width: '100%', padding: 16, borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.04)',
        color: 'white', fontSize: 15, lineHeight: 1.6,
        resize: 'none', outline: 'none', fontFamily: 'inherit',
        transition: 'border-color 0.2s'
      }}
      onFocus={e => { e.target.style.borderColor = 'rgba(244,114,182,0.5)' }}
      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)' }}
    />
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0f0a14', color: 'white' }}>

      {/* blobs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: 500, height: 500, borderRadius: '50%', background: 'rgba(136,19,55,0.2)', filter: 'blur(120px)' }} />
        <div style={{ position: 'absolute', bottom: 0, right: 0, width: 400, height: 400, borderRadius: '50%', background: 'rgba(88,28,135,0.2)', filter: 'blur(100px)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 10, maxWidth: 860, margin: '0 auto', padding: '2.5rem clamp(1.5rem, 5vw, 4rem)' }}>

        {/* ── Progress header ── */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h1 style={{ fontWeight: 700, fontSize: 18, color: 'white' }}>Questionnaire Relationnel</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
              <Clock style={{ width: 14, height: 14 }} />
              Module {currentModule + 1} / {modules.length}
            </div>
          </div>

          {/* Bar */}
          <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              style={{ height: '100%', background: 'linear-gradient(90deg,#f43f5e,#ec4899)', borderRadius: 2 }}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>

          {/* Segment dots */}
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            {modules.map((_, i) => (
              <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= currentModule ? '#f43f5e' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />
            ))}
          </div>
        </div>

        {/* ── Module card ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentModule}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(8px)', padding: '2rem', marginBottom: 24 }}
          >
            {/* Module header */}
            <div style={{ marginBottom: 40, paddingBottom: 32, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 12px', borderRadius: 999, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', color: '#fda4af', fontSize: 12, fontWeight: 600, marginBottom: 16 }}>
                Module {currentModule + 1}
              </div>
              <h2 style={{ fontSize: 'clamp(1.3rem,3vw,1.8rem)', fontWeight: 700, color: 'white', marginBottom: 10, lineHeight: 1.25 }}>
                {currentModuleData.title}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
                {currentModuleData.objective}
              </p>
            </div>

            {/* Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
              {currentModuleData.questions.map((question, index) => (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                    <div style={{ flexShrink: 0, width: 28, height: 28, borderRadius: '50%', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fb7185', fontSize: 11, fontWeight: 700, marginTop: 2 }}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 style={{ fontWeight: 600, color: 'white', marginBottom: 4, lineHeight: 1.4 }}>{question.title}</h3>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>{question.description}</p>
                    </div>
                  </div>
                  <div style={{ paddingLeft: 40 }}>
                    {renderQuestion(question)}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── Navigation ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={handlePreviousModule}
            disabled={isFirstModule}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '12px 24px', borderRadius: 999,
              background: 'transparent', cursor: isFirstModule ? 'not-allowed' : 'pointer',
              color: isFirstModule ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)',
              border: `1px solid ${isFirstModule ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)'}`,
              fontWeight: 500, fontSize: 14, transition: 'all 0.2s'
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} />
            Précédent
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isCurrentModuleComplete() && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#34d399' }}>
                <CheckCircle style={{ width: 15, height: 15 }} />
                Complet
              </motion.div>
            )}
          </div>

          <button
            onClick={handleNextModule}
            disabled={!isCurrentModuleComplete() || isSubmitting}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '12px 24px', borderRadius: 999,
              background: (!isCurrentModuleComplete() || isSubmitting) ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg,#f43f5e,#ec4899)',
              color: (!isCurrentModuleComplete() || isSubmitting) ? 'rgba(255,255,255,0.25)' : 'white',
              border: 'none', fontWeight: 600, fontSize: 14,
              cursor: (!isCurrentModuleComplete() || isSubmitting) ? 'not-allowed' : 'pointer',
              boxShadow: (!isCurrentModuleComplete() || isSubmitting) ? 'none' : '0 4px 20px rgba(244,63,94,0.3)',
              transition: 'all 0.2s'
            }}
          >
            {isSubmitting ? (
              <><Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> Génération…</>
            ) : isLastModule ? (
              <>Terminer <ArrowRight style={{ width: 14, height: 14 }} /></>
            ) : (
              <>Suivant <ArrowRight style={{ width: 14, height: 14 }} /></>
            )}
          </button>
        </div>
      </div>

      <EmailModal isOpen={showEmailModal} onClose={() => setShowEmailModal(false)} onSubmit={handleEmailSubmit} isLoading={isSubmitting} />
    </div>
  )
}