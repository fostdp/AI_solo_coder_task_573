import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  calculateCompositeSafe,
  calculateCompositeSync,
  MATRIX_TYPES,
  REINFORCEMENT_TYPES,
  getWasmStatus,
  loadWasmModule
} from '../../utils/wasmWrapper';

// 材料名称映射
const MATRIX_NAMES = {
  resin: '树脂',
  cement: '水泥'
};

const REINFORCEMENT_NAMES = {
  carbon: '碳纤维',
  glass: '玻璃纤维'
};

const MATRIX_COLORS = {
  resin: '#8B4513',
  cement: '#808080'
};

const REINFORCEMENT_COLORS = {
  carbon: '#1a1a1a',
  glass: '#e6e6e6'
};

// 初始状态
const initialState = {
  // 材料选择
  matrix: 'resin',
  reinforcement: 'carbon',
  volumeRatio: 50,

  // 计算结果
  result: {
    elasticModulus: null,
    tensileStrength: null,
    matrixVolume: null,
    reinforcementVolume: null,
    wasmUsed: false,
    fallback: false
  },

  // WASM状态
  wasm: {
    ready: false,
    loading: true,
    attempts: 0,
    maxAttempts: 3
  },

  // UI状态
  calculationStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,

  // 元数据
  lastCalculated: null,
  calculationCount: 0
};

// 转换材料类型为WASM枚举值
const getMatrixType = (matrix) => {
  return matrix === 'resin' ? MATRIX_TYPES.RESIN : MATRIX_TYPES.CEMENT;
};

const getReinforcementType = (reinforcement) => {
  return reinforcement === 'carbon' ? REINFORCEMENT_TYPES.CARBON : REINFORCEMENT_TYPES.GLASS;
};

// 异步计算thunk - 等待WASM初始化完成
export const calculateProperties = createAsyncThunk(
  'material/calculateProperties',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { material } = getState();
      const { matrix, reinforcement, volumeRatio } = material;

      // 使用安全的异步计算，确保WASM就绪
      const result = await calculateCompositeSafe(
        getMatrixType(matrix),
        getReinforcementType(reinforcement),
        volumeRatio
      );

      // 添加额外元数据
      return {
        ...result,
        matrixName: MATRIX_NAMES[matrix],
        reinforcementName: REINFORCEMENT_NAMES[reinforcement],
        matrixColor: MATRIX_COLORS[matrix],
        reinforcementColor: REINFORCEMENT_COLORS[reinforcement]
      };

    } catch (error) {
      return rejectWithValue({
        message: error.message,
        timestamp: Date.now()
      });
    }
  },
  {
    // 条件执行：如果已经在加载中，跳过
    condition: (_, { getState }) => {
      const { material } = getState();
      return material.calculationStatus !== 'loading';
    }
  }
);

// WASM初始化thunk
export const initializeWasm = createAsyncThunk(
  'material/initializeWasm',
  async (_, { dispatch }) => {
    await loadWasmModule();
    return getWasmStatus();
  }
);

// 轮询WASM状态
export const pollWasmStatus = createAsyncThunk(
  'material/pollWasmStatus',
  async (_, { getState }) => {
    const status = getWasmStatus();
    const { wasm } = getState().material;

    // 如果状态有变化，返回新状态
    if (status.ready !== wasm.ready || status.loading !== wasm.loading) {
      return status;
    }
    return null; // 返回null表示状态无变化，不会触发reducer
  }
);

