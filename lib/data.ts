export interface Question {
    id: number;
    title: string;
    description: string;
    why: string;
    extraction: string[];
    usage: string;
    examples: string[];
    lines: string;
}

export interface Section {
    id: number;
    title: string;
    objective: string;
    questions: Question[];
}

export const questionnaireSections: Section[] = [
    {
        id: 1,
        title: "TA RÉALITÉ ACTUELLE",
        objective: "Comprendre où tu en es maintenant",
        questions: [
            {
                id: 1,
                title: "Ta situation relationnelle actuelle",
                description: "Décris ta situation amoureuse actuelle en quelques phrases. Es-tu en couple ? Célibataire ? Entre deux ? Comment te sens-tu ?",
                why: "Pose le contexte (en couple / célibataire / compliqué)",
                extraction: ["Statut relationnel", "Niveau de souffrance actuel", "Si elle veut partir / rester / recommencer"],
                usage: "Page 1 : 'Voici ce que je comprends de ta situation actuelle...'",
                examples: [],
                lines: "3 à 10"
            },
            {
                id: 2,
                title: "Ta douleur principale",
                description: "Si tu devais nommer LA chose qui te fait le plus souffrir dans tes relations amoureuses, ce serait quoi ? Sois précise. Une seule chose, la plus douloureuse.",
                why: "Elle identifie son point de douleur #1",
                extraction: ["Son besoin fondamental non comblé", "Devient une de ses 5 valeurs non-négociables"],
                usage: "Page 2 & 8 : Extraire VALEUR #1",
                examples: ["Je donne tout et je ne reçois rien", "Je reste alors que je sais que c'est toxique", "Je choisis toujours le même type d'homme"],
                lines: "2 à 5"
            },
            {
                id: 3,
                title: "Ton pattern de répétition",
                description: "Repense à tes 2-3 dernières relations (ou tentatives de relation). Qu'est-ce qui se répète à chaque fois ? Quel est le schéma que tu reconnais ?",
                why: "Elle voit elle-même son pattern (prise de conscience)",
                extraction: ["Type d'homme qu'elle choisit", "Type de comportement qu'elle adopte", "Type de fin de relation"],
                usage: "Page 3-4 : Montrer LE schéma précis",
                examples: ["Je tombe toujours pour des hommes émotionnellement indisponibles", "Je donne 200% au début puis je réalise qu'il donne 20%"],
                lines: "3 à 10"
            },
            {
                id: 4,
                title: "Ton moment de révélation",
                description: "À quel moment précis as-tu réalisé que quelque chose n'allait pas dans tes relations ? Raconte ce moment. Où étais-tu ? Qu'est-ce qui s'est passé ? Qu'as-tu ressenti ?",
                why: "Ancre une mémoire émotionnelle forte",
                extraction: ["Le déclencheur de sa prise de conscience", "L'émotion associée (souvent : honte, tristesse, colère)"],
                usage: "Page 2 : Créer une connexion émotionnelle",
                examples: ["3h du matin, dispute avec lui, j'ai réalisé que c'était la même dispute qu'avec mon ex", "Quand ma meilleure amie m'a demandé 'Mais qu'est-ce qu'il fait pour toi ?'"],
                lines: "3 à 10"
            }
        ]
    },
    {
        id: 2,
        title: "TES ORIGINES",
        objective: "Remonter à la source de ton conditionnement",
        questions: [
            {
                id: 5,
                title: "Ton modèle parental",
                description: "Quel était le modèle de relation amoureuse que tu as vu dans ton enfance ? Tes parents, ta famille, les adultes autour de toi — qu'est-ce que tu as observé sur les relations homme-femme ?",
                why: "Trace l'origine du pattern (héritage familial)",
                extraction: ["Le modèle relationnel qu'elle a internalisé", "Le rôle de sa mère", "Le pattern transgénérationnel"],
                usage: "Page 5-6 : Montrer le lien entre enfance et vie actuelle",
                examples: ["Ma mère faisait tout pour mon père. Je fais exactement pareil.", "Mes parents se disputaient mais ne se quittaient jamais."],
                lines: "3 à 10"
            },
            {
                id: 6,
                title: "La phrase qui t'a été implantée",
                description: "Quelle est LA phrase que tu as entendue dans ton enfance ou adolescence sur ce qu'une 'bonne femme' devrait être ou faire ?",
                why: "Identifie la 'phrase de conditionnement'",
                extraction: ["La croyance limitante implantée", "Le message patriarcal internalisé"],
                usage: "Page 6 : Encadré spécial avec sa phrase exacte",
                examples: ["Une vraie femme donne sans compter", "Les filles gentilles ne se mettent pas en colère", "Sois patiente, les bonnes choses arrivent à celles qui attendent"],
                lines: "1 à 3"
            },
            {
                id: 7,
                title: "Ton rôle dans ta famille",
                description: "Quel était ton rôle dans ta famille quand tu étais enfant ou ado ? Par exemple : la responsable, la gentille, celle qui arrange les conflits, la parfaite, la médiatrice, l'invisible, la rebelle…",
                why: "Voit le pattern de sur-responsabilisation ou sacrifice précoce",
                extraction: ["Si elle était sur-responsabilisée enfant", "Si on lui a donné un rôle d'adulte trop tôt", "Lien entre rôle enfant et pattern relationnel actuel"],
                usage: "Page 6-7 : Montrer comment elle répète ce rôle",
                examples: ["J'étais celle qui devait tout arranger", "J'étais la gentille. Celle qui ne faisait jamais de vagues.", "J'étais invisible."],
                lines: "2 à 5"
            }
        ]
    },
    {
        id: 3,
        title: "TES BLOCAGES",
        objective: "Comprendre ce qui te retient de changer",
        questions: [
            {
                id: 8,
                title: "Ce que tu as déjà essayé",
                description: "Qu'est-ce que tu as déjà essayé pour changer cette situation ? Thérapie ? Coaching ? Livres ? Et pourquoi ça n'a pas fonctionné selon toi ?",
                why: "Comprend ce qui n'a PAS marché pour proposer quelque chose de différent",
                extraction: ["Ce qu'elle a déjà fait", "Pourquoi ça n'a pas marché", "Ses croyances sur le changement"],
                usage: "Page 10 : Valider ses efforts et différencier l'approche",
                examples: ["2 ans de thérapie. J'ai compris mais je n'arrive pas à changer.", "J'ai lu tous les livres sur l'estime de soi."],
                lines: "3 à 10"
            },
            {
                id: 9,
                title: "Ta peur principale",
                description: "Quelle est ta plus grande PEUR par rapport à tes relations amoureuses ? Celle qui te réveille la nuit. Celle dont tu as honte mais qui est bien là.",
                why: "Identifie le blocage émotionnel principal",
                extraction: ["Sa peur principale", "Devient une des 5 valeurs (besoin de sécurité)"],
                usage: "Page 9 & 12 : Extraire VALEUR de cette peur",
                examples: ["Ma plus grande peur c'est de finir seule.", "J'ai peur d'être condamnée à répéter ça toute ma vie.", "J'ai peur que tout le monde me juge si je pars."],
                lines: "2 à 5"
            },
            {
                id: 10,
                title: "Ce qui te retient vraiment",
                description: "Honnêtement, qu'est-ce qui te RETIENT de faire ce qu'il faut faire ? Qu'est-ce qui te bloque vraiment ?",
                why: "Elle nomme son auto-sabotage",
                extraction: ["Le mécanisme de blocage principal", "La croyance qui l'empêche d'agir"],
                usage: "Page 9-10 : Montrer comment dépasser ce blocage",
                examples: ["La culpabilité. Je me sens égoïste.", "L'espoir. Peut-être qu'il va changer.", "La peur du jugement."],
                lines: "3 à 10"
            }
        ]
    },
    {
        id: 4,
        title: "TES DÉSIRS ET BESOINS",
        objective: "Identifier ce que tu veux vraiment créer",
        questions: [
            {
                id: 11,
                title: "Ton désir profond",
                description: "Si tu avais une baguette magique et que demain matin tout était différent, à quoi ressemblerait ta vie amoureuse idéale ? Décris-la. Sois précise.",
                why: "Comprend sa vision (ce qu'elle veut créer)",
                extraction: ["Ses besoins fondamentaux", "Deviennent ses 5 valeurs non-négociables"],
                usage: "Page 11-12 : Montrer le chemin vers cette vision",
                examples: ["Une relation où je donne autant que je reçois.", "Je serais célibataire mais heureuse.", "Je pourrais poser des limites sans culpabilité."],
                lines: "3 à 10"
            },
            {
                id: 12,
                title: "Ta question brûlante",
                description: "Quelle est LA question à laquelle tu aimerais avoir une réponse aujourd'hui ? Celle qui te hante.",
                why: "Structurer le rapport autour de CETTE question",
                extraction: ["La question centrale qu'elle se pose", "Ce qu'elle cherche vraiment à comprendre"],
                usage: "Page 13-14 : Section dédiée 'LA RÉPONSE À TA QUESTION'",
                examples: ["Pourquoi je choisis toujours le même type d'homme ?", "Est-ce que je vais répéter ça toute ma vie ?", "Comment arrêter de donner sans recevoir ?"],
                lines: "1 à 2"
            }
        ]
    }
];