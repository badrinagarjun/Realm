from typing import List
from langchain_core.documents import Document as LangChainDocument
from vector_store import VectorStore
from llm_client import LLMClient
from prompts import RAG_ANSWER_PROMPT, SUMMARIZATION_PROMPT, QUIZ_GENERATION_PROMPT
from config import TOP_K_RESULTS
from external_sources import search_wikipedia, get_wikipedia_content

class RAGPipeline:
    def __init__(self):
        self.vector_store = VectorStore()
        self.llm_client = LLMClient()
    
    def answer_question(self, question: str, language: str = "English", selected_files: List[str] = None, response_mode: str = "detailed") -> dict:
        # Process basic salutations directly without querying documents
        greetings = ['hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening', 'howdy', 'sup', 'yo']
        question_lower = question.lower().strip()
        
        # Detect whether input is merely a casual greeting, limited to three words
        if question_lower in greetings or (len(question.split()) <= 3 and any(question_lower.startswith(g) for g in greetings)):
            return {
                "answer": "Hello! 👋 I'm your study assistant. I can help you with:\n\n- **Answering questions** about your uploaded documents\n- **Generating summaries** of your materials\n- **Creating quizzes** to test your knowledge\n\nAsk me anything about your documents!",
                "sources": []
            }
        
        # Identify quiz generation requests through keyword matching
        quiz_keywords = ['quiz', 'test', 'questions', 'mcq', 'multiple choice', 'practice questions', 'test me']
        if any(keyword in question_lower for keyword in quiz_keywords):
            print(f"🎯 Detected quiz request in chat")
            
            # Verify that at least one document has been chosen
            if selected_files is None or len(selected_files) == 0:
                return {
                    "answer": "Please select at least one source from the sidebar to generate a quiz.",
                    "sources": [],
                    "is_quiz": False
                }
            
            # Assess whether quiz should cover all material versus specific subject
            generic_quiz = all(keyword in question_lower for keyword in quiz_keywords) or question_lower.strip() in ['quiz', 'quiz 5 questions', 'generate quiz', 'test', 'test me']
            if generic_quiz:
                # Pull complete content from chosen files, alternating chunks for balanced coverage
                all_docs = self.vector_store.get_all_documents()
                docs_by_file = {}
                for doc in all_docs:
                    fname = doc.metadata.get('file_name')
                    if fname in selected_files:
                        docs_by_file.setdefault(fname, []).append(doc)
                # Alternate between files to distribute content evenly
                interleaved = []
                max_chunks = max(len(docs) for docs in docs_by_file.values()) if docs_by_file else 0
                for i in range(max_chunks):
                    for fname in selected_files:
                        file_docs = docs_by_file.get(fname, [])
                        if i < len(file_docs):
                            interleaved.append(file_docs[i])
                quiz_context = "\n\n".join([
                    f"[From {doc.metadata.get('file_name', 'unknown')}]:\n{doc.page_content}"
                    for doc in interleaved
                ])
                # Constrain total text length to manageable amount
                if len(quiz_context) > 40000:
                    quiz_context = quiz_context[:40000] + "..."
                retrieved_docs = interleaved
            else:
                # Apply relevance-based retrieval when topic is specified
                retrieved_docs = self.vector_store.similarity_search(question, k=8)
                if selected_files and retrieved_docs:
                    retrieved_docs = [doc for doc in retrieved_docs if doc.metadata.get('file_name') in selected_files]
                quiz_context = "\n\n".join([
                    f"[From {doc.metadata.get('file_name', 'unknown')}]:\n{doc.page_content}"
                    for doc in retrieved_docs
                ])
                if len(quiz_context) > 40000:
                    quiz_context = quiz_context[:40000] + "..."
            
            # Construct quiz using template filled with gathered content
            from prompts import QUIZ_GENERATION_PROMPT
            prompt = QUIZ_GENERATION_PROMPT.format(
                content=quiz_context,
                num_mcq=5,
                num_short=0,
                language=language
            )
            quiz_text = self.llm_client.generate(prompt, max_tokens=2500)
            
            sources = list(set([doc.metadata.get('file_name', 'unknown') for doc in retrieved_docs]))
            print(f"📚 Generated quiz from sources: {sources}")
            
            return {
                "answer": quiz_text,
                "sources": sources,
                "is_quiz": True
            }
        
        # Verify database contains indexed documents
        all_docs = self.vector_store.vector_store.get()
        if not all_docs or not all_docs.get('documents'):
            return {
                "answer": "Please upload some documents first so I can help you with your questions.",
                "sources": []
            }
        
        # Confirm user has chosen particular documents to query
        if selected_files is None or len(selected_files) == 0:
            return {
                "answer": "Please select at least one source from the sidebar to continue. Use the checkboxes to choose which documents you want me to use for answering your questions.",
                "sources": []
            }
        
        retrieved_docs = self.vector_store.similarity_search(question, k=TOP_K_RESULTS)
        
        # Restrict results to user-specified documents only
        if selected_files and retrieved_docs:
            retrieved_docs = [doc for doc in retrieved_docs if doc.metadata.get('file_name') in selected_files]
            print(f"🎯 Filtered to {len(retrieved_docs)} documents from selected files: {selected_files}")
        
        context = ""
        sources = []
        
        if retrieved_docs:
            context = "\n\n".join([
                f"[From {doc.metadata.get('file_name', 'unknown')}]:\n{doc.page_content}"
                for doc in retrieved_docs
            ])
            sources = list(set([doc.metadata.get('file_name', 'unknown') for doc in retrieved_docs]))
            print(f"📚 Retrieved {len(retrieved_docs)} documents from sources: {sources}")
        
        # Cap total context based on number of active sources
        max_context = 30000 if len(selected_files) == 1 else min(15000 * len(selected_files), 80000)
        if len(context) > max_context:
            context = context[:max_context] + "..."
        
        # Evaluate whether retrieved content addresses the query
        is_relevant = True  # Assume relevance when content exists from chosen documents
        if context:
            # Brief queries may require explicit relevance validation
            # Detailed queries rely on semantic search accuracy
            if len(question.split()) <= 2:  # One or two word questions warrant verification
                relevance_check = f"""Based on the document excerpts below, can you provide ANY relevant information about: "{question}"?

Context:
{context[:2000]}

Respond ONLY 'YES' if there's ANY related information, or 'NO' if completely unrelated."""
                
                relevance_response = self.llm_client.generate(relevance_check, max_tokens=10).strip().upper()
                is_relevant = 'YES' in relevance_response
                print(f"❓ Relevance check: {relevance_response} -> Relevant: {is_relevant}")
            else:
                # Extended questions benefit from embedding-based matching confidence
                print(f"✓ Trusting vector search results for question: {question[:50]}...")
        
        # Create follow-up question prompts derived from available content
        suggestions = []
        if context:
            suggestion_prompt = f"""Based on the document content below, suggest 3 relevant follow-up questions that students might ask to deepen their understanding of the topics covered in these documents.

Document content:
{context[:2000]}

**CRITICAL INSTRUCTIONS:**
- Generate questions ONLY about the content in the documents above
- Questions should help explore the document topics more deeply
- Do NOT generate questions about unrelated topics
- Questions must be in {language} language

Return ONLY the 3 questions as a simple numbered list with no additional text:
1. [question]
2. [question]
3. [question]"""
            
            try:
                suggestions_text = self.llm_client.generate(suggestion_prompt)
                for line in suggestions_text.strip().split('\n'):
                    line = line.strip()
                    if line and (line[0].isdigit() or line.startswith('-') or line.startswith('•')):
                        question_text = line.lstrip('0123456789.-•) ').strip()
                        if question_text:
                            suggestions.append(question_text)
                suggestions = suggestions[:3]
            except:
                suggestions = []
        
        # Consult external knowledge base when documents lack pertinent information
        if not is_relevant:
            print(f"🌐 No relevant info in documents, searching Wikipedia...")
            
            # Initial acknowledgment before external lookup
            initial_response = f"I don't have information about '{question}' in the uploaded documents. Let me search external sources for you..."
            
            # Query Wikipedia encyclopedia for potential answer
            wiki_results = search_wikipedia(question, limit=1)
            
            if wiki_results["results"]:
                top_result = wiki_results["results"][0]
                wiki_content = get_wikipedia_content(top_result["title"])
                
                if wiki_content:
                    # Trim article to workable character count
                    wiki_content = wiki_content[:3000]
                    
                    # Formulate response using encyclopedia excerpt
                    wiki_prompt = f"""Based on the Wikipedia article below, answer the question in {language} language.

Question: {question}

Wikipedia Article:
{wiki_content}

Provide a clear, concise answer."""
                    
                    wiki_answer = self.llm_client.generate(wiki_prompt)
                    
                    return {
                        "answer": wiki_answer,
                        "sources": [f"Wikipedia: {top_result['title']}"],
                        "suggestions": suggestions,
                        "from_external": True,
                        "initial_response": initial_response
                    }
            
            # Handle scenario where external source yields no results
            return {
                "answer": "I couldn't find relevant information in your documents or external sources to answer this question. Please try rephrasing or ask about topics covered in your uploaded materials.",
                "sources": [],
                "suggestions": suggestions
            }
        
        # Append length preference directive to prompt
        mode_instruction = ""
        if response_mode == "brief":
            mode_instruction = "\n\n**IMPORTANT: Provide a BRIEF, CONCISE answer. Keep it SHORT - 2-3 sentences maximum. Focus on the key point only.**"
        else:
            mode_instruction = "\n\n**Provide a DETAILED, COMPREHENSIVE answer with examples and thorough explanations.**"
        
        prompt = RAG_ANSWER_PROMPT.format(context=context, question=question, language=language) + mode_instruction
        answer = self.llm_client.generate(prompt)
        
        return {
            "answer": answer,
            "sources": sources,
            "suggestions": suggestions
        }
    
    def generate_summary(self, file_name: str = None, language: str = "English", selected_files: List[str] = None, response_mode: str = "detailed") -> str:
        # Check if user has selected files
        if selected_files is None or len(selected_files) == 0:
            return "Please select at least one source from the sidebar to generate a summary."
        
        if file_name:
            all_docs = self.vector_store.vector_store.get()
            filtered_docs = [
                doc for doc, meta in zip(all_docs['documents'], all_docs['metadatas'])
                if meta.get('file_name') == file_name
            ]
            
            if not filtered_docs:
                return "No documents found with that filename."
            
            content = "\n\n".join(filtered_docs)
        else:
            # Aggregate content from complete set or user-chosen subset
            all_docs = self.vector_store.vector_store.get()
            if not all_docs or not all_docs.get('documents'):
                return "No content available to summarize."
            
            # Organize chunks according to their source file
            files_content = {}
            for doc, meta in zip(all_docs['documents'], all_docs['metadatas']):
                file_name_key = meta.get('file_name', 'unknown')
                # Exclude documents not in user selection when applicable
                if selected_files and file_name_key not in selected_files:
                    continue
                if file_name_key not in files_content:
                    files_content[file_name_key] = []
                files_content[file_name_key].append(doc)
            
            if selected_files:
                print(f"📚 Generating summary from selected files: {selected_files}")
            
            # Extract substantial portions from each document for rich summarization
            # Employ generous limits to capture comprehensive details
            content_parts = []
            chars_per_file = 30000 if len(files_content) == 1 else 15000
            
            for fname, docs in files_content.items():
                file_content = "\n".join(docs)
                # Allocate character budget proportional to document count
                sample = file_content[:chars_per_file]
                content_parts.append(f"[From {fname}]:\n{sample}")
            
            content = "\n\n---\n\n".join(content_parts)
        
        if not content:
            return "No content available to summarize."
        
        # Permit extensive input to enable thorough synopsis generation
        max_content = 80000 if not file_name else 50000
        if len(content) > max_content:
            content = content[:max_content] + "..."
        
        # Insert verbosity preference into generation prompt
        mode_instruction = ""
        if response_mode == "brief":
            mode_instruction = "\n\n**IMPORTANT: Provide a BRIEF summary. Keep it CONCISE - just the main points in 3-5 bullet points.**"
        else:
            mode_instruction = "\n\n**Provide a DETAILED, COMPREHENSIVE summary with thorough coverage of all key concepts.**"
        
        prompt = SUMMARIZATION_PROMPT.format(content=content, language=language) + mode_instruction
        summary = self.llm_client.generate(prompt, max_tokens=2000)
        
        return summary
    
    def generate_quiz(self, num_mcq: int = 5, num_short: int = 3, file_name: str = None, language: str = "English", selected_files: List[str] = None) -> str:
        # Ensure at least one document is designated for quiz creation
        if selected_files is None or len(selected_files) == 0:
            return "Please select at least one source from the sidebar to generate a quiz."

        if file_name:
            all_docs = self.vector_store.vector_store.get()
            filtered_docs = [
                doc for doc, meta in zip(all_docs['documents'], all_docs['metadatas'])
                if meta.get('file_name') == file_name
            ]
            if not filtered_docs:
                return "No documents found with that filename."
            content = "\n\n".join(filtered_docs)
        else:
            # Rotate through files to balance question distribution across sources
            all_docs = self.vector_store.get_all_documents() if hasattr(self.vector_store, 'get_all_documents') else []
            docs_by_file = {}
            for doc in all_docs:
                fname = doc.metadata.get('file_name')
                if fname in selected_files:
                    docs_by_file.setdefault(fname, []).append(doc)
            # Alternate file chunks for equitable representation
            interleaved = []
            max_chunks = max(len(docs) for docs in docs_by_file.values()) if docs_by_file else 0
            for i in range(max_chunks):
                for fname in selected_files:
                    file_docs = docs_by_file.get(fname, [])
                    if i < len(file_docs):
                        interleaved.append(file_docs[i])
            content = "\n\n".join([
                f"[From {doc.metadata.get('file_name', 'unknown')}]:\n{doc.page_content}"
                for doc in interleaved
            ])
            print(f"🎯 Interleaved quiz content from selected files: {selected_files}")

        if not content:
            return "No content available to generate quiz."

        # Provide extensive material to improve question quality and variety
        if len(content) > 40000:
            content = content[:40000] + "..."

        prompt = QUIZ_GENERATION_PROMPT.format(
            content=content,
            num_mcq=num_mcq,
            num_short=num_short,
            language=language
        )
        quiz = self.llm_client.generate(prompt, max_tokens=2500)
        return quiz
