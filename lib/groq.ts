import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

const MODEL = 'llama-3.3-70b-versatile'

// ── Types ─────────────────────────────────────────────────────────────────────

interface Response {
  questionId: number
  question: string
  answer: string
}

interface ResponseMap {
  [key: number]: string
}

// ── Single section call ───────────────────────────────────────────────────────

async function generateSection(prompt: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 1500,
    temperature: 0.7,
    messages: [
      {
        role: 'system',
        content: 'Tu es une experte en psychologie relationnelle. Réponds directement sans préambule ni commentaire méta. Génère uniquement le contenu demandé.',
      },
      { role: 'user', content: prompt },
    ],
  })

  let content = completion.choices[0].message.content || ''

  // Strip any <think> blocks (reasoning models)
  content = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim()

  return content
}

// ── Context block (shared across all prompts) ─────────────────────────────────

function buildContext(r: ResponseMap): string {
  return `
CONTEXTE — Réponses de la femme au questionnaire :

Q1 (situation actuelle) : ${r[1] || '—'}
Q2 (douleur principale) : ${r[2] || '—'}
Q3 (pattern de répétition) : ${r[3] || '—'}
Q4 (moment de révélation) : ${r[4] || '—'}
Q5 (modèle parental) : ${r[5] || '—'}
Q6 (phrase implantée) : ${r[6] || '—'}
Q7 (rôle dans la famille) : ${r[7] || '—'}
Q8 (ce qu'elle a essayé) : ${r[8] || '—'}
Q9 (peur principale) : ${r[9] || '—'}
Q10 (ce qui la retient) : ${r[10] || '—'}
Q11 (désir profond) : ${r[11] || '—'}
Q12 (question brûlante) : ${r[12] || '—'}

RÈGLES ABSOLUES :
- Utilise UNIQUEMENT le "tu" pour t'adresser à elle
- Cite ses propres mots entre guillemets le plus souvent possible
- Jamais de jargon psychologique ("attachement anxieux", "codépendance", etc.)
- Jamais de catégorisation dans un profil pré-défini
- Sois directe, chaleureuse, profonde
- Ne commence aucune phrase par "Je"
- NE génère QUE le contenu demandé, sans titres supplémentaires ni commentaires
`.trim()
}

// ── 7 Section prompts ─────────────────────────────────────────────────────────

function promptPatternUnique(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "TON PATTERN UNIQUE" du rapport.

En 5 paragraphes riches et développés :
1. Décris avec précision et empathie sa situation relationnelle telle qu'elle la vit aujourd'hui. Utilise ses propres mots. Montre-lui que tu l'as vraiment lue.
2. Nomme son pattern central — ce qui se répète — avec ses propres formulations. Sois très spécifique, pas générique.
3. Décris comment ce pattern se manifeste concrètement dans ses relations : comment ça commence, comment ça évolue, comment ça finit.
4. Montre la dynamique interne : ce qu'elle ressent, ce qu'elle espère, ce qu'elle fait malgré elle.
5. Conclure avec une phrase puissante qui lui montre que ce pattern n'est pas une fatalité.

Format : texte continu, paragraphes séparés par une ligne vide. Pas de titres. Pas de listes.`
}

function promptOrigines(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "D'OÙ ÇA VIENT" du rapport.

En 5 paragraphes riches et développés :
1. Décris le modèle relationnel qu'elle a observé dans son enfance (Q5). Montre comment ce modèle a défini sa conception de l'amour.
2. Analyse le rôle qu'elle jouait dans sa famille (Q7). Montre le lien direct entre ce rôle enfant et ce qu'elle reproduit dans ses relations adultes.
3. Reprends la phrase implantée (Q6) dans ce format exact, puis développe :

**"[sa phrase exacte de Q6]"**

Explique en 2-3 phrases comment cette phrase précise a programmé sa façon d'aimer, d'attendre, de se sacrifier.

4. Montre le fil rouge : enfance → conditionnement → pattern actuel. Rends ce lien très concret avec ses propres mots.
5. Termine par une déculpabilisation puissante : ce n'est pas qui elle est, c'est ce qu'on lui a appris.

Format : paragraphes séparés. La phrase implantée doit apparaître en **"guillemets gras"**.`
}

function promptRepetition(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "POURQUOI TU RÉPÈTES" du rapport.

En 5 paragraphes riches et développés :
1. Explique le mécanisme neurologique/émotionnel de la répétition — sans jargon. Pourquoi le cerveau cherche ce qui est familier, même douloureux.
2. Applique ce mécanisme à SON cas précis. Montre pourquoi ELLE spécifiquement répète ce pattern, avec ses mots.
3. Montre le paradoxe : pourquoi les hommes "sains" l'attirent moins — pas parce qu'elle est "attirée par la souffrance", mais parce que son cerveau associe certains signaux à "l'amour".
4. Fais le lien entre son rôle enfant (Q7) et son rôle dans ses relations adultes. Très concret, très spécifique à elle.
5. Conclure : ce mécanisme peut être désamorcé. Ce n'est pas une condamnation.

Format : paragraphes continus. Profond, empathique, sans jugement.`
}

function promptBlockages(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "CE QUI TE RETIENT" du rapport.

En 5 paragraphes riches et développés :
1. Nomme sa peur principale (Q9) avec ses propres mots. Valide cette peur — montre que c'est une peur logique, pas irrationnelle.
2. Explique le mécanisme précis qui la maintient bloquée (Q10). Pas de jugement — une analyse lucide.
3. Valide tout ce qu'elle a déjà essayé (Q8). Explique pourquoi ça n'a pas suffi — pas parce qu'elle a échoué, mais parce que ça n'adressait pas la bonne couche.
4. Montre comment sa peur et son blocage s'alimentent mutuellement : un cercle qu'elle n'a pas créé consciemment.
5. Ouvre une sortie : nommer le mécanisme, c'est déjà commencer à en sortir.

Format : paragraphes profonds. Cite ses mots au maximum.`
}

