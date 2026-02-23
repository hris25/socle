'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, CheckCircle, Loader2 } from 'lucide-react'

interface EmailModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (email: string) => Promise<void>
  isLoading?: boolean
}

export default function EmailModal({ isOpen, onClose, onSubmit, isLoading = false }: EmailModalProps) {
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    try {
      setIsSubmitting(true)
      await onSubmit(email)
      setIsSubmitted(true)
      setTimeout(() => {
        onClose()
        setIsSubmitted(false)
        setEmail('')
      }, 2000)
    } catch (error) {
      console.error('Error submitting email:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const disabled = isLoading || isSubmitting || !email.trim()

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 16,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(6px)',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              position: 'relative',
              width: '100%', maxWidth: 440,
              background: '#150e1f',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20,
              padding: 32,
              boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
            }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              style={{
                position: 'absolute', top: 16, right: 16,
                width: 32, height: 32, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.5)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
            >
              <X style={{ width: 16, height: 16 }} />
            </button>

            {!isSubmitted ? (
              <>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%', margin: '0 auto 16px',
                    background: 'rgba(244,63,94,0.12)',
                    border: '1px solid rgba(244,63,94,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Mail style={{ width: 24, height: 24, color: '#fb7185' }} />
                  </div>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: 'white', marginBottom: 8 }}>
                    Recevez votre rapport
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.6 }}>
                    Entrez votre email pour recevoir votre rapport personnalisé
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: 16 }}>
                    <label
                      htmlFor="email"
                      style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}
                    >
                      Adresse email
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      required
                      style={{
                        width: '100%', padding: '12px 16px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 12, color: 'white',
                        fontSize: 15, outline: 'none',
                        transition: 'border-color 0.2s',
                        fontFamily: 'inherit',
                      }}
                      onFocus={e => { e.target.style.borderColor = 'rgba(244,114,182,0.5)' }}
                      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={disabled}
                    style={{
                      width: '100%', padding: '14px 24px',
                      borderRadius: 12, border: 'none',
                      background: disabled ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg,#f43f5e,#ec4899)',
                      color: disabled ? 'rgba(255,255,255,0.25)' : 'white',
                      fontWeight: 600, fontSize: 15,
                      cursor: disabled ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      boxShadow: disabled ? 'none' : '0 4px 20px rgba(244,63,94,0.3)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {isLoading || isSubmitting ? (
                      <>
                        <Loader2 style={{ width: 16, height: 16, animation: 'spin 0.8s linear infinite' }} />
                        Envoi…
                      </>
                    ) : (
                      <>
                        <Mail style={{ width: 16, height: 16 }} />
                        Recevoir le rapport
                      </>
                    )}
                  </button>
                </form>

                {/* Privacy note */}
                {/*<p style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.25)', marginTop: 16 }}>
                  Pas de spam. Votre email reste confidentiel.
                </p>*/}
              </>
            ) : (
              /* Success state */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: 'center', padding: '16px 0' }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', margin: '0 auto 16px',
                  background: 'rgba(52,211,153,0.12)',
                  border: '1px solid rgba(52,211,153,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircle style={{ width: 24, height: 24, color: '#34d399' }} />
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'white', marginBottom: 8 }}>
                  Email enregistré !
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
                  Votre rapport sera envoyé à{' '}
                  <span style={{ color: '#fb7185', fontWeight: 500 }}>{email}</span>
                </p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}