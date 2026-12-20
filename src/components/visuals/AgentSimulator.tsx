import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward, Bot, Sparkles } from 'lucide-react';

type AgentMode = 'reflex' | 'model' | 'goal';
type CellState = 'clean' | 'dirt' | 'wall';

const ROWS = 4;
const COLS = 5;

function createInitialGrid(): CellState[][] {
  return [
    ['clean', 'dirt', 'clean', 'clean', 'dirt'],
    ['clean', 'wall', 'clean', 'dirt', 'clean'],
    ['dirt', 'clean', 'clean', 'wall', 'clean'],
    ['clean', 'clean', 'dirt', 'clean', 'clean'],
  ];
}

function bfsNextStep(
  grid: CellState[][],
  startR: number,
  startC: number,
  target: (r: number, c: number) => boolean
): [number, number] | null {
  const queue: { r: number; c: number; first?: [number, number] }[] = [{ r: startR, c: startC }];
  const seen = new Set<string>([`${startR},${startC}`]);
  const dirs: [number, number][] = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (!(cur.r === startR && cur.c === startC) && target(cur.r, cur.c)) {
      return cur.first ?? [cur.r, cur.c];
    }
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !seen.has(key) && grid[nr][nc] !== 'wall') {
        seen.add(key);
        queue.push({ r: nr, c: nc, first: cur.first ?? [nr, nc] });
      }
    }
  }
  return null;
}

