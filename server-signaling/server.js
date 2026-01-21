const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');

const app = express();
const server = http.createServer(app);

// ✅ Enhanced CORS for mobile and cross-device access
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for development
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000,
  maxHttpBufferSize: 1e8, // 100MB for mobile devices
  perMessageDeflate: {
    threshold: 1024 // Compress messages > 1KB
  }
});

// ✅ Enable CORS for Express routes
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

const rooms = {};

io.on('connection', socket => {
  console.log('✅ User connected:', socket.id);
  
  // ✅ Log device info
  const userAgent = socket.handshake.headers['user-agent'];
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(userAgent);
  console.log(`   📱 Device type: ${isMobile ? 'Mobile' : 'Desktop'}`);

  socket.on('join-room', roomId => {
    console.log(`🏠 User ${socket.id} joining room: ${roomId}`);
    
    if (!rooms[roomId]) {
      rooms[roomId] = [];
      console.log(`🆕 Created new room: ${roomId}`);
    }

    const existingUsers = [...rooms[roomId]];
    
    rooms[roomId].push(socket.id);
    socket.join(roomId);
    socket.roomId = roomId; // Store for later use

    // Send existing users to new user
    socket.emit('all-users', existingUsers);
    console.log(`📤 Sent ${existingUsers.length} existing users to ${socket.id}`);

    // Notify existing users about new user
    existingUsers.forEach(userId => {
      io.to(userId).emit('user-joined', {
        userId: socket.id,
        roomId: roomId
      });
    });
    
    console.log(`✅ ${socket.id} joined room ${roomId}`);
    console.log(`👥 Total in room: ${rooms[roomId].length}`);
  });

  socket.on('signal', ({ to, from, signal }) => {
    const signalType = signal.type || (signal.candidate ? 'candidate' : 'unknown');
    console.log(`🔄 Relaying ${signalType} from ${from} to ${to}`);
    io.to(to).emit('signal', { from, signal });
  });

  // ✅ NEW: Broadcast subtitle to all users in room EXCEPT sender
  socket.on('send-subtitle', ({ roomId, subtitle }) => {
    console.log(`💬 Broadcasting subtitle from ${socket.id} to room ${roomId}`);
    console.log(`   Text: "${subtitle.text}"`);
    socket.to(roomId).emit('receive-subtitle', { subtitle });
  });

  // ✅ NEW: Broadcast gesture to all users in room EXCEPT sender
  socket.on('send-subtitle', ({ roomId, gesture }) => {
    console.log(`👋 Broadcasting gesture from ${socket.id} to room ${roomId}`);
    console.log(`   Gesture: ${gesture.gesture} (${(gesture.confidence * 100).toFixed(0)}%)`);
    socket.to(roomId).emit('receive-gesture', { gesture });
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);

    for (const roomId in rooms) {
      const index = rooms[roomId].indexOf(socket.id);
      
      if (index !== -1) {
        rooms[roomId].splice(index, 1);
        console.log(`🚪 Removed ${socket.id} from room ${roomId}`);

        socket.to(roomId).emit('user-left', socket.id);

        if (rooms[roomId].length === 0) {
          delete rooms[roomId];
          console.log(`🗑️ Deleted empty room: ${roomId}`);
        } else {
          console.log(`👥 Remaining in ${roomId}: ${rooms[roomId].length}`);
        }
      }
    }
  });

  socket.on('error', (error) => {
    console.error('❌ Socket error:', error);
  });
});

// ✅ Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    totalRooms: Object.keys(rooms).length,
    totalUsers: Object.values(rooms).flat().length,
    timestamp: new Date().toISOString()
  });
});

// ✅ Rooms info endpoint
app.get('/rooms', (req, res) => {
  const roomInfo = {};
  for (const roomId in rooms) {
    roomInfo[roomId] = {
      participants: rooms[roomId].length,
      users: rooms[roomId]
    };
  }
  res.json(roomInfo);
});

// ✅ Get local network IP addresses
function getLocalIPAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  
  return addresses;
}

const PORT = process.env.PORT || 8000;

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n🚀 ========================================');
  console.log('📡 Signaling Server Running');
  console.log('=========================================');
  console.log(`\n🌐 Local Access:`);
  console.log(`   http://localhost:${PORT}`);
  
  const localIPs = getLocalIPAddresses();
  if (localIPs.length > 0) {
    console.log(`\n📱 Network Access (for mobile devices on same WiFi):`);
    localIPs.forEach(ip => {
      console.log(`   http://${ip}:${PORT}`);
    });
  }
  
  console.log(`\n📊 Monitoring Endpoints:`);
  console.log(`   /health - Server status`);
  console.log(`   /rooms  - Active rooms info`);
  console.log('\n=========================================\n');
});

process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, closing server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});