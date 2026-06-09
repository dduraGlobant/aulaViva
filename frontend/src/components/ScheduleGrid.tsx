import { cn, DAYS_ES, CLASS_COLORS } from '@/lib/utils';

interface ScheduleBlock {
  subject: string;
  startTime: string;
  endTime: string;
  dayOfWeek: number; // 0=Mon
  colorCode?: string | null;
  roomName?: string;
}

interface ScheduleGridProps {
  blocks: ScheduleBlock[];
  hours?: string[];
}

const DEFAULT_HOURS = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00'];

export function ScheduleGrid({ blocks, hours = DEFAULT_HOURS }: ScheduleGridProps) {
  const getBlock = (day: number, hour: string) => {
    const [h] = hour.split(':').map(Number);
    return blocks.find((b) => {
      const [bh] = b.startTime.split(':').map(Number);
      return b.dayOfWeek === day && bh === h;
    });
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200">
      <table className="w-full text-xs border-collapse min-w-[600px]">
        <thead>
          <tr className="bg-stone-50">
            <th className="w-14 px-2 py-2.5 text-stone-400 font-medium border-r border-stone-100"></th>
            {DAYS_ES.slice(0, 5).map((d) => (
              <th key={d} className="px-2 py-2.5 text-center text-stone-600 font-semibold border-r border-stone-100 last:border-r-0">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hours.map((hour, ri) => (
            <tr key={hour} className={cn('border-t border-stone-100', ri % 2 === 0 ? 'bg-white' : 'bg-stone-50/50')}>
              <td className="px-2 py-1 text-stone-400 font-medium border-r border-stone-100 text-center">{hour}</td>
              {[0, 1, 2, 3, 4].map((day) => {
                const block = getBlock(day, hour);
                const color = block ? CLASS_COLORS[block.dayOfWeek % CLASS_COLORS.length] : null;
                return (
                  <td key={day} className="p-1 border-r border-stone-100 last:border-r-0 min-h-[40px]">
                    {block && color && (
                      <div className={cn('rounded-lg px-2 py-1 border', color.bg, color.border, color.text)}>
                        <div className="font-semibold truncate">{block.subject}</div>
                        {block.roomName && <div className="opacity-70 truncate">{block.roomName}</div>}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
