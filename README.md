# SmartBuy AI - Multi-Tenant RAG Shopping Research Agent

SmartBuy AI is a high-performance, token-efficient shopping research assistant that aggregates product deals concurrently across major Indian e-commerce platforms (Amazon, Flipkart, Meesho, Myntra) using a ReAct-style AI agent architecture.

The project features a sleek, glassmorphic dark-mode web interface, parallelized multi-store product search, robust auto-spelling correction, and structured deal recommendations.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Vanilla CSS (highly tailored dark-mode, neon highlights, and glassmorphic micro-animations)
- **Icons**: Lucide React
- **Markdown Renderer**: Marked (handles AI verdicts and comparisons)

### Backend
- **Server**: FastAPI (Python 3.10+)
- **Agent Framework**: LangGraph (manages node execution flow, ReAct cycles, and memory state)
- **LLM Client**: LangChain Groq (`llama-3.3-70b-versatile` / Custom provider configurations)
- **Web Search Engine**: Tavily Search API (used with parallel multithreading)

---

## 📐 System Architecture & Flow

The system employs a coordinated LangGraph workflow executing nodes sequentially to gather search data, clean details, extract structure, and produce buying advice.

```mermaid
graph TD
    %% Layer 1: Client & API Gateway
    subgraph L1 [1. Client & API Gateway]
        UI[React Web UI] -->|1. Post Query /api/research| API[FastAPI Endpoint]
    end
    style L1 fill:#1e293b,stroke:#334155,stroke-width:2px,color:#fff;

    %% Layer 2: Agent Coordinator
    subgraph L2 [2. ReAct Agent Coordinator]
        API -->|2. Initial State| ReAct[run_react_agent_node]
        ReAct <-->|Query Resolution & Typo Correction| LLM[Groq LLM: llama-3.3-70b-versatile]
    end
    style L2 fill:#0f172a,stroke:#1e293b,stroke-width:2px,color:#fff;

    %% Layer 3: Parallel Search Engine
    subgraph L3 [3. Parallel Retrieval Workers]
        ReAct -->|3. Concurrent Search| ParallelSearch[search_ecommerce_stores]
        ParallelSearch -->|Thread 1| Amz[site:amazon.in]
        ParallelSearch -->|Thread 2| Fkp[site:flipkart.com]
        ParallelSearch -->|Thread 3| Msh[site:meesho.com]
        ParallelSearch -->|Thread 4| Myn[site:myntra.com]
    end
    style L3 fill:#1e293b,stroke:#334155,stroke-width:2px,color:#fff;

    %% Layer 4: Structured Data Extraction
    subgraph L4 [4. Deal Extraction & Validation]
        Amz & Fkp & Msh & Myn -->|4. Raw Snippets + Image URLs| Merge[Results Merger]
        Merge -->|Search Payload| Extract[extract_deals_node]
        Extract <-->|Structured DealList Extraction| StructLLM[Structured output LLM]
    end
    style L4 fill:#0f172a,stroke:#1e293b,stroke-width:2px,color:#fff;

    %% Layer 5: Recommendation Engine
    subgraph L5 [5. AI Advisor & Recommender]
        StructLLM -->|List of Pydantic ProductDetails| Recommend[recommend_deal_node]
        Recommend <-->|Compare Deals & Verdict| AdvLLM[Recommender LLM]
    end
    style L5 fill:#1e293b,stroke:#334155,stroke-width:2px,color:#fff;

    %% Layer 6: UI Presentation
    subgraph L6 [6. Presentation Dashboard]
        AdvLLM -->|5. Formatted JSON Payload| UI2[React Web UI]
        UI2 -->|deals.length >= 5| Carousel[Horizontal scrollable slider]
        UI2 -->|deals.length < 5| Grid[Responsive deal grid]
        Carousel & Grid -->|Display| Verdict[AI Verdict & Advice Table]
    end
    style L6 fill:#0f172a,stroke:#1e293b,stroke-width:2px,color:#fff;
```

### Flow Execution Breakdown
1. **Query Normalization**: The user inputs a product (e.g. `"hey i am currently finding the iPhone 16 Pro 256GB India"`).
2. **ReAct Node**: The agent parses the prompt, strips conversational clutter, resolves typos or brand ambiguities using `OR` logic (e.g. `boalt` -> `boAt OR Boult`), and calls `search_ecommerce_stores`.
3. **Parallel Search Engine**: Spawns 4 concurrent worker threads to query Tavily API with `include_images=True`. It gathers results, matches store product images, and returns a lightweight token-efficient summary.
4. **Structured Deal Extraction**: Parses the tool message history and maps listings into Pydantic models. If price text is missing in the search snippet, the model sets it to `"Check Website"` instead of discarding the listing, preventing error states.
5. **AI Recommendation**: Compiles a markdown comparison table displaying the cheapest options per store and generates buying advice.
6. **Adaptive UI Rendering**: The frontend displays the options in a responsive grid or dynamically renders a horizontal **carousel slider** if 5 or more deals are found.

---

## 📂 Project Directory Structure

```text
multi-tenant-rag/
├── backend/
│   ├── agent/
│   │   ├── node.py          # StateGraph node implementations (ReAct, Extraction, Recommendation)
│   │   ├── prompt.py        # Optimized prompt templates
│   │   ├── schema.py        # Pydantic models (ProductDetail, DealList)
│   │   ├── state.py         # LangGraph state variables
│   │   ├── tools.py         # Parallelized multi-store search tool
│   │   └── workflow.py      # LangGraph routing and graph compilation
│   ├── endpoint/
│   │   └── api.py           # FastAPI REST endpoints
│   ├── main.py              # Application entry point & server config
│   └── .env                 # API keys & model settings
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # React main component (Grid/Slider conditional views)
│   │   ├── index.css        # Visual styles (Glassmorphism layout, animation keyframes)
│   │   └── main.jsx         # Client mount
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## ⚡ Setup & Installation

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory:
   ```env
   GROQ_API_KEY=your_groq_api_key
   TAVILY_API_KEY=your_tavily_api_key
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
5. Run the server:
   ```bash
   python main.py
   ```
   The API will be available at `http://127.0.0.1:8000`.

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.
