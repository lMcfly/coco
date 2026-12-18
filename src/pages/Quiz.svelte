<script lang="ts">
  import { play, playCorrect } from '../lib/ui/sound/sound';
  import { preloadIllustration } from '../lib/data/illustration';
  import { canRepair } from '../lib/core/repair';
  import { onDestroy, onMount } from 'svelte';
  import { setBusy } from '../pwa';
  import { app } from '../lib/app/app.svelte';
  import { buildChests } from '../lib/core/chests';
  import { monthOf } from '../lib/core/dates';
  import {
    answerTrail,
    comboOf,
    reviewOf,
    isCurrentCorrect,
    nextQuestion,
    pickAnswer,
    quizResult,
    startQuiz,
    type QuizState,
  } from '../lib/core/quiz';
  import { buildRoad } from '../lib/core/road';
  import { fetchQuestions } from '../lib/data/questions';
  import { questionsFor, type Question } from '../lib/schema/question';
  import { recordDay, recordRepair } from '../lib/storage/progress';
  import Button from '../lib/ui/common/Button.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import CoinTrack from '../lib/ui/quiz/CoinTrack.svelte';
  import Reveal from '../lib/ui/quiz/Reveal.svelte';
  import QuestionCard from '../lib/ui/quiz/QuestionCard.svelte';
  import JokerButton from '../lib/ui/quiz/JokerButton.svelte';
  import QuizSkeleton from '../lib/ui/quiz/QuizSkeleton.svelte';
  import { fiftyFifty } from '../lib/core/quiz';
  import { jokersLeft } from '../lib/storage/progress';

  let { date, repair }: { date: string; repair: boolean } = $props();

  let questions = $state<Question[]>([]);
  let quiz = $state<QuizState | null>(null);
  let error = $state<string | null>(null);
  let confirmQuit = $state(false);
  /** Joker 50/50 : un par quiz du jour (pas en réparation), index de la question visée. */
  let jokerAt = $state<number | null>(null);
  const jokers = $derived(repair ? 0 : jokersLeft(app.progress));

  onMount(async () => {
    setBusy(true);
    const r = await fetchQuestions(date);
    if (r.status !== 'ok') {
      error =
        r.status === 'offline'
          ? 'Pas de réseau : impossible de charger les questions.'
          : r.status === 'invalid'
            ? 'Les questions de ce jour sont abîmées. Coco prévient l’équipe… enfin, il essaie.'
            : 'Les questions de ce jour sont introuvables.';
      return;
    }
    questions = questionsFor(r.file, app.progress.player?.englishLevel ?? 'beginner');
    quiz = startQuiz(questions);
  });
  onDestroy(() => setBusy(false));

  const current = $derived(quiz ? questions[quiz.index] : undefined);
  const hidden = $derived(
    quiz && current && jokerAt === quiz.index
      ? fiftyFifty(current.answer, current.choices.length, `${date}-${jokerAt}`)
      : [],
  );
  // Toutes les photos du jour se chargent dès le début (déjà prêtes au moment des réponses).
  $effect(() => {
    questions.forEach((q) => preloadIllustration(q.wiki, q.choices[q.answer], q.photo));
  });
  const correct = $derived(quiz ? isCurrentCorrect(quiz) : null);
  const combo = $derived(quiz ? comboOf(quiz) : 0);
  const picked = $derived(quiz?.phase === 'feedback' ? (quiz.picks[quiz.index] ?? null) : null);
  const isLast = $derived(quiz ? quiz.index === quiz.key.length - 1 : false);

  function onpick(choice: number) {
    if (!quiz) return;
    quiz = pickAnswer(quiz, choice);
    const streak = comboOf(quiz);
    if (streak > 0) playCorrect(streak);
    else play('wrong');
  }

  function next() {
    if (!quiz) return;
    quiz = nextQuestion(quiz);
    const result = quizResult(quiz);
    if (result) finish(result.score, result.total, answerTrail(quiz).map(Boolean));
  }

  function finish(score: number, total: number, answers: boolean[]) {
    const month = monthOf(date);
    const before = buildChests(month, buildRoad(month, app.today, app.progress.days));
    let repaired = false;
    const now = new Date();
    if (repair) {
      // Fenêtre dépassée pendant le quiz (minuit) : pas de réparation, mais pas de blocage.
      const r = canRepair(date, app.today, app.progress.days[date])
        ? recordRepair(app.progress, date, app.today, score, now)
        : { progress: app.progress, repaired: false };
      repaired = r.repaired;
      app.update(() => r.progress);
    } else if (!app.progress.days[date]) {
      const picks = quiz?.picks ?? [];
      const joker = jokerAt !== null;
      app.update((p) => recordDay(p, date, score, now, picks, joker)); // un seul essai, même en 2 onglets
    }
    const after = buildChests(month, buildRoad(month, app.today, app.progress.days));
    const chest =
      after.find(
        (c, i) =>
          c.status === 'open' &&
          before[i]?.status !== 'open' &&
          !app.progress.chestsSeen.includes(c.id),
      ) ?? null;
    const review = quiz ? reviewOf(questions, quiz) : [];
    app.go({ name: 'result', date, score, total, repair, repaired, chest, answers, review });
  }
