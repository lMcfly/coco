<script lang="ts">
  import { canRepair } from '../lib/core/repair';
  import { onDestroy, onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import { setBusy } from '../pwa';
  import { app } from '../lib/app/app.svelte';
  import { buildChests } from '../lib/core/chests';
  import { monthOf } from '../lib/core/dates';
  import {
    isCurrentCorrect,
    nextQuestion,
    pickAnswer,
    progress,
    quizResult,
    startQuiz,
    type QuizState,
  } from '../lib/core/quiz';
  import { buildRoad } from '../lib/core/road';
  import { fetchQuestions } from '../lib/data/questions';
  import { questionsFor, type Question } from '../lib/schema/question';
  import { recordDay, recordRepair } from '../lib/storage/progress';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Sheet from '../lib/ui/common/Sheet.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import { DUR, ms } from '../lib/ui/motion';
  import ProgressBar from '../lib/ui/quiz/ProgressBar.svelte';
  import QuestionCard from '../lib/ui/quiz/QuestionCard.svelte';

  let { date, repair }: { date: string; repair: boolean } = $props();

  let questions = $state<Question[]>([]);
  let quiz = $state<QuizState | null>(null);
  let error = $state<string | null>(null);
  let confirmQuit = $state(false);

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
  const correct = $derived(quiz ? isCurrentCorrect(quiz) : null);
  const picked = $derived(quiz?.phase === 'feedback' ? (quiz.picks[quiz.index] ?? null) : null);
  const isLast = $derived(quiz ? quiz.index === quiz.key.length - 1 : false);

  function onpick(choice: number) {
    if (quiz) quiz = pickAnswer(quiz, choice);
  }

  function next() {
    if (!quiz) return;
    quiz = nextQuestion(quiz);
    const result = quizResult(quiz);
    if (result) finish(result.score, result.total);
  }

  function finish(score: number, total: number) {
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
      app.update((p) => recordDay(p, date, score, now)); // un seul essai, même en 2 onglets
    }
    const after = buildChests(month, buildRoad(month, app.today, app.progress.days));
    const chest =
      after.find(
        (c, i) =>
          c.status === 'open' &&
          before[i]?.status !== 'open' &&
          !app.progress.chestsSeen.includes(c.id),
      ) ?? null;
    app.go({ name: 'result', date, score, total, repair, repaired, chest });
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
    {#if quiz}<ProgressBar {...progress(quiz)} />{/if}
  </header>

  <div class="scroll body">
    {#if error}
      <div class="center">
        <Coco emotion="sad" theme={app.theme} size={120} />
        <p>{error}</p>
        <Button onclick={() => app.go({ name: 'home' })}>Retour</Button>
      </div>
    {:else if !quiz || !current}
      <div class="center"><Coco emotion="thinking" theme={app.theme} size={110} /></div>
    {:else}
      {#key quiz.index}
        <QuestionCard question={current} {picked} {onpick} />
      {/key}

      {#if quiz.phase === 'feedback'}
        <div class="feedback" in:fade={{ duration: ms(DUR.base) }}>
          <div class="reaction">
            <Coco emotion={correct ? 'happy' : 'sad'} theme={app.theme} size={74} />
            <Bubble
              tail="left"
              text={pickPhrase(correct ? 'correct' : 'wrong', `${date}-${quiz.index}`)}
            />
          </div>
          <p class="explanation">{current.explanation}</p>
        </div>
      {/if}
    {/if}
  </div>

  {#if quiz?.phase === 'feedback'}
    <footer in:fade={{ duration: ms(DUR.fast) }}>
      <Button size="lg" onclick={next}>{isLast ? 'Voir mon score' : 'Suivant'}</Button>
    </footer>
  {/if}
</div>

{#if confirmQuit}
  <Sheet onclose={() => (confirmQuit = false)}>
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
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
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
  .feedback {
    margin-top: var(--sp-4);
    display: grid;
    gap: var(--sp-2);
  }
  .reaction {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .explanation {
    margin: 0;
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-decor-soft);
    color: var(--c-text);
  }
  footer {
    display: grid;
    padding: var(--sp-3) var(--sp-4) var(--sp-4);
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
