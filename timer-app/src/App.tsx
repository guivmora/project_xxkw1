import { useState, useEffect, useRef } from "react";

export default function TimerApp() {
  const [mode, setMode] = useState<"progressive" | "regressive">("progressive");
  const [inputMinutes, setInputMinutes] = useState<number>(0);
  const [inputSeconds, setInputSeconds] = useState<number>(30);
  const [time, setTime] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [showPopup, setShowPopup] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  const totalInputTime = inputMinutes * 60 + inputSeconds;

  useEffect(() => {
    let timer: NodeJS.Timer;
    if (running) {
      timer = setInterval(() => {
        setTime((prev) => {
          if (mode === "progressive") {
            if (prev + 1 >= totalInputTime) {
              handleEnd();
              return totalInputTime;
            }
            return prev + 1;
          } else {
            if (prev <= 1) {
              handleEnd();
              return 0;
            }
            return prev - 1;
          }
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [running, mode, totalInputTime]);

  const handleEnd = () => {
    setRunning(false);
    setShowPopup(true);

    // Beep intermitente por 5 segundos
    let count = 0;
    const beepInterval = setInterval(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      count++;
      if (count >= 5) clearInterval(beepInterval);
    }, 1000);
  };

  const startTimer = () => {
    setTime(mode === "progressive" ? 0 : totalInputTime);
    setRunning(true);
    setShowPopup(false);
  };

  const stopTimer = () => setRunning(false);

  const resetTimer = () => {
    setRunning(false);
    setTime(mode === "progressive" ? 0 : totalInputTime);
    setShowPopup(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const radius = 60;
  const stroke = 6;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const progress =
    mode === "progressive"
      ? (time / totalInputTime) * circumference
      : ((totalInputTime - time) / totalInputTime) * circumference;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-800 text-white p-4 space-y-6">
      <h1 className="font-bold text-center text-2xl">Fechar tasks</h1>

      {/* Seleção do modo */}
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value as "progressive" | "regressive")}
        className="bg-gray-700 rounded p-2 text-sm"
      >
        <option value="progressive">Progressivo</option>
        <option value="regressive">Regressivo</option>
      </select>

      {/* Input minutos e segundos */}
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          <label className="text-xs mb-1">Minutos</label>
          <input
            type="number"
            min={0}
            value={inputMinutes}
            onChange={(e) => setInputMinutes(Number(e.target.value))}
            className="w-16 text-center text-black rounded p-1"
          />
        </div>
        <div className="flex flex-col items-center">
          <label className="text-xs mb-1">Segundos</label>
          <input
            type="number"
            min={0}
            max={59}
            value={inputSeconds}
            onChange={(e) => setInputSeconds(Number(e.target.value))}
            className="w-16 text-center text-black rounded p-1"
          />
        </div>
      </div>

      {/* Cronômetro circular */}
      <div className="relative w-[140px] h-[140px]">
        <svg height={radius * 2} width={radius * 2}>
          <circle
            stroke="#555"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke="#22c55e"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-2xl font-mono">
          {formatTime(time)}
        </div>
      </div>

      {/* Botões */}
      <div className="flex gap-4">
        {!running ? (
          <button onClick={startTimer} className="bg-green-500 px-4 py-2 rounded">
            Start
          </button>
        ) : (
          <button onClick={stopTimer} className="bg-yellow-500 px-4 py-2 rounded">
            Stop
          </button>
        )}
        <button onClick={resetTimer} className="bg-red-500 px-4 py-2 rounded">
          Reset
        </button>
      </div>

      {/* Áudio */}
      <audio
        ref={audioRef}
        src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
        preload="auto"
      />

      {/* POP-UP */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-white text-black w-[200px] h-[200px] flex flex-col items-center justify-center rounded-xl p-4 shadow-lg space-y-4">
            <h2 className="text-lg font-bold">Tempo Esgotado!</h2>
            <div className="text-2xl font-mono">{formatTime(time)}</div>
            <button
              onClick={() => setShowPopup(false)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}