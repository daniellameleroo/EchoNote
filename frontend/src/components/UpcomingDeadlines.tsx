import type { Deadline } from "../api";

interface Props {
  deadlines: Deadline[];
}


function daysAway(dueDate: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  const days = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export default function UpcomingDeadlines({ deadlines }: Props) {
  if (deadlines.length === 0) return null; 

  return (
    <section className="deadlines" aria-labelledby="deadlines-heading">
      <h2 id="deadlines-heading">Coming up</h2>
      <ul>
        {deadlines.map((d) => (
          <li key={d.id}>
            <span className={d.due_date ? "deadline-when" : "deadline-when no-date"}>
              {d.due_date ? daysAway(d.due_date) : "Date not set"}
            </span>
            <span className="deadline-title">{d.title}</span>
            <span className="deadline-detail">
              {d.course}
              {d.due_date && (
                <>
                  {", "}
                  <time dateTime={d.due_date}>
                    {new Date(`${d.due_date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
                  </time>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}