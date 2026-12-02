# 🌊 VisualWave

**An interactive 3D algorithm visualization platform** that transforms abstract DSA, LeetCode, and Machine Learning concepts into immersive, cinematic animations powered by LLMs.

![Tech Stack](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Three.js-blue)
![Tech Stack](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Groq-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

| Feature | Route | Description |
|---|---|---|
| **LeetCode Visualizer** | `/leetcode-visualiser` | 3,000+ problems with LLM-generated 3D animations |
| **DSA Playground** | `/dsa-visualiser` | Interactive data structures & algorithm demos |
| **ML Visualizer** | `/ml-visualiser` | 10+ ML algorithms with custom dataset support |
| **Programming Studio** | `/programming` | In-browser Python & C code editor with live execution |
| **AI Concept Guides** | Embedded in Studio | Gemini-powered guided lessons for each topic |

---

## 🛠️ Tech Stack

### Frontend
| Library | Purpose |
|---|---|
| React 18 | UI framework |
| Vite | Build tool & dev server |
| Three.js | 3D rendering engine |
| GSAP | Timeline animations |
| TailwindCSS | Styling |
| React Router v7 | Client-side routing |
| Framer Motion | UI micro-animations |
| Monaco Editor | In-browser code editor |
| Pyodide 0.28.3 | Python runtime (WASM) |
| PicoC Web 1.1.0 | C runtime (WASM) |

### Backend
| Library | Purpose |
|---|---|
| FastAPI | REST API framework |
| Groq API | LLM for visualization generation |
| Gemini API | AI concept guide generation |
| Pandas / NumPy | Data processing |
| scikit-learn | ML utilities |
| SQLAlchemy + PostgreSQL | Database (auth & history) |
| Pydantic v2 | Request/response validation |

---

## 📁 Project Structure

```
visualisation/
└── visualwave2/
    ├── backend/
    │   ├── main.py                  # FastAPI app & all endpoints
    │   ├── animation_engine.py      # LLM prompt builder & viz API docs
    │   ├── intent_generator.py      # AI concept guide generation
    │   ├── input_validator.py       # Input validation logic
    │   ├── input_resolver.py        # Test case generation & resolution
    │   ├── input_generator.py       # Auto-generate valid inputs
    │   ├── two_pass_generator.py    # Two-pass visualization pipeline
    │   ├── trace_validator.py       # Animation trace validation
    │   ├── code_executor.py         # Sandboxed code execution
    │   ├── guide_response.py        # Guide response formatter
    │   ├── input_models.py          # Pydantic models
    │   ├── database.py              # DB connection & models
    │   ├── leetcode_data.json       # 3,000+ LeetCode problems (~20MB)
    │   ├── requirements.txt         # Python dependencies
    │   ├── Dockerfile
    │   └── auth/                    # JWT auth (routes, models, utils)
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── App.jsx              # Root app & routing
    │   │   ├── pages/               # Route-level page components
    │   │   │   ├── Home.jsx
    │   │   │   ├── LeetCodeVisualiser.jsx
    │   │   │   ├── DSAVisualiser.jsx
    │   │   │   ├── MLVisualiser.jsx
    │   │   │   └── About.jsx
    │   │   ├── engine/              # Three.js + GSAP animation engine
    │   │   │   ├── gsap_engine.js   # Core animation orchestrator
    │   │   │   ├── scenesetup.js    # Three.js scene initialization
    │   │   │   ├── geometry.js      # 3D shape generators
    │   │   │   ├── materials.js     # Shader materials & effects
    │   │   │   ├── particles.js     # Particle system effects
    │   │   │   ├── morphing.js      # Shape morphing animations
    │   │   │   ├── background.js    # Animated background
    │   │   │   └── api/             # 29 visualization API modules
    │   │   ├── lab/                 # Programming Studio (Python/C)
    │   │   ├── components/          # Reusable UI components
    │   │   ├── data/                # Topics, curriculum data
    │   │   ├── services/            # API service layer
    │   │   └── utils/               # Helper utilities
    │   ├── public/
    │   │   └── lab-runtime/
    │   │       ├── pyodide-0.28.3/  # Python WASM runtime
    │   │       └── picoc-web-1.1.0/ # C WASM runtime
    │   ├── index.html
    │   ├── package.json
    │   ├── vite.config.js
    │   ├── tailwind.config.js
    │   └── Dockerfile
    │
    ├── docker-compose.yml           # Full-stack Docker setup
    ├── .env                         # Environment variables (see below)
    └── .env.docker                  # Docker-specific env template
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js 22.12+
- Python 3.10+
- A [Groq API key](https://console.groq.com) (free tier available)
- Optional: A [Gemini API key](https://aistudio.google.com) for AI concept guides

---

### 1. Clone the Repository

```bash
git clone https://github.com/siddugarlapati/visualisation.git
cd visualisation/visualwave2
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate       # macOS / Linux
# venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp ../.env .env
```

Edit `backend/.env` and fill in your keys:

```env
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here        # optional
SECRET_KEY=any_random_string_for_jwt
DATABASE_URL=postgresql://user:password@host:port/db   # optional, needed for auth
```

Start the API server:

```bash
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Open `http://localhost:8000/docs` for the interactive Swagger UI.

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:8000" > .env
```

Start the dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🐳 Docker Deployment (Recommended)

The easiest way to run the full stack. Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

### 1. Set environment variables

Edit `visualwave2/.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here    # optional
SECRET_KEY=your_random_secret_key
DATABASE_URL=postgresql://user:password@host:port/db
```

### 2. Build and start

```bash
cd visualwave2

# Validate config
docker compose config --quiet

# Start all services
docker compose up --build -d

# Check status
docker compose ps
```

Open `http://localhost` in your browser.

Nginx serves the frontend, static WASM runtimes, and SPA deep links, and proxies `/api/` to the FastAPI container. No separate ports to manage.

### Useful Docker commands

```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop all services
docker compose down

# Rebuild after code changes
docker compose up --build -d
```

---

## 🌐 Production Deployment

### Frontend (Vercel / Netlify)

1. Set the project root to `visualwave2/frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Node version: 22.12+
5. Set environment variable: `VITE_API_URL=https://your-backend-url.com`

> The frontend works as a static site. The in-browser Python and C runtimes (Pyodide / PicoC) run entirely in the browser and need no backend.

### Backend (Render / Railway / Fly.io)

1. Use `visualwave2/backend` as the Docker build context
2. Set environment variables:
   - `GROQ_API_KEY`
   - `GEMINI_API_KEY` (optional)
   - `SECRET_KEY`
   - `DATABASE_URL`
   - `ALLOWED_ORIGINS=https://your-frontend-domain.com`
3. Expose port `8000`

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/problems` | List all 3,000+ LeetCode problems |
| `POST` | `/generate` | Generate 3D visualization for a LeetCode problem |
| `POST` | `/ml-generate` | Generate ML algorithm visualization |
| `POST` | `/upload-dataset` | Upload CSV/JSON for custom ML visualization |
| `GET` | `/docs` | Interactive Swagger UI |

### Example: Generate LeetCode Visualization

```json
POST /generate
{
  "problem_id": 1,
  "custom_input": "[2, 7, 11, 15]"
}
```

### Example: Generate ML Visualization

```json
POST /ml-generate
{
  "algorithm": "kmeans",
  "params": { "k": 3 }
}
```

---

## 📊 Supported Algorithms

### DSA Playground
- **Data Structures**: Array, Stack, Queue, Linked List, Tree, BST, Heap, HashMap, Graph
- **Algorithms**: Quick Sort, Merge Sort, Binary Search, Tower of Hanoi, Dijkstra's

### ML Visualizer

| Category | Algorithms |
|---|---|
| Regression | Linear Regression, Logistic Regression |
| Clustering | K-Means, GMM, DBSCAN, Hierarchical Clustering |
| Classification | KNN, Naive Bayes, Decision Trees, Random Forest |

### Programming Studio
- **Python** — runs via Pyodide (WASM, fully in-browser)
- **C** — runs via PicoC Web (WASM, fully in-browser)
- Topics: Pointers, Memory, Arrays, Functions, OOP, and more

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes (for viz) | Groq API key for LeetCode / ML visualizations |
| `GEMINI_API_KEY` | No | Gemini API key for AI concept guides |
| `SECRET_KEY` | Yes (for auth) | Random string used to sign JWT tokens |
| `DATABASE_URL` | Yes (for auth) | PostgreSQL connection string |
| `ALLOWED_ORIGINS` | Production | Comma-separated list of allowed CORS origins |
| `VITE_API_URL` | Frontend | Backend API base URL (no trailing slash) |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
