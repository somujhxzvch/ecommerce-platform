import { createSlice } from '@reduxjs/toolkit';

const getLocalStorageWishlist = () => {
  if (typeof window !== 'undefined') {
    const list = localStorage.getItem('wishlistItems');
    return list ? JSON.parse(list) : [];
  }
  return [];
};

const initialState = {
  wishlistItems: getLocalStorageWishlist(),
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload; // product item object
      const exist = state.wishlistItems.find((item) => item._id === product._id);

      if (exist) {
        state.wishlistItems = state.wishlistItems.filter((item) => item._id !== product._id);
      } else {
        state.wishlistItems.push(product);
      }
      localStorage.setItem('wishlistItems', JSON.stringify(state.wishlistItems));
    },
    removeFromWishlist: (state, action) => {
      state.wishlistItems = state.wishlistItems.filter((item) => item._id !== action.payload);
      localStorage.setItem('wishlistItems', JSON.stringify(state.wishlistItems));
    },
  },
});

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
