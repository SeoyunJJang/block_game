// 전역 변수
let score = 0, lives = 3, animationId = null, gameEnded = false;
let stageGrades = [0, 0, 0, 0];
const itemList = ["ai", "bob", "cap", "coffee", "glasses", "jocbo", "mask", "shirt"];
let isShieldActive = false, isBallSticky = false, ballAttached = false;
let ball;
let currentStageNum = 1;

// 타이핑 효과
function typeWriter($target, fullText, doneCallback, speed=40) {
  let index = 0;
  $target.text('');

  // typing.mp3을 loop으로 재생
  const typingAudio = new Audio('sound/typing.mp3');
  typingAudio.loop = true;
  typingAudio.preload = 'auto';
  typingAudio.volume = 0.3;
  typingAudio.play();

  (function type() {
    if (index < fullText.length) {
      $target.append(fullText.charAt(index++));
      setTimeout(type, speed);
    } else {
      // 타이핑 끝나면 소리 멈추기
      typingAudio.pause();
      typingAudio.currentTime = 0;

      if (doneCallback) doneCallback();
    }
  })();
}


// 화면 전환
function goTo(screenId) {
  document.querySelectorAll('#game_area > div').forEach(s => s.style.display = 'none');
  const target = document.getElementById(screenId);
  if (target) target.style.display = 'flex';
}

// 게임 리셋
function resetGame() {
  score = 0; lives = 3; stageGrades = [0,0,0,0]; gameEnded = false;
  if (animationId) cancelAnimationFrame(animationId); animationId = null;
  for (let i = 1; i <= 4; i++) {
    document.getElementById(`stage${i}_items`).innerHTML = '';
    document.getElementById(`stage${i}_heart`).innerHTML = '';
    document.getElementById(`stage${i}_score`).innerHTML = '';
  }
}

// 엔딩 처리
function showEnding(endingId, buttonId, textboxId, styleOptions={}) {
  gameEnded = true;
  goTo(endingId);

  const $p = $(`#${textboxId} p`);
  const fullText = $p.text();
  $p.data("original", fullText).text('');

  if(styleOptions.cssClass){
    $p.attr('class', styleOptions.cssClass);
  }
  //  엔딩 번호에 맞춰 음악 변경
  const endingNum = endingId.replace("ed", ""); 
  const endingMusic = `sound/ending${endingNum}.mp3`;

  // 기존 음악 정지 후 엔딩 음악 재생
  bgmAudio.pause();
  bgmAudio.src = endingMusic;
  bgmAudio.currentTime = 0;
  bgmAudio.play();

  typeWriter($p, fullText, () => {
    const warningSound = new Audio("sound/warning.mp3");
    warningSound.play();
    $(`#${buttonId}`).hide().fadeIn(2000);
  }, 20);
}

function updateScoreGrade(stageNum) {
  const scoreDiv = document.getElementById(`stage${stageNum}_score`);
  scoreDiv.innerHTML = '';
  scoreDiv.style.display = 'flex';
  scoreDiv.style.alignItems = 'center';
  scoreDiv.style.justifyContent = 'flex-start'; // 왼쪽 정렬하면 자연스럽게 보임

  const gradeImg = document.createElement("img");
  gradeImg.src = lives === 3 ? "stage/a_plus.png" : lives === 2 ? "stage/b_plus.png" : "stage/c_plus.png";
  gradeImg.style.width = "50px";
  gradeImg.style.marginRight = "8px";

  const scoreText = document.createElement("span");
  scoreText.innerText = `${score}학점`;
  scoreText.style.fontSize = "30px";
  scoreText.style.color = "white";
  scoreText.style.fontWeight = "bold";
  scoreText.style.whiteSpace = "nowrap";  
  scoreText.style.marginLeft = "8px";

  scoreDiv.appendChild(gradeImg);
  scoreDiv.appendChild(scoreText);
}

  function updateHearts() {
  const heartDiv = document.getElementById(`stage${currentStageNum}_heart`);
  heartDiv.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const heartImg = document.createElement("img");
    heartImg.src = i < lives ? "stage/full_heart.png" : "stage/empty_heart.png";
    heartImg.style.width = '70px'; heartImg.style.margin = '0 3px';
    heartDiv.appendChild(heartImg);
  }
}

