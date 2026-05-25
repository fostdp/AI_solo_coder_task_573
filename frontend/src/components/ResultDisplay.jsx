export default function ResultDisplay({ result, loading }) {
  if (loading) {
    return (
      <div className="glass-card p-6 rounded-xl">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-white/20 rounded w-1/3"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-white/20 rounded"></div>
            <div className="h-24 bg-white/20 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="glass-card p-6 rounded-xl text-center">
        <div className="text-5xl mb-4">🔬</div>
        <p className="text-white/60">选择材料并设置体积比</p>
        <p className="text-white/40 text-sm mt-1">查看复合材料力学性能</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
        计算结果
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">💪</span>
            <span className="text-white/70 text-sm">拉伸强度</span>
          </div>
          <div className="text-3xl font-bold text-emerald-400">
            {result.tensileStrength}
            <span className="text-lg text-white/50 ml-1">MPa</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">📏</span>
            <span className="text-white/70 text-sm">弹性模量</span>
          </div>
          <div className="text-3xl font-bold text-amber-400">
            {result.elasticModulus}
            <span className="text-lg text-white/50 ml-1">GPa</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-5 rounded-xl">
        <h4 className="text-white/80 font-medium mb-4">材料组成</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-6 h-6 rounded-full border-2 border-white/30"
                style={{ backgroundColor: result.matrixColor }}
              />
              <span className="text-white">{result.matrixName}</span>
            </div>
            <span className="text-white/80 font-mono">{result.matrixVolume}%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-6 h-6 rounded-full border-2 border-white/30"
                style={{ backgroundColor: result.reinforcementColor }}
              />
              <span className="text-white">{result.reinforcementName}</span>
            </div>
            <span className="text-white/80 font-mono">{result.reinforcementVolume}%</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-5 rounded-xl">
        <h4 className="text-white/80 font-medium mb-3">📝 混合法则公式</h4>
        <div className="space-y-2 text-sm text-white/60 font-mono">
          <p>E<sub>c</sub> = V<sub>m</sub>·E<sub>m</sub> + V<sub>r</sub>·E<sub>r</sub></p>
          <p>σ<sub>c</sub> = V<sub>m</sub>·σ<sub>m</sub> + V<sub>r</sub>·σ<sub>r</sub></p>
        </div>
      </div>
    </div>
  );
}
