import { useEffect, useState } from "react";

import { getProducts } from "../services/productService";
import ProductCard from "../components/products/ProductCard";

import "./Products.css";

const PRODUCTS_PER_PAGE = 10;

const initialFilters = {
  search: "",
  minPrice: "",
  maxPrice: "",
  inStock: "",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [page, setPage] = useState(1);

  // Values currently entered in the filter form.
  const [filters, setFilters] = useState(initialFilters);

  // Values currently applied to the API request.
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);

  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadProducts = async () => {
      try {
        const result = await getProducts(
          page,
          PRODUCTS_PER_PAGE,
          appliedFilters,
        );

        if (!Array.isArray(result.products)) {
          throw new Error("Invalid products response from server.");
        }

        if (isActive) {
          setProducts(result.products);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load products. Please try again.",
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isActive = false;
    };
  }, [page, appliedFilters, reloadKey]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();
    setFormError("");

    const minPrice = filters.minPrice.trim();
    const maxPrice = filters.maxPrice.trim();

    if (
      minPrice !== "" &&
      maxPrice !== "" &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setFormError("Minimum price cannot be greater than maximum price.");
      return;
    }

    setLoading(true);
    setError("");
    setPage(1);

    setAppliedFilters({
      search: filters.search.trim(),
      minPrice,
      maxPrice,
      inStock: filters.inStock,
    });
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);

    setPage(1);
    setFormError("");
    setError("");
    setLoading(true);
  };

  const handlePageChange = (newPage) => {
    setLoading(true);
    setError("");
    setPage(newPage);
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((previousKey) => previousKey + 1);
  };

  const hasActiveFilters =
    Boolean(appliedFilters.search) ||
    appliedFilters.minPrice !== "" ||
    appliedFilters.maxPrice !== "" ||
    appliedFilters.inStock !== "";

  return (
    <section className="page-container products-page">
      <div className="products-header">
        <div>
          <h1>Our Products</h1>
          <p>Discover and find the products you are looking for.</p>
        </div>

        {pagination && (
          <span className="products-count">
            {pagination.totalItems} products
          </span>
        )}
      </div>

      {/* Product search and filtering */}
      <form className="product-filters" onSubmit={handleApplyFilters}>
        <div className="filter-search">
          <label htmlFor="search">Search products</label>

          <input
            id="search"
            name="search"
            type="search"
            placeholder="Search by product name or description..."
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-price">
          <div className="filter-field">
            <label htmlFor="minPrice">Minimum price (KES)</label>

            <input
              id="minPrice"
              name="minPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="Minimum"
              value={filters.minPrice}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="maxPrice">Maximum price (KES)</label>

            <input
              id="maxPrice"
              name="maxPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="Maximum"
              value={filters.maxPrice}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        <div className="filter-field filter-stock">
          <label htmlFor="inStock">Stock availability</label>

          <select
            id="inStock"
            name="inStock"
            value={filters.inStock}
            onChange={handleFilterChange}
          >
            <option value="">All products</option>
            <option value="true">In stock</option>
            <option value="false">Out of stock</option>
          </select>
        </div>

        <div className="filter-actions">
          <button type="submit" className="apply-filters-button">
            Apply filters
          </button>

          <button
            type="button"
            className="clear-filters-button"
            onClick={handleClearFilters}
          >
            Clear filters
          </button>
        </div>

        {formError && (
          <p className="filter-validation-error" role="alert">
            {formError}
          </p>
        )}
      </form>

      {/* Loading state */}
      {loading && (
        <div className="products-message" role="status">
          Loading products...
        </div>
      )}

      {/* API error state */}
      {!loading && error && (
        <div className="products-error" role="alert">
          <p>{error}</p>

          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && products.length === 0 && (
        <div className="products-message">
          <h2>No products found</h2>

          <p>
            {hasActiveFilters
              ? "Try changing your search or filter criteria."
              : "There are currently no products available."}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              className="clear-filters-button"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Product results */}
      {!loading && !error && products.length > 0 && (
        <>
          <div className="products-results-heading">
            <h2>Product results</h2>

            {hasActiveFilters && <span>Filtered results</span>}
          </div>

          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="products-pagination">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Products;
