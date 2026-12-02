"use client";

import { useState } from "react";

const ProductSearch = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const apibaseUrl = process.env.NEXT_PUBLIC_API_URL;

  const handleSearch = async (e) => {
    const value = e.target.value;

    setSearch(value);

    // Search empty hai
    if (value.trim() === "") {
      setProducts([]);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${apibaseUrl}products/search?search=${encodeURIComponent(value)}`
      );

      if (!response.ok) {
        throw new Error("Search request failed");
      }

      const data = await response.json();

      if (data.success) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }

    } catch (error) {
      console.error("Search error:", error);
      setProducts([]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Search Input */}
      <input
        type="text"
        placeholder="Search furniture..."
        value={search}
        onChange={handleSearch}
      />

      {/* Loading */}
      {loading && <p>Searching...</p>}

      {/* Search Results */}
      {!loading && products.length > 0 && (
        <div>
          {products.map((product) => (
            <div key={product._id}>
              <h3>{product.name}</h3>
              <p>₹{product.price}</p>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading &&
        search.trim() !== "" &&
        products.length === 0 && (
          <p>No products found</p>
        )}
    </div>
  );
};

export default ProductSearch;