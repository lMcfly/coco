<!-- Gerbe d'éclats dorés autour d'une pièce qui vient d'être gagnée. -->
<span class="burst" aria-hidden="true">
  {#each { length: 10 }, k (k)}<i style:--a="{k * 36}deg"></i>{/each}
</span>

<style>
  .burst {
    position: absolute;
    left: 50%;
    top: 45%;
    pointer-events: none;
  }
  i {
    position: absolute;
    width: 7px;
    height: 7px;
    margin: -3.5px;
    border-radius: 50%;
    background: #ffd84a;
    box-shadow: 0 0 6px #ffe680;
    opacity: 0;
    animation: burst var(--dur-slow) var(--ease-out) 500ms both;
  }
  i:nth-child(even) {
    width: 5px;
    height: 5px;
    background: #fff;
  }
  @keyframes burst {
    0% {
      opacity: 1;
      transform: rotate(var(--a)) translateY(0);
    }
    100% {
      opacity: 0;
      transform: rotate(var(--a)) translateY(-60px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .burst {
      display: none;
    }
  }
</style>