const materialSlice = createSlice({
  name: 'material',
  initialState,
  reducers: {
    // 设置基体材料
    setMatrix: (state, action) => {
      state.matrix = action.payload;
      // 立即使用同步计算更新结果（避免NaN）
      const result = calculateCompositeSync(
        getMatrixType(action.payload),
        getReinforcementType(state.reinforcement),
        state.volumeRatio
      );
      state.result = {
        ...result,
        matrixName: MATRIX_NAMES[action.payload],
        reinforcementName: REINFORCEMENT_NAMES[state.reinforcement],
        matrixColor: MATRIX_COLORS[action.payload],
        reinforcementColor: REINFORCEMENT_COLORS[state.reinforcement]
      };
      state.lastCalculated = Date.now();
      state.calculationCount++;
    },

    // 设置增强体材料
    setReinforcement: (state, action) => {
      state.reinforcement = action.payload;
      // 立即使用同步计算更新结果
      const result = calculateCompositeSync(
        getMatrixType(state.matrix),
        getReinforcementType(action.payload),
        state.volumeRatio
      );
      state.result = {
        ...result,
        matrixName: MATRIX_NAMES[state.matrix],
        reinforcementName: REINFORCEMENT_NAMES[action.payload],
        matrixColor: MATRIX_COLORS[state.matrix],
        reinforcementColor: REINFORCEMENT_COLORS[action.payload]
      };
      state.lastCalculated = Date.now();
      state.calculationCount++;
    },

    // 设置体积比
    setVolumeRatio: (state, action) => {
      // 参数范围验证
      const safeRatio = Math.max(0, Math.min(100, action.payload));
      state.volumeRatio = safeRatio;

      // 立即使用同步计算更新结果
      const result = calculateCompositeSync(
        getMatrixType(state.matrix),
        getReinforcementType(state.reinforcement),
        safeRatio
      );
      state.result = {
        ...result,
        matrixName: MATRIX_NAMES[state.matrix],
        reinforcementName: REINFORCEMENT_NAMES[state.reinforcement],
        matrixColor: MATRIX_COLORS[state.matrix],
        reinforcementColor: REINFORCEMENT_COLORS[state.reinforcement]
      };
      state.lastCalculated = Date.now();
      state.calculationCount++;
    },

    // 手动触发同步计算（用于快速响应）
    triggerSyncCalculation: (state) => {
      const result = calculateCompositeSync(
        getMatrixType(state.matrix),
        getReinforcementType(state.reinforcement),
        state.volumeRatio
      );
      state.result = {
        ...result,
        matrixName: MATRIX_NAMES[state.matrix],
        reinforcementName: REINFORCEMENT_NAMES[state.reinforcement],
        matrixColor: MATRIX_COLORS[state.matrix],
        reinforcementColor: REINFORCEMENT_COLORS[state.reinforcement]
      };
      state.lastCalculated = Date.now();
    },

    // 重置状态
    resetCalculation: (state) => {
      state.result = initialState.result;
      state.calculationStatus = 'idle';
      state.error = null;
    },

    // 更新WASM状态
    updateWasmStatus: (state) => {
      const status = getWasmStatus();
      state.wasm = { ...state.wasm, ...status };
    }
  },

  extraReducers: (builder) => {
    builder
      // calculateProperties
      .addCase(calculateProperties.pending, (state) => {
        state.calculationStatus = 'loading';
        state.error = null;
      })
      .addCase(calculateProperties.fulfilled, (state, action) => {
        state.calculationStatus = 'succeeded';
        state.result = action.payload;
        state.lastCalculated = Date.now();
        state.calculationCount++;
        state.wasm = getWasmStatus();
      })
      .addCase(calculateProperties.rejected, (state, action) => {
        state.calculationStatus = 'failed';
        state.error = action.payload?.message || '计算失败';
        // 即使失败，也要用同步计算确保有结果，避免NaN
        const result = calculateCompositeSync(
          getMatrixType(state.matrix),
          getReinforcementType(state.reinforcement),
          state.volumeRatio
        );
        state.result = {
          ...result,
          matrixName: MATRIX_NAMES[state.matrix],
          reinforcementName: REINFORCEMENT_NAMES[state.reinforcement],
          matrixColor: MATRIX_COLORS[state.matrix],
          reinforcementColor: REINFORCEMENT_COLORS[state.reinforcement]
        };
      })

      // initializeWasm
      .addCase(initializeWasm.pending, (state) => {
        state.wasm.loading = true;
      })
      .addCase(initializeWasm.fulfilled, (state, action) => {
        state.wasm = { ...state.wasm, ...action.payload };
      })
      .addCase(initializeWasm.rejected, (state) => {
        state.wasm.loading = false;
        state.wasm.ready = false;
      })

      // pollWasmStatus
      .addCase(pollWasmStatus.fulfilled, (state, action) => {
        if (action.payload) {
          state.wasm = { ...state.wasm, ...action.payload };
        }
      });
  }
});

// 导出actions
export const {
  setMatrix,
  setReinforcement,
  setVolumeRatio,
  triggerSyncCalculation,
  resetCalculation,
  updateWasmStatus
} = materialSlice.actions;

// 导出selectors
export const selectMaterial = (state) => state.material;
export const selectMatrix = (state) => state.material.matrix;
export const selectReinforcement = (state) => state.material.reinforcement;
export const selectVolumeRatio = (state) => state.material.volumeRatio;
export const selectResult = (state) => state.material.result;
export const selectWasmStatus = (state) => state.material.wasm;
export const selectCalculationStatus = (state) => state.material.calculationStatus;
export const selectIsResultValid = (state) => {
  const { result } = state.material;
  return result.tensileStrength !== null &&
         !isNaN(result.tensileStrength) &&
         result.elasticModulus !== null &&
         !isNaN(result.elasticModulus);
};

// 导出reducer
export default materialSlice.reducer;
