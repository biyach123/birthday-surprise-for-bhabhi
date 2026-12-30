
const $ = (id) => document.getElementById(id);

const pages = [
  "welcomePage", "envelopePage", "passwordPage", "calendarPage",
  "cakePage", "balloonPage", "puzzlePage", "revealPage",
  "surprisePage", "letterPage", "videoLoadingPage", "videoPage",
  "secretPage", "duasPage", "partyPage", "finalPage"
];

let currentPin = "";
const correctPin = "1234";
const secretPin = "1805";

let blownCandles = 0;
let poppedBalloons = 0;
let draggedLetter = null;
let selectedSlot = null;
let typingTimer = null;
let currentVideoIndex = 0;
let revealedDuas = new Set();

 const birthdayVideos = [
  {
    src: "assets/video-1.mp4",
    title: "A Little Birthday Surprise 💗"
  },
  {
    src: "assets/video-2.mp4",
    title: "Wishing You a Beautiful Birthday 🌸"
  },
  {
    src: "assets/video-3.mp4",
    title: "Finally, It's Your Birthday! ✨"
  }
];
function showPage(id) {
  pages.forEach(page => {
    $(page)?.classList.remove("active");
  });

  const target = $(id);

  if (!target) {
    console.error("Page not found:", id);
    return;
  }

  target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  sound("open");
}

// SOUND EFFECTS
function sound(type = "click") {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const sounds = {
      click: [520, 0.07],
      pop: [180, 0.13],
      success: [760, 0.2],
      sparkle: [1100, 0.12],
      puff: [230, 0.16],
      tick: [650, 0.04],
      open: [430, 0.16],
      error: [150, 0.2]
    };

    const [frequency, duration] = sounds[type] || sounds.click;

    oscillator.type = type === "pop" ? "sawtooth" : "sine";
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    if (type === "success") {
      oscillator.frequency.exponentialRampToValueAtTime(
        1100, ctx.currentTime + duration
      );
    }

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.12, ctx.currentTime + 0.01
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001, ctx.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
    oscillator.onended = () => ctx.close();

  } catch (error) {
    console.log("Sound unavailable");
  }
}

// BACKGROUND MUSIC
const music = $("birthdayMusic");
const musicButton = $("musicButton");

if (music && musicButton) {
  music.volume = 0.20;

  musicButton.addEventListener("click", async () => {
    if (music.paused) {
      try {
        await music.play();
        musicButton.textContent = "♫ Pause Music";
      } catch (error) {
        musicButton.textContent = "♫ Play Music";
        console.log("Music could not play:", error);
      }
    } else {
      music.pause();
      musicButton.textContent = "♫ Play Music";
    }
  });
}

// GENERAL BUTTON SOUNDS
document.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (button && button.id !== "musicButton") {
    sound("click");
  }
});

// GIFT OPENING
function openGift() {
  $("giftWrap")?.classList.add("opened");
  sound("success");
}

$("giftWrap")?.addEventListener("click", openGift);

$("giftWrap")?.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openGift();
  }
});

$("welcomeNext")?.addEventListener("click", () => {
  showPage("envelopePage");
});

$("openEnvelope")?.addEventListener("click", () => {
  showPage("passwordPage");
});

// FIRST PASSWORD
function updatePinDisplay() {
  const display = $("pinDisplay");
  if (!display) return;

  display.querySelectorAll("span").forEach((dot, index) => {
    dot.classList.toggle("filled", index < currentPin.length);
  });
}

$("keypad")?.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  const key = button.dataset.key;

  if (key === "clear") {
    currentPin = "";
  } else if (key === "back") {
    currentPin = currentPin.slice(0, -1);
  } else if (/^\d$/.test(key || "") && currentPin.length < 4) {
    currentPin += key;
  }

  updatePinDisplay();
  sound("tick");

  if (currentPin.length === 4 && $("passwordMessage")) {
    $("passwordMessage").textContent = "Now tap Unlock 💗";
  }
});

$("unlockButton")?.addEventListener("click", () => {
  if (currentPin === correctPin) {
    sound("success");
    $("passwordMessage").textContent = "Correct password! Welcome 💗";

    setTimeout(() => showPage("calendarPage"), 700);
  } else {
    sound("error");
    $("passwordMessage").textContent = "Oops! Try the password again.";

    currentPin = "";
    updatePinDisplay();
  }
});