</script>

<div class="quiz">
  <header>
    <Button variant="ghost" label="Quitter le quiz" onclick={() => (confirmQuit = true)}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d="M6 6l12 12M18 6L6 18"
          stroke="currentColor"
          stroke-width="2.8"
          stroke-linecap="round"
        />
      </svg>
    </Button>
    {#if quiz}
      <CoinTrack
        results={answerTrail(quiz)}
        current={quiz.phase === 'question' ? quiz.index : -1}
      />
      <span class="combo" class:on={combo >= 2} aria-live="polite">
        {#if combo >= 2}{#key combo}<span class="pop">🔥 ×{combo}</span>{/key}{/if}
      </span>
    {/if}
  </header>

  <svg class="ground" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
    <path class="g1" d="M0 120 V60 Q90 20 190 50 T400 40 V120 Z" />
    <path class="g2" d="M0 120 V86 Q120 56 240 80 T400 74 V120 Z" />
  </svg>

  <div class="scroll body">
    {#if error}
      <div class="center">
        <Coco emotion="sad" theme={app.theme} size={120} />
        <p>{error}</p>
        <Button onclick={() => app.go({ name: 'home' })}>Retour</Button>
      </div>
    {:else if !quiz || !current}
      <QuizSkeleton />
    {:else}
      <div class="peek" aria-hidden="true">
        <span class="vt-coco"><Coco emotion="thinking" theme={app.theme} size={64} /></span>
      </div>
      {#key quiz.index}
        <QuestionCard
          question={current}
          {picked}
          {onpick}
          number={quiz.index + 1}
          total={quiz.key.length}
          {hidden}
        />
      {/key}
      {#if jokers > 0 && quiz.phase === 'question' && (jokerAt === null || jokerAt === quiz.index)}
        <JokerButton
          count={jokers}
          used={jokerAt !== null}
          onuse={() => (jokerAt = quiz?.index ?? null)}
        />
      {/if}
    {/if}
  </div>

  {#if quiz?.phase === 'feedback' && current}
    <Reveal
      question={current}
      correct={correct === true}
      phrase={pickPhrase(correct ? 'correct' : 'wrong', `${date}-${quiz.index}`)}
      theme={app.theme}
      {isLast}
      onnext={next}
    />
  {/if}
</div>

{#if confirmQuit}
  <Sheet onclose={() => (confirmQuit = false)} label="Quitter le quiz">
    <div class="quit">
      <Coco emotion="sad" theme={app.theme} size={80} />
      <h2>Tu me laisses en plan ?</h2>
      <p>Ta partie ne sera pas enregistrée. Mais tqt, tu pourras la recommencer.</p>
      <Button size="lg" onclick={() => (confirmQuit = false)}>Je reste !</Button>
      <Button variant="ghost" onclick={() => app.go({ name: 'home' })}>Quitter</Button>
    </div>
  </Sheet>
{/if}

<style>
  .quiz {
    position: relative;
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  .ground {
    position: absolute;
    inset: auto 0 0;
    width: 100%;
    height: 22%;
    pointer-events: none;
  }
  .g1 {
    fill: color-mix(in srgb, var(--c-decor) 14%, var(--c-bg));
  }
  .g2 {
    fill: color-mix(in srgb, var(--c-decor) 24%, var(--c-bg));
  }
  .body {
    position: relative;
  }
  .combo {
    min-width: 56px;
    text-align: right;
    font-weight: var(--fw-bold);
    color: var(--c-streak);
  }
  .pop {
    display: inline-block;
    animation: combo var(--dur-slow) var(--ease-bounce);
  }
  @keyframes combo {
    from {
      transform: scale(0.3) rotate(-20deg);
      opacity: 0;
    }
  }
  .peek {
    display: grid;
    justify-items: center;
    margin-bottom: calc(var(--sp-3) * -1);
    position: relative;
    z-index: 1;
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-2) var(--sp-4) var(--sp-2) var(--sp-1);
  }
  .body {
    padding: var(--sp-3) var(--sp-4) var(--sp-5);
  }
  .center {
    height: 100%;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-3);
    text-align: center;
  }
  .quit {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    text-align: center;
  }
  .quit h2,
  .quit p {
    margin: 0;
  }
</style>
