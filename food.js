

const sky = document.querySelector(".sky");
const plate = document.querySelector(".plate");
const waiterCharacter = document.querySelector(".waiter");
const foodStall = document.querySelector(".food-stall");
const scoreElement = document.querySelector("#score");
const timerElement = document.querySelector("#timer");
const levelElement = document.querySelector("#level");
const targetScoreElement = document.querySelector("#target-score");
const gameMessage = document.querySelector("#game-message");
const livesElement = document.querySelector("#lives");
const orderPanel = document.querySelector(".order-panel");
const orderList = document.querySelector("#order-list");
const burgerStack = document.querySelector("#burger-stack");
const gameDuration = 60;
const hardGameDuration = 120;
const normalLevels = [
  { targetScore: 10, gravityMultiplier: 1 },
  { targetScore: 20, gravityMultiplier: 1.35 },
  { targetScore: 30, gravityMultiplier: 1.7 },
];
const goodFoods = [
  "🍎", "🍌", "🍇", "🍊", "🍓", "🍉",
  "🍐", "🍒", "🥝", "🍍", "🥭", "🥑", "🥕",
  "🥦", "🌽", "🍅", "🫐", "🍋", "🍑", "🥬",
];
const fastFoods = ["🍔", "🍕", "🍟", "🌭", "🍩", "🍿", "🧁"];
const hardLevels = [
  {
    gravityMultiplier: 1.4,
    currentIngredientChance: 0.7,
    ingredients: [
      { className: "bottom-bun", name: "Bottom bun", category: "bun" },
      { className: "patty", name: "Patty" },
      { className: "cheese", name: "Cheese" },
      { className: "lettuce", name: "Lettuce" },
      { className: "tomato", name: "Tomato" },
      { className: "top-bun", name: "Top bun", category: "bun" },
    ],
  },
  {
    gravityMultiplier: 1.75,
    currentIngredientChance: 0.65,
    ingredients: [
      { className: "bread-slice", name: "Bread slice", category: "bread" },
      { className: "lettuce", name: "Lettuce" },
      { className: "tomato", name: "Tomato" },
      { className: "egg-slice", name: "Egg slice" },
      { className: "bread-slice", name: "Bread slice", category: "bread" },
      { className: "sauce", name: "Sauce" },
      { className: "turkey-slice", name: "Turkey slice" },
      { className: "lettuce", name: "Lettuce" },
      { className: "turkey-slice", name: "Turkey slice" },
      { className: "bread-slice", name: "Bread slice", category: "bread" },
    ],
  },
  {
    gravityMultiplier: 2.1,
    currentIngredientChance: 0.6,
    ingredients: [
      { className: "bread-slice", name: "Bread slice", category: "bread" },
      { className: "lettuce", name: "Lettuce" },
      { className: "tomato", name: "Tomato" },
      { className: "turkey-slice", name: "Turkey slice" },
      { className: "egg-slice", name: "Egg slice" },
      { className: "sauce", name: "Sauce" },
      { className: "lettuce", name: "Lettuce" },
      { className: "cheese", name: "Cheese" },
      { className: "turkey-slice", name: "Turkey slice" },
      { className: "tomato", name: "Tomato" },
      { className: "egg-slice", name: "Egg slice" },
      { className: "sauce", name: "Sauce" },
      { className: "turkey-slice", name: "Turkey slice" },
      { className: "lettuce", name: "Lettuce" },
      { className: "cheese", name: "Cheese" },
      { className: "bread-slice", name: "Bread slice", category: "bread" },
    ],
  },
];
hardLevels.push({
  gravityMultiplier: 2.1,
  currentIngredientChance: 0.6,
  ingredients: hardLevels[2].ingredients.map((ingredient) => ({ ...ingredient })),
});
let burgerIngredients = hardLevels[0].ingredients;
let score = 0;
let timeLeft = gameDuration;
let levelIndex = 0;
let levels = normalLevels;
let gameEnded = false;
let hardMode = false;
let ingredientIndex = 0;
let lives = 3;
let spawnTimer;
let timer;
let shockTimer;
let ratElement;
let ratAnimationFrame;
let ratLastFrame = 0;
let ratX = 0;
let ratDirection = 1;
let ratHasHitWaiter = false;
let waiterJumping = false;
let waiterJumpTimer;

targetScoreElement.textContent = String(levels[levelIndex].targetScore);

