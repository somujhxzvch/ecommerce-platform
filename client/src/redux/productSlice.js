import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';

const initialState = {
  products: [],
  brands: [],
  categories: [],
  product: null,
  relatedProducts: [],
  totalProductsCount: 0,
  pages: 1,
  currentPage: 1,
  resPerPage: 8,
  loading: false,
  error: null,
  success: false,
  reviewSuccess: false,
  reviews: [], // current product reviews or admin reviews list
};

// Fetch products with filters
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (queryParams = {}, thunkAPI) => {
    try {
      const { keyword = '', page = 1, category = '', brand = '', sort = '', minPrice = '', maxPrice = '', ratings = '' } = queryParams;
      let url = `/products?page=${page}&keyword=${keyword}`;

      if (category) url += `&category=${category}`;
      if (brand) url += `&brand=${brand}`;
      if (sort) url += `&sort=${sort}`;
      if (minPrice) url += `&minPrice=${minPrice}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;
      if (ratings) url += `&ratings=${ratings}`;

      const response = await API.get(url);
      return { ...response.data, currentPage: page };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single product details
export const fetchProductDetails = createAsyncThunk(
  'products/fetchProductDetails',
  async (id, thunkAPI) => {
    try {
      const response = await API.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Create product review
export const createProductReview = createAsyncThunk(
  'products/createReview',
  async ({ productId, rating, comment }, thunkAPI) => {
    try {
      const response = await API.post(`/products/${productId}/reviews`, { rating, comment });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch categories
export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, thunkAPI) => {
    try {
      const response = await API.get('/categories');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch product reviews (Public)
export const fetchReviews = createAsyncThunk(
  'products/fetchReviews',
  async (productId, thunkAPI) => {
    try {
      const response = await API.get(`/products/${productId}/reviews`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Create Product
export const adminCreateProduct = createAsyncThunk(
  'products/adminCreateProduct',
  async (formData, thunkAPI) => {
    try {
      const response = await API.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Update Product
export const adminUpdateProduct = createAsyncThunk(
  'products/adminUpdateProduct',
  async ({ id, formData }, thunkAPI) => {
    try {
      const response = await API.put(`/products/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Delete Product
export const adminDeleteProduct = createAsyncThunk(
  'products/adminDeleteProduct',
  async (id, thunkAPI) => {
    try {
      const response = await API.delete(`/products/${id}`);
      return { id, ...response.data };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Create Category
export const adminCreateCategory = createAsyncThunk(
  'products/adminCreateCategory',
  async (categoryData, thunkAPI) => {
    try {
      const response = await API.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Update Category
export const adminUpdateCategory = createAsyncThunk(
  'products/adminUpdateCategory',
  async ({ id, categoryData }, thunkAPI) => {
    try {
      const response = await API.put(`/categories/${id}`, categoryData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Delete Category
export const adminDeleteCategory = createAsyncThunk(
  'products/adminDeleteCategory',
  async (id, thunkAPI) => {
    try {
      const response = await API.delete(`/categories/${id}`);
      return { id, ...response.data };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Fetch all reviews
export const adminFetchAllReviews = createAsyncThunk(
  'products/adminFetchAllReviews',
  async (_, thunkAPI) => {
    try {
      const response = await API.get('/products/reviews/all');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Delete Review
export const adminDeleteReview = createAsyncThunk(
  'products/adminDeleteReview',
  async ({ productId, reviewId }, thunkAPI) => {
    try {
      const response = await API.delete(`/products/${productId}/reviews/${reviewId}`);
      return { reviewId, ...response.data };
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductErrors: (state) => {
      state.error = null;
      state.success = false;
      state.reviewSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.brands = action.payload.brands;
        state.totalProductsCount = action.payload.totalProductsCount;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.currentPage;
        state.resPerPage = action.payload.resPerPage;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Product Details
      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload.product;
        state.relatedProducts = action.payload.relatedProducts;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories;
      })
      // Fetch reviews
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = action.payload.reviews;
      })
      // Create Review
      .addCase(createProductReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProductReview.fulfilled, (state) => {
        state.loading = false;
        state.reviewSuccess = true;
      })
      .addCase(createProductReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Actions - Create Product
      .addCase(adminCreateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminCreateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.products.unshift(action.payload.product);
      })
      .addCase(adminCreateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Actions - Update Product
      .addCase(adminUpdateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminUpdateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.product = action.payload.product;
        state.products = state.products.map((p) =>
          p._id === action.payload.product._id ? action.payload.product : p
        );
      })
      .addCase(adminUpdateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Actions - Delete Product
      .addCase(adminDeleteProduct.fulfilled, (state, action) => {
        state.success = true;
        state.products = state.products.filter((p) => p._id !== action.payload.id);
      })
      // Admin Categories
      .addCase(adminCreateCategory.fulfilled, (state, action) => {
        state.success = true;
        state.categories.push(action.payload.category);
      })
      .addCase(adminUpdateCategory.fulfilled, (state, action) => {
        state.success = true;
        state.categories = state.categories.map((c) =>
          c._id === action.payload.category._id ? action.payload.category : c
        );
      })
      .addCase(adminDeleteCategory.fulfilled, (state, action) => {
        state.success = true;
        state.categories = state.categories.filter((c) => c._id !== action.payload.id);
      })
      // Admin Fetch Reviews
      .addCase(adminFetchAllReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminFetchAllReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.reviews;
      })
      .addCase(adminFetchAllReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Delete Review
      .addCase(adminDeleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter((r) => r._id !== action.payload.reviewId);
      });
  },
});

export const { clearProductErrors } = productSlice.actions;
export default productSlice.reducer;
