import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

export function MultipleRegressionSimulator() {
  const [size, setSize] = useState(110); // m²
  const [rooms, setRooms] = useState(3);
  const [age, setAge] = useState(8);

  const [wSize, setWSize] = useState(1800); // $ per m²
  const [wRooms, setWRooms] = useState(14000); // $ per room
  const [wAge, setWAge] = useState(-2500); // $ per year
  const [bias] = useState(40000);
  const [scaled, setScaled] = useState(false);

  const cSize = wSize * size;
  const cRooms = wRooms * rooms;
  const cAge = wAge * age;
  const total = Math.max(0, bias + cSize + cRooms + cAge);

  // Standardized weights using realistic std devs: size σ=40, rooms σ=1.2, age σ=10
  const stdSize = wSize * 40;
  const stdRooms = wRooms * 1.2;
  const stdAge = wAge * 10;

  const bars = [
    { label: 'Base (b)', value: bias, color: '#64748B' },
    { label: 'Size', value: cSize, color: '#0284C7' },
    { label: 'Rooms', value: cRooms, color: '#059669' },
    { label: 'Age', value: cAge, color: '#D97706' },
  ];
  const maxAbs = Math.max(...bars.map((x) => Math.abs(x.value)), 50000);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-slate-500">Predicted House Price</div>
            <div className="text-3xl font-mono font-semibold text-slate-900 tabular-nums">
              ${total.toLocaleString()}
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setScaled(false)}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${!scaled ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              Raw Weights
            </button>
            <button
              type="button"
              onClick={() => setScaled(true)}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${scaled ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              Scaled (Z-score)
            </button>
          </div>
        </div>

        {/* Contribution Bars */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-600">Each Feature’s Contribution to Prediction</div>
          {bars.map((item) => {
            const pct = Math.min(100, (Math.abs(item.value) / maxAbs) * 100);
            const neg = item.value < 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-slate-700 font-medium">{item.label}</span>
                  <span className={`font-mono ${neg ? 'text-red-700' : 'text-slate-900'}`}>
                    {neg ? '−' : '+'}${Math.abs(item.value).toLocaleString()}
                  </span>
                </div>
                <div className="h-3.5 bg-slate-100 rounded-md overflow-hidden">
                  <div
                    className="h-full rounded-md transition-all duration-150"
                    style={{ width: `${pct}%`, backgroundColor: neg ? '#DC2626' : item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Weight Comparison Readout */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
          <div className="font-semibold text-slate-900">
            {scaled ? 'Standardized Impact (per 1 std dev shift)' : 'Raw Weights (unit-dependent!)'}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
            <div className="p-2 bg-white border border-slate-200 rounded">
              <div className="text-[10px] text-slate-500">w_size</div>
              <div className="font-semibold text-sky-700">
                {scaled ? `+$${Math.round(stdSize).toLocaleString()}` : `$${wSize}/m²`}
              </div>
            </div>
            <div className="p-2 bg-white border border-slate-200 rounded">
              <div className="text-[10px] text-slate-500">w_rooms</div>
              <div className="font-semibold text-emerald-700">
                {scaled ? `+$${Math.round(stdRooms).toLocaleString()}` : `$${wRooms.toLocaleString()}/rm`}
              </div>
            </div>
            <div className="p-2 bg-white border border-slate-200 rounded">
              <div className="text-[10px] text-slate-500">w_age</div>
              <div className="font-semibold text-amber-700">
                {scaled ? `$${Math.round(stdAge).toLocaleString()}` : `$${wAge.toLocaleString()}/yr`}
              </div>
            </div>
          </div>
          <p className="text-slate-600">
            {scaled
              ? 'With scaling, Size clearly dominates real variance even though its raw per-m² number looked smaller than Rooms!'
              : 'Notice raw w_rooms ($14k) looks 8× bigger than w_size ($1.8k)—only because 1 room is a huge jump compared to 1 m²!'}
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">House Features (x)</h3>
          <button
            type="button"
            onClick={() => {
              setSize(110);
              setRooms(3);
              setAge(8);
              setWSize(1800);
              setWRooms(14000);
              setWAge(-2500);
            }}
            className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-size">Size (x₁)</label>
              <span className="font-mono tabular-nums">{size} m²</span>
            </div>
            <input id="mr-size" type="range" min={40} max={240} step={5} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-rooms">Rooms (x₂)</label>
              <span className="font-mono tabular-nums">{rooms}</span>
            </div>
            <input id="mr-rooms" type="range" min={1} max={6} step={1} value={rooms} onChange={(e) => setRooms(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-age">Age (x₃)</label>
              <span className="font-mono tabular-nums">{age} yrs</span>
            </div>
            <input id="mr-age" type="range" min={0} max={40} step={1} value={age} onChange={(e) => setAge(Number(e.target.value))} />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-4 text-xs">
          <h4 className="font-semibold text-slate-900">Tweak Model Weights (w)</h4>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-ws">w₁ (Size)</label>
              <span className="font-mono text-sky-700 tabular-nums">${wSize}</span>
            </div>
            <input id="mr-ws" type="range" min={500} max={3000} step={100} value={wSize} onChange={(e) => setWSize(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-wr">w₂ (Rooms)</label>
              <span className="font-mono text-emerald-700 tabular-nums">${wRooms.toLocaleString()}</span>
            </div>
            <input id="mr-wr" type="range" min={0} max={30000} step={1000} value={wRooms} onChange={(e) => setWRooms(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <label htmlFor="mr-wa">w₃ (Age)</label>
              <span className="font-mono text-amber-700 tabular-nums">${wAge.toLocaleString()}</span>
            </div>
            <input id="mr-wa" type="range" min={-5000} max={1000} step={250} value={wAge} onChange={(e) => setWAge(Number(e.target.value))} />
          </div>
        </div>
      </div>
    </div>
  );
}