// 아이템 효과
const itemEffects = {
  coffee: function () { if (lives < 3) lives++; updateHearts(); },
  bob: function () { if (lives < 3) lives++; updateHearts(); },
  cap: function () { ball.radius *= 1.5; },
  mask: function () { ball.radius *= 1.5; },
  ai: function () { isShieldActive = true; },
  glasses: function () {
  isBallSticky = true;
  // 스테이지 기본 속도로 위 방향 초기화
  if (ball && typeof currentStageNum === 'number') {
    const baseSpeed = 0.5 + currentStageNum * 0.1;
    ball.dx = 0;
    ball.dy = -baseSpeed;
  }
},

shirt: function () {
  isBallSticky = true;
  // 스테이지 기본 속도로 위 방향 초기화
  if (ball && typeof currentStageNum === 'number') {
    const baseSpeed = 0.5 + currentStageNum * 0.1;
    ball.dx = 0;
    ball.dy = -baseSpeed;
  }
},
  jocbo: function () {
  stageGrades[currentStageNum - 1] = 4.5;
  updateScoreGrade(currentStageNum);

  if (animationId) cancelAnimationFrame(animationId);

  if (currentStageNum < 4) {
  setTimeout(() => {
    startStageWithBanner(currentStageNum + 1);
  }, 1000);
  return;
}

setTimeout(() => {
  for (let i = 0; i < 4; i++) {
    if (stageGrades[i] === 0) stageGrades[i] = 2.5;
  }
  const total = stageGrades.reduce((a, b) => a + b, 0);
  if (total >= 18) showEnding("ed1", "jpark-button1", "ed1-textbox", {cssClass:'ed-style1'});
  else if (total >= 16) showEnding("ed2", "jpark-button2", "ed2-textbox", {cssClass:'ed-style2'});
  else if (total >= 14) showEnding("ed3", "jpark-button3", "ed3-textbox", {cssClass:'ed-style3'});
  else showEnding("ed4", "jpark-button4", "ed4-textbox", {cssClass:'ed-style4'});
}, 1000); 
}
};

// 스테이지 시작
function startStage(stageNum) {
  if (animationId) cancelAnimationFrame(animationId);
  currentStageNum = stageNum;
  for (let i = 0; i < stageNum - 1; i++) if (stageGrades[i] === 0) stageGrades[i] = 2.5;
  isShieldActive = false; isBallSticky = false; ballAttached = false; gameEnded = false;
  lives = 3; score = 0;
  goTo(`stage${stageNum}`);
  const config = {
    brickImages: ["book/book1.png", "book/book2.png", "book/book3.png", "book/book4.png"],
    barImageSrc: `stage/bar${stageNum}.png`,
    ballImageSrc: `setting/${document.querySelector('input[name=ball]:checked').value}.png`,
    brickRowCount: 2 + stageNum,
    brickColumnCount: 10,
    brickWidth: 27,
    brickHeight: 10,
    brickPadding: 3,
    brickOffsetTop: 0,
    brickOffsetLeft: 2,
    dx: 0.5 + stageNum * 0.1,
    dy: -(0.5 + stageNum * 0.1),
    stageNum: stageNum
  };
  drawGame(`stage${stageNum}_canvas`, config);
}

// 스테이지 배너
function startStageWithBanner(stageNum) {
  if (animationId) cancelAnimationFrame(animationId);
  document.getElementById("next_stage").style.display = "block";
  document.getElementById("overlay").style.display = "block";
  setTimeout(() => {
    document.getElementById("next_stage").style.display = "none";
    document.getElementById("overlay").style.display = "none";
    startStage(stageNum);
  }, 3000);
}

