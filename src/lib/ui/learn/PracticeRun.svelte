<script lang="ts">
  // Mini-partie hors route (révision, bonus) : mêmes cartes que le quiz, rien d'enregistré
  // ici ; le parent décide quoi faire du résultat.
  import { untrack } from 'svelte';
  import { app } from '../../app/app.svelte';
  import {
    answerTrail,
    comboOf,
    isCurrentCorrect,
    nextQuestion,
    pickAnswer,
    quizResult,
    startQuiz,
  } from '../../core/quiz';
  import type { Question } from '../../schema/question';
  import Button from '../common/Button.svelte';
  import Coco from '../coco/Coco.svelte';
  import { pickPhrase } from '../coco/phrases';
  import CoinTrack from '../quiz/CoinTrack.svelte';
  import QuestionCard from '../quiz/QuestionCard.svelte';
  import Reveal from '../quiz/Reveal.svelte';
  import { play, playCorrect } from '../sound/sound';

  let {
    questions,
    seed,
    onclose,
    onfinish,
  }: {
    questions: Question[];
    seed: string;
    onclose: () => void;
    onfinish: (score: number, picks: readonly number[]) => void;
  } = $props();

  // Une partie = la liste reçue au départ (le parent recrée le composant pour rejouer).
  let quiz = $state(untrack(() => startQuiz(questions)));
  const current = $derived(questions[quiz.index]);
  const picked = $derived(quiz.phase === 'question' ? null : (quiz.picks[quiz.index] ?? null));
  const correct = $derived(isCurrentCorrect(quiz));

  function onpick(choice: number) {
    quiz = pickAnswer(quiz, choice);
    const streak = comboOf(quiz);
    if (streak > 0) playCorrect(streak);
    else play('wrong');
  }

  function next() {
    quiz = nextQuestion(quiz);
    const result = quizResult(quiz);
    if (result) onfinish(result.score, quiz.picks);
  }
</script>

<div class="run">
  <header>
    <Button variant="ghost" label="Fermer" onclick={onclose}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d="M6 6l12 12M18 6L6 18"
          stroke="currentColor"
          stroke-width="2.8"
          stroke-linecap="round"
        />
      </svg>
    </Button>
    {#if questions.length > 1}
      <CoinTrack
        results={answerTrail(quiz)}
        current={quiz.phase === 'question' ? quiz.index : -1}
      />
    {/if}
  </header>
  <div class="scroll body">
    {#if current}
      <div class="peek" aria-hidden="true">
        <Coco emotion="thinking" theme={app.theme} size={64} />
      </div>
      {#key quiz.index}
        <QuestionCard
          question={current}
          {picked}
          {onpick}
          number={quiz.index + 1}
          total={questions.length}
        />
      {/key}
    {/if}
  </div>
  {#if quiz.phase === 'feedback' && current}
    <Reveal
      question={current}
      correct={correct === true}
      phrase={pickPhrase(correct ? 'correct' : 'wrong', `${seed}-${quiz.index}`)}
      theme={app.theme}
      isLast={quiz.index === questions.length - 1}
      onnext={next}
    />
  {/if}
</div>

<style>
  .run {
    position: relative;
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  header {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-2) var(--sp-4) var(--sp-2) var(--sp-1);
  }
  .body {
    position: relative;
    padding: var(--sp-3) var(--sp-4) var(--sp-5);
  }
  .peek {
    display: grid;
    justify-items: center;
    margin-bottom: calc(var(--sp-3) * -1);
    position: relative;
    z-index: 1;
  }
</style>
