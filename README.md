# 📊 Real-Time Poll Rooms

A full-stack web application for creating and managing real-time polls with live vote updates using Server-Sent Events (SSE).

## 🌟 Features

- **Create Polls**: Easy-to-use interface for creating polls with multiple options
- **Real-Time Updates**: Live vote updates using Server-Sent Events (no page refresh needed)
- **Share Links**: Generate public voting links and private admin links
- **Admin Dashboard**: Close polls and monitor results in real-time
- **Anti-Abuse Mechanisms**: Device-based and IP-based vote restrictions
- **Responsive Design**: Clean, modern UI built with Tailwind CSS
- **Poll Expiration**: Optional automatic poll expiration
- **Vote Persistence**: All votes stored in MongoDB

---

## 🧱 Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database and ODM
- **Server-Sent Events (SSE)** - Real-time updates
- **ES Modules** - Modern JavaScript syntax

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **EventSource API** - SSE client

---

## 📁 Project Structure

```
poll-system/
│
├── backend/
│   ├── controllers/
│   │   ├── pollController.js      # Poll CRUD operations
│   │   └── voteController.js      # Vote handling
│   ├── models/
│   │   └── Poll.js                # MongoDB Poll schema
│   ├── routes/
│   │   └── pollRoutes.js          # API routes
│   ├── utils/
│   │   ├── hash.js                # SHA-256 hashing
│   │   ├── generateToken.js       # Token generation
│   │   ├── getClientIP.js         # IP extraction
│   │   └── sseManager.js          # SSE connection manager
│   ├── index.js                   # Express server
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── PollForm.jsx       # Poll creation form
    │   │   └── PollResults.jsx    # Results display
    │   ├── pages/
    │   │   ├── Home.jsx            # Landing page
    │   │   ├── CreatePoll.jsx     # Poll creation page
    │   │   ├── PollPage.jsx       # Public voting page
    │   │   └── AdminPage.jsx      # Admin dashboard
    │   ├── utils/
    │   │   ├── api.js             # API client
    │   │   └── generateDeviceId.js # Device ID generation
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (local or MongoDB Atlas)
- **npm** or **yarn**

### Installation

#### 1. Clone the repository
```bash
git clone <repository-url>
cd "poll system"
```

#### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
```

**.env Configuration:**
```env
MONGO_URI=mongodb://localhost:27017/poll-rooms
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

#### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### Running the Application

#### Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Backend will run on `http://localhost:5000`

#### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:5173`

---

## 🔄 Why Server-Sent Events (SSE)?

### SSE vs WebSocket vs Long Polling

| Feature | SSE | WebSocket | Long Polling |
|---------|-----|-----------|--------------|
| **Direction** | Server → Client | Bidirectional | Client ↔ Server |
| **Protocol** | HTTP | WS/WSS | HTTP |
| **Complexity** | Low | Medium | High |
| **Reconnection** | Automatic | Manual | N/A |
| **Browser Support** | Excellent | Excellent | Universal |
| **Use Case** | One-way updates | Real-time chat | Legacy systems |

### Why SSE is Perfect for This App:

1. **Unidirectional Communication**: We only need server → client updates (vote counts)
2. **Simplicity**: Native browser API, no external libraries needed
3. **Automatic Reconnection**: Built-in reconnection logic
4. **HTTP-Based**: Works with existing infrastructure (reverse proxies, load balancers)
5. **Efficient**: Keeps single connection open, unlike long polling
6. **Clean Architecture**: Separation of concerns (SSE for reads, HTTP POST for writes)

### Why NOT WebSocket?

- **Overkill**: We don't need bidirectional communication
- **Complexity**: Requires additional libraries (Socket.IO) and connection management
- **State Management**: More complex to scale horizontally
- **Protocol**: Requires WS/WSS protocol support

### Why NOT Long Polling?

- **Inefficient**: Creates new HTTP request for every update
- **Latency**: Higher latency due to request/response cycles
- **Server Load**: More resource-intensive
- **Complexity**: Requires complex client-side retry logic

---

## 🔐 Anti-Abuse Mechanisms

### 1. Device-Based Restriction
- **How it works**: Generate unique UUID on first visit, store in localStorage
- **Backend**: Hash device ID with SHA-256, store in `voters` array
- **Prevention**: Each device can vote only once per poll
- **Limitation**: Can be bypassed by clearing browser storage

### 2. IP-Based Rate Limiting
- **How it works**: Extract client IP (handles proxies via `X-Forwarded-For`)
- **Backend**: `express-rate-limit` middleware tracks requests per IP
- **Limit**: Maximum 3 votes per minute per IP (resets after 60 seconds)
- **Prevention**: Prevents rapid-fire bot attacks and mass voting
- **Advantage**: Allows multiple users on shared networks (colleges, offices) to vote if spread over time

### 3. How Rate Limiting Works

**What is Rate Limiting?**  
Rate limiting restricts the number of requests a client (identified by IP address) can make within a specific time window. After the window expires, the counter resets.

