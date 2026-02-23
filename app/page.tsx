'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Link from 'next/link'
import { ArrowRight, Lock, Star, Clock, FileText, Heart } from 'lucide-react'

// ── Fade-in wrapper ───────────────────────────────────────────────────────────
function Reveal({ children, delay = 0, y = 24 }: { children: React.ReactNode; delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  )
}

// ── Testimonial ───────────────────────────────────────────────────────────────
function Testimonial({ quote, name, detail }: { quote: string; name: string; detail: string }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 16,
      padding: '28px 24px',
    }}>
      <div style={{ display: 'flex', gap: 3, marginBottom: 14 }}>
        {[...Array(5)].map((_, i) => (
          <Star key={i} style={{ width: 13, height: 13, fill: '#c89b6e', color: '#c89b6e' }} />
        ))}
      </div>
      <p style={{
        fontSize: 14, lineHeight: 1.75,
        color: 'rgba(245,235,220,0.7)',
        fontStyle: 'italic',
        marginBottom: 20,
      }}>
        "{quote}"
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'linear-gradient(135deg, #7a2a3a, #4a1a5a)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, color: '#f0d8c0',
        }}>
          {name[0]}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#f0d8c0' }}>{name}</div>
          <div style={{ fontSize: 11, color: 'rgba(245,235,220,0.4)' }}>{detail}</div>
        </div>
      </div>
    </div>
  )
}

