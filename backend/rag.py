import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import ChatOpenAI
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

# Force reload of environment variables
load_dotenv(override=True)

# Configuration
VECTOR_DB_PATH = "vector_db/faiss_index"
OR_KEY = os.getenv("OPENROUTER_API_KEY")
OA_KEY = os.getenv("OPENAI_API_KEY")

def sanitize(k):
    if not k: return ""
    v = str(k).strip()
    if any(x in v.lower() for x in ["dummy", "your_", "placeholder"]) or len(v) < 15:
        return ""
    return v

# Final selection for LLM
final_key = sanitize(OA_KEY) or sanitize(OR_KEY)
is_or = bool(sanitize(OR_KEY) and not sanitize(OA_KEY))
base_url = "https://openrouter.ai/api/v1" if is_or else "https://api.openai.com/v1"

# Initialize LLM
if final_key:
    llm = ChatOpenAI(
        model="openai/gpt-3.5-turbo" if is_or else "gpt-3.5-turbo",
        api_key=final_key,
        base_url=base_url
    )
else:
    llm = None

# Initialize FREE Local Embeddings
print("--- [NeuroVault] Loading Local Embedding Model ---")
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

def process_file(file_path: str, category: str = "General"):
    """Processes a file and tags it with a category folder."""
    loader = PyPDFLoader(file_path) if file_path.endswith(".pdf") else TextLoader(file_path)
    docs = loader.load()
    
    # Add category to metadata
    for doc in docs:
        doc.metadata["category"] = category
        
    chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100).split_documents(docs)
    
    # Ensure chunks keep the category metadata
    for chunk in chunks:
        chunk.metadata["category"] = category
    
    if os.path.exists(VECTOR_DB_PATH):
        db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
        db.add_documents(chunks)
    else:
        db = FAISS.from_documents(chunks, embeddings)
    
    db.save_local(VECTOR_DB_PATH)
    return len(chunks)

def query_rag(q: str, category: str = None, mode: str = "strict"):
    """Queries the vault with two distinct intelligence modes."""
    if not os.path.exists(VECTOR_DB_PATH):
        return {"answer": "Vault is empty.", "sources": []}
    if not llm:
        return {"answer": "AI not configured.", "sources": []}

    db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
    
    # Metadata Filtering
    search_kwargs = {}
    if category and category != "All":
        search_kwargs["filter"] = {"category": category}

    docs = db.similarity_search(q, k=4, **search_kwargs)
    
    if not docs:
        return {"answer": f"No information found in the '{category}' folder.", "sources": []}
        
    ctx = "\n\n".join([d.page_content for d in docs])

    # Mode-based Prompt Engineering
    if mode == "elaborate":
        prompt = f"""You are a Knowledge Expert. Use the following context as your primary source, but explain the topic thoroughly using your internal general knowledge as well. 

INSTRUCTIONS:
- Use bullet points for clear, structured information.
- DOUBLE SPACE between every point (gaps) to make it easier to read.
- Provide a concise summary followed by the detailed points.
- Keep the language professional.

Context:
{ctx}

Question: {q}

Answer:"""
    else: # Strict mode
        prompt = f"""You are a precise Retrieval Assistant. Use ONLY the following pieces of retrieved context to answer the question. 
If the information is not in the context, say exactly "I do not have enough information in the vault to answer this."

INSTRUCTIONS:
- Be concise.
- If there are multiple points, use bullet points with gaps between them.

Context:
{ctx}

Question: {q}

Answer:"""

    res = llm.invoke(prompt)
    
    return {
        "answer": res.content,
        "sources": list(set([d.metadata.get("source", "Unknown") for d in docs]))
    }

def get_categories():
    """Extracts unique categories from the vector store."""
    if not os.path.exists(VECTOR_DB_PATH):
        return ["General"]
    db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
    try:
        metadatas = db.docstore._dict.values()
        cats = set([m.metadata.get("category", "General") for m in metadatas])
        return sorted(list(cats))
    except:
        return ["General"]
