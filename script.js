// ========================================
// Canvas
// ========================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");


// ========================================
// ゲーム設定
// ========================================

const WIDTH = 400;
const HEIGHT = 600;

const gravity = 0.35;
const jumpPower = -6.5;

const pipeWidth = 60;
const pipeGap = 160;
const basePipeSpeed = 2.5;
const maxPipeSpeed = 6;


// ========================================
// ゲーム状態
// ========================================

let gameState = "title";


// ========================================
// スコア
// ========================================

let score = 0;
let bestScore = Number(localStorage.getItem("bestScore")) || 0;


// ========================================
// 土管
// ========================================

let pipes = [];
let pipeTimer = 0;

// ========================================
// 無敵アイテム
// ========================================

let invincibleItem = null;

let invincible = false;

let invincibleTimer = 0;

const invincibleDuration = 300; // 約5秒


// ========================================
// プレイヤー
// ========================================

const player = {
    x: 80,
    y: 280,

    width: 30,
    height: 30,

    velocity: 0
};


// ========================================
// ゲーム開始
// ========================================

function startGame() {

    score = 0;

    pipes = [];

    pipeTimer = 0;

    // 無敵アイテムをリセット
    invincibleItem = null;

    invincible = false;

    invincibleTimer = 0;

    player.x = 80;
    player.y = 280;
    player.velocity = 0;

    gameState = "playing";
}


// ========================================
// ゲームオーバー
// ========================================

function gameOver() {

    if (gameState === "playing") {
        gameState = "gameover";
    }
}


// ========================================
// ジャンプ
// ========================================

function jump() {

    // タイトル画面
    if (gameState === "title") {
        startGame();
        return;
    }

    // ゲームオーバー
    if (gameState === "gameover") {
        startGame();
        return;
    }

    // ゲーム中
    if (gameState === "playing") {
        player.velocity = jumpPower;
    }
}


// ========================================
// キーボード操作
// ========================================

document.addEventListener("keydown", function(event) {

    if (event.code === "Space") {

        event.preventDefault();

        jump();
    }

});


// ========================================
// マウス操作
// ========================================

canvas.addEventListener("mousedown", function() {

    jump();

});


// ========================================
// スマホ操作
// ========================================

canvas.addEventListener("touchstart", function(event) {

    event.preventDefault();

    jump();

}, {
    passive: false
});


// ========================================
// 土管を作る
// ========================================

function createPipe() {

    const minTop = 80;
    const maxTop = 350;

    const topHeight =
        Math.floor(
            Math.random() *
            (maxTop - minTop)
        ) + minTop;


    pipes.push({

        x: WIDTH,

        top: topHeight,

        bottom: topHeight + pipeGap,

        passed: false
    });
}

// ========================================
// 無敵アイテム生成
// ========================================

function createInvincibleItem() {

    // すでにアイテムがあるなら作らない
    if (invincibleItem !== null) {
        return;
    }

    invincibleItem = {

        x: WIDTH + 50,

        y: 150 + Math.random() * 300,

        size: 25
    };
}

// ========================================
// ゲーム更新
// ========================================

