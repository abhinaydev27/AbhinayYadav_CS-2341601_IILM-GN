const { Server } = require('socket.io');

// in-memory store: roomId -> room state
const rooms = new Map();

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // player joins a quiz room
    socket.on('join-room', ({ roomId, playerName }) => {
      socket.join(roomId);

      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          roomId,
          quiz: null,
          players: [],
          currentQuestion: 0,
          status: 'waiting',
        });
      }

      const room = rooms.get(roomId);
      const existing = room.players.find((p) => p.id === socket.id);
      if (!existing) {
        room.players.push({ id: socket.id, name: playerName || 'Anonymous', score: 0 });
      }

      io.to(roomId).emit('player-joined', { players: room.players });
      socket.emit('room-state', room);
    });

    // host starts the game
    socket.on('start-game', ({ roomId, quiz }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      room.quiz = quiz;
      room.status = 'active';
      room.currentQuestion = 0;

      io.to(roomId).emit('game-started', { quiz, totalQuestions: quiz.questions?.length || 0 });

      // send first question
      emitQuestion(io, roomId, room);
    });

    // player submits an answer
    socket.on('submit-answer', ({ roomId, questionIndex, selectedOption, timeTaken }) => {
      const room = rooms.get(roomId);
      if (!room || !room.quiz) return;

      const question = room.quiz.questions?.[questionIndex];
      if (!question) return;

      // score the answer
      const isCorrect = question.options?.some(
        (opt, idx) => idx === selectedOption && opt.isCorrect
      );
      const points = isCorrect ? question.points || 10 : 0;

      const player = room.players.find((p) => p.id === socket.id);
      if (player) player.score += points;

      // tell the submitting player the result
      socket.emit('answer-result', { questionIndex, isCorrect, points, explanation: question.explanation });

      // broadcast updated scores to everyone
      io.to(roomId).emit('score-update', { players: room.players });
    });

    // host ends the game explicitly
    socket.on('game-end', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      room.status = 'finished';

      // sort players by score descending
      const ranked = [...room.players].sort((a, b) => b.score - a.score);
      io.to(roomId).emit('game-over', { players: ranked });

      rooms.delete(roomId);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      // remove player from any room they were in
      for (const [roomId, room] of rooms.entries()) {
        const before = room.players.length;
        room.players = room.players.filter((p) => p.id !== socket.id);
        if (room.players.length !== before) {
          io.to(roomId).emit('player-left', { players: room.players });
        }
        // clean up empty rooms
        if (room.players.length === 0) rooms.delete(roomId);
      }
    });
  });

  return io;
};

// helper: emit the current question (without correct answer flags)
const emitQuestion = (io, roomId, room) => {
  const question = room.quiz?.questions?.[room.currentQuestion];
  if (!question) return;

  const safeQuestion = {
    ...question,
    options: question.options?.map(({ text }) => ({ text })),
    index: room.currentQuestion,
  };

  io.to(roomId).emit('question-start', { question: safeQuestion, index: room.currentQuestion });
};

module.exports = { initSocket };
