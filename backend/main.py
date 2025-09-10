import os
import tempfile
import json
from typing import List, Dict, Any
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate
from langchain.memory import ConversationBufferMemory
from langchain.schema import HumanMessage, AIMessage

# ======================
# 🔑 Load env variables
# ======================
load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
HF_TOKEN = os.getenv("HF_TOKEN")

if HF_TOKEN:
    os.environ['HF_TOKEN'] = HF_TOKEN

# ======================
# ⚡ FastAPI Setup
# ======================
app = FastAPI(title="Personal Learning Assistant API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories
os.makedirs("indexes", exist_ok=True)
os.makedirs("sessions", exist_ok=True)

# ======================
# 🧠 Models & Config
# ======================
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"}
)
llm = ChatGroq(groq_api_key=GROQ_API_KEY, model_name="llama-3.1-8b-instant")

# Enhanced prompt template matching Streamlit version
prompt = ChatPromptTemplate.from_template("""
You are a helpful assistant that answers strictly based on the provided context.
Respond in **{language}** with clear, detailed, and structured explanations.
Do not mention sources or context explicitly.

<context>
{context}
</context>

Conversation so far:
{chat_history}

Question: {input}
""")

# ======================
# 📊 Session Management
# ======================
sessions_memory = {}  # In-memory storage for conversation history

def get_session_memory(session_id: str) -> ConversationBufferMemory:
    """Get or create conversation memory for a session"""
    if session_id not in sessions_memory:
        sessions_memory[session_id] = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True
        )
    return sessions_memory[session_id]

def save_session_data(session_id: str, data: Dict[str, Any]):
    """Save session data to file"""
    session_file = os.path.join("sessions", f"{session_id}.json")
    with open(session_file, 'w') as f:
        json.dump(data, f)

def load_session_data(session_id: str) -> Dict[str, Any]:
    """Load session data from file"""
    session_file = os.path.join("sessions", f"{session_id}.json")
    if os.path.exists(session_file):
        with open(session_file, 'r') as f:
            return json.load(f)
    return {}

# ======================
# 📥 Enhanced Upload Endpoint
# ======================
class UploadResponse(BaseModel):
    ok: bool
    message: str
    session_id: str
    files_processed: int

@app.post("/upload", response_model=UploadResponse)
async def upload_pdfs(files: List[UploadFile] = File(...), session_id: str = Form(...)):
    try:
        if not files:
            raise HTTPException(status_code=400, detail="No files provided")

        docs = []
        processed_files = []

        for f in files:
            if not f.filename.endswith('.pdf'):
                continue

            with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
                content = await f.read()
                tmp.write(content)
                tmp_path = tmp.name

            loader = PyPDFLoader(tmp_path)
            file_docs = loader.load()
            docs.extend(file_docs)
            processed_files.append(f.filename)

            # Clean up temp file
            os.unlink(tmp_path)

        if not docs:
            raise HTTPException(status_code=400, detail="No valid PDF files found")

        # Create embeddings with same parameters as Streamlit version
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        final_docs = splitter.split_documents(docs)

        vectors = FAISS.from_documents(final_docs, embeddings)
        save_path = os.path.join("indexes", session_id)
        vectors.save_local(save_path)

        # Initialize session memory
        get_session_memory(session_id)

        # Save session metadata
        session_data = {
            "files": processed_files,
            "created_at": str(os.path.getctime(save_path)),
            "chunk_count": len(final_docs)
        }
        save_session_data(session_id, session_data)

        return UploadResponse(
            ok=True,
            message=f"✅ {len(processed_files)} PDFs processed and embeddings created!",
            session_id=session_id,
            files_processed=len(processed_files)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing files: {str(e)}")

# ======================
# 📤 Enhanced Chat Endpoint
# ======================
class ChatRequest(BaseModel):
    session_id: str
    input: str
    language: str = "English"

class ChatResponse(BaseModel):
    ok: bool
    answer: str
    session_id: str
    language: str

@app.post("/chat", response_model=ChatResponse)
async def chat_with_docs(req: ChatRequest):
    try:
        save_path = os.path.join("indexes", req.session_id)
        if not os.path.exists(save_path):
            raise HTTPException(
                status_code=404,
                detail="⚠️ No documents found. Please upload PDFs first."
            )

        # Load vectors
        vectors = FAISS.load_local(save_path, embeddings, allow_dangerous_deserialization=True)
        retriever = vectors.as_retriever()

        # Get conversation memory
        memory = get_session_memory(req.session_id)
        chat_history = memory.load_memory_variables({})["chat_history"]

        # Create RAG chain
        document_chain = create_stuff_documents_chain(llm, prompt)
        retrieval_chain = create_retrieval_chain(retriever, document_chain)

        # Process query
        response = retrieval_chain.invoke({
            "input": req.input,
            "chat_history": chat_history,
            "language": req.language,
        })

        answer = response["answer"]

        # Save to conversation memory
        memory.chat_memory.add_user_message(req.input)
        memory.chat_memory.add_ai_message(answer)

        return ChatResponse(
            ok=True,
            answer=answer,
            session_id=req.session_id,
            language=req.language
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")

# ======================
# 📋 Additional Endpoints
# ======================
@app.get("/session/{session_id}")
async def get_session_info(session_id: str):
    """Get session information"""
    save_path = os.path.join("indexes", session_id)
    if not os.path.exists(save_path):
        raise HTTPException(status_code=404, detail="Session not found")

    session_data = load_session_data(session_id)
    memory = get_session_memory(session_id)
    chat_history = memory.load_memory_variables({})["chat_history"]

    return {
        "session_id": session_id,
        "exists": True,
        "metadata": session_data,
        "message_count": len(chat_history)
    }

@app.get("/session/{session_id}/history")
async def get_chat_history(session_id: str):
    """Get chat history for a session"""
    if session_id not in sessions_memory:
        return {"history": []}

    memory = get_session_memory(session_id)
    chat_history = memory.load_memory_variables({})["chat_history"]

    # Convert to simple format
    history = []
    for msg in chat_history:
        if isinstance(msg, HumanMessage):
            history.append({"role": "user", "content": msg.content})
        elif isinstance(msg, AIMessage):
            history.append({"role": "assistant", "content": msg.content})

    return {"history": history}

@app.delete("/session/{session_id}")
async def delete_session(session_id: str):
    """Delete a session and its data"""
    # Remove from memory
    if session_id in sessions_memory:
        del sessions_memory[session_id]

    # Remove vector store
    save_path = os.path.join("indexes", session_id)
    if os.path.exists(save_path):
        import shutil
        shutil.rmtree(save_path)

    # Remove session file
    session_file = os.path.join("sessions", f"{session_id}.json")
    if os.path.exists(session_file):
        os.remove(session_file)

    return {"ok": True, "message": f"Session {session_id} deleted successfully"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "groq_api_configured": bool(GROQ_API_KEY),
        "hf_token_configured": bool(HF_TOKEN)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
