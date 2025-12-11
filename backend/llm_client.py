from groq import Groq
from config import GROQ_API_KEY, GROQ_MODEL
import time

class LLMClient:
    def __init__(self):
        self.client = Groq(api_key=GROQ_API_KEY)
        # Main model followed by alternate choices if needed
        self.models = [
            "llama-3.3-70b-versatile",  # First choice: 100K daily token limit
            "llama-3.1-8b-instant",      # Alternative 1: 500K daily token limit
            "meta-llama/llama-4-scout-17b-16e-instruct",  # Alternative 2: 500K daily, 30K per minute
            "qwen/qwen3-32b"             # Alternative 3: 500K daily token limit
        ]
        self.current_model_index = 0
        self.model = self.models[self.current_model_index]
    
    def generate(self, prompt: str, max_tokens: int = 2000) -> str:
        """Generate with automatic fallback to alternative models on rate limit"""
        for attempt in range(len(self.models)):
            try:
                chat_completion = self.client.chat.completions.create(
                    messages=[
                        {
                            "role": "user",
                            "content": prompt,
                        }
                    ],
                    model=self.model,
                    max_tokens=max_tokens,
                    temperature=0.1
                )
                
                return chat_completion.choices[0].message.content
            
            except Exception as e:
                error_msg = str(e).lower()
                
                # Determine whether this indicates quota exhaustion
                if "rate_limit" in error_msg or "429" in error_msg or "quota" in error_msg or "limit" in error_msg:
                    print(f"⚠️ Rate limit hit for {self.model}")
                    
                    # Attempt using subsequent model in list
                    if self.current_model_index < len(self.models) - 1:
                        self.current_model_index += 1
                        self.model = self.models[self.current_model_index]
                        print(f"🔄 Switching to fallback model: {self.model}")
                        time.sleep(1)  # Short delay before retrying request
                        continue
                    else:
                        print("❌ All models exhausted. Rate limits on all available models.")
                        raise Exception("Rate limit exceeded on all available models. Please try again later.")
                else:
                    # Propagate non-rate-limit errors without delay
                    raise e
        
        raise Exception("Failed to generate response after trying all models")

    def reset_to_primary(self):
        """Reset to primary model (call this periodically, e.g., daily)"""
        self.current_model_index = 0
        self.model = self.models[self.current_model_index]
        print(f"🔄 Reset to primary model: {self.model}")
