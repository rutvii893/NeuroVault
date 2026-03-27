# NeuroVault: AI-Powered Knowledge Intelligence

NeuroVault is a high-end, minimalist "Second Brain" application designed for professional knowledge management. It enables users to securely index local documents and query them using state-of-the-art Retrieval-Augmented Generation (RAG).

## Core Architecture
- **Backend**: FastAPI with a local RAG engine using `langchain-huggingface` (all-MiniLM-L6-v2) for zero-cost, offline document indexing.
- **Frontend**: React + Vite with a static, emoji-free, professional minimalist design system.
- **Vector Base**: FAISS (Facebook AI Similarity Search) for high-speed metadata-filtered retrieval.
- **Intelligence**: Integrated with OpenRouter/OpenAI for both precise and generative response modes.

## Key Features
- **Neural Modes**: Toggle between **Strict Sync** (precise context retrieval) and **Deep Insight** (generative elaboration with structured formatting).
- **Knowledge Directory**: Organize documents into custom folders with restricted, metadata-filtered queries.
- **Zero-Emoji UI**: An ultra-clean, static professional interface designed for a distraction-free experience.
- **Neuro-Spacing**: Responses are automatically formatted with visual gaps and bullet points for maximum readability.
- **Safe Deployment**: Pre-configured with `.gitignore` and `.env.example` to prevent API key exposure.

## Getting Started

### 1. Requirements
- **Python 3.13+**
- **Node.js 18+**

### 2. Environment Configuration
Navigate to `backend/`, copy `.env.example` to `.env`, and insert your API key:
```env
OPENROUTER_API_KEY=your_key_here
```

### 3. Launch the System
- **Backend**: Run `start-backend.bat` (Starts on Port 8001).
- **Frontend**: Run `start-frontend.bat` (Starts React dev server).

## Technical Implementation
The system utilizes a manual RAG loop to ensure high precision in "Strict" mode. Document chunks are tagged with category metadata during the indexing phase, allowing the FAISS vector store to perform scoped searches across specific directories.