// 게임 그리기 및 진행
function drawGame(canvasId, config) {
  const canvas = document.getElementById(canvasId), ctx = canvas.getContext("2d");
  ball = { x: canvas.width/2, y: canvas.height-60, dx: config.dx, dy: config.dy, radius: 5 };
  let paddle = { width: 60-7.5*(config.stageNum-1), height: 30, x: canvas.width/2-(60-7.5*(config.stageNum-1))/2 };
  let bricks = [], images = {}, loaded = 0, maxScore = 33;

  function loadImages(callback) {
    const totalToLoad = config.brickImages.length + 2;
    config.brickImages.forEach(src => {
      images[src] = new Image(); images[src].src = src;
      images[src].onload = () => { if (++loaded === totalToLoad) callback(); };
    });
    images[config.barImageSrc] = new Image(); images[config.barImageSrc].src = config.barImageSrc;
    images[config.barImageSrc].onload = () => { if (++loaded === totalToLoad) callback(); };
    images[config.ballImageSrc] = new Image(); images[config.ballImageSrc].src = config.ballImageSrc;
    images[config.ballImageSrc].onload = () => { if (++loaded === totalToLoad) callback(); };
  }
  function getBrickScore(img) {
    if (img.includes("book1")) return 1;
    if (img.includes("book2")) return 2;
    if (img.includes("book3")) return 3;
    if (img.includes("book4")) return 4;
    return 0;
  }
  function initBricks() {
    for (let c = 0; c < config.brickColumnCount; c++) {
      bricks[c] = [];
      for (let r = 0; r < config.brickRowCount; r++) {
        const img = config.brickImages[Math.floor(Math.random() * config.brickImages.length)];
        bricks[c][r] = { x: 0, y: 0, status: 1, img };
      }
    }
  }
  function drawBricks() {
    for (let c = 0; c < config.brickColumnCount; c++) {
      for (let r = 0; r < config.brickRowCount; r++) {
        const b = bricks[c][r];
        if (b.status === 1) {
          const brickX = c * (config.brickWidth + config.brickPadding) + config.brickOffsetLeft;
          const brickY = r * (config.brickHeight + config.brickPadding) + config.brickOffsetTop;
          b.x = brickX; b.y = brickY;
          ctx.drawImage(images[b.img], brickX, brickY, config.brickWidth, config.brickHeight);
        }
      }
    }
  }
  function drawBall() {
    ctx.drawImage(images[config.ballImageSrc], ball.x - ball.radius, ball.y - ball.radius, ball.radius * 2, ball.radius * 2);
  }
  function drawPaddle() {
    ctx.drawImage(images[config.barImageSrc], paddle.x, canvas.height - paddle.height, paddle.width, paddle.height);
  }
  function collisionDetection() {
    for (let c = 0; c < config.brickColumnCount; c++) {
      for (let r = 0; r < config.brickRowCount; r++) {
        const b = bricks[c][r];
        if (b.status === 1) {
          if (
            ball.x + ball.radius > b.x &&
            ball.x - ball.radius < b.x + config.brickWidth &&
            ball.y + ball.radius > b.y &&
            ball.y - ball.radius < b.y + config.brickHeight
          ) {
            const overlapX = Math.min(ball.x + ball.radius, b.x + config.brickWidth) - Math.max(ball.x - ball.radius, b.x);
            const overlapY = Math.min(ball.y + ball.radius, b.y + config.brickHeight) - Math.max(ball.y - ball.radius, b.y);
            if (overlapX < overlapY) ball.dx = -ball.dx; else ball.dy = -ball.dy;
            b.status = 0; 
            score += getBrickScore(b.img);
            updateScoreGrade(config.stageNum);
            //벽돌 깨지는 소리
            brickpopSound.currentTime = 0;
            brickpopSound.play();

            // 아이템 드랍
            if (Math.random() < 0.2) {
              const itemName = itemList[Math.floor(Math.random() * itemList.length)];
              const itemImg = document.createElement("img");
              itemImg.src = `item/${itemName}.png`; itemImg.style.height = "65px"; itemImg.style.margin = "3px";
              document.getElementById(`stage${config.stageNum}_items`).appendChild(itemImg);
              //  아이템 획득 효과음
              itemGetSound.currentTime = 0;
              itemGetSound.play();
              if (itemEffects[itemName]) itemEffects[itemName]();
            }

            // 스테이지 클리어
            if (score >= maxScore) {
              stageGrades[config.stageNum - 1] = lives === 3 ? 4.5 : lives === 2 ? 3.5 : lives === 1 ? 2.5 : 0;
              if (config.stageNum < 4) startStageWithBanner(config.stageNum + 1);
              else {
                if (animationId) cancelAnimationFrame(animationId);
                for (let i = 0; i < 4; i++) if (stageGrades[i] === 0) stageGrades[i] = 2.5;
                const total = stageGrades.reduce((a, b) => a + b, 0);
                if (total >= 18) showEnding("ed1", "jpark-button1", "ed1-textbox", {cssClass:'ed-style1'});
                else if (total >= 16) showEnding("ed2", "jpark-button2", "ed2-textbox", {cssClass:'ed-style2'});
                else if (total >= 14) showEnding("ed3", "jpark-button3", "ed3-textbox", {cssClass:'ed-style3'});
                else showEnding("ed4", "jpark-button4", "ed4-textbox", {cssClass:'ed-style4'});
              }
              return;
            }
          }
        }
      }
    }
  }
  function draw() {
    if (gameEnded) return;
    animationId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks(); drawBall(); drawPaddle(); collisionDetection();

    if (ballAttached) {
      ball.x = paddle.x + paddle.width / 2;
      ball.y = canvas.height - 30 - ball.radius;
    }
    ball.x += ball.dx; ball.y += ball.dy;

    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) ball.dx = -ball.dx;
    if (ball.y - ball.radius < 0) ball.dy = -ball.dy;

    if (ball.y + ball.dy > canvas.height - 30 - ball.radius) {
      if (ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
        //벽돌깨지는소리
          brickpopSound.currentTime = 0;
          brickpopSound.play();
        if (isBallSticky) {
          ballAttached = true;
          ball.dy = 0;
          ball.y = canvas.height - 30 - ball.radius;
        } else {
          //패들에 부딫히는 각도에 따라 방향 바뀌게 구현
          const paddleCenter = paddle.x + paddle.width / 2;
          const hitOffset = (ball.x - paddleCenter) / (paddle.width / 2);
          const angle = hitOffset * (Math.PI / 3);

          const speed = Math.sqrt(ball.dx ** 2 + ball.dy ** 2);
          ball.dx = speed * Math.sin(angle);
          ball.dy = -Math.abs(speed * Math.cos(angle));
        }
      } else {
        if (isShieldActive) {
          isShieldActive = false;
          ball.x = canvas.width / 2; ball.y = canvas.height - 60;
          ball.dx = config.dx; ball.dy = config.dy;
          paddle.x = canvas.width / 2 - paddle.width / 2;
          return;
        }
        lives--; 
        //heart cut sound
        heartCutSound.currentTime = 0;
        heartCutSound.play();
        updateHearts(); updateScoreGrade(config.stageNum);
        if (lives === 0 && !gameEnded) {
          gameEnded = true;
          //  현재 BGM 멈추기
          bgmAudio.pause();
          //  fail 사운드 재생
          failSound.currentTime = 0;
          failSound.play();
          goTo("fail"); resetGame();
          if (animationId) cancelAnimationFrame(animationId);
          return;
        }
        ball.x = canvas.width / 2; ball.y = canvas.height - 60;
        ball.dx = config.dx; ball.dy = config.dy;
        paddle.x = canvas.width / 2 - paddle.width / 2;
      }
    }
  }
  canvas.onclick = () => {
  if (ballAttached) {
    // ball.dy가 0일 때만 설정 (이미 설정되어 있으면 유지)
    if (ball.dy === 0) {
      ball.dy = -Math.abs(config.dy);
    }
    ballAttached = false;
  }
};
  canvas.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();
    const relativeX = (e.clientX - rect.left) / rect.width;
    paddle.x = relativeX * canvas.width - paddle.width / 2;
    if (paddle.x < 0) paddle.x = 0;
    if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;
  });
  loadImages(() => { initBricks(); updateHearts(); updateScoreGrade(config.stageNum); draw(); });
}