function endGame(won, message) {
  if (gameEnded) return;

  gameEnded = true;
  window.clearInterval(spawnTimer);
  window.clearInterval(timer);
  window.cancelAnimationFrame(ratAnimationFrame);
  window.clearTimeout(waiterJumpTimer);
  waiterCharacter.classList.remove("jumping");
  waiterJumping = false;
  if (ratElement) ratElement.remove();
  sky.querySelectorAll(".food-drop").forEach((food) => food.remove());
  gameMessage.textContent = message || (won
    ? hardMode ? "You win! All 4 orders completed in the right order!" : "You win! Target score reached!"
    : "Time's up! Try again!");
  if (won && hardMode) {
    window.dispatchEvent(new CustomEvent("hard-mode-won"));
  }
}

function loseLife(message) {
  if (gameEnded) return false;

  lives -= 1;
  waiterCharacter.classList.remove("shocked");
  window.clearTimeout(shockTimer);
  void waiterCharacter.offsetWidth;
  waiterCharacter.classList.add("shocked");
  shockTimer = window.setTimeout(() => waiterCharacter.classList.remove("shocked"), 850);
  livesElement.textContent = "❤️".repeat(lives);
  livesElement.setAttribute("aria-label", `${lives} ${lives === 1 ? "life" : "lives"}`);
  if (lives === 0) {
    endGame(false, "The waiter ran out of lives! Try again.");
    window.dispatchEvent(new CustomEvent("game-over"));
    return false;
  }
  gameMessage.textContent = `${message} ${lives} ${lives === 1 ? "life" : "lives"} left.`;
  return true;
}

function matchesCurrentIngredient(foodType) {
  const expectedIngredient = burgerIngredients[ingredientIndex];
  return foodType.ingredientIndex === ingredientIndex ||
    (expectedIngredient.category && foodType.category === expectedIngredient.category);
}

function renderOrderList() {
  orderList.replaceChildren();
  burgerIngredients.forEach((ingredient, index) => {
    const item = document.createElement("li");
    const illustration = document.createElement("span");
    illustration.className = `burger-ingredient ${ingredient.className}`;
    illustration.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = ingredient.name;
    item.append(illustration, name);
    if (index === 0) item.classList.add("current");
    orderList.append(item);
  });
}

function jumpWaiter() {
  if (waiterJumping) return;

  waiterJumping = true;
  waiterCharacter.classList.add("jumping");
  waiterJumpTimer = window.setTimeout(() => {
    waiterJumping = false;
    waiterCharacter.classList.remove("jumping");
  }, 800);
}

function animateRat(now) {
  if (gameEnded || !ratElement) return;

  const elapsed = ratLastFrame ? (now - ratLastFrame) / 1000 : 0;
  ratLastFrame = now;
  const ratHalfWidth = ratElement.offsetWidth / 2;
  const ratSpeed = Math.min(240, Math.max(70, sky.clientWidth / 6));
  const minX = ratHalfWidth;
  const maxX = Math.max(minX, sky.clientWidth - ratHalfWidth);
  ratX += ratDirection * ratSpeed * elapsed;

  if (ratX >= maxX) {
    ratX = maxX;
    ratDirection = -1;
  } else if (ratX <= minX) {
    ratX = minX;
    ratDirection = 1;
  }

  ratElement.style.left = `${ratX}px`;
  ratElement.style.setProperty("--rat-direction", String(ratDirection));

  const waiterBounds = waiterCharacter.getBoundingClientRect();
  const skyBounds = sky.getBoundingClientRect();
  const waiterCenterX = waiterBounds.left + waiterBounds.width / 2 - skyBounds.left;
  const collisionDistance = waiterBounds.width * 0.18 + ratHalfWidth;
  const ratTouchesWaiter = Math.abs(ratX - waiterCenterX) <= collisionDistance;

  if (ratTouchesWaiter && !waiterJumping && !ratHasHitWaiter) {
    ratHasHitWaiter = true;
    loseLife("The rat tripped the waiter! Jump with Spacebar next time.");
  } else if (!ratTouchesWaiter) {
    ratHasHitWaiter = false;
  }

  if (!gameEnded) {
    ratAnimationFrame = window.requestAnimationFrame(animateRat);
  }
}

