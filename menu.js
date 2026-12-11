(() => {
  const sky = document.querySelector(".sky");
  const menu = document.createElement("section");

  menu.className = "menu-screen";
  menu.setAttribute("aria-labelledby", "menu-title");
  menu.innerHTML = `
    <div class="menu-card">
      <h1 id="menu-title">Catch the Food!</h1>
      <p>
      Hi Agalya!
       Welcome to the game. Use touch or Left/Right arrow keys to guide the waiter.
        On phones, tap Enable Tilt and allow motion access. In Hard mode, complete 4 recipes by
        catching each ingredient in order. The recipes get longer and food falls
        faster each level. In the final level, press Spacebar to jump over the
        running rat. You have 3 lives; mistakes cost a life.
      </p>
      <div class="menu-actions">
        <button class="start-button" type="button">Start Game</button>
        <div class="hard-option">
          <button class="start-button hard-button" type="button">Hard</button>
          <span class="hard-hint">Only if you dare!</span>
        </div>
        <button class="start-button tilt-button" type="button">Enable Tilt</button>
      </div>
      <p class="tilt-status" role="status" aria-live="polite"></p>
    </div>
  `;

  function beginGame(mode) {
    menu.remove();
    window.dispatchEvent(new CustomEvent("game-start", { detail: mode }));
  }

  
  menu.querySelector(".start-button").addEventListener("click", () => beginGame("normal"));
  menu.querySelector(".hard-button").addEventListener("click", () => beginGame("hard"));
  menu.querySelector(".tilt-button").addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("enable-tilt-controls"));
  });

  sky.append(menu);
})();