**Implementation:**
- **Vote Endpoint Only**: 3 votes per minute per IP
- **Library**: `express-rate-limit` middleware
- **No General Limit**: Other API endpoints (create poll, get poll) are not rate-limited

**Example:**
```
Time 0:00 → Vote 1 ✅
Time 0:10 → Vote 2 ✅
Time 0:20 → Vote 3 ✅
Time 0:30 → Vote 4 ❌ (Rate limit exceeded, wait 30 seconds)
Time 1:00 → Vote 5 ✅ (Counter resets, can vote again)
```

**Why This Works:**
- **Bot Prevention**: Stops automated scripts from spamming votes
- **Fair Access**: Legitimate users on shared networks (college WiFi, offices) can still vote
- **Temporary Restriction**: Unlike permanent IP bans, limits reset after time window

### Implementation Details

**Vote Validation Flow:**
```
1. Rate limiter checks IP (max 3 votes per minute)
2. Check if poll exists
3. Check if poll is closed
4. Check if poll is expired
5. Check if option is valid
6. Check device ID (has this device voted before?)
7. Atomic MongoDB update ($inc votes, $push voter)
8. Broadcast SSE update to all connected clients
```

---

## ⚠️ Edge Cases Handled

| Edge Case | Handling |
|-----------|----------|
| **Invalid poll ID** | 400 Bad Request with error message |
| **Less than 2 options** | Client-side + server-side validation |
| **Empty question** | Required field validation |
| **Voting twice** | Device ID check, localStorage tracking |
| **Voting after expiry** | Auto-close poll, reject vote |
| **Voting after manual close** | Check `isClosed` flag |
| **Invalid option ID** | Validate option exists before update |
| **Poll not found** | 404 Not Found |
| **Expired poll auto-close** | Check on each GET request |
| **Large text inputs** | `maxlength` on frontend, schema limits |
| **SSE disconnect** | Automatic cleanup on connection close |
| **Concurrent votes** | Atomic MongoDB `$inc` operation |
| **Invalid admin token** | Hash comparison, 403 Forbidden |
| **Missing environment variables** | Defaults provided, validation on startup |

---

## 📊 MongoDB Schema

### Poll Document
```javascript
{
  question: "What's your favorite color?",
  options: [
    { _id: ObjectId, text: "Red", votes: 15 },
    { _id: ObjectId, text: "Blue", votes: 23 }
  ],
  voters: [
    {
      deviceIdHash: "sha256_hash",
      ipHash: "sha256_hash",
      votedAt: ISODate("2026-02-16T...")
    }
  ],
  adminTokenHash: "sha256_hash",
  isClosed: false,
  expiresAt: ISODate("2026-02-17T..."),
  createdAt: ISODate("2026-02-16T..."),
  updatedAt: ISODate("2026-02-16T...")
}
```

### Key Design Decisions:
- **Embedded options**: Fast reads, atomic updates
- **Hashed identifiers**: Privacy protection (device IDs and IPs)
- **Rate limiting**: Handled by middleware, not stored in database
- **Indexes**: `createdAt`, `expiresAt` for performance
- **Virtuals**: `isActive` computed field

---

## 🔌 API Endpoints

### Polls
```
POST   /api/polls              Create new poll
GET    /api/polls/:id          Get poll data
GET    /api/polls/:id/stream   SSE real-time updates
POST   /api/polls/:id/close    Close poll (admin)
POST   /api/polls/:id/verify-admin  Verify admin token
```

### Voting
```
POST   /api/polls/:id/vote     Submit vote
```

### Example Requests

**Create Poll:**
```bash
curl -X POST http://localhost:5000/api/polls \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Favorite framework?",
    "options": ["React", "Vue", "Angular"],
    "expiresAt": "2026-12-31T23:59:59Z"
  }'
```

**Vote:**
```bash
curl -X POST http://localhost:5000/api/polls/<POLL_ID>/vote \
  -H "Content-Type: application/json" \
  -d '{
    "optionId": "<OPTION_ID>",
    "deviceId": "<UUID>"
  }'
```

**SSE Stream:**
```bash
curl -N http://localhost:5000/api/polls/<POLL_ID>/stream
```

---

## 🎯 Known Limitations

### Current Limitations

1. **Device Restriction Bypass**
   - **Issue**: Users can clear localStorage to vote again
   - **Mitigation**: Combined with IP limit (3 votes per IP)
   - **Future**: Browser fingerprinting, canvas fingerprinting

2. **IP-Based Rate Limiting**
   - **Current**: 3 votes per minute per IP (resets after window)
   - **Benefit**: Multiple users on shared networks can vote if spread over time
   - **Trade-off**: Determined bot can still vote 3 times per minute
   - **Future**: CAPTCHA or more sophisticated fingerprinting for persistent abusers

3. **No Bot Detection**
   - **Issue**: Automated bots can vote if they bypass device ID
   - **Mitigation**: Rate limiting helps
   - **Future**: CAPTCHA, reCAPTCHA, hCaptcha