function updateGame() {

    // 現在の土管速度
    // スコアに応じて速度アップ
    const pipeSpeed = Math.min(
        maxPipeSpeed,
        basePipeSpeed + score * 0.08
    );

    // --------------------
    // 重力
    // --------------------

    player.velocity += gravity;

    player.y += player.velocity;


    // --------------------
    // 土管生成
    // --------------------

    pipeTimer++;


    // スコアが上がるにつれて少しだけ土管間隔を狭くする
    const pipeInterval = Math.max(
        70,
        110 - score * 1.5
    );


    if (pipeTimer >= pipeInterval) {

        createPipe();

        pipeTimer = 0;
    }


    // --------------------
    // 土管
    // --------------------

    for (
        let i = pipes.length - 1;
        i >= 0;
        i--
    ) {

        const pipe = pipes[i];

        // 土管を左に動かす
        pipe.x -= pipeSpeed;


        // --------------------
        // スコア
        // --------------------

        if (
        pipe.passed === false &&
        pipe.x + pipeWidth < player.x
        ) {

        pipe.passed = true;

        score++;


        // ========================================
        // 約50回に1回、無敵アイテムを出す
        // ========================================

        if (Math.floor(Math.random() * 50) === 0) {

            createInvincibleItem();
        }


        // ========================================
        // BEST更新
        // ========================================

        if (score > bestScore) {

            bestScore = score;

            localStorage.setItem(
                "bestScore",
                bestScore
            );
        }
    }


        // --------------------
        // 当たり判定
        // --------------------

        if (
            !invincible &&
            checkCollision(pipe)
        ) {

            gameOver();
        }


        // --------------------
        // 画面外なら削除
        // --------------------

        if (pipe.x + pipeWidth < 0) {

            pipes.splice(i, 1);
        }
    }

    // ========================================
    // 無敵アイテム
    // ========================================

    if (invincibleItem !== null) {

        // 土管と同じ速度で左に移動
        invincibleItem.x -= pipeSpeed;


        // ====================================
        // プレイヤーとの当たり判定
        // ====================================

        const playerCenterX =
            player.x + player.width / 2;

        const playerCenterY =
            player.y + player.height / 2;


        const dx =
            playerCenterX - invincibleItem.x;

        const dy =
            playerCenterY - invincibleItem.y;


        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );


        if (
            distance <
            player.width / 2 +
            invincibleItem.size / 2
        ) {

            // 無敵開始
            invincible = true;

            invincibleTimer =
                invincibleDuration;

            // アイテムを消す
            invincibleItem = null;
        }


        // ====================================
        // 画面外
        // ====================================

        if (
            invincibleItem !== null &&
            invincibleItem.x +
            invincibleItem.size < 0
        ) {

            invincibleItem = null;
        }
    }


    // --------------------
    // 天井
    // --------------------

    if (player.y <= 0) {

        gameOver();
    }


    // --------------------
    // 地面
    // --------------------

    if (
        player.y + player.height >= 550
    ) {

        gameOver();
    }

    // ========================================
    // 無敵時間
    // ========================================

    if (invincible) {

        invincibleTimer--;

        if (invincibleTimer <= 0) {

            invincible = false;

            invincibleTimer = 0;
        }
    }
}


// ========================================
// 当たり判定
// ========================================

function checkCollision(pipe) {

    const horizontalCollision =
        player.x < pipe.x + pipeWidth &&
        player.x + player.width > pipe.x;


    const verticalCollision =
        player.y < pipe.top ||
        player.y + player.height > pipe.bottom;


    return (
        horizontalCollision &&
        verticalCollision
    );
}


// ========================================
// 背景を描く
// ========================================

function drawBackground() {

    // 空
    ctx.fillStyle = "#70c5ce";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );


    // --------------------
    // 雲
    // --------------------

    drawCloud(70, 100);
    drawCloud(290, 170);


    // --------------------
    // 地面
    // --------------------

    ctx.fillStyle = "#8bc34a";

    ctx.fillRect(
        0,
        540,
        WIDTH,
        10
    );


    ctx.fillStyle = "#ded895";

    ctx.fillRect(
        0,
        550,
        WIDTH,
        50
    );
}


// ========================================
// 雲
// ========================================

