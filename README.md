# 📊 Real-Time Poll Rooms

A full-stack web application for creating and managing real-time polls with live vote updates using Server-Sent Events (SSE).

**🌐 Live Demo**: [\[link\]  ](https://polling-system-byme.netlify.app/)

**Images**
some screenshots
<img width="997" height="693" alt="image" src="https://github.com/user-attachments/assets/97fdf937-70a7-46ba-a17d-2721e879db52" />
<img width="982" height="834" alt="image" src="https://github.com/user-attachments/assets/f0090d03-a524-40e6-b135-421fc4fbf833" />
<img width="1060" height="703" alt="image" src="https://github.com/user-attachments/assets/52fe1442-e7cb-4c3c-902d-ec77257eaab3" />



---


### 1. Real-Time Implementation Choice

Options Considered:

- WebSocket: Full-duplex communication (bidirectional), requires additional libraries and connection state management.

- Long Polling: Client repeatedly sends HTTP requests to check for updates, increasing server load and latency.

- Server-Sent Events (SSE): Unidirectional communication over HTTP where the server pushes updates to connected clients.

### Why We Chose SSE

**Perfect for Our Use Case**
- Polls only need server → client updates (live vote counts)
- No need for clients to send continuous data back

**Simple to Implement**
- Built into browsers (EventSource API)
- No extra libraries needed
- Less code to maintain

**Reliable**
- Auto-reconnects if connection drops
- No manual refresh needed

**Works with Existing Tools**
- Uses regular HTTP
- Works with reverse proxies and load balancers
- Easy to deploy

**Can Scale Later**
- Single server works great for most cases
- Can add Redis Pub/Sub if we need multiple servers

**Why Not WebSocket?**
- Too complex for one-way updates
- We don't need bidirectional communication

**Why Not Long Polling?**
- Wastes server resources with repeated requests
- Slower than SSE
- More latency
### 2. Tech Stack

**Backend:**
- Node.js + Express.js (API server)
- MongoDB + Mongoose (database)
- Server-Sent Events (real-time updates)
- express-rate-limit (prevent abuse)

**Frontend:**
- React 18 + Vite (fast development)
- Tailwind CSS (styling)
- Axios (API calls)
- React Router (navigation)

**Deployment:**
- Backend: Azure Web App (deployed via local git)
- Frontend: Netlify (deployed from GitHub)
- Database: MongoDB Atlas (cloud database)

### 3. Anti-Abuse Mechanisms

**Method 1: Device-Based Restriction**
- Each device gets a unique ID stored in browser
- ID is hashed (SHA-256) before saving to database
- One vote per device per poll

**Limitation:** Users can clear browser data and vote again

**Method 2: IP-Based Rate Limiting**
- Maximum 3 votes per minute from same IP address
- Counter resets after 60 seconds
- Uses express-rate-limit middleware

**Limitation:** Multiple people on same WiFi (college, office) share same IP

**Why Both Together:**
- Device check stops casual repeat voting
- IP limit stops rapid bot attacks
- Together they make abuse harder (users need to clear data AND wait)
- Each layer adds resistance, making it not worth the effort for most people

**Why No Authentication:**
- Polls should be quick and easy to use
- Requiring login adds friction
- People won't vote if they need to create accounts
- Our goal: make voting as simple as sharing a link

### 4. Edge Cases Handled

| Edge Case | How We Handle It |
|-----------|------------------|
| **User votes twice** | Check device ID, show "already voted" message |
| **Bot spam attacks** | Rate limiter blocks more than 3 votes per minute per IP |
| **Poll expires while voting** | Auto-close poll, reject vote with clear message |
| **Admin closes poll** | Check `isClosed` flag before accepting votes |
| **Invalid poll ID** | Return 404 error with helpful message |
| **Network disconnects** | SSE automatically reconnects, no data loss |
| **Two people vote at same time** | MongoDB atomic operations prevent race conditions |
| **Malicious admin tokens** | Hash and compare tokens, never store plain text |
| **Missing form fields** | Validate on both frontend and backend |
| **Very long questions/options** | Set character limits (500 for questions, 200 for options) |

### 5. Known Limitations

1. **Device tracking can be bypassed** by clearing browser storage or opening multiple tabs in incogination mode
   - But IP rate limit still applies
   - Most users won't bother

2. **Shared networks** (colleges, offices) hit IP limit together
   - But they can vote if they spread it over time (3 per minute)

3. **Horizontal scaling** needs Redis for SSE across multiple servers
   - Works perfectly for single server
   - Easy to add Redis later if needed

4. **No vote changes** after submitting
   - Keeps polls simple and fair
   - Could be added as future feature

### 6. Why This Solution Works

✅ **Simple**: No complex setup, just share a link  
✅ **Fast**: Real-time updates appear instantly  
✅ **Secure**: Multiple layers of protection against abuse  
✅ **Scalable**: SSE with Redis can handle thousands of users  
✅ **Reliable**: Automatic reconnection, no manual refresh needed  
✅ **Production Ready**: Deployed and working right now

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
touch .env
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

**That's all for now 📊✨**
