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
    """Queries the vault with two distinct intelligence modes: STRICT and DEEP."""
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
    if mode == "deep":
        prompt = f"""You are a Knowledge Expert. Use the following context as your primary source, but explain the topic thoroughly using your internal general knowledge as well. 

INSTRUCTIONS:
- Start with a "DEEP INSIGHT" header (no symbols).
- Use indentation for hierarchy (no extra asterisks).
- Use single dashes (-) for lists.
- DOUBLE SPACE between every point (gaps) to make it easier to read.
- Provide a concise summary followed by the detailed points.
- Keep the language professional.

Context:
{ctx}

Question: {q}

Answer:"""
    elif mode == "strict": # Strict mode
        prompt = f"""You are a precise Retrieval Assistant. Use ONLY the following pieces of retrieved context to answer the question. 
If the information is not in the context, say exactly "I do not have enough information in the vault to answer this."

INSTRUCTIONS:
- Be concise and left-aligned.
- Use single dashes (-) for lists.

Context:
{ctx}

Question: {q}

Answer:"""
    else: # Default or dynamic fallback
        prompt = f"Answer the question based on the following context: {ctx}\n\nQuestion: {q}\n\nAnswer:"

    res = llm.invoke(prompt)
    answer = res.content

    # Clean characters as requested (strip non-standard symbols and extra asterisks)
    def clean_text(text):
        import re
        # Remove truly "special" or messy characters
        cleaned = re.sub(r'[^\w\s\.\,\!\?\:\;\-\(\)\[\]\@\n]', '', text)
        # Remove any remaining asterisks
        cleaned = cleaned.replace('*', '')
        return cleaned.strip()

    return {
        "answer": clean_text(answer),
        "sources": list(set([d.metadata.get("source", "Unknown") for d in docs]))
    }

def get_categories():
    """Extracts unique categories from the directory structure and vector store."""
    categories = {"General"}
    if os.path.exists("uploads"):
        for d in os.listdir("uploads"):
            if os.path.isdir(os.path.join("uploads", d)):
                categories.add(d)
    
    if os.path.exists(VECTOR_DB_PATH):
        try:
            db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
            metadatas = db.docstore._dict.values()
            for m in metadatas:
                cat = m.metadata.get("category")
                if cat:
                    categories.add(cat)
        except:
            pass
    return sorted(list(categories))

def list_vault_files():
    """Lists all files currently in the vault organized by category."""
    files = []
    if not os.path.exists("uploads"):
        return files
        
    for category in os.listdir("uploads"):
        cat_path = os.path.join("uploads", category)
        if os.path.isdir(cat_path):
            for filename in os.listdir(cat_path):
                file_path = os.path.join(cat_path, filename)
                if os.path.isfile(file_path):
                    files.append({
                        "name": filename,
                        "category": category,
                        "path": file_path,
                        "size": os.path.getsize(file_path)
                    })
    return files

def delete_from_vault(file_path: str):
    """Deletes a file from disk and its chunks from the vector store."""
    if not os.path.exists(file_path):
        return False
        
    # 1. Delete from FAISS
    if os.path.exists(VECTOR_DB_PATH):
        db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
        
        # Find document IDs associated with this file_path
        # LangChain FAISS uses the keys in docstore._dict as IDs
        ids_to_delete = []
        for doc_id, doc in db.docstore._dict.items():
            # Check if source or manual file_path matches
            if doc.metadata.get("source") == file_path or doc.metadata.get("path") == file_path:
                ids_to_delete.append(doc_id)
        
        if ids_to_delete:
            db.delete(ids_to_delete)
            db.save_local(VECTOR_DB_PATH)
            
    # 2. Delete from Disk
    try:
        os.remove(file_path)
        return True
    except Exception as e:
        print(f"Error deleting file: {e}")
        return False

def delete_category_from_vault(category: str):
    """Deletes an entire category folder and its chunks from the vector store."""
    cat_dir = os.path.join("uploads", category)
    if not os.path.exists(cat_dir):
        return False

    # 1. Delete from FAISS
    if os.path.exists(VECTOR_DB_PATH):
        db = FAISS.load_local(VECTOR_DB_PATH, embeddings, allow_dangerous_deserialization=True)
        ids_to_delete = []
        for doc_id, doc in db.docstore._dict.items():
            if doc.metadata.get("category") == category:
                ids_to_delete.append(doc_id)
        
        if ids_to_delete:
            db.delete(ids_to_delete)
            db.save_local(VECTOR_DB_PATH)

    # 2. Delete from Disk
    try:
        import shutil
        shutil.rmtree(cat_dir)
        return True
    except Exception as e:
        print(f"Error deleting category: {e}")
        return False
