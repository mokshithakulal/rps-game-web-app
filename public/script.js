const socket = io();
let playerNumber = null;

function play(choice) {
    socket.emit('play', choice);
    document.getElementById('status').innerText = `You chose ${choice}. Waiting for opponent...`;
}

socket.on('result', (data) => {
    let emojiResult = data.result.includes("wins") ? "🥳" : data.result.includes("Draw") ? "😐" : "😢";
    document.getElementById('status').innerText = `${emojiResult} ${data.result} (Round ${data.roundCount}/5)`;
    updateScores(data.scores);
});

socket.on('ultimateWinner', (data) => {
    document.getElementById('status').innerText = `🎉 ${data.winner} is the Ultimate Winner! 🎉`;
    document.getElementById('final-winner').style.display = "block";
    document.getElementById('winner-text').innerText = data.winner;
});

function resetGame() {
    socket.emit('reset');
    document.getElementById('final-winner').style.display = "none"; // Hide ultimate winner message
}

socket.on('reset', (scores) => {
    document.getElementById('status').innerText = '🎮 Game reset. Make your move!';
    updateScores(scores);
    resetUI();
});

socket.on('playerLeft', () => {
    document.getElementById('status').innerText = '🚶 Opponent left. Waiting for a new player...';
    resetUI();
});

function updateScores(scores) {
    const playerIds = Object.keys(scores);
    if (playerIds.length === 2) {
        document.getElementById('player1-score').innerText = scores[playerIds[0]] || 0;
        document.getElementById('player2-score').innerText = scores[playerIds[1]] || 0;
    }
}

function resetUI() {
    document.getElementById('player1-score').innerText = 0;
    document.getElementById('player2-score').innerText = 0;
    document.getElementById('status').innerText = '🤔 Make your move!';
}
