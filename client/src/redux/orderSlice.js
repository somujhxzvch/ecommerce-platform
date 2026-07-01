import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';

const initialState = {
  orders: [],
  order: null,
  dashboardAnalytics: null,
  loading: false,
  error: null,
  success: false,
};

// Create new order
export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, thunkAPI) => {
    try {
      const response = await API.post('/orders', orderData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch order details
export const fetchOrderDetails = createAsyncThunk(
  'orders/fetchOrderDetails',
  async (id, thunkAPI) => {
    try {
      const response = await API.get(`/orders/${id}`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch my orders
export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMyOrders',
  async (_, thunkAPI) => {
    try {
      const response = await API.get('/orders/myorders');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Cancel user order
export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async (id, thunkAPI) => {
    try {
      const response = await API.put(`/orders/${id}/cancel`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Fetch all orders
export const adminFetchAllOrders = createAsyncThunk(
  'orders/adminFetchAllOrders',
  async (_, thunkAPI) => {
    try {
      const response = await API.get('/orders');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Update order status
export const adminUpdateOrderStatus = createAsyncThunk(
  'orders/adminUpdateOrderStatus',
  async ({ id, status }, thunkAPI) => {
    try {
      const response = await API.put(`/orders/${id}/status`, { status });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Admin - Fetch dashboard analytics
export const adminFetchDashboardAnalytics = createAsyncThunk(
  'orders/adminFetchDashboardAnalytics',
  async (_, thunkAPI) => {
    try {
      const response = await API.get('/orders/admin/dashboard');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderErrors: (state) => {
      state.error = null;
      state.success = false;
    },
    clearCurrentOrder: (state) => {
      state.order = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.order = action.payload.order;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Order Details
      .addCase(fetchOrderDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload.order;
      })
      .addCase(fetchOrderDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch My Orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Cancel Order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.order = action.payload.order;
        state.orders = state.orders.map((o) =>
          o._id === action.payload.order._id ? action.payload.order : o
        );
      })
      // Admin - Fetch All Orders
      .addCase(adminFetchAllOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminFetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
      })
      .addCase(adminFetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin - Update Order Status
      .addCase(adminUpdateOrderStatus.fulfilled, (state, action) => {
        state.order = action.payload.order;
        state.orders = state.orders.map((o) =>
          o._id === action.payload.order._id ? action.payload.order : o
        );
      })
      // Admin - Fetch Dashboard Analytics
      .addCase(adminFetchDashboardAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminFetchDashboardAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardAnalytics = action.payload.analytics;
      })
      .addCase(adminFetchDashboardAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearOrderErrors, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
