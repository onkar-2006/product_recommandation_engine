import os
from concurrent.futures import ThreadPoolExecutor
from langchain_core.tools import tool
from langchain_tavily import TavilySearch
from dotenv import load_dotenv

load_dotenv()
os.environ['TAVILY_API_KEY'] = os.getenv('TAVILY_API_KEY')

def _single_store_search(store_name: str, site_domain: str, product_name: str) -> dict:
    """Helper function to search a specific store domain using Tavily Search with images."""
    try:
        search_tool = TavilySearch(max_results=3, include_images=True)
        query = f"site:{site_domain} {product_name} price"
        results = search_tool.invoke({"query": query})
        
        cleaned_results = []
        image_url = ""
        
        if isinstance(results, dict):
            # Extract image if available
            images = results.get("images", [])
            if images and isinstance(images, list):
                image_url = images[0]
                
            results_list = results.get("results", [])
            for r in results_list:
                cleaned_results.append({
                    "store": store_name,
                    "title": r.get("title"),
                    "url": r.get("url"),
                    "snippet": r.get("content", "")[:150] if r.get("content") else "",
                    "image_url": image_url
                })
        return {"store": store_name, "deals": cleaned_results}
    except Exception as e:
        return {"store": store_name, "deals": [], "error": str(e)}

@tool
def search_ecommerce_stores(product_name: str) -> str:
    """Searches the four main e-commerce platforms (Amazon, Flipkart, Meesho, and Myntra)
    in parallel for the specified product, returning the direct listing URLs, prices, and images.

    Args:
        product_name (str): The product name to search for (e.g. 'boAt bluetooth earbuds').

    Returns:
        str: Cleaned search records including store name, title, URL, snippet, and product image URL.
    """
    stores = [
        {"name": "Amazon", "domain": "amazon.in"},
        {"name": "Flipkart", "domain": "flipkart.com"},
        {"name": "Meesho", "domain": "meesho.com"},
        {"name": "Myntra", "domain": "myntra.com"}
    ]
    
    combined_results = []
    
    with ThreadPoolExecutor(max_workers=4) as executor:
        futures = [
            executor.submit(_single_store_search, store["name"], store["domain"], product_name)
            for store in stores
        ]
        
        for future in futures:
            try:
                res = future.result()
                combined_results.extend(res.get("deals", []))
            except Exception:
                pass
                
    return str(combined_results)


