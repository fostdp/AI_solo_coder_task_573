import { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import store from './store';
import {
  setMatrix,
  setReinforcement,
  setVolumeRatio,
  selectResult,
  selectMatrix,
  selectReinforcement,
  selectVolumeRatio,
  selectWasmStatus,
  selectIsResultValid,
  initializeWasm,
  pollWasmStatus
} from './store/slices/materialSlice';
import MaterialSelector from './components/MaterialSelector';
import VolumeRatioInput from './components/VolumeRatioInput';
import ResultDisplay from './components/ResultDisplay';
import ThreeViewer from './components/ThreeViewer';

// 材料颜色映射
const materialColors = {
  resin: '#8B4513',
  cement: '#808080',
  carbon: '#1a1a1a',
  glass: '#e6e6e6'
};

// 主应用内容组件
function AppContent() {
  const dispatch = useDispatch();

  // 从Redux获取状态
  const matrix = useSelector(selectMatrix);
  const reinforcement = useSelector(selectReinforcement);
  const volumeRatio = useSelector(selectVolumeRatio);
  const result = useSelector(selectResult);
  const wasmStatus = useSelector(selectWasmStatus);
  const isResultValid = useSelector(selectIsResultValid);

  // 初始化WASM
  useEffect(() => {
    dispatch(initializeWasm());

    // 每500ms轮询一次WASM状态，直到就绪
    const pollInterval = setInterval(() => {
      if (!wasmStatus.ready) {
        dispatch(pollWasmStatus());
      } else {
        clearInterval(pollInterval);
      }
    }, 500);

    return () => clearInterval(pollInterval);
  }, [dispatch, wasmStatus.ready]);

  // 材料选择处理
  const handleMatrixChange = (newMatrix) => {
    dispatch(setMatrix(newMatrix));
  };

  const handleReinforcementChange = (newReinforcement) => {
    // 兼容新旧命名：carbon_fiber -> carbon
    const normalized = newReinforcement.replace('_fiber', '');
    dispatch(setReinforcement(normalized));
  };

  const handleVolumeRatioChange = (newRatio) => {
    dispatch(setVolumeRatio(newRatio));
  };

  // 转换旧命名（保持组件兼容性）
  const reinforcementForSelector = reinforcement === 'carbon' ? 'carbon_fiber' :
    reinforcement === 'glass' ? 'glass_fiber' : reinforcement;

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-white flex items-center gap-3">
              <span className="text-4xl float-animation">🔬</span>
              复合材料调配模拟器
            </h1>
            <p className="text-white/60 mt-2 ml-1">
              Composite Material Simulator - 基于混合法则的力学性能预测
            </p>
          </div>
          {!wasmStatus.ready && (
            <div className="glass-card px-4 py-2 rounded-lg flex items-center gap-2">
              {wasmStatus.loading ? (
                <>
                  <div className="w-3 h-3 border-2 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sky-400 text-sm">⚡ WASM加载中...</span>
                </>
              ) : (
                <span className="text-amber-400 text-sm">⚠️ JS回退模式</span>
              )}
            </div>
          )}
          {wasmStatus.ready && result.wasmUsed && (
            <div className="glass-card px-4 py-2 rounded-lg">
              <span className="text-emerald-400 text-sm">⚡ WASM加速模式</span>
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
        <div className="lg:col-span-4 space-y-6 overflow-y-auto custom-scrollbar pr-2">
          <MaterialSelector
            matrix={matrix}
            reinforcement={reinforcementForSelector}
            onMatrixChange={handleMatrixChange}
            onReinforcementChange={handleReinforcementChange}
          />

          <VolumeRatioInput
            value={volumeRatio}
            onChange={handleVolumeRatioChange}
          />

          <ResultDisplay
            result={isResultValid ? result : null}
            loading={!isResultValid && wasmStatus.loading}
          />
        </div>

        <div className="lg:col-span-8">
          <div className="glass-card h-full p-4 rounded-2xl">
            <ThreeViewer
              matrixColor={materialColors[matrix]}
              reinforcementColor={materialColors[reinforcement]}
              volumeRatio={volumeRatio}
            />
          </div>
        </div>
      </div>

      <footer className="mt-6 text-center text-white/40 text-sm">
        <p>💡 提示：调整体积比可以观察复合材料微观结构和力学性能的变化</p>
        {result.fallback && (
          <p className="text-amber-400/60 mt-1">
            当前使用JavaScript回退计算，WASM加载完成后将自动切换
          </p>
        )}
      </footer>
    </div>
  );
}

// 根组件 - 包裹Redux Provider
function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