function startRatRun() {
  if (ratElement) return;

  ratElement = document.createElement("span");
  ratElement.className = "rat";
  ratElement.innerHTML = `
    <svg viewBox="0 0 100 48" aria-hidden="true">
      <path class="rat-tail" d="M24 29C14 31 16 40 7 39S3 32 9 31" />
      <ellipse class="rat-body" cx="48" cy="29" rx="27" ry="12" />
      <ellipse class="rat-belly" cx="51" cy="34" rx="16" ry="5" />
      <path class="rat-legs" d="M35 36v5m13-4v5m17-6v5" />
      <circle class="rat-ear" cx="69" cy="14" r="6" />
      <circle class="rat-inner-ear" cx="70" cy="14" r="3" />
      <ellipse class="rat-head" cx="75" cy="24" rx="12" ry="10" />
      <ellipse class="rat-snout" cx="86" cy="28" rx="8" ry="5" />
      <circle class="rat-eye" cx="77" cy="20" r="1.5" />
      <circle class="rat-nose" cx="93" cy="27" r="1.5" />
      <path class="rat-whiskers" d="m87 28 11-3m-12 5 11 2" />
    </svg>
  `;
  ratElement.setAttribute("aria-hidden", "true");
  sky.append(ratElement);
  ratX = ratElement.offsetWidth / 2;
  ratDirection = 1;
  ratLastFrame = 0;
  ratHasHitWaiter = false;
  ratElement.style.left = `${ratX}px`;
  ratAnimationFrame = window.requestAnimationFrame(animateRat);
}

window.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || !hardMode || levelIndex !== 3 || gameEnded) return;

  event.preventDefault();
  if (!event.repeat) jumpWaiter();
});

