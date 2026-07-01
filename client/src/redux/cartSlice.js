import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';

// Get cart items from localStorage
const getLocalStorageCart = () => {
  if (typeof window !== 'undefined') {
    const cart = localStorage.getItem('cartItems');
    return cart ? JSON.parse(cart) : [];
  }
  return [];
};

const initialState = {
  cartItems: getLocalStorageCart(),
  coupon: null, // Applied coupon: { code, discountType, discountValue }
  shippingAddress: {},
  paymentMethod: 'Stripe',
  itemsPrice: 0,
  shippingPrice: 0,
  taxPrice: 0,
  discountPrice: 0,
  totalPrice: 0,
  error: null,
  loading: false,
  success: false,
};

// Apply Coupon code
export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, thunkAPI) => {
    try {
      const response = await API.post('/coupons/validate', { code: couponCode });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const calcPrices = (state) => {
  // Items price
  state.itemsPrice = state.cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Discount
  if (state.coupon) {
    if (state.coupon.discountType === 'Percentage') {
      state.discountPrice = (state.itemsPrice * state.coupon.discountValue) / 100;
    } else {
      state.discountPrice = Math.min(state.itemsPrice, state.coupon.discountValue);
    }
  } else {
    state.discountPrice = 0;
  }

  // Shipping (Free over $100, otherwise $15)
  state.shippingPrice = state.itemsPrice > 100 || state.itemsPrice === 0 ? 0 : 15;

  // Tax (15%)
  state.taxPrice = 0.15 * (state.itemsPrice - state.discountPrice);
  state.taxPrice = Math.max(0, Math.round(state.taxPrice * 100) / 100);

  // Total
  state.totalPrice = state.itemsPrice + state.shippingPrice + state.taxPrice - state.discountPrice;
  state.totalPrice = Math.max(0, Math.round(state.totalPrice * 100) / 100);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find(
        (x) =>
          x.product === item.product &&
          x.selectedVariant?.size === item.selectedVariant?.size &&
          x.selectedVariant?.color === item.selectedVariant?.color
      );

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.product === existItem.product &&
          x.selectedVariant?.size === existItem.selectedVariant?.size &&
          x.selectedVariant?.color === existItem.selectedVariant?.color
            ? item
            : x
        );
      } else {
        state.cartItems.push(item);
      }

      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      calcPrices(state);
    },
    removeFromCart: (state, action) => {
      const { product, selectedVariant } = action.payload;
      state.cartItems = state.cartItems.filter(
        (x) =>
          !(
            x.product === product &&
            x.selectedVariant?.size === selectedVariant?.size &&
            x.selectedVariant?.color === selectedVariant?.color
          )
      );

      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      calcPrices(state);
    },
    updateQuantity: (state, action) => {
      const { product, selectedVariant, quantity } = action.payload;
      state.cartItems = state.cartItems.map((x) =>
        x.product === product &&
        x.selectedVariant?.size === selectedVariant?.size &&
        x.selectedVariant?.color === selectedVariant?.color
          ? { ...x, quantity: Number(quantity) }
          : x
      );

      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      calcPrices(state);
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
    },
    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.coupon = null;
      state.discountPrice = 0;
      localStorage.removeItem('cartItems');
      calcPrices(state);
    },
    removeCoupon: (state) => {
      state.coupon = null;
      state.discountPrice = 0;
      calcPrices(state);
    },
    initializeCartPrices: (state) => {
      calcPrices(state);
    },
    clearCartErrors: (state) => {
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyCoupon.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.loading = false;
        state.coupon = action.payload.coupon;
        state.success = true;
        calcPrices(state);
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.coupon = null;
        calcPrices(state);
      });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  saveShippingAddress,
  savePaymentMethod,
  clearCart,
  removeCoupon,
  initializeCartPrices,
  clearCartErrors,
} = cartSlice.actions;
export default cartSlice.reducer;
