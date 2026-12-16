const socket = io();
let currentPlayer = 'X';
let board = ['', '', '', '', '', '', '', '', ''];
let playing = true;
let thisPlayer;

function host() {
    document.getElementById('hosting').style.display = 'block';
    document.getElementById('host').style.display = 'none';
    document.getElementById('joinGame').style.display = 'none';
    socket.emit('giveCode');
}

function join() {
    document.getElementById('joining').style.display = 'block';
    document.getElementById('host').style.display = 'none';
    document.getElementById('joinGame').style.display = 'none';
}

function checkWin(place1, place2, place3) {
    if (board[place1] == board[place2] && board[place1] == board[place3] && board[place1] != '') {
        playing = false;
        document.getElementById('playAgain').style.display = 'block';
        return board[place1];
    } else return false;
}

function playAgain() {
    socket.emit('playAgain');
}
socket.on('waiting', () => {
    document.getElementById('playAgain').style.display = 'none';
    document.getElementById('waiting').style.display = 'block';
});
socket.on('joining', () => {
    socket.emit('startAgain');
});
socket.on('playing', ({ starter }) => {
    document.getElementById('waiting').style.display = 'none';
    document.getElementById('playAgain').style.display = 'none';
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = starter;
    playing = true;
    for (let i = 0; i < 9; i++) document.getElementsByClassName('square')[i].innerText = '';
    document.getElementById('text').innerText = thisPlayer === starter ? "Your turn" : "Other player's turn";
});

document.getElementById('join').addEventListener('click', () => {
    socket.emit('join', document.getElementById('codeInput').value);
});

socket.on("madeCode", (code) => {
    document.getElementById('gameCode').textContent = code;
});

socket.on("joinError", (errorType) => {
    let type = errorType === "notFound" ? "Room not found" : "Room is full";
    document.getElementById("error").innerText = type;
});

socket.on("startGame", ({ code, symbol }) => {
    thisPlayer = symbol;
    document.getElementById('hosting').style.display = 'none';
    document.getElementById('joining').style.display = 'none';
    document.getElementById('game').style.display = 'flex';
    document.getElementById('text').innerText = symbol === 'X' ? "Your turn" : "Other player's turn";
    const squares = document.getElementsByClassName('square');
    for (let i = 0; i < 9; i++) {
        squares[i].addEventListener('click', () => socket.emit("moved", {square: i, code, symbol}));
    }
});

socket.on("moveing", ({square, symbol}) => {
    if (currentPlayer == symbol && document.getElementsByClassName('square')[square].innerText == '' && playing) {
        document.getElementsByClassName('square')[square].innerText = symbol;
        board[square] = symbol;
        
        let allFilled = true;
        for (let i = 0; i < 9; i++) {
            if (document.getElementsByClassName('square')[i].innerText == '') {
                allFilled = false;
                break;
            }
        }
        if (checkWin(0, 1, 2)) document.getElementById('text').innerText = `${checkWin(0, 1, 2)} Wins!`;
        else if (checkWin(3, 4, 5)) document.getElementById('text').innerText = `${checkWin(3, 4, 5)} Wins!`;
        else if (checkWin(6, 7, 8)) document.getElementById('text').innerText = `${checkWin(6, 7, 8)} Wins!`;
        else if (checkWin(0, 3, 6)) document.getElementById('text').innerText = `${checkWin(0, 3, 6)} Wins!`;
        else if (checkWin(1, 4, 7)) document.getElementById('text').innerText = `${checkWin(1, 4, 7)} Wins!`;
        else if (checkWin(2, 5, 8)) document.getElementById('text').innerText = `${checkWin(2, 5, 8)} Wins!`;
        else if (checkWin(0, 4, 8)) document.getElementById('text').innerText = `${checkWin(0, 4, 8)} Wins!`;
        else if (checkWin(2, 4, 6)) document.getElementById('text').innerText = `${checkWin(2, 4, 6)} Wins!`;
        else if (allFilled) {
            document.getElementById('text').innerText = 'All squares filled!';
            document.getElementById('playAgain').style.display = 'block';
        } else {
            if (currentPlayer == 'X') {
                currentPlayer = 'O';
            } else if (currentPlayer == 'O') {
                currentPlayer = 'X';
            }
            if (document.getElementById('text').innerText == "Your turn") {
                document.getElementById('text').innerText = "Other player's turn";
            } else if (document.getElementById('text').innerText == "Other player's turn") {
                document.getElementById('text').innerText = "Your turn";
            }
        }
    }
});