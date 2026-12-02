import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
import Cookies from 'js-cookie'
import axios from 'axios'


export const fetchCartById = createAsyncThunk(
  'carts/fetchById',
  async () => {
    let token = Cookies.get("token") ? Cookies.get("token") : ''
    try{
        return axios
        .get(`${apibaseUrl}cart/view-cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => res.data)
      .then((finalRes) => finalRes.data)
    }
    catch(error){
        return[]  
    }
  },
)

export const cartSlice = createSlice({
  name: 'carts',
  initialState:{
    cart:[]
  },
  reducers: {
    // standard reducer logic, with auto-generated action types per reducer
  },
  extraReducers: (builder) => {
    // Add reducers for additional action types here, and handle loading state as needed
    builder.addCase(fetchCartById.fulfilled, (state, action) => {
      // Add user to the state array
      state.cart = action.payload
    })
  },
})

export default cartSlice.reducer