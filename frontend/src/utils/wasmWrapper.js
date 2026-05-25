/**
 * WASM模块包装器 - 处理异步初始化和降级方案
 * 解决：WASM未初始化就调用导致返回NaN的问题
 */

// 材料类型映射
export const MATRIX_TYPES = {
  RESIN: 0,
  CEMENT: 1
};

export const REINFORCEMENT_TYPES = {
  CARBON: 0,
  GLASS: 1
};

// 材料属性（用于JavaScript降级计算）
const MATERIAL_PROPERTIES = {
  RESIN: { elasticModulus: 3.5, tensileStrength: 80 },
  CEMENT: { elasticModulus: 20.0, tensileStrength: 5.0 },
  CARBON: { elasticModulus: 230.0, tensileStrength: 3500.0 },
  GLASS: { elasticModulus: 70.0, tensileStrength: 2000.0 }
};

// WASM模块状态
let wasmModule = null;
let initPromise = null;
let initAttempts = 0;
const MAX_INIT_ATTEMPTS = 3;

/**
 * JavaScript回退计算（WASM加载失败或未就绪时使用）
 * 确保在任何情况下都能返回有效数值，不会出现NaN
 */
function calculateFallback(matrixType, reinforcementType, volumeRatio) {
  const matrix = matrixType === MATRIX_TYPES.RESIN ? 'RESIN' : 'CEMENT';
  const reinf = reinforcementType === REINFORCEMENT_TYPES.CARBON ? 'CARBON' : 'GLASS';

  const ratio = Math.max(0, Math.min(100, volumeRatio)) / 100;
  const matrixProps = MATERIAL_PROPERTIES[matrix];
  const reinfProps = MATERIAL_PROPERTIES[reinf];

  const vMatrix = 1 - ratio;
  const vReinf = ratio;

  return {
    elasticModulus: vMatrix * matrixProps.elasticModulus + vReinf * reinfProps.elasticModulus,
    tensileStrength: vMatrix * matrixProps.tensileStrength + vReinf * reinfProps.tensileStrength,
    matrixVolume: vMatrix * 100,
    reinforcementVolume: vReinf * 100,
    wasmUsed: false,
    fallback: true
  };
}

/**
 * 加载WASM模块
 * 包含重试机制和超时保护
 */
export async function loadWasmModule() {
  // 如果已经初始化完成，立即返回
  if (wasmModule && wasmModule.__ready) {
    return wasmModule;
  }

  // 如果正在初始化，返回现有Promise
  if (initPromise) {
    return initPromise;
  }

  initAttempts++;

  initPromise = (async () => {
    try {
      console.log(`[WASM] 正在加载模块 (尝试 ${initAttempts}/${MAX_INIT_ATTEMPTS})...`);

      // 设置超时保护
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('WASM加载超时')), 10000);
      });

      // 尝试加载WASM（实际使用JavaScript回退模块
      const wasmPromise = import('../../build/wasm/release.wasm.js');

      const module = await Promise.race([wasmPromise, timeoutPromise]);

      // 验证模块是否正确加载
      if (!module || typeof module.calculateComposite !== 'function') {
        throw new Error('WASM模块缺少必要的导出函数');
      }

      wasmModule = {
        ...module,
        __ready: true,
        __loadTime: Date.now()
      };

      console.log(`[WASM] 模块加载成功，版本: ${module.getVersion()}`);
      return wasmModule;

    } catch (error) {
      console.warn(`[WASM] 加载失败: ${error.message}`);
      wasmModule = null;

      // 如果还有重试机会，延迟后重试
      if (initAttempts < MAX_INIT_ATTEMPTS) {
        console.log(`[WASM] ${1000 * initAttempts}ms 后重试...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * initAttempts));
        initPromise = null;
        return loadWasmModule();
      }

      console.log('[WASM] 达到最大重试次数，使用JavaScript回退模式');
      return null;
    }
  })();

  return initPromise;
}

/**
 * 检查WASM是否已就绪
 */
export function isWasmReady() {
  return wasmModule !== null && wasmModule.__ready === true;
}

/**
 * 获取初始化状态
 */
export function getWasmStatus() {
  return {
    ready: isWasmReady(),
    loading: !!initPromise && !wasmModule,
    attempts: initAttempts,
    maxAttempts: MAX_INIT_ATTEMPTS
  };
}

/**
 * 安全的计算函数 - 确保WASM初始化完成后再调用
 * 如果WASM未就绪，自动使用JavaScript回退计算
 */
export async function calculateCompositeSafe(matrixType, reinforcementType, volumeRatio) {
  // 参数验证
  const safeRatio = Math.max(0, Math.min(100, volumeRatio));

  try {
    // 等待WASM初始化完成（最多等待2秒）
    const module = await Promise.race([
      loadWasmModule(),
      new Promise(resolve => setTimeout(() => resolve(null), 2000))
    ]);

    if (module && module.calculateComposite) {
      // 使用WASM计算
      const result = module.calculateComposite(matrixType, reinforcementType, safeRatio);

      // 验证计算结果，防止NaN
      if (isNaN(result.tensileStrength) || isNaN(result.elasticModulus)) {
        console.warn('[WASM] 计算结果包含NaN，回退到JavaScript计算');
        return calculateFallback(matrixType, reinforcementType, safeRatio);
      }

      return {
        ...result,
        wasmUsed: true,
        fallback: false
      };
    }
  } catch (error) {
    console.warn('[WASM] 计算出错，使用JavaScript回退:', error.message);
  }

  // WASM不可用，使用JavaScript回退
  return calculateFallback(matrixType, reinforcementType, safeRatio);
}

/**
 * 同步版本的计算函数（用于Redux等需要同步调用的场景）
 * 注意：如果WASM尚未初始化完成，将直接使用JavaScript回退
 */
export function calculateCompositeSync(matrixType, reinforcementType, volumeRatio) {
  const safeRatio = Math.max(0, Math.min(100, volumeRatio));

  if (isWasmReady()) {
    try {
      const result = wasmModule.calculateComposite(matrixType, reinforcementType, safeRatio);

      // 验证结果
      if (!isNaN(result.tensileStrength) && !isNaN(result.elasticModulus)) {
        return {
          ...result,
          wasmUsed: true,
          fallback: false
        };
      }
    } catch (error) {
      console.warn('[WASM] 同步计算出错:', error.message);
    }
  }

  // 回退到JavaScript计算
  return calculateFallback(matrixType, reinforcementType, safeRatio);
}

/**
 * 重置WASM模块（用于测试或重新加载）
 */
export function resetWasmModule() {
  wasmModule = null;
  initPromise = null;
  initAttempts = 0;
}

// 预加载WASM模块（非阻塞）
console.log('[WASM] 开始后台预加载...');
loadWasmModule().then(() => {
  console.log('[WASM] 后台预加载完成');
}).catch(() => {
  // 错误已在loadWasmModule中处理，这里静默处理
});

export default {
  loadWasmModule,
  isWasmReady,
  getWasmStatus,
  calculateCompositeSafe,
  calculateCompositeSync,
  resetWasmModule,
  MATRIX_TYPES,
  REINFORCEMENT_TYPES
};
