const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Map to track online users: userId -> socketId
const onlineUsers = new Map();

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // User authenticates/identifies
    socket.on('register', (userId) => {
        if (userId) {
            onlineUsers.set(userId, socket.id);
            socket.join(userId); // Join a room with their User ID for direct calls
            console.log(`User registered: ${userId} with socket ${socket.id}`);

            // Broadcast online status
            io.emit('user_status_change', { userId, status: 'online' });
        }
    });

    // Chat Events
    socket.on('join_conversation', (conversationId) => {
        socket.join(conversationId);
        console.log(`Socket ${socket.id} joined conversation ${conversationId}`);
    });

    socket.on('send_message', (data) => {
        // data: { conversation_id, sender_id, message, type, ... }
        const { conversation_id } = data;
        // Broadcast to everyone in the room EXCEPT sender (optional, or just update UI optimistically)
        // Actually, usually we emit to the room.
        socket.to(conversation_id).emit('receive_message', data);

        // Also trigger notification for offline users? (Handled by backend usually, but here we can emit an event)
    });

    socket.on('message_read', (data) => {
        const { conversation_id, message_id, reader_id } = data;
        // Broadcast to conversation that message was read
        socket.to(conversation_id).emit('message_read', { conversation_id, message_id, reader_id });
    });

    socket.on('typing', (data) => {
        const { conversation_id, userId } = data;
        socket.to(conversation_id).emit('user_typing', { conversation_id, userId });
    });

    // Call Events
    // data: { userToCall, signalData, from, name }
    socket.on('call_user', (data) => {
        const { userToCall, signalData, from, name } = data;
        console.log(`Call initiated from ${from} to ${userToCall}`);
        io.to(userToCall).emit('call_user', {
            signal: signalData,
            from,
            name
        });
    });

    socket.on('answer_call', (data) => {
        const { to, signal } = data;
        console.log(`Call accepted by ${socket.id}, sending signal to ${to}`);
        io.to(to).emit('call_accepted', signal);
    });

    socket.on('ice_candidate', (data) => {
        const { to, candidate } = data;
        io.to(to).emit('ice_candidate', candidate);
    });

    socket.on('end_call', (data) => {
        const { to } = data;
        io.to(to).emit('call_ended');
    });

    socket.on('disconnect', () => {
        console.log('User disconnected', socket.id);
        // Find userId by socketId and remove
        let disconnectedUserId = null;
        for (const [uid, sid] of onlineUsers.entries()) {
            if (sid === socket.id) {
                disconnectedUserId = uid;
                onlineUsers.delete(uid);
                break;
            }
        }

        if (disconnectedUserId) {
            io.emit('user_status_change', { userId: disconnectedUserId, status: 'offline' });
        }
    });
});

const PORT = process.env.SOCKET_PORT || 3001;
server.listen(PORT, () => {
    console.log(`Socket server running on port ${PORT}`);
});