function drawCloud(x, y) {

    ctx.fillStyle =
        "rgba(255, 255, 255, 0.8)";


    ctx.beginPath();

    ctx.arc(
        x,
        y,
        20,
        0,
        Math.PI * 2
    );

    ctx.arc(
        x + 25,
        y - 10,
        25,
        0,
        Math.PI * 2
    );

    ctx.arc(
        x + 50,
        y,
        20,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// ========================================
// 鳥を描く
// ========================================

function drawPlayer() {

    if (invincible) {

        // 無敵中の光
        ctx.strokeStyle = "#ffff00";

        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.arc(
            player.x + 15,
            player.y + 15,
            22,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    }

    // --------------------
    // 体
    // --------------------

    ctx.fillStyle = "#ffd54f";

    ctx.beginPath();

    ctx.arc(
        player.x + 15,
        player.y + 15,
        15,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // --------------------
    // 羽
    // --------------------

    ctx.fillStyle = "#ffca28";

    ctx.beginPath();

    ctx.ellipse(
        player.x + 8,
        player.y + 20,
        10,
        6,
        -0.3,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // --------------------
    // 目
    // --------------------

    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(
        player.x + 21,
        player.y + 10,
        5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.fillStyle = "black";

    ctx.beginPath();

    ctx.arc(
        player.x + 23,
        player.y + 10,
        2,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // --------------------
    // くちばし
    // --------------------

    ctx.fillStyle = "#ff9800";

    ctx.beginPath();

    ctx.moveTo(
        player.x + 27,
        player.y + 14
    );

    ctx.lineTo(
        player.x + 40,
        player.y + 19
    );

    ctx.lineTo(
        player.x + 27,
        player.y + 24
    );

    ctx.closePath();

    ctx.fill();
}


// ========================================
// 土管を描く
// ========================================

function drawPipes() {

    for (const pipe of pipes) {

        // --------------------
        // 上の土管
        // --------------------

        ctx.fillStyle = "#4caf50";

        ctx.fillRect(
            pipe.x,
            0,
            pipeWidth,
            pipe.top
        );


        // 上の土管の出っ張り
        ctx.fillRect(
            pipe.x - 5,
            pipe.top - 20,
            pipeWidth + 10,
            20
        );


        // --------------------
        // 下の土管
        // --------------------

        ctx.fillRect(
            pipe.x,
            pipe.bottom,
            pipeWidth,
            540 - pipe.bottom
        );


        // 下の土管の出っ張り
        ctx.fillRect(
            pipe.x - 5,
            pipe.bottom,
            pipeWidth + 10,
            20
        );
    }
}

// ========================================
// 無敵アイテムを描く
// ========================================

function drawInvincibleItem() {

    if (invincibleItem === null) {
        return;
    }


    const x = invincibleItem.x;
    const y = invincibleItem.y;
    const size = invincibleItem.size;


    // 外側の輪
    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        size,
        0,
        Math.PI * 2
    );

    ctx.stroke();


    // 星
    ctx.fillStyle = "#ffff00";

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {

        const angle =
            -Math.PI / 2 +
            i * Math.PI / 5;

        const radius =
            i % 2 === 0
                ? size
                : size * 0.45;

        const px =
            x + Math.cos(angle) * radius;

        const py =
            y + Math.sin(angle) * radius;


        if (i === 0) {

            ctx.moveTo(px, py);

        } else {

            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();

    ctx.fill();
}

// ========================================
// スコアを描く
// ========================================

function drawScore() {

    ctx.textAlign = "center";


    // 現在のスコア
    ctx.fillStyle = "white";

    ctx.font = "bold 45px Arial";

    ctx.fillText(
        score,
        WIDTH / 2,
        60
    );


    // BEST
    ctx.font = "bold 16px Arial";

    ctx.fillText(
        "BEST : " + bestScore,
        WIDTH / 2,
        90
    );
}


// ========================================
// タイトル画面
// ========================================

function drawTitle() {

    drawBackground();


    // タイトル
    ctx.fillStyle = "white";

    ctx.font = "bold 52px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "JUMP BIRD",
        WIDTH / 2,
        220
    );


    // STARTボタン
    ctx.fillStyle = "#4caf50";

    ctx.fillRect(
        100,
        330,
        200,
        70
    );


    // START文字
    ctx.fillStyle = "white";

    ctx.font = "bold 28px Arial";

    ctx.fillText(
        "START",
        WIDTH / 2,
        375
    );

    // BEST
    ctx.fillStyle = "white";

    ctx.font = "bold 22px Arial";

    ctx.fillText(
        "BEST : " + bestScore,
        WIDTH / 2,
        300
    );

    // 操作説明
    ctx.font = "16px Arial";

    ctx.fillText(
        "CLICK / TAP / SPACE",
        WIDTH / 2,
        450
    );
}


// ========================================
// ゲームオーバー画面
// ========================================

function drawGameOver() {

    // 画面を暗くする
    ctx.fillStyle =
        "rgba(0, 0, 0, 0.5)";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );


    // GAME OVER
    ctx.fillStyle = "white";

    ctx.font = "bold 42px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER",
        WIDTH / 2,
        230
    );


    // スコア
    ctx.font = "25px Arial";

    ctx.fillText(
        "SCORE : " + score,
        WIDTH / 2,
        290
    );

    ctx.font = "bold 22px Arial";

    ctx.fillText(
        "BEST : " + bestScore,
        WIDTH / 2,
        330
    );

    // RETRYボタン
    ctx.fillStyle = "#4caf50";

    ctx.fillRect(
        100,
        360,
        200,
        65
    );


    // RETRY文字
    ctx.fillStyle = "white";

    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "RETRY",
        WIDTH / 2,
        402
    );
}


// ========================================
// 描画
// ========================================

function draw() {

    // --------------------
    // タイトル
    // --------------------

    if (gameState === "title") {

        drawTitle();

        return;
    }


    // --------------------
    // ゲーム中
    // --------------------

    if (gameState === "playing") {

        drawBackground();

        drawPipes();

        drawInvincibleItem();

        drawPlayer();

        drawScore();

        return;
    }


    // --------------------
    // GAME OVER
    // --------------------

    if (gameState === "gameover") {

        drawBackground();

        drawPipes();

        drawInvincibleItem();

        drawPlayer();

        drawScore();

        drawGameOver();

        return;
    }
}


// ========================================
// ゲームループ
// ========================================

function gameLoop() {

    if (gameState === "playing") {

        updateGame();
    }


    draw();


    requestAnimationFrame(gameLoop);
}


// ========================================
// ゲームスタート
// ========================================

gameLoop();