// 초기화 및 버튼 이벤트
window.onload = () => {
  goTo('start');
  const $introText = $('#intro-textbox p'), fullText = $introText.text();
  $introText.data("original", fullText).text('');
  $("#intro-button").click(() => goTo("story"));
  $("#setting_x_button").click(() => goTo("story"));
  $("#start_button").click(() => {
    goTo("intro");
    const $p = $('#intro-textbox p');
    const fullText = $p.data("original") || $p.text();
    $p.data("original", fullText);
    typeWriter($p, fullText);
  });
  $("#explain_button").click(()=>goTo("explain"));
  $("#explain_x_button").click(()=>goTo("intro"));
  $("#story_buttonSetting").click(() => goTo("setting"));
  $("#story_buttonStart").click(() => {
    goTo("stage_select");
    $("#img_warning").fadeIn(0, function () { setTimeout(() => { $("#img_warning").fadeOut(3000); }, 1000); });
  });
  for (let i = 1; i <= 4; i++) {
    $(`#stage${i}_button`).click(() => startStage(i));
  }
  $("#jpark-button1, #jpark-button2, #jpark-button3, #jpark-button4 ,#fail_button").click(() => {
    resetGame(); goTo("story");
    //메인음악다시
    bgmAudio.pause();
  bgmAudio.src = "sound/mainmusic.mp3";
  bgmAudio.currentTime = 0;
  bgmAudio.play();
  });
};



