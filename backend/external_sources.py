import requests
from typing import Dict, List

def search_wikipedia(query: str, limit: int = 3) -> Dict:
    """Search Wikipedia and return relevant results"""
    try:
        # Query the Wikipedia web service endpoint
        url = "https://en.wikipedia.org/w/api.php"
        params = {
            "action": "query",
            "format": "json",
            "list": "search",
            "srsearch": query,
            "srlimit": limit,
            "srprop": "snippet"
        }
        
        response = requests.get(url, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        results = []
        if "query" in data and "search" in data["query"]:
            for item in data["query"]["search"]:
                results.append({
                    "title": item["title"],
                    "snippet": item["snippet"].replace("<span class=\"searchmatch\">", "").replace("</span>", "")
                })
        
        return {"results": results}
    except Exception as e:
        print(f"Wikipedia search error: {e}")
        return {"results": []}

def get_wikipedia_content(title: str) -> str:
    """Get full content of a Wikipedia article"""
    try:
        url = "https://en.wikipedia.org/w/api.php"
        params = {
            "action": "query",
            "format": "json",
            "titles": title,
            "prop": "extracts",
            "explaintext": True,
            "exsectionformat": "plain"
        }
        
        response = requests.get(url, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        pages = data["query"]["pages"]
        for page_id, page_data in pages.items():
            if "extract" in page_data:
                # Truncate to initial 2000 characters for manageable response size
                return page_data["extract"][:2000]
        
        return ""
    except Exception as e:
        print(f"Wikipedia content fetch error: {e}")
        return ""