function promptValeurs(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "TES 5 VALEURS NON-NÉGOCIABLES" du rapport.

Extrais 5 valeurs fondamentales à partir de Q2, Q9, Q10, Q11. Chaque valeur doit être directement ancrée dans ses réponses — pas des valeurs génériques.

Pour chaque valeur, utilise EXACTEMENT ce format :

**VALEUR #1 : [NOM EN MAJUSCULES]**
*Ce que ça signifie pour toi :* [2-3 phrases très spécifiques à SA réalité, avec ses mots. Montre comment cette valeur a été bafouée dans ses relations passées et ce qu'elle signifie concrètement pour elle.]
*Signe que cette valeur est respectée :* [1 phrase concrète et précise — pas générique.]

[ligne vide]

**VALEUR #2 : [NOM EN MAJUSCULES]**
...

Et ainsi de suite pour les 5 valeurs.

Chaque valeur doit être unique, ancrée dans ses réponses, et nommer quelque chose qu'elle n'a jamais eu.`
}

function promptQuestion(ctx: string, question: string): string {
  return `${ctx}

TÂCHE : Génère la section "LA RÉPONSE À TA QUESTION" du rapport.

Sa question brûlante est : "${question}"

Commence EXACTEMENT par :
**"${question}"**

Puis réponds en 6 paragraphes profonds et personnalisés :
1. Valide pourquoi cette question la hante — pourquoi c'est LA bonne question à se poser.
2. Donne une première partie de réponse : l'origine de ce pattern (relie à son enfance, son conditionnement).
3. Donne une deuxième partie : le mécanisme inconscient qui perpétue la réponse à cette question.
4. Donne la réponse directe et honnête — sans édulcorer, avec bienveillance.
5. Montre ce que changer ça implique concrètement pour elle.
6. Termine par une phrase puissante qui lui donne de l'espoir sans être naïve.

C'est la section la plus importante. Elle doit avoir l'impression que tu lui parles VRAIMENT, que tu as compris sa question en profondeur.`
}

function promptTransformation(ctx: string): string {
  return `${ctx}

TÂCHE : Génère la section "TON CHEMIN DE TRANSFORMATION" du rapport.

Propose 3 étapes concrètes, personnalisées, directement liées à SON pattern spécifique. Pas des conseils génériques — des étapes qui ne pourraient s'adresser qu'à elle.

Pour chaque étape, utilise ce format :

**ÉTAPE 1 : [Titre court et puissant]**
[3-4 phrases qui expliquent concrètement ce que cette étape implique pour elle, pourquoi c'est la première étape, et comment la mettre en œuvre. Très spécifique à son pattern.]

[ligne vide]

**ÉTAPE 2 : [Titre court et puissant]**
[3-4 phrases concrètes.]

[ligne vide]

**ÉTAPE 3 : [Titre court et puissant]**
[3-4 phrases concrètes.]

Termine par un paragraphe final (sans titre) — une conclusion chaleureuse et puissante qui lui rappelle pourquoi elle a fait ce diagnostic, ce qu'elle mérite vraiment, et ce qui est possible pour elle.`
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function analyzeResponses(responses: Response[]): Promise<string> {
  // Build response map
  const r: ResponseMap = {}
  for (const res of responses) {
    r[res.questionId] = res.answer
  }

  const ctx = buildContext(r)
  const q12 = r[12] || 'Pourquoi est-ce que je répète toujours les mêmes schémas ?'

  console.log('🔄 Generating 7 sections with deepseek...')

  // Run all 7 sections in parallel for speed
  const [
    patternUnique,
    origines,
    repetition,
    blockages,
    valeurs,
    question,
    transformation,
  ] = await Promise.all([
    generateSection(promptPatternUnique(ctx)),
    generateSection(promptOrigines(ctx)),
    generateSection(promptRepetition(ctx)),
    generateSection(promptBlockages(ctx)),
    generateSection(promptValeurs(ctx)),
    generateSection(promptQuestion(ctx, q12)),
    generateSection(promptTransformation(ctx)),
  ])

  console.log('✅ All 7 sections generated')

  // Assemble the full report
  const fullReport = `## TON PATTERN UNIQUE

${patternUnique}

---

## D'OÙ ÇA VIENT

${origines}

---

## POURQUOI TU RÉPÈTES

${repetition}

---

## CE QUI TE RETIENT

${blockages}

---

## TES 5 VALEURS NON-NÉGOCIABLES

${valeurs}

---

## LA RÉPONSE À TA QUESTION

${question}

---

## TON CHEMIN DE TRANSFORMATION

${transformation}`

  return fullReport
}