export function AgentSimulator() {
  const [grid, setGrid] = useState<CellState[][]>(createInitialGrid);
  const [agentMode, setAgentMode] = useState<AgentMode>('goal');
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [visited, setVisited] = useState<string[]>(['0,0']);
  const [steps, setSteps] = useState(0);
  const [cleaned, setCleaned] = useState(0);
  const [lastAction, setLastAction] = useState('Ready');
  const [lastPercept, setLastPercept] = useState('[Clean, Pos (0,0)]');
  const [running, setRunning] = useState(false);
  const [tool, setTool] = useState<'dirt' | 'wall'>('dirt');

  const dirtRemaining = grid.flat().filter((c) => c === 'dirt').length;

  const reset = (keepGrid = false) => {
    setRunning(false);
    if (!keepGrid) setGrid(createInitialGrid());
    setPos([0, 0]);
    setVisited(['0,0']);
    setSteps(0);
    setCleaned(0);
    setLastAction('Ready');
    setLastPercept('[Clean, Pos (0,0)]');
  };

  const stepOnce = () => {
    const [r, c] = pos;
    const cell = grid[r][c];
    const perceptText = `[${cell === 'dirt' ? 'Dirty' : 'Clean'}, (${r},${c})]`;
    setLastPercept(perceptText);

    if (cell === 'dirt') {
      setGrid((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? 'clean' : v))));
      setCleaned((n) => n + 1);
      setSteps((s) => s + 1);
      setLastAction('Suck (Clean tile)');
      return;
    }

    const dirs: { dr: number; dc: number; name: string }[] = [
      { dr: 0, dc: 1, name: 'Move Right' },
      { dr: 1, dc: 0, name: 'Move Down' },
      { dr: 0, dc: -1, name: 'Move Left' },
      { dr: -1, dc: 0, name: 'Move Up' },
    ];

    if (agentMode === 'reflex') {
      // Simple reflex agent has NO memory: prefers Right if clear, else Left (classic loop risk!)
      const valid = dirs.filter(({ dr, dc }) => {
        const nr = r + dr;
        const nc = c + dc;
        return nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] !== 'wall';
      });
      const pick =
        valid.find((d) => d.name === 'Move Right') ??
        valid.find((d) => d.name === 'Move Left') ??
        valid[0];
      if (pick) {
        const nr = r + pick.dr;
        const nc = c + pick.dc;
        setPos([nr, nc]);
        setSteps((s) => s + 1);
        setLastAction(`${pick.name} (no memory)`);
      } else {
        setLastAction('Wait (blocked)');
        setRunning(false);
      }
      return;
    }

    if (agentMode === 'model') {
      // Model-based agent remembers visited cells and prefers unvisited neighbors first
      const seenSet = new Set(visited);
      const unvisitedStep = bfsNextStep(grid, r, c, (nr, nc) => !seenSet.has(`${nr},${nc}`));
      if (unvisitedStep) {
        const [nr, nc] = unvisitedStep;
        setPos([nr, nc]);
        setVisited((prev) => (prev.includes(`${nr},${nc}`) ? prev : [...prev, `${nr},${nc}`]));
        setSteps((s) => s + 1);
        setLastAction(`Explore (${nr},${nc})`);
      } else {
        setLastAction('All reachable tiles explored — Stop');
        setRunning(false);
      }
      return;
    }

    // Goal-based agent plans shortest path to nearest remaining dirt cell
    const nextToDirt = bfsNextStep(grid, r, c, (nr, nc) => grid[nr][nc] === 'dirt');
    if (nextToDirt) {
      const [nr, nc] = nextToDirt;
      setPos([nr, nc]);
      setVisited((prev) => (prev.includes(`${nr},${nc}`) ? prev : [...prev, `${nr},${nc}`]));
      setSteps((s) => s + 1);
      setLastAction(`Plan → (${nr},${nc})`);
    } else {
      setLastAction('Goal achieved — Room clean!');
      setRunning(false);
    }
  };

  useEffect(() => {
    if (!running) return;
    if (steps >= 35) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(stepOnce, 420);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, steps, pos, grid, agentMode, visited]);

  const toggleCell = (r: number, c: number) => {
    if (r === pos[0] && c === pos[1]) return;
    setRunning(false);
    setGrid((prev) =>
      prev.map((row, ri) =>
        row.map((v, ci) => {
          if (ri !== r || ci !== c) return v;
          if (tool === 'dirt') return v === 'dirt' ? 'clean' : 'dirt';
          return v === 'wall' ? 'clean' : 'wall';
        })
      )
    );
  };

  const score = cleaned * 10 - steps;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive Grid Stage */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['reflex', 'model', 'goal'] as AgentMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setAgentMode(mode);
                  reset(true);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  agentMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'reflex'
                  ? 'Simple Reflex'
                  : mode === 'model'
                  ? 'Model-Based'
                  : 'Goal-Based'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span>Click tile to toggle:</span>
            <button
              type="button"
              onClick={() => setTool('dirt')}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer ${
                tool === 'dirt'
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Dirt
            </button>
            <button
              type="button"
              onClick={() => setTool('wall')}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer ${
                tool === 'wall'
                  ? 'border-slate-700 bg-slate-100 text-slate-900'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Wall
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2.5 max-w-xl mx-auto my-2">
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const isAgent = pos[0] === r && pos[1] === c;
              const wasVisited = visited.includes(`${r},${c}`) && agentMode !== 'reflex';
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => toggleCell(r, c)}
                  aria-label={`Row ${r} Col ${c} ${cell}`}
                  className={`aspect-square rounded-lg border flex flex-col items-center justify-center relative transition-colors cursor-pointer ${
                    cell === 'wall'
                      ? 'bg-slate-700 border-slate-700 text-slate-200'
                      : isAgent
                      ? 'bg-sky-50 border-sky-500 text-sky-900'
                      : cell === 'dirt'
                      ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                      : wasVisited
                      ? 'bg-slate-50 border-sky-200 text-slate-500 hover:bg-slate-100'
                      : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {isAgent ? (
                    <div className="flex flex-col items-center gap-0.5">
                      <Bot className="w-7 h-7 text-sky-600" />
                      <span className="text-[10px] font-mono font-medium text-sky-700">Agent</span>
                    </div>
                  ) : cell === 'wall' ? (
                    <span className="text-[11px] font-medium">Wall</span>
                  ) : cell === 'dirt' ? (
                    <div className="flex flex-col items-center gap-0.5">
                      <Sparkles className="w-5 h-5 text-amber-600" />
                      <span className="text-[10px] font-medium text-amber-800">Dirt</span>
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-400">
                      {wasVisited ? 'Seen' : `${r},${c}`}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={stepOnce}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <StepForward className="w-4 h-4" />
            Step
          </button>
          <button
            type="button"
            onClick={() => reset(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Agent Readout Deck */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
          <h3 className="text-sm font-semibold text-slate-900">Live Agent Loop</h3>
          <div className="grid grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-xs text-slate-500">Performance Score</div>
              <div className={`text-xl font-mono font-semibold ${score >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {score}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-xs text-slate-500">Dirt Left</div>
              <div className="text-xl font-mono font-semibold text-slate-900">{dirtRemaining}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Percept</span>
              <span className="font-mono text-slate-900">{lastPercept}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Memory (tiles)</span>
              <span className="font-mono text-slate-900">
                {agentMode === 'reflex' ? '0 (none)' : visited.length}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Action</span>
              <span className="font-mono text-sky-700 text-right">{lastAction}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Steps taken</span>
              <span className="font-mono text-slate-900">{steps}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-1.5">
          <div className="font-semibold text-slate-900">
            {agentMode === 'reflex'
              ? 'Watch what happens'
              : agentMode === 'model'
              ? 'Memory prevents loops'
              : 'Planning saves steps'}
          </div>
          <p className="leading-relaxed">
            {agentMode === 'reflex'
              ? 'Simple Reflex has no memory. It bounces between clean tiles and ignores dirt on rows below!'
              : agentMode === 'model'
              ? 'Model-Based keeps an internal map of visited tiles, so it systematically explores the room.'
              : 'Goal-Based runs shortest-path search directly to the nearest remaining dirt tile for a higher score.'}
          </p>
        </div>
      </div>
    </div>
  );
}