// DATE WHEELS
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function createWheel(id, values, selectedIndex) {
  const wheel = $(id);
  if (!wheel) return;

  wheel.innerHTML = "";

  values.forEach((value, index) => {
    const item = document.createElement("div");
    item.textContent = value;
    item.dataset.index = index;

    if (index === selectedIndex) {
      item.classList.add("selected");
    }

    wheel.appendChild(item);
  });

  wheel.scrollTop = selectedIndex * 42;

  wheel.addEventListener("scroll", () => {
    const index = Math.round(wheel.scrollTop / 42);

    [...wheel.children].forEach((item, i) => {
      item.classList.toggle("selected", i === index);
    });

    updateDate();
  });
}

createWheel("dayWheel", Array.from({ length: 31 }, (_, i) => i + 1), 0);
createWheel("monthWheel", months, 0);
createWheel("yearWheel", [2026, 2027], 1);

function getWheelValue(id) {
  const wheel = $(id);
  if (!wheel) return "";

  const index = Math.round(wheel.scrollTop / 42);
  return wheel.children[index]?.textContent || "";
}

function updateDate() {
  if (!$("selectedDate")) return;

  $("selectedDate").textContent =
    `${getWheelValue("dayWheel")} ${getWheelValue("monthWheel")} ${getWheelValue("yearWheel")}`;
}

$("dateNext")?.addEventListener("click", () => {
  showPage("cakePage");
});

// CAKE CANDLES
document.querySelectorAll(".candle").forEach(candle => {
  candle.addEventListener("click", () => {
    if (candle.classList.contains("blown")) return;

    candle.classList.add("blown");
    blownCandles++;

    sound("puff");

    $("candleMessage").textContent =
      `${5 - blownCandles} candles left!`;

    if (blownCandles === 5) {
      sound("success");

      $("candleMessage").textContent =
        "All candles are out! Make a beautiful wish! 💗";

      $("cakeNext")?.classList.remove("hidden");
    }
  });
});

$("cakeNext")?.addEventListener("click", () => {
  showPage("balloonPage");
  createBalloons();
});

// BALLOONS
const balloonLetters = [..."HAPPYBIRTHDAY"];

function createBalloons() {
  const area = $("balloonArea");
  if (!area) return;

  area.innerHTML = "";
  poppedBalloons = 0;

  $("collectedLetters").innerHTML = "";
  $("puzzleNext")?.classList.add("hidden");

  const shuffled = [...balloonLetters];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  shuffled.forEach(letter => {
    const balloon = document.createElement("button");

    balloon.className = "balloon";
    balloon.type = "button";
    balloon.textContent = "🎈";
    balloon.dataset.letter = letter;
    balloon.setAttribute("aria-label", "Pop balloon");

    balloon.addEventListener("click", () => {
      if (balloon.classList.contains("popped")) return;

      balloon.classList.add("popped");
      sound("pop");

      const letterBox = document.createElement("span");
      letterBox.textContent = letter;

      $("collectedLetters").appendChild(letterBox);
      poppedBalloons++;

      $("balloonMessage").textContent =
        `${poppedBalloons} of 13 letters collected!`;

      setTimeout(() => balloon.remove(), 250);

      if (poppedBalloons === 13) {
        $("balloonMessage").textContent =
          "You collected all the letters! 🎉";

        $("puzzleNext")?.classList.remove("hidden");
        sound("success");
      }
    });

    area.appendChild(balloon);
  });
}

$("puzzleNext")?.addEventListener("click", () => {
  showPage("puzzlePage");
  createPuzzle();
});

// LETTER PUZZLE
function createPuzzle() {
  const happy = $("happySlots");
  const birthday = $("birthdaySlots");

  if (!happy || !birthday) return;

  happy.innerHTML = "";
  birthday.innerHTML = "";

  selectedSlot = null;
  draggedLetter = null;

  const letters = [..."HAPPYBIRTHDAY"];

  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }

  letters.forEach((letter, index) => {
    const slot = document.createElement("div");

    slot.className = "letter-slot";
    slot.textContent = letter;
    slot.draggable = true;

    slot.addEventListener("click", () => {
      if (!selectedSlot) {
        selectedSlot = slot;
        slot.classList.add("chosen");
        sound("tick");
        return;
      }

      if (selectedSlot === slot) {
        slot.classList.remove("chosen");
        selectedSlot = null;
        return;
      }

      swapPuzzleLetters(selectedSlot, slot);
      selectedSlot.classList.remove("chosen");
      selectedSlot = null;
    });

    slot.addEventListener("dragstart", () => {
      draggedLetter = slot;
      slot.classList.add("dragging");
    });

    slot.addEventListener("dragend", () => {
      slot.classList.remove("dragging");
    });

    slot.addEventListener("dragover", event => {
      event.preventDefault();
    });

    slot.addEventListener("drop", event => {
      event.preventDefault();

      if (draggedLetter && draggedLetter !== slot) {
        swapPuzzleLetters(draggedLetter, slot);
      }

      draggedLetter = null;
    });

    if (index < 5) happy.appendChild(slot);
    else birthday.appendChild(slot);
  });

  $("puzzleMessage").textContent =
    "Tap two letters to swap them, or drag them!";
}

