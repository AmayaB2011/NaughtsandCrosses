import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
app.use(express.static("public"));

let waiting = [];

let rooms = {};
function makeCode() {
    let numbers = '1234567890';
    let code;
    do {
        code = "";
        for (let i = 0; i < 2; i++) code += numbers[Math.floor(Math.random() * numbers.length)];
    } while (rooms[code]);
    return code;
}

function startRound(code) {
    const starter = Math.random() < 0.5 ? "X" : "O";
    io.to(code).emit("playing", { starter });
}

io.on("connection", socket => {
    socket.on("giveCode", () => {
        let code = makeCode();
        rooms[code] = { players: [socket.id] };
        socket.join(code);
        socket.data.code = code;
        socket.emit("madeCode", code);
    });
    socket.on("join", (code) => {
        const room = rooms[code];
        if (!room) {
            socket.emit("joinError", "notFound");
            return;
        }
        if (room.players.length >= 2) {
            socket.emit("joinError", "full");
            return;
        }
        room.players.push(socket.id);
        socket.join(code);
        socket.data.code = code;
        let [hostId, guestId] = room.players;
        let hostSymbol = Math.random() < 0.5 ? "X" : "O";
        let guestSymbol = hostSymbol === "X" ? "O" : "X";
        io.to(hostId).emit("startGame", { code, symbol: hostSymbol });
        io.to(guestId).emit("startGame", { code, symbol: guestSymbol });
    });
    socket.on("moved", ({square, code, symbol}) => {
        const room = rooms[code];
        let [hostId, guestId] = room.players;
        io.to(hostId).emit("moveing", {square, symbol});
        io.to(guestId).emit("moveing", {square, symbol});
    });
    socket.on('playAgain', () => {
        const code = socket.data.code;
        const room = rooms[code];
        if (!room || room.players.length < 2) return;
        room.rematch ??= new Set();
        room.rematch.add(socket.id);

        if (room.rematch.size === 1) {
            socket.emit('waiting');
        } else {
            room.rematch.clear();
            startRound(code);
        }
    });
    socket.on('startAgain', () => {
        const code = socket.data.code;
        if (!rooms[code]) return;
        startRound(code);
    });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));