//================================== 소리
// 공통 오디오 객체 생성
const typingAudio = new Audio('sound/typing.mp3');
typingAudio.preload = 'auto';
typingAudio.volume = 0.3;
//딸깍
const clickSound = new Audio('sound/click.mp3');
clickSound.preload = 'auto';
//hover
const hoverSound = new Audio('sound/hover.mp3');
hoverSound.preload = 'auto';

const bgmAudio = new Audio("sound/mainmusic.mp3");
bgmAudio.loop = true;
bgmAudio.preload = "auto";

const previewAudio = new Audio();
previewAudio.preload = "auto";
previewAudio.loop = false;
//item
const itemGetSound = new Audio("sound/itemgetto.mp3");
itemGetSound.preload = "auto";

const heartCutSound = new Audio("sound/heartcut.mp3");
heartCutSound.preload = "auto";

const failSound = new Audio("sound/fail.mp3");
failSound.preload = "auto";
failSound.loop = false;


$(document).ready(function () {
  bgmAudio.play().catch(() => {
    $(document).one("click", () => bgmAudio.play());
  });

  // 이미지 버튼 클릭 
  $("img").on("click", function () {
    clickSound.currentTime = 0;
    clickSound.play();
  });

  //  공 hover 시 사운드
  $(".ball").on("mouseenter", function () {
    hoverSound.currentTime = 0;
    hoverSound.play();
  });

  $(".music").on("mouseenter", function () {
    const musicNum = $(this).attr("src").match(/music(\d)\.png/)[1];
    const previewSrc = `sound/music${musicNum}.mp3`;

    if (!bgmAudio.paused) {
      bgmAudio.pause();
    }

    previewAudio.src = previewSrc;
    previewAudio.currentTime = 0;
    previewAudio.play();
  });

  // 음악 버튼 hover 끝 → preview 멈추고 mainmusic 재개
  $(".music").on("mouseleave", function () {
    previewAudio.pause();
    previewAudio.currentTime = 0;

    if (bgmAudio.src.includes("mainmusic") && bgmAudio.paused) {
      bgmAudio.play();
    }
  });

  // 음악 버튼 클릭 시 → BGM 교체
  $(".music").on("click", function () {
    const musicNum = $(this).attr("src").match(/music(\d)\.png/)[1];
    const selectedMusic = `sound/music${musicNum}.mp3`;

    previewAudio.pause();
    previewAudio.currentTime = 0;

    bgmAudio.pause();
    bgmAudio.src = selectedMusic;
    bgmAudio.currentTime = 0;
    bgmAudio.play();
  });
});

$(document).ready(function () {

  // start 버튼 눌렀을 때 warning 음악만 재생하고기존 BGM은 멈췄다가 다시 재생
  $("#story_buttonStart").click(() => {
    goTo("stage_select");

    // 이미지 보여주기
    $("#img_warning").fadeIn(0);

    // 기존 배경음악 정지 & 위치 저장
    const resumeTime = bgmAudio.currentTime;
    bgmAudio.pause();

    // warning.mp3 재생
    const warningAudio = new Audio("sound/warning.mp3");
    warningAudio.play();

    // warning 끝나면 기존 음악 이어서 재생
    warningAudio.onended = function () {
      $("#img_warning").fadeOut(3000); // 이미지도 서서히 사라짐
      bgmAudio.currentTime = resumeTime;
      bgmAudio.play();
    };
  });
});
//벽돌팝팝소리 
const brickpopSound = new Audio("sound/brickpop.mp3");
brickpopSound.preload = "auto";

function startStageWithBanner(stageNum) {
  if (animationId) cancelAnimationFrame(animationId);

  //  효과음: nextstage.mp3 실행
  const nextStageSound = new Audio("sound/nextstage.mp3");
  nextStageSound.play();

  // 배너 이미지 + 어두운 배경 표시
  document.getElementById("next_stage").style.display = "block";
  document.getElementById("overlay").style.display = "block";

  // 3초 후 다음 스테이지 진입
  setTimeout(() => {
    document.getElementById("next_stage").style.display = "none";
    document.getElementById("overlay").style.display = "none";
    startStage(stageNum);
  }, 3000);
}

