"""
Hybrid AI Engine - Ollama (primary) + OpenAI (fallback)
Cost-optimized AI with confidence-based switching
"""
import httpx
from typing import Optional, Dict, Any
from openai import AsyncOpenAI
from config.settings import settings


class HybridAIEngine:
    """
    Hybrid AI engine that uses Ollama locally by default,
    falling back to OpenAI when confidence is low or Ollama unavailable.
    """
    
    def __init__(self):
        self.ollama_base_url = settings.OLLAMA_BASE_URL
        self.ollama_model = settings.OLLAMA_MODEL
        self.openai_client = None
        self.confidence_threshold = settings.AI_CONFIDENCE_THRESHOLD
        
        # Initialize OpenAI if API key is provided
        if settings.OPENAI_API_KEY:
            self.openai_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        
        # Token usage tracking
        self.daily_token_count = 0
        self.max_daily_tokens = settings.OPENAI_MAX_TOKENS_PER_DAY
    
    async def check_ollama_available(self) -> bool:
        """Check if Ollama server is available."""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{self.ollama_base_url}/api/tags", timeout=2.0)
                return response.status_code == 200
        except:
            return False
    
    async def generate_with_ollama(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> Dict[str, Any]:
        """Generate response using Ollama."""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                payload = {
                    "model": self.ollama_model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": temperature,
                        "num_predict": max_tokens
                    }
                }
                
                if system_prompt:
                    payload["system"] = system_prompt
                
                response = await client.post(
                    f"{self.ollama_base_url}/api/generate",
                    json=payload
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return {
                        "success": True,
                        "response": data.get("response", ""),
                        "provider": "ollama",
                        "model": self.ollama_model,
                        "confidence": self._estimate_confidence(data.get("response", ""))
                    }
                else:
                    return {"success": False, "error": f"Ollama error: {response.status_code}"}
        
        except Exception as e:
            return {"success": False, "error": f"Ollama generation failed: {str(e)}"}
    
    async def generate_with_openai(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> Dict[str, Any]:
        """Generate response using OpenAI."""
        if not self.openai_client:
            return {"success": False, "error": "OpenAI API key not configured"}
        
        # Check token limit
        if self.daily_token_count >= self.max_daily_tokens:
            return {"success": False, "error": "Daily OpenAI token limit reached"}
        
        try:
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            
            response = await self.openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
            
            content = response.choices[0].message.content
            tokens_used = response.usage.total_tokens
            
            # Update token count
            self.daily_token_count += tokens_used
            
            return {
                "success": True,
                "response": content,
                "provider": "openai",
                "model": "gpt-4o-mini",
                "tokens_used": tokens_used,
                "confidence": 0.9  # OpenAI assumed high confidence
            }
        
        except Exception as e:
            return {"success": False, "error": f"OpenAI generation failed: {str(e)}"}
    
    async def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000,
        force_provider: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Generate response with hybrid approach.
        
        Args:
            prompt: User prompt
            system_prompt: System/context prompt
            temperature: Sampling temperature
            max_tokens: Maximum tokens to generate
            force_provider: Force 'ollama' or 'openai' (for testing)
        
        Returns:
            Dict with response and metadata
        """
        # Force specific provider if requested
        if force_provider == "openai":
            return await self.generate_with_openai(prompt, system_prompt, temperature, max_tokens)
        
        # Try Ollama first
        ollama_available = await self.check_ollama_available()
        
        if ollama_available:
            result = await self.generate_with_ollama(prompt, system_prompt, temperature, max_tokens)
            
            if result["success"]:
                confidence = result.get("confidence", 0.5)
                
                # If confidence is good, use Ollama result
                if confidence >= self.confidence_threshold:
                    return result
                
                # Low confidence - try OpenAI as fallback
                if self.openai_client:
                    openai_result = await self.generate_with_openai(
                        prompt, system_prompt, temperature, max_tokens
                    )
                    
                    if openai_result["success"]:
                        openai_result["fallback_reason"] = "low_confidence"
                        return openai_result
                
                # Return Ollama result anyway if OpenAI failed
                return result
        
        # Ollama unavailable, use OpenAI
        if self.openai_client:
            result = await self.generate_with_openai(prompt, system_prompt, temperature, max_tokens)
            if result["success"]:
                result["fallback_reason"] = "ollama_unavailable"
            return result
        
        return {
            "success": False,
            "error": "No AI provider available. Ollama is down and OpenAI is not configured."
        }
    
    def _estimate_confidence(self, response: str) -> float:
        """
        Estimate confidence score for a response.
        Simple heuristic based on response quality indicators.
        """
        if not response or len(response.strip()) < 10:
            return 0.3
        
        confidence = 0.5  # Base confidence
        
        # Longer responses generally indicate more comprehensive answers
        if len(response) > 100:
            confidence += 0.1
        
        # Check for uncertainty markers
        uncertainty_markers = ["i'm not sure", "i don't know", "maybe", "perhaps", "unclear"]
        if any(marker in response.lower() for marker in uncertainty_markers):
            confidence -= 0.2
        
        # Check for structured responses (lists, paragraphs)
        if "\n" in response or any(marker in response for marker in ["1.", "2.", "•", "-"]):
            confidence += 0.1
        
        return max(0.0, min(1.0, confidence))
    
    def reset_daily_tokens(self):
        """Reset daily token counter (call this daily)."""
        self.daily_token_count = 0
    
    def get_usage_stats(self) -> Dict[str, Any]:
        """Get usage statistics."""
        return {
            "daily_tokens_used": self.daily_token_count,
            "daily_tokens_limit": self.max_daily_tokens,
            "tokens_remaining": self.max_daily_tokens - self.daily_token_count,
            "openai_configured": self.openai_client is not None
        }


# Global instance
ai_engine = HybridAIEngine()