function swapPuzzleLetters(first, second) {
  const temp = first.textContent;
  first.textContent = second.textContent;
  second.textContent = temp;
  sound("tick");
}

$("checkPuzzleButton")?.addEventListener("click", () => {
  const happy = [...$("happySlots").children]
    .map(item => item.textContent).join("");

  const birthday = [...$("birthdaySlots").children]
    .map(item => item.textContent).join("");

  if (happy === "HAPPY" && birthday === "BIRTHDAY") {
    sound("success");

    document.querySelectorAll(".letter-slot").forEach(slot => {
      slot.classList.add("correct");
    });

    $("puzzleMessage").textContent = "Perfect! You did it! 🎉";

    setTimeout(() => showPage("revealPage"), 1000);
  } else {
    sound("error");

    $("puzzleMessage").textContent =
      "Not quite! Swap the letters and try again. 💗";
  }
});

// REVEAL
$("revealNext")?.addEventListener("click", () => {
  showPage("surprisePage");
});

// SURPRISE BOXES
const surpriseMessages = {
  compliment: [
    "Your kindness makes ordinary moments special. 💗",
    "You have a beautiful way of making people feel valued.",
    "Your smile brings warmth wherever you go."
  ],
  fortune: [
    "A lovely new memory is waiting for you! ✨",
    "May this year bring unexpected happiness.",
    "Something wonderful may be just around the corner!"
  ],
  wish: [
    "May Allah fill your life with peace, happiness and blessings. Ameen. 🤍",
    "May every sincere wish of yours find its way to you.",
    "May your days be filled with health, success and joy."
  ],
  giggle: [
    "Today's mission: Smile so much that your cheeks get tired! 😂",
    "Warning: You are officially too special to be ordinary!",
    "Your birthday cake is lucky to be part of your big day!"
  ]
};

document.querySelectorAll(".surprise-door").forEach(door => {
  door.addEventListener("click", () => {
    const options = surpriseMessages[door.dataset.surprise];
    if (!options) return;

    $("surpriseResult").textContent =
      options[Math.floor(Math.random() * options.length)];

    sound("sparkle");
  });
});

$("surpriseNext")?.addEventListener("click", () => {
  showPage("letterPage");
  startLetterTyping();
});

// TYPING LETTER
const letterText =
`Dear Bhabhi,

Happy Birthday! 💗

Today is all about celebrating someone who brings happiness and warmth into the lives of the people around her.

I hope your new year of life is filled with beautiful moments, peaceful days, lovely surprises and countless reasons to smile.

May Allah bless you with good health, success, happiness and everything your heart wishes for.

Thank you for being such a special part of our family. You deserve all the love, respect and happiness in the world.

Keep smiling, keep shining and always stay the wonderful person you are.

With lots of best wishes,
Happy Birthday! 🌸🎂`;

function startLetterTyping() {
  clearInterval(typingTimer);

  const output = $("typedLetter");
  const nextButton = $("letterNext");

  if (!output || !nextButton) return;

  output.textContent = "";
  nextButton.classList.add("hidden");

  let index = 0;

  typingTimer = setInterval(() => {
    output.textContent += letterText[index];
    index++;

    if (index >= letterText.length) {
      clearInterval(typingTimer);
      nextButton.classList.remove("hidden");
      sound("success");
    }
  }, 45);
}



// LETTER -> VIDEO LOADING
$("letterNext")?.addEventListener("click", () => {
  currentVideoIndex = 0;
  showVideoLoader();
});

const videoStartButton = document.createElement("button");
videoStartButton.type = "button";
videoStartButton.className = "main-button";
videoStartButton.textContent = "Watch Your Surprise ♡";

$("videoLoadingPage")
  ?.querySelector(".video-loading-card")
  ?.appendChild(videoStartButton);