function dropFood() {
  if (gameEnded) return;

  let foodType;
  if (hardMode) {
    const foodRoll = Math.random();
    if (foodRoll < hardLevels[levelIndex].currentIngredientChance) {
      foodType = { ...burgerIngredients[ingredientIndex], ingredientIndex };
    } else if (foodRoll < 0.8) {
      const ingredientIndex = Math.floor(Math.random() * burgerIngredients.length);
      foodType = { ...burgerIngredients[ingredientIndex], ingredientIndex };
    } else {
      foodType = { emoji: fastFoods[Math.floor(Math.random() * fastFoods.length)] };
    }
  } else {
    const isGoodFood = Math.random() < 0.8;
    const choices = isGoodFood ? goodFoods : fastFoods;
    foodType = {
      emoji: choices[Math.floor(Math.random() * choices.length)],
      points: isGoodFood ? 1 : -2,
    };
  }
  const food = document.createElement("span");
  const skyBounds = sky.getBoundingClientRect();
  const stallBounds = foodStall.getBoundingClientRect();
  const stallIsLeft = stallBounds.left < skyBounds.left + sky.clientWidth / 2;
  const waiterHalfWidth = waiterCharacter.offsetWidth / 2;
  const clearance = 32;
  const minX = stallIsLeft
    ? stallBounds.right - skyBounds.left + waiterHalfWidth + 12
    : waiterHalfWidth;
  let maxX = stallIsLeft
    ? sky.clientWidth - waiterHalfWidth
    : stallBounds.left - skyBounds.left - waiterHalfWidth - 12;
  if (hardMode) {
    const panelBounds = orderPanel.getBoundingClientRect();
    maxX = Math.min(maxX, panelBounds.left - skyBounds.left - clearance);
  }
  const x = minX + Math.random() * Math.max(0, maxX - minX);
  const difficultyMultiplier = hardMode
    ? hardLevels[levelIndex].gravityMultiplier + ingredientIndex * 0.15
    : levels[levelIndex].gravityMultiplier;
  const gravity = Math.max(180, sky.clientHeight * 0.35) * difficultyMultiplier;
  const initialY = -48;
  const startTime = performance.now();
  const spinDirection = Math.random() < 0.5 ? -1 : 1;
  const spinSpeed = (90 + Math.random() * 180) * spinDirection;

  food.className = "food-drop";
  if (hardMode && foodType.className) {
    food.classList.add("food-drop-ingredient");
    const ingredient = document.createElement("span");
    ingredient.className = `burger-ingredient ${foodType.className}`;
    const label = document.createElement("span");
    label.className = "food-drop-label";
    label.textContent = foodType.name;
    food.append(ingredient, label);
  } else {
    food.textContent = foodType.emoji;
  }
  food.setAttribute("aria-hidden", "true");
  food.style.setProperty("--food-x", `${x}px`);
  sky.append(food);

  function fall(now) {
    if (!food.isConnected) return;

    const elapsed = (now - startTime) / 1000;
    const y = initialY + 0.5 * gravity * elapsed * elapsed;
    food.style.top = `${y}px`;
    const rotation = elapsed * spinSpeed;
    food.style.setProperty("--food-counter-rotation", `${-rotation}deg`);
    food.style.transform = `translate(-50%, 0) rotate(${rotation}deg)`;

    const foodBounds = food.getBoundingClientRect();
    const plateBounds = plate.getBoundingClientRect();
    const landedOnPlate =
      foodBounds.right > plateBounds.left &&
      foodBounds.left < plateBounds.right &&
      foodBounds.bottom >= plateBounds.top &&
      foodBounds.top <= plateBounds.bottom;

    if (landedOnPlate) {
      food.remove();
      if (hardMode) {
        if (matchesCurrentIngredient(foodType)) {
          const ingredient = document.createElement("span");
          ingredient.className = `burger-ingredient ${burgerIngredients[ingredientIndex].className}`;
          burgerStack.append(ingredient);
          orderList.children[ingredientIndex].classList.remove("current");
          orderList.children[ingredientIndex].classList.add("complete");
          ingredientIndex += 1;
          score = ingredientIndex;
          scoreElement.textContent = String(score);
          if (ingredientIndex === burgerIngredients.length) {
            if (levelIndex === hardLevels.length - 1) {
              endGame(true);
            } else {
              levelIndex += 1;
              burgerIngredients = hardLevels[levelIndex].ingredients;
              ingredientIndex = 0;
              score = 0;
              levelElement.textContent = String(levelIndex + 1);
              scoreElement.textContent = String(score);
              targetScoreElement.textContent = String(burgerIngredients.length);
              burgerStack.replaceChildren();
              renderOrderList();
              sky.querySelectorAll(".food-drop").forEach((food) => food.remove());
              if (levelIndex === 3) {
                startRatRun();
                gameMessage.textContent = "Level 4! Jump over the rat with Spacebar while catching the ingredients.";
              } else {
                gameMessage.textContent = `Level ${levelIndex + 1}! New order. Food falls faster.`;
              }
            }
          } else {
            orderList.children[ingredientIndex].classList.add("current");
            const nextMessage = `Catch ${burgerIngredients[ingredientIndex].name.toLowerCase()} next.`;
            gameMessage.textContent = levelIndex === 3
              ? `Nice! Press Spacebar to jump the rat. ${nextMessage}`
              : `Nice! ${nextMessage}`;
          }
        } else {
          let message = `Wrong catch! Catch ${burgerIngredients[ingredientIndex].name.toLowerCase()} next.`;
          if (ingredientIndex > 0) {
            const lostIngredientIndex = ingredientIndex - 1;
            burgerStack.lastElementChild.remove();
            orderList.children[ingredientIndex].classList.remove("current");
            orderList.children[lostIngredientIndex].classList.remove("complete");
            orderList.children[lostIngredientIndex].classList.add("current");
            ingredientIndex = lostIngredientIndex;
            score = ingredientIndex;
            scoreElement.textContent = String(score);
            message = `Wrong catch! Lost the top ingredient. Catch ${burgerIngredients[ingredientIndex].name.toLowerCase()} next.`;
          }
          loseLife(message);
        }
      } else {
        score = Math.max(0, score + foodType.points);
        scoreElement.textContent = String(score);
        if (foodType.points < 0) loseLife("Fast food! Avoid it.");
        if (score >= levels[levelIndex].targetScore) {
          if (levelIndex === levels.length - 1) {
            endGame(true);
          } else {
            levelIndex += 1;
            levelElement.textContent = String(levelIndex + 1);
            targetScoreElement.textContent = String(levels[levelIndex].targetScore);
            gameMessage.textContent = `Level ${levelIndex + 1}! Food falls faster.`;
          }
        }
      }
      return;
    }

    if (y > sky.clientHeight) {
      food.remove();
      return;
    }

    window.requestAnimationFrame(fall);
  }

  window.requestAnimationFrame(fall);
}

function startGame(event) {
  if (gameEnded) return;

  if (event.detail === "hard") {
    hardMode = true;
    levelIndex = 0;
    burgerIngredients = hardLevels[levelIndex].ingredients;
    timeLeft = hardGameDuration;
    timerElement.textContent = String(timeLeft);
    levelElement.textContent = String(levelIndex + 1);
    document.body.classList.add("hard-mode");
    targetScoreElement.textContent = String(burgerIngredients.length);
    gameMessage.textContent = "Catch each recipe in order across 4 levels. You have 120 seconds; orders get longer and food falls faster. Wrong catches cost a life and knock off the top ingredient.";
    renderOrderList();
  }

  spawnTimer = window.setInterval(dropFood, 1000);
  timer = window.setInterval(() => {
    timeLeft -= 1;
    timerElement.textContent = String(timeLeft);
    if (timeLeft <= 0) endGame(false);
  }, 1000);
}

window.addEventListener("game-start", startGame, { once: true });