4. **SSE Scaling**
   - **Issue**: In-memory connection store doesn't work across multiple server instances
   - **Impact**: Horizontal scaling requires additional work
   - **Solution**: Redis Pub/Sub (see Future Improvements)

5. **No Undo Vote**
   - **Issue**: Once voted, cannot change vote
   - **Design Choice**: Simplicity and fairness
   - **Future**: Allow vote changes within time window

6. **No Authentication**
   - **Design Choice**: Keep it simple and accessible
   - **Trade-off**: Anyone with link can vote
   - **Future**: Optional OAuth login

---

## 🔮 Future Improvements

### Short-term
- [ ] Poll results visualization (charts/graphs)
- [ ] Poll search and discovery page
- [ ] Poll categories/tags
- [ ] Vote change feature (within time limit)
- [ ] Export results to CSV/PDF
- [ ] Dark mode

### Medium-term
- [ ] CAPTCHA integration for voting
- [ ] Multiple choice polls (select multiple options)
- [ ] Anonymous vs named polls
- [ ] Poll templates
- [ ] Email notifications for poll creators
- [ ] QR code generation for polls

### Long-term (Scaling)
- [ ] **Redis Pub/Sub** for multi-instance SSE
  ```javascript
  // Pseudo-code
  redisClient.publish(`poll:${pollId}`, JSON.stringify(updatedPoll));
  redisClient.subscribe(`poll:${pollId}`);
  ```
- [ ] Database read replicas for scaling reads
- [ ] CDN for frontend assets
- [ ] Analytics dashboard for poll creators
- [ ] Advanced fraud detection (ML-based)
- [ ] OAuth authentication (Google, GitHub)
- [ ] Poll privacy settings

---

## 🌐 Deployment

### Backend (Render / Railway / Heroku)

**Environment Variables:**
```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/polls
PORT=5000
CLIENT_URL=https://your-frontend.vercel.app
NODE_ENV=production
```

**Build Command:**
```bash
npm install
```

**Start Command:**
```bash
npm start
```

### Frontend (Vercel / Netlify)

**Build Command:**
```bash
npm run build
```

**Output Directory:**
```
dist
```

**Environment Variables:**
- Update API base URL to point to deployed backend
- Or use proxy in `vite.config.js`

### MongoDB (MongoDB Atlas)

1. Create free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Whitelist IP addresses (or `0.0.0.0/0` for any IP)
3. Create database user
4. Get connection string
5. Update `MONGO_URI` in backend `.env`

---

## 🧪 Testing Locally

### Test Real-Time Updates

1. Open poll page in two different browsers (or incognito + normal)
2. Vote in one browser
3. Observe instant update in other browser (no refresh needed)

### Test Anti-Abuse

1. Vote in a poll
2. Try voting again → Should show "already voted" error
3. Clear localStorage and vote → Should increment IP count
4. Repeat 3 times → Should hit IP limit

### Test SSE Connection

Open browser DevTools → Network tab → Filter by "stream" → Should see open connection with status "pending" and messages flowing

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Built with ❤️ using modern web technologies

---

## 📚 Resources

- [Server-Sent Events - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [EventSource API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

---

## 🎓 Architecture Insights

### Horizontal Scaling Considerations

**Current Architecture (Single Instance):**
```
┌──────────┐     SSE      ┌────────────┐
│ Client A │────────────▶ │            │
└──────────┘              │   Server   │
┌──────────┐     SSE      │  Instance  │
│ Client B │────────────▶ │            │
└──────────┘              └────────────┘
```
✅ Works perfectly for single server

**Multi-Instance Problem:**
```
┌──────────┐     SSE      ┌────────────┐
│ Client A │────────────▶ │ Instance 1 │
└──────────┘              └────────────┘
                                 ✗ (no connection)
┌──────────┐     SSE      ┌────────────┐
│ Client B │────────────▶ │ Instance 2 │
└──────────┘              └────────────┘
```
❌ Clients on different instances don't see each other's votes

**Solution: Redis Pub/Sub:**
```
┌──────────┐     SSE      ┌────────────┐
│ Client A │────────────▶ │ Instance 1 │──┐
└──────────┘              └────────────┘  │
                                          ├──▶ Redis Pub/Sub
┌──────────┐     SSE      ┌────────────┐  │
│ Client B │────────────▶ │ Instance 2 │──┘
└──────────┘              └────────────┘
```
✅ All instances broadcast to Redis, all instances receive updates

---

## 💡 Key Takeaways

1. **SSE is Perfect for One-Way Real-Time**: When you only need server → client updates, SSE is simpler and more efficient than WebSocket

2. **Atomic Operations Matter**: Use MongoDB's `$inc` and `$push` for concurrent vote handling

3. **Defense in Depth**: Multiple anti-abuse layers (device + IP + rate limiting)

4. **User Experience First**: Real-time updates without page refreshes create engaging UX

5. **Scalability Trade-offs**: In-memory SSE is simple but requires Redis for multi-instance

6. **Privacy by Design**: Hash all identifiers (device IDs, IPs) before storage

---

**Happy Polling! 📊✨**
