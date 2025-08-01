const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static('public'));

const players = {};
const scores = {};
let roundCount = 0;
const MAX_ROUNDS = 5; // Set the total rounds

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    players[socket.id] = null;
    scores[socket.id] = 0;

    socket.on('play', (choice) => {
        players[socket.id] = choice;

        // Check if both players have played
        const playerIds = Object.keys(players);
        if (playerIds.length === 2 && playerIds.every(id => players[id] !== null)) {
            roundCount++; // Increment round counter
            const result = getWinner(players[playerIds[0]], players[playerIds[1]]);

            if (result === 'draw') {
                io.emit('result', { result: 'Draw!', scores, roundCount });
            } else {
                const winnerId = result === 1 ? playerIds[0] : playerIds[1];
                scores[winnerId]++;
                io.emit('result', {
                    result: `Player ${playerIds.indexOf(winnerId) + 1} wins this round!`,
                    scores,
                    roundCount
                });
            }

            if (roundCount >= MAX_ROUNDS) {
                declareUltimateWinner();
            } else {
                resetChoices();
            }
        }
    });

    socket.on('reset', () => {
        resetGame();
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        delete players[socket.id];
        delete scores[socket.id];
        io.emit('playerLeft');
    });
});

function getWinner(choice1, choice2) {
    if (choice1 === choice2) return 'draw';
    if (
        (choice1 === 'rock' && choice2 === 'scissors') ||
        (choice1 === 'scissors' && choice2 === 'paper') ||
        (choice1 === 'paper' && choice2 === 'rock')
    ) {
        return 1;
    }
    return 2;
}

function resetChoices() {
    for (let id in players) {
        players[id] = null;
    }
}

function declareUltimateWinner() {
    const playerIds = Object.keys(scores);
    if (scores[playerIds[0]] > scores[playerIds[1]]) {
        io.emit('ultimateWinner', { winner: `Player 1 🏆`, scores });
    } else if (scores[playerIds[0]] < scores[playerIds[1]]) {
        io.emit('ultimateWinner', { winner: `Player 2 🏆`, scores });
    } else {
        io.emit('ultimateWinner', { winner: `It's a tie! 🤝`, scores });
    }

    setTimeout(() => {
        resetGame();
    }, 5000);
}

function resetGame() {
    roundCount = 0;
    for (let id in scores) {
        scores[id] = 0;
    }
    io.emit('reset', scores);
}

const PORT = 3000;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => console.log(`Server running on http://${HOST}:${PORT}`));
