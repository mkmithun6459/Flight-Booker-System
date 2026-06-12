import type { Seat } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface Props {
  seats: Seat[];
  selectedSeatId: string | null;
  onSelect: (seat: Seat) => void;
}

const classColors = {
  first: "bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-300",
  business: "bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-300",
  economy: "bg-green-100 border-green-300 text-green-800 dark:bg-green-900/40 dark:border-green-700 dark:text-green-300",
};

export default function SeatMap({ seats, selectedSeatId, onSelect }: Props) {
  // Group seats by row
  const rows: Record<string, Seat[]> = {};
  for (const seat of seats) {
    const row = seat.seatNumber.slice(0, -1);
    if (!rows[row]) rows[row] = [];
    rows[row].push(seat);
  }

  const sortedRows = Object.entries(rows).sort(([a], [b]) => Number(a) - Number(b));

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded border-2 bg-amber-100 border-amber-300 dark:bg-amber-900/40 dark:border-amber-700" />
          First Class
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded border-2 bg-blue-100 border-blue-300 dark:bg-blue-900/40 dark:border-blue-700" />
          Business
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded border-2 bg-green-100 border-green-300 dark:bg-green-900/40 dark:border-green-700" />
          Economy
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded border-2 bg-muted border-border" />
          Taken
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded border-2 bg-primary border-primary" />
          Selected
        </span>
      </div>

      {/* Column headers */}
      <div className="flex gap-1 justify-center">
        <div className="w-8" />
        {["A", "B", "C", "", "D", "E", "F"].map((col, i) => (
          <div key={i} className="w-9 text-center text-xs font-medium text-muted-foreground">{col}</div>
        ))}
      </div>

      {/* Seat rows */}
      <div className="space-y-1 max-h-96 overflow-y-auto pr-1">
        {sortedRows.map(([rowNum, rowSeats]) => {
          const sorted = [...rowSeats].sort((a, b) => a.seatNumber.localeCompare(b.seatNumber));
          const left = sorted.slice(0, 3);
          const right = sorted.slice(3);
          return (
            <div key={rowNum} className="flex gap-1 justify-center items-center">
              <div className="w-8 text-center text-xs text-muted-foreground">{rowNum}</div>
              {left.map((seat) => (
                <SeatButton key={seat.id} seat={seat} selected={selectedSeatId === seat.id} onSelect={onSelect} />
              ))}
              <div className="w-9" />
              {right.map((seat) => (
                <SeatButton key={seat.id} seat={seat} selected={selectedSeatId === seat.id} onSelect={onSelect} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SeatButton({ seat, selected, onSelect }: { seat: Seat; selected: boolean; onSelect: (s: Seat) => void }) {
  const taken = !seat.isAvailable;
  return (
    <button
      disabled={taken}
      onClick={() => onSelect(seat)}
      title={`${seat.seatNumber} — ${seat.class} — $${seat.price}`}
      className={cn(
        "w-9 h-9 rounded text-xs font-medium border-2 transition-all",
        taken
          ? "bg-muted border-border text-muted-foreground cursor-not-allowed opacity-50"
          : selected
          ? "bg-primary border-primary text-primary-foreground shadow-md scale-105"
          : cn(classColors[seat.class as keyof typeof classColors], "hover:scale-105 hover:shadow cursor-pointer")
      )}
    >
      {seat.seatNumber.slice(-1)}
    </button>
  );
}
