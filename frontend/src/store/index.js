import { configureStore } from '@reduxjs/toolkit';
import materialReducer from './slices/materialSlice';

// 配置store
export const store = configureStore({
  reducer: {
    material: materialReducer
  },
  // 开发环境启用DevTools
  devTools: process.env.NODE_ENV !== 'production'
});

// 初始化时触发一次同步计算，确保有初始值
import { triggerSyncCalculation } from './slices/materialSlice';
store.dispatch(triggerSyncCalculation());

export default store;
