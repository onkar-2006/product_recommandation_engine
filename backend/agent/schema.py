from pydantic import BaseModel, Field
from typing import List

class ProductDetail(BaseModel):
    store: str = Field(description="Name of the e-commerce store (e.g. Amazon, Flipkart, Croma, Apple Store)")
    price: str = Field(description="Price of the product, including currency symbol (e.g. ₹1,29,900, $999)")
    url: str = Field(description="URL to the product page or source reference link")
    availability: str = Field(description="Availability status (e.g. In Stock, Out of Stock, Unknown)")
    delivery: str = Field(description="Delivery details or time if mentioned, otherwise 'N/A'")
    image_url: str = Field(default="", description="The URL of the product image from the search results, if available")

class DealList(BaseModel):
    deals: List[ProductDetail] = Field(description="List of product deals found in the search results")
