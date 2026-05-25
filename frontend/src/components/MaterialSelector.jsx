const matrixOptions = [
  { value: 'resin', label: '树脂', color: '#8B4513', description: '轻质、耐腐蚀性好' },
  { value: 'cement', label: '水泥', color: '#808080', description: '高强度、成本低' }
];

const reinforcementOptions = [
  { value: 'carbon_fiber', label: '碳纤维', color: '#1a1a1a', description: '高强度、高模量' },
  { value: 'glass_fiber', label: '玻璃纤维', color: '#e6e6e6', description: '绝缘性好、成本低' }
];

export default function MaterialSelector({ matrix, reinforcement, onMatrixChange, onReinforcementChange }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-600"></span>
          基体材料
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {matrixOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onMatrixChange(option.value)}
              className={`material-btn p-4 rounded-xl text-left transition-all ${
                matrix === option.value
                  ? 'bg-sky-500/30 border-2 border-sky-400'
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-8 h-8 rounded-full border-2 border-white/30"
                  style={{ backgroundColor: option.color }}
                />
                <span className="font-semibold text-white">{option.label}</span>
              </div>
              <p className="text-xs text-white/60">{option.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-gray-400"></span>
          增强体材料
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {reinforcementOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onReinforcementChange(option.value)}
              className={`material-btn p-4 rounded-xl text-left transition-all ${
                reinforcement === option.value
                  ? 'bg-sky-500/30 border-2 border-sky-400'
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-8 h-8 rounded-full border-2 border-white/30"
                  style={{ backgroundColor: option.color }}
                />
                <span className="font-semibold text-white">{option.label}</span>
              </div>
              <p className="text-xs text-white/60">{option.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