function showVideoLoader() {
  if (currentVideoIndex >= birthdayVideos.length) {
    showPage("secretPage");
    return;
  }

  $("videoHeading").textContent =
    birthdayVideos[currentVideoIndex].title;

  $("videoCounter").textContent =
    `Memory ${currentVideoIndex + 1} of ${birthdayVideos.length}`;

  $("videoMessage").textContent =
    "A beautiful memory is waiting for you ♡";

  videoStartButton.textContent = "Watch Your Surprise ♡";
  showPage("videoLoadingPage");
}

async function playCurrentVideo() {
  const video = $("birthdayVideo");
  const source = $("birthdayVideoSource");

  if (!video || !source) return;

  const selectedVideo = birthdayVideos[currentVideoIndex];

  if (!selectedVideo) {
    showPage("secretPage");
    return;
  }

  showPage("videoPage");

  $("videoHeading").textContent = selectedVideo.title;
  $("videoCounter").textContent =
    `Memory ${currentVideoIndex + 1} of ${birthdayVideos.length}`;

  $("videoMessage").textContent = "Loading your memory... 💗";

  video.pause();
  video.onended = null;
  video.oncanplay = null;
  video.onerror = null;

  // Set events BEFORE loading the video
  video.oncanplay = async () => {
    $("videoMessage").textContent = "Enjoy your little memory! 💗";

    try {
      await video.play();
    } catch (error) {
      $("videoMessage").textContent =
        "Tap the play icon on the video to start it.";
    }
  };

  video.onerror = () => {
    $("videoMessage").textContent =
      "Video could not load. Check that " +
      selectedVideo.src +
      " exists inside your assets folder.";
  };

  video.onended = () => {
    currentVideoIndex++;
    showVideoLoader();
  };

  source.src = selectedVideo.src;
  video.load();
}

videoStartButton.addEventListener("click", playCurrentVideo);

$("videoNext")?.addEventListener("click", () => {
  const video = $("birthdayVideo");
  if (video) {
    video.pause();
    video.currentTime = 0;
  }

  currentVideoIndex++;
  showVideoLoader();
});


// SECRET PASSWORD
function unlockSecret() {
  const entered = $("secretPassword")?.value.trim();

  if (entered === secretPin) {
    sound("success");

    $("secretMessage").textContent =
      "You unlocked your special duas! 🤍";

    setTimeout(() => {
      showPage("duasPage");
      resetDuas();
    }, 700);
  } else {
    sound("error");

    $("secretMessage").textContent =
      "Oops! Try again. Hint: It's My Birthday! 💗";

    if ($("secretPassword")) {
      $("secretPassword").value = "";
    }
  }
}

$("secretUnlock")?.addEventListener("click", unlockSecret);

$("secretPassword")?.addEventListener("keydown", event => {
  if (event.key === "Enter") unlockSecret();
});

// TEN DUAS
const duas = [
  {
    title: "Happiness",
    text: "May Allah fill your heart with genuine happiness and make your days beautiful. Ameen. 🤍"
  },
  {
    title: "Good Health",
    text: "May Allah bless you with good health, strength and a life full of wellness. Ameen. 🌸"
  },
  {
    title: "Peace",
    text: "May Allah grant you peace of mind, comfort in your heart and calmness in every situation. Ameen. 🕊️"
  },
  {
    title: "Success",
    text: "May Allah guide you towards success and bless every sincere effort you make. Ameen. ✨"
  },
  {
    title: "Protection",
    text: "May Allah protect you from every harm, keep you safe and surround you with His mercy. Ameen. 🤍"
  },
  {
    title: "Blessings",
    text: "May Allah put barakah in your life, your home, your time and everything you cherish. Ameen. 🌷"
  },
  {
    title: "Beautiful Moments",
    text: "May Allah fill your life with beautiful memories, kind people and moments worth remembering. Ameen. 💗"
  },
  {
    title: "Strong Faith",
    text: "May Allah strengthen your Imaan, keep your heart close to Him and guide you on the right path. Ameen. 🤲"
  },
  {
    title: "Answered Prayers",
    text: "May Allah accept your duas and grant you what is best for you in this life and the Hereafter. Ameen. 🌙"
  },
  {
    title: "Endless Joy",
    text: "May Allah bless your coming years with endless joy, love, mercy and countless reasons to be grateful. Ameen. 🎀"
  }
];

