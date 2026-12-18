/**
 * Phrases de Coco : humour décalé, parfois limite (demande utilisateur), mais jamais
 * blessant (SPEC §6). Il peut piquer après une erreur, MAIS chaque pique finit par
 * une phrase rassurante (« tqt », « c'est ok », « abandonne pas »…) — vérifié par test.
 * `pickPhrase` est déterministe (même graine → même phrase) pour éviter qu'une phrase
 * change à chaque rendu ; la graine est typiquement la date ou `date + question`.
 */
export const PHRASES = {
  /** Quand on touche Coco sur la route. */
  poke: [
    'Hé ! Ça chatouille, je suis en métal sensible.',
    'Pile ou face ? Ni l’un ni l’autre : je suis Coco.',
    'Tu me lances pour décider ? Je tombe toujours sur « joue ».',
    'Doucement, tu vas me rayer !',
    'Je brille encore plus quand tu réponds juste.',
    'Encore un tapotis et je te fais un clin d’œil.',
    'Je ne suis pas un bouton… enfin, presque.',
    'Range-moi dans ta poche, je connais toutes les réponses. Ou pas.',
  ],
  welcome: [
    'Salut ! Moi c’est Coco. Une pièce qui parle, oui. On s’habitue.',
    'Coucou ! J’ai deux faces mais une seule passion : te cuisiner.',
    'Bienvenue ! Je vaux pas grand-chose, mais toi tu vas valoir de l’or.',
  ],
  today: [
    'C’est parti !',
    'Cinq questions. Deux minutes. Zéro excuse.',
    'Pile tu joues, face tu joues aussi. J’ai truqué le tirage.',
    'Ta pièce du jour t’attend. Moi aussi. Je suis collant.',
    'Op op op ! Le quiz est chaud, comme une pièce oubliée au soleil.',
    'J’ai passé la nuit dans une fontaine à vœux. J’ai souhaité ce quiz.',
    'Allez, on fait chauffer les neurones. Les deux.',
    'Je serais toi, je jouerais. Mais je suis une pièce. Donc vas-y.',
  ],
  sleeping: [
    'Chut… je recharge mes reflets. Reviens vers 8h30.',
    'Le quiz est encore au four. Ne touche pas, c’est chaud.',
    'Zzz… je rêve que je suis un billet de 500.',
  ],
  done: [
    'C’est dans la poche. Littéralement, je vis dans une poche.',
    'Fini pour aujourd’hui ! Va boire un verre d’eau, champion.',
    'Quiz bouclé. Je retourne rouler sous le canapé.',
    'À demain ! Je vais me faire polir en attendant.',
  ],
  thinking: [
    'Hmm… je sens la sueur de tes neurones d’ici.',
    'Prends ton temps. Moi j’ai l’éternité, je suis en métal.',
    'Si tu hésites, demande à ton chat. Lui sait.',
    'Pile ou face, en dernier recours. Je ne juge pas.',
  ],
  correct: [
    'Bien vu !',
    'Exact ! Je brille un peu plus, là.',
    'Boum. Ça c’est fait.',
    'Tu gères. C’en est presque suspect.',
    'Dans le mille. J’ai des frissons dans la tranche.',
    'Respect. Je m’incline. Enfin, je roule un peu.',
  ],
  wrong: [
    'Aïe. Même moi je l’avais. Et je suis une pièce. Mais tqt, c’est comme ça qu’on apprend.',
    'Ah. Bon. Faux. Mais c’est ok, la prochaine est pour toi.',
    'Raté ! J’en ai rayé ma tranche. T’inquiète, tu la sauras à vie maintenant.',
    'Mauvaise réponse… je dis rien. Je pense fort. Mais tqt, on continue.',
    'Presque ! Enfin, dans un univers parallèle. Abandonne pas !',
    'Oups. Je le dirai qu’au chat. Mais c’est ok, lui aussi se trompe.',
  ],
  perfect: [
    '5 sur 5 ! Je vais me faire encadrer.',
    'Sans-faute ! Tu triches ou tu es un génie ? Les deux me vont.',
    'Parfait. Je saute. Une pièce qui saute, c’est rare. Profite.',
  ],
  good: [
    'Pièce gagnée ! Elle sent encore le neuf.',
    'Et une pièce de plus. Bientôt tu pourras t’acheter un croissant.',
    'Pas mal du tout ! La route te remercie.',
  ],
  low: [
    'Pièce fissurée. Je fais semblant de pas être vexé. Mais tqt, on la répare dès demain.',
    'Bon, aujourd’hui c’était pas ça. C’est ok, même les lingots ont des jours sans.',
    'Je vais aller pleurer sous le canapé. Mais abandonne pas : la réparation, ça existe !',
  ],
  missed: [
    'Tu m’as ghosté hier. Je l’ai très mal vécu. Mais tqt, la pièce se répare.',
    'Hier, personne. J’ai parlé tout seul. Mais c’est ok, on rattrape ça.',
    'J’ai cru que tu m’avais dépensé. Abandonne pas, ta pièce t’attend encore !',
  ],
  repair: [
    'Opération chirurgicale ! Passe-moi la colle.',
    'Mêmes questions, nouvelle chance. Je t’ai même pas changé les réponses.',
    'On recolle les morceaux ? J’adore les réconciliations.',
  ],
  repaired: [
    'Comme neuve ! Personne ne verra la cicatrice.',
    'Réparée ! Je pleure. Des larmes de cuivre.',
    'Recollée. Le kintsugi, mais en mieux.',
  ],
  chest: ['Un coffre ! Je reste calme. JE RESTE CALME.', 'Trésor débloqué ! Partage pas.'],
  reminder: [
    'Psst… choisis le thème du mois prochain, sinon je tire au sort. Et je triche.',
    'Fin du mois ! Quel thème ensuite ? Je vote pour « pièces célèbres ».',
  ],
} as const satisfies Record<string, readonly string[]>;

/** Catégories où Coco peut piquer : chaque phrase doit finir en rassurant. */
export const TEASING_CATEGORIES = ['wrong', 'low', 'missed'] as const;

/** Marqueurs de réconfort attendus dans les phrases taquines. */
export const COMFORT_MARKERS = ['tqt', 'c’est ok', 'abandonne pas', 't’inquiète'] as const;

export type PhraseCategory = keyof typeof PHRASES;

/** Petit hachage stable (FNV-1a) pour choisir une phrase à partir d'une graine. */
function hash(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function pickPhrase(category: PhraseCategory, seed: string): string {
  const list: readonly string[] = PHRASES[category];
  return list[hash(`${category}:${seed}`) % list.length]!;
}
