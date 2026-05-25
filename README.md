# 🚀 ChatSphere - Real-time Chat App

**Tech Stack:** MERN + Socket.io + Redux Toolkit + JWT Auth

## Features
- ✅ Real-time messaging (Socket.io)
- ✅ Private & Group chats
- ✅ Online/Offline status
- ✅ Message read receipts (✓✓)
- ✅ Image/File sharing (Cloudinary)
- ✅ Emoji reactions
- ✅ Message search
- ✅ User profiles with avatars
- ✅ Dark glassmorphism UI

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and Cloudinary keys
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```

### 3. Environment Variables (backend/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatsphere
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Folder Structure
```
chatsphere/
├── backend/
│   ├── config/          # Cloudinary config
│   ├── controllers/     # Auth, Chat, Message, User
│   ├── middleware/      # JWT protect
│   ├── models/          # User, Chat, Message
│   ├── routes/          # API routes
│   ├── socket/          # Socket.io handler
│   └── server.js
└── frontend/
    └── src/
        ├── components/  # UI components
        ├── features/    # Redux slices
        ├── pages/       # Route pages
        ├── services/    # API + Socket
        └── store/       # Redux store
```

## API Endpoints
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET  /api/users?search=` - Search users
- `POST /api/chats` - Access/create chat
- `GET  /api/chats` - Get all chats
- `POST /api/chats/group` - Create group
- `POST /api/messages` - Send message
- `GET  /api/messages/:chatId` - Get messages
- `PUT  /api/messages/:id/react` - Add reaction
- `GET  /api/messages/search?q=` - Search messages
- `POST /api/uploads` - Upload file

## Socket Events
- `setup` / `chat:join` / `chat:leave`
- `message:send` / `message:receive`
- `typing:start` / `typing:stop`
- `message:read` / `message:reaction`
- `user:online` / `user:offline`