function resetDuas() {
  revealedDuas.clear();

  document.querySelectorAll(".dua-button").forEach(button => {
    button.classList.remove("opened");
  });

  $("duaResult").textContent =
    "Your ten little duas are waiting here ♡";

  $("duaProgress").textContent = "0 of 10 duas opened";

  $("finalScrollButton").classList.add("hidden");
  $("duaEnding").classList.add("hidden");
}

document.querySelectorAll(".dua-button").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.dua);

    if (!Number.isInteger(index) || !duas[index]) return;

    const dua = duas[index];

    button.classList.add("opened");
    revealedDuas.add(index);

    $("duaResult").innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = dua.title;

    const text = document.createElement("p");
    text.textContent = dua.text;

    $("duaResult").append(title, text);

    $("duaProgress").textContent =
      `${revealedDuas.size} of 10 duas opened`;

    sound("sparkle");

    if (revealedDuas.size === 10) {
      $("finalScrollButton").classList.remove("hidden");
      $("duaProgress").textContent =
        "All ten beautiful duas have been opened! 🤍";
      sound("success");
    }
  });
});

// FINAL SCROLL
$("finalScrollButton")?.addEventListener("click", () => {
  $("duaEnding")?.classList.remove("hidden");
  sound("success");

  setTimeout(() => {
    $("duaEnding")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 200);
});

// PARTY PAGE
$("partyButton")?.addEventListener("click", () => {
  showPage("partyPage");
  launchConfetti();
  sound("success");
});

function launchConfetti() {
  const symbols = ["🎉", "🎊", "💗", "✨", "🌸", "🎀"];

  for (let i = 0; i < 45; i++) {
    const piece = document.createElement("span");

    piece.className = "birthday-confetti";
    piece.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    piece.style.left = Math.random() * 100 + "vw";
    piece.style.animationDelay = Math.random() * 2 + "s";
    piece.style.fontSize = (16 + Math.random() * 18) + "px";

    document.body.appendChild(piece);

    setTimeout(() => piece.remove(), 5000);
  }
}

// REPLAY
function replayWebsite() {
  currentPin = "";
  blownCandles = 0;
  poppedBalloons = 0;
  currentVideoIndex = 0;
  revealedDuas.clear();

  clearInterval(typingTimer);

  updatePinDisplay();

  document.querySelectorAll(".candle").forEach(candle => {
    candle.classList.remove("blown");
  });

  $("cakeNext")?.classList.add("hidden");
  $("puzzleNext")?.classList.add("hidden");
  $("letterNext")?.classList.add("hidden");

  if ($("birthdayVideo")) {
    $("birthdayVideo").pause();
    $("birthdayVideo").currentTime = 0;
  }

  if ($("secretPassword")) {
    $("secretPassword").value = "";
  }

  resetDuas();

  $("candleMessage").textContent =
    "Five magical candles are waiting! 💗";

  $("balloonMessage").textContent =
    "13 letters are hiding here!";

  $("puzzleMessage").textContent =
    "Drag the letters to spell HAPPY BIRTHDAY.";

  $("surpriseResult").textContent =
    "Tap any surprise box to reveal its message ✨";

  showPage("welcomePage");
}

$("replayButton")?.addEventListener("click", replayWebsite);
$("replayFromParty")?.addEventListener("click", replayWebsite);

// MAGICAL FALLING PETALS
const petalSymbols = ["🌸", "🌷", "✨", "💗", "🌺"];

function createPetal() {
  const petal = document.createElement("span");

  petal.className = "magic-petal";
  petal.textContent =
    petalSymbols[Math.floor(Math.random() * petalSymbols.length)];

  petal.style.left = Math.random() * 100 + "vw";
  petal.style.fontSize = (14 + Math.random() * 17) + "px";
  petal.style.animationDuration = (5 + Math.random() * 5) + "s";

  document.body.appendChild(petal);

  setTimeout(() => petal.remove(), 11000);
}

setInterval(createPetal, 650);

// BACKGROUND SPARKLES
function createSparkle() {
  const layer = $("ambientLayer");
  if (!layer) return;

  const sparkle = document.createElement("span");

  sparkle.className = "sparkle";
  sparkle.textContent = ["✨", "💗", "🌸", "⭐"][
    Math.floor(Math.random() * 4)
  ];

  sparkle.style.left = Math.random() * 100 + "%";
  sparkle.style.top = 70 + Math.random() * 30 + "%";

  layer.appendChild(sparkle);

  setTimeout(() => sparkle.remove(), 2500);
}

setInterval(createSparkle, 700);

updatePinDisplay();
