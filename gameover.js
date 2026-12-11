
(() => {
  const sky = document.querySelector(".sky");

  window.addEventListener("game-over", () => {
    const screen = document.createElement("section");
    screen.className = "menu-screen game-over-screen";
    screen.setAttribute("role", "dialog");
    screen.setAttribute("aria-modal", "true");
    screen.setAttribute("aria-labelledby", "game-over-title");
    screen.innerHTML = `
      <div class="menu-card game-over-card">
        <h1 id="game-over-title">Game Over</h1>
        <p>The waiter ran out of lives. Better luck next time!</p>
        <button class="start-button" type="button">Play Again</button>
      </div>
    `;

    screen.querySelector("button").addEventListener("click", () => {
      window.location.reload();
    });
    sky.append(screen);
    screen.querySelector("button").focus();
  });

  function showGoldenTicket() {
    const screen = document.createElement("section");
    screen.className = "menu-screen game-win-screen";
    screen.setAttribute("role", "dialog");
    screen.setAttribute("aria-modal", "true");
    screen.setAttribute("aria-labelledby", "game-win-title");
    screen.innerHTML = `
      <div class="menu-card game-win-card">
        <h1 id="game-win-title">Hard Mode Complete!</h1>
        <p>You completed all 4 levels. Claim your golden ticket!</p>
        <button class="golden-ticket" type="button" aria-expanded="false" aria-controls="ticket-passcode">
          <span>GOLDEN TICKET</span>
          <span class="ticket-instruction">Click to reveal your passcode</span>
        </button>
        <p class="ticket-passcode" id="ticket-passcode" hidden>Passcode: <strong>J18A05</strong></p>
      </div>
    `;

    const ticket = screen.querySelector(".golden-ticket");
    const passcode = screen.querySelector(".ticket-passcode");
    ticket.addEventListener("click", () => {
      passcode.hidden = false;
      ticket.setAttribute("aria-expanded", "true");
      screen.querySelector(".ticket-instruction").textContent = "Passcode revealed!";
    });
    sky.append(screen);
    ticket.focus();
  }

  window.addEventListener("hard-mode-won", showGoldenTicket);
})();