// ── Bonus card ────────────────────────────────────────────────────────────────
function Bonus({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div style={{
      display: 'flex', gap: 16, alignItems: 'flex-start',
      padding: '20px 0',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{
        flexShrink: 0, width: 36, height: 36, borderRadius: '50%',
        background: 'linear-gradient(135deg, #7a1a2e, #5a1848)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 800, color: '#f0c8b0', letterSpacing: '0.05em',
      }}>
        {num}
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#f0d8c0', marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(245,235,220,0.55)' }}>{desc}</div>
      </div>
    </div>
  )
}

// ── CTA Button ────────────────────────────────────────────────────────────────
function CTAButton({ label = "Je veux mon diagnostic — 47€" }: { label?: string }) {
  return (
    <Link href="/questionnaire">
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 12,
          padding: '18px 36px', borderRadius: 999,
          background: 'linear-gradient(135deg, #8a1a2e, #6a1848)',
          color: '#f5e8d0', fontWeight: 700, fontSize: 15,
          border: '1px solid rgba(200,120,90,0.3)',
          cursor: 'pointer',
          boxShadow: '0 8px 40px rgba(120,20,40,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
          letterSpacing: '0.01em',
        }}
      >
        {label}
        <ArrowRight style={{ width: 16, height: 16 }} />
      </motion.button>
    </Link>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 60])

  const S = {
    page: {
      minHeight: '100vh',
      background: '#0e0810',
      color: '#f5e8d0',
      fontFamily: 'Georgia, "Times New Roman", serif',
      overflowX: 'hidden' as const,
    },
    section: (py = '5rem') => ({
      padding: `${py} clamp(1.5rem, 5vw, 5rem)`,
      maxWidth: 860,
      margin: '0 auto',
    }),
    sectionWide: (py = '5rem') => ({
      padding: `${py} clamp(1.5rem, 5vw, 5rem)`,
      maxWidth: 1200,
      margin: '0 auto',
    }),
    h2: {
      fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
      fontWeight: 700,
      lineHeight: 1.2,
      color: '#f5e8d0',
      letterSpacing: '-0.02em',
    },
    p: {
      fontSize: '1.05rem',
      lineHeight: 1.85,
      color: 'rgba(245,232,208,0.65)',
    },
    divider: {
      width: 40, height: 1,
      background: 'linear-gradient(90deg, #8a2a3a, transparent)',
      margin: '24px 0',
    },
  }

  return (
    <div style={S.page}>

      {/* ── Ambient background ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: 700, height: 700, borderRadius: '50%', background: 'rgba(100,20,40,0.15)', filter: 'blur(140px)' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'rgba(60,15,80,0.12)', filter: 'blur(120px)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 400, borderRadius: '50%', background: 'rgba(80,15,55,0.08)', filter: 'blur(100px)' }} />
      </div>

      {/* ── HERO ── */}
      <section ref={heroRef} style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        <motion.div style={{ y: heroY, width: '100%' }}>
          <div style={{ maxWidth: 860, margin: '0 auto', padding: '6rem clamp(1.5rem, 5vw, 5rem)', textAlign: 'center' }}>

            {/* Pre-headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              style={{
                display: 'inline-block',
                fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase',
                color: 'rgba(200,155,110,0.8)',
                marginBottom: 32,
                padding: '6px 16px',
                border: '1px solid rgba(200,155,110,0.2)',
                borderRadius: 999,
              }}
            >
              Diagnostic Relationnel Personnalisé
            </motion.div>

            {/* Main headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              style={{
                fontSize: 'clamp(2.6rem, 7vw, 5rem)',
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                marginBottom: 28,
                color: '#f5e8d0',
              }}
            >
              Tu sais que quelque chose
              <br />
              <span style={{
                fontStyle: 'italic',
                background: 'linear-gradient(135deg, #c87060, #a05080)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                se répète.
              </span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.2rem)',
                lineHeight: 1.8,
                color: 'rgba(245,232,208,0.6)',
                maxWidth: 520,
                margin: '0 auto 48px',
              }}
            >
              En 15 minutes, tu vas comprendre{' '}
              <em style={{ color: 'rgba(245,232,208,0.85)' }}>pourquoi</em>{' '}
              tu choisis toujours le même type de relation — et ce qui t'en empêche de sortir.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
            >
              <CTAButton />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(245,232,208,0.35)' }}>
                <Lock style={{ width: 11, height: 11 }} />
                Tes réponses restent privées — jamais lues par un humain
              </div>
            </motion.div>

          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)',
            width: 1, height: 60,
            background: 'linear-gradient(180deg, rgba(200,155,110,0.5), transparent)',
          }}
        />
      </section>

      {/* ── HOOK: "Est-ce que ça te ressemble ?" ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.section()}>
          <Reveal>
            <p style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(200,155,110,0.6)', marginBottom: 24 }}>
              Est-ce que ça te ressemble ?
            </p>
            <h2 style={{ ...S.h2, marginBottom: 32 }}>
              Tu te retrouves dans les mêmes situations, encore et encore.
            </h2>
          </Reveal>

          {[
            "Tu donnes énormément dans tes relations, mais tu reçois peu — et tu restes quand même.",
            "Tu comprends intellectuellement ce que tu devrais faire, mais émotionnellement, tu n'arrives pas à changer.",
            "Tu te demandes pourquoi tu choisis toujours ce type d'homme alors que tu sais que ça finira mal.",
            "Une partie de toi attend qu'il change. Une autre partie sait qu'il ne changera pas.",
            "Tu as déjà essayé la thérapie, les livres, les podcasts. Tu comprends. Mais tu répètes.",
          ].map((item, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                padding: '16px 0',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}>
                <div style={{
                  flexShrink: 0, marginTop: 3,
                  width: 6, height: 6, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #c87060, #a05080)',
                }} />
                <p style={{ fontSize: '1rem', lineHeight: 1.7, color: 'rgba(245,232,208,0.7)' }}>{item}</p>
              </div>
            </Reveal>
          ))}

          <Reveal delay={0.4}>
            <div style={{ marginTop: 36, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'rgba(245,232,208,0.75)', fontStyle: 'italic' }}>
                Ce n'est pas un manque de volonté. Ce n'est pas parce que tu "n'es pas assez bien". 
                C'est un mécanisme — appris, ancré, invisible. Et pour en sortir, il faut d'abord le voir.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── WHAT: Le diagnostic ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.section()}>
          <Reveal>
            <p style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(200,155,110,0.6)', marginBottom: 24 }}>
              Ce que tu vas recevoir
            </p>
            <h2 style={{ ...S.h2, marginBottom: 16 }}>
              Un rapport de 20 pages qui te parle{' '}
              <em style={{ fontStyle: 'italic', color: '#c87060' }}>vraiment</em> de toi.
            </h2>
            <div style={S.divider} />
            <p style={{ ...S.p, marginBottom: 32 }}>
              Pas un profil générique tiré d'une liste. Ton rapport est généré à partir de tes réponses, 
              avec tes propres mots, pour analyser ton pattern unique.
            </p>
          </Reveal>

          {/* Report sections preview */}
          {[
            { icon: '◆', label: 'Ton pattern unique', desc: "Ce qui se répète dans tes relations — nommé avec précision, avec tes mots." },
            { icon: '◈', label: "D'où ça vient", desc: "Le lien entre ton enfance, ton conditionnement et ce que tu reproduis aujourd'hui." },
            { icon: '↻', label: 'Pourquoi tu répètes', desc: "Le mécanisme exact qui fait que tu retombes dans les mêmes schémas." },
            { icon: '◎', label: 'Ce qui te retient', desc: "Ta peur principale. Ce qui te bloque. Validé, nommé, expliqué." },
            { icon: '★', label: 'Tes 5 valeurs non-négociables', desc: "Les 5 besoins fondamentaux que tu n'as jamais eus — et qui définissent ce que tu mérites vraiment." },
            { icon: '?', label: 'La réponse à ta question', desc: "La question qui te hante depuis des mois. Ton rapport y répond directement." },
            { icon: '→', label: 'Ton chemin de transformation', desc: "3 étapes personnalisées — pas un protocole générique, mais ce qui est juste pour TON pattern." },
          ].map((item, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{
                display: 'flex', gap: 16, alignItems: 'flex-start',
                padding: '18px 0',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}>
                <div style={{
                  flexShrink: 0, width: 38, height: 38, borderRadius: 8,
                  background: 'rgba(120,30,50,0.25)',
                  border: '1px solid rgba(180,80,80,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, color: '#c87060',
                }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#f0d8c0', marginBottom: 4, letterSpacing: '-0.01em' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(245,232,208,0.5)' }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── HOW: Comment ça fonctionne ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.section()}>
          <Reveal>
            <p style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(200,155,110,0.6)', marginBottom: 24 }}>
              Comment ça fonctionne
            </p>
            <h2 style={{ ...S.h2, marginBottom: 32 }}>Simple. Confidentiel. Profond.</h2>
          </Reveal>

          {[
            { num: '1', title: 'Tu réponds à 12 questions ouvertes', desc: "Pas de cases à cocher. Tu écris librement, comme dans un journal intime. En 15 à 20 minutes, dans le calme." },
            { num: '2', title: "L'IA analyse tes réponses", desc: "Tes réponses sont analysées automatiquement. Aucun humain ne les lit. Ton rapport utilise tes propres mots." },
            { num: '3', title: 'Tu reçois ton rapport personnalisé', desc: "Un document de 20 pages généré pour toi. À lire une fois, relire plusieurs fois. Garder précieusement." },
          ].map((step, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div style={{ display: 'flex', gap: 20, marginBottom: 32 }}>
                <div style={{
                  flexShrink: 0, width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6a1828, #481440)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 800, color: '#f0c8b0',
                  boxShadow: '0 4px 20px rgba(100,20,40,0.4)',
                }}>
                  {step.num}
                </div>
                <div style={{ paddingTop: 8 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#f0d8c0', marginBottom: 6 }}>{step.title}</div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'rgba(245,232,208,0.55)' }}>{step.desc}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.sectionWide()}>
          <Reveal>
            <p style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(200,155,110,0.6)', marginBottom: 24, textAlign: 'center' }}>
              Elles l'ont fait
            </p>
            <h2 style={{ ...S.h2, textAlign: 'center', marginBottom: 48 }}>
              Ce que ça change.
            </h2>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {[
              {
                quote: "J'ai pleuré en lisant la section 'D'où ça vient'. C'était la première fois que quelqu'un nommait exactement ce que je faisais sans me juger.",
                name: "Marie-Claire", detail: "34 ans, Paris"
              },
              {
                quote: "La partie sur mes 5 valeurs m'a donné un vocabulaire pour dire ce que je n'avais jamais pu formuler. Je l'ai relu 4 fois.",
                name: "Sofía", detail: "29 ans, Lyon"
              },
              {
                quote: "Je pensais connaître mes patterns après 2 ans de thérapie. Ce rapport m'a montré une couche que je n'avais jamais vue.",
                name: "Aurore", detail: "41 ans, Montréal"
              },
            ].map((t, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <Testimonial {...t} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.section()}>
          <Reveal>
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(200,120,80,0.2)',
              borderRadius: 20,
              padding: '40px 32px',
            }}>
              {/* Price */}
              <div style={{ textAlign: 'center', marginBottom: 36 }}>
                <div style={{ fontSize: 13, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(200,155,110,0.6)', marginBottom: 12 }}>
                  Accès complet
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8 }}>
                  <span style={{ fontSize: 56, fontWeight: 800, color: '#f0d8c0', letterSpacing: '-0.03em', lineHeight: 1 }}>47</span>
                  <span style={{ fontSize: 22, color: 'rgba(245,232,208,0.5)', fontWeight: 300 }}>€</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(245,232,208,0.35)', marginTop: 8 }}>Paiement unique — accès immédiat</div>
              </div>

              {/* What's included */}
              <div style={{ marginBottom: 32 }}>
                <Bonus num="✓" title="Le diagnostic (12 questions ouvertes)" desc="15 à 20 minutes de réflexion profonde dans un espace confidentiel." />
                <Bonus num="✓" title="Ton rapport personnalisé de 20 pages" desc="Généré à partir de tes mots. Ton pattern unique, tes origines, tes valeurs." />
                <Bonus num="✓" title="Tes 5 valeurs non-négociables" desc="Les 5 besoins fondamentaux à poser comme socles dans tes relations futures." />
                <Bonus num="✓" title="La réponse à ta question brûlante" desc="Celle que tu te poses en boucle. Ton rapport y répond directement." />
                <Bonus num="✓" title="Ton plan de transformation personnalisé" desc="3 étapes concrètes adaptées à ton pattern spécifique." />
              </div>

              {/* CTA */}
              <div style={{ textAlign: 'center' }}>
                <CTAButton label="Commencer mon diagnostic — 47€" />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 20, flexWrap: 'wrap' }}>
                  {[
                    { icon: Lock, label: 'Paiement sécurisé' },
                    { icon: Clock, label: 'Rapport en 10 min' },
                    { icon: FileText, label: 'PDF téléchargeable' },
                    { icon: Heart, label: 'Satisfaite ou remboursée' },
                  ].map(({ icon: Icon, label }, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'rgba(245,232,208,0.35)' }}>
                      <Icon style={{ width: 11, height: 11 }} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={S.section()}>
          <Reveal>
            <h2 style={{ ...S.h2, marginBottom: 36 }}>Questions fréquentes</h2>
          </Reveal>

          {[
            {
              q: "Est-ce que mes réponses sont lues par quelqu'un ?",
              a: "Non. Tes réponses sont analysées automatiquement par une intelligence artificielle. Aucun humain ne les lit. Tu peux écrire en toute liberté."
            },
            {
              q: "Et si j'ai déjà fait de la thérapie ?",
              a: "Ce diagnostic complète la thérapie, il ne la remplace pas. Beaucoup de femmes qui ont fait des années de thérapie trouvent dans ce rapport une couche différente — plus narrative, plus personnelle, plus immédiate."
            },
            {
              q: "Combien de temps ça prend ?",
              a: "15 à 20 minutes pour répondre aux questions. Le rapport est généré en moins de 10 minutes après. Prévois 30 à 45 minutes au total, dans le calme."
            },
            {
              q: "C'est remboursable ?",
              a: "Oui. Si après avoir lu ton rapport tu estimes qu'il ne t'a rien apporté, tu es remboursée intégralement. Pas de questions posées."
            },
          ].map((faq, i) => (
            <Reveal key={i} delay={i * 0.07}>
              <div style={{ marginBottom: 28, paddingBottom: 28, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#f0d8c0', marginBottom: 10 }}>{faq.q}</div>
                <div style={{ fontSize: 13.5, lineHeight: 1.75, color: 'rgba(245,232,208,0.55)' }}>{faq.a}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ ...S.section('6rem'), textAlign: 'center' }}>
          <Reveal>
            <div style={{
              fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase',
              color: 'rgba(200,155,110,0.5)', marginBottom: 28,
            }}>
              Une dernière chose
            </div>
            <h2 style={{
              fontSize: 'clamp(1.8rem, 4vw, 3rem)',
              fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.025em',
              color: '#f5e8d0', marginBottom: 20,
            }}>
              Tu mérites de comprendre
              <br />
              <em style={{ fontStyle: 'italic', color: '#c87060' }}>pourquoi.</em>
            </h2>
            <p style={{ ...S.p, maxWidth: 460, margin: '0 auto 40px', fontSize: '1rem' }}>
              Pas pour te juger. Pas pour souffrir davantage. 
              Pour enfin voir le mécanisme — et pouvoir choisir autrement.
            </p>
            <CTAButton label="Je commence mon diagnostic" />
          </Reveal>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        position: 'relative', zIndex: 1,
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '32px 2rem',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 12, color: 'rgba(245,232,208,0.2)', lineHeight: 1.8 }}>
          <div style={{ marginBottom: 8, letterSpacing: '0.05em' }}>MES SOCLES RELATIONNELS</div>
          <div>Tes réponses sont confidentielles et ne sont jamais lues par un humain.</div>
          <div style={{ marginTop: 8 }}>© {new Date().getFullYear()} — Tous droits réservés</div>
        </div>
      </footer>

    </div>
  )
}