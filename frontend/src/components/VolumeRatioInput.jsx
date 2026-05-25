export default function VolumeRatioInput({ value, onChange }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-sky-400"></span>
        增强体体积分数
      </h3>
      
      <div className="glass-card p-5 rounded-xl">
        <div className="flex justify-between items-center mb-4">
          <span className="text-white/70 text-sm">基体: {100 - value}%</span>
          <span className="text-2xl font-bold text-sky-400">{value}%</span>
          <span className="text-white/70 text-sm">增强体: {value}%</span>
        </div>
        
        <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
            style={{
              width: `${value}%`,
              background: 'linear-gradient(90deg, #8B4513 0%, #0ea5e9 50%, #1a1a1a 100%)'
            }}
          />
        </div>
        
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full mt-4 h-2 bg-transparent appearance-none cursor-pointer slider-thumb"
          style={{
            background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${value}%, #374151 ${value}%, #374151 100%)`
          }}
        />
        
        <div className="flex justify-between mt-2 text-xs text-white/50">
          <span>0%</span>
          <span>纯基体</span>
          <span>50%</span>
          <span>平衡配比</span>
          <span>100%</span>
          <span>纯增强体</span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[0, 25, 50, 75, 100].map((preset) => (
          <button
            key={preset}
            onClick={() => onChange(preset)}
            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
              value === preset
                ? 'bg-sky-500 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            {preset}%
          </button>
        ))}
      </div>
    </div>
  );
}
