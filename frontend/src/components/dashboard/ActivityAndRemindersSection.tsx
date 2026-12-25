import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock,
  Lightbulb,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import {
  DEMO_ACTIVITIES,
  DEMO_INSIGHTS,
  INITIAL_DEMO_REMINDERS,
  type ReminderDemoItem,
} from '@/data/dashboardDemoData';
import { cn } from '@/utils/cn';

export function ActivityAndRemindersSection() {
  const [reminders, setReminders] = useState<ReminderDemoItem[]>(
    INITIAL_DEMO_REMINDERS
  );

  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  return (
    <section
      aria-label="Farming activity, reminders, and insights"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Recent Farming Activity */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-agri-600" />
            <h2 className="font-display text-base font-semibold text-ink-primary">
              Recent Activity
            </h2>
          </div>
          <Badge tone="neutral">Demo</Badge>
        </div>

        <ul className="mt-4 space-y-3">
          {DEMO_ACTIVITIES.map((activity) => (
            <li
              key={activity.id}
              className="flex items-start gap-3 rounded-xl bg-surface-muted/60 p-3 border border-border-subtle/80"
            >
              <span
                aria-hidden="true"
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-agri-600"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-primary">
                  {activity.title}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {activity.plot} · {activity.timestamp}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* Important Farming Reminders */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-agri-600" />
            <h2 className="font-display text-base font-semibold text-ink-primary">
              Farming Reminders
            </h2>
          </div>
          <Badge tone="neutral">Interactive Demo</Badge>
        </div>

        <ul className="mt-4 space-y-2.5">
          {reminders.map((reminder) => (
            <li key={reminder.id}>
              <button
                type="button"
                onClick={() => toggleReminder(reminder.id)}
                aria-pressed={reminder.completed}
                className={cn(
                  'w-full flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
                  reminder.completed
                    ? 'bg-surface-muted/40 border-border-subtle/70 opacity-75'
                    : 'bg-surface border-border-subtle hover:border-agri-500/40'
                )}
              >
                {reminder.completed ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-agri-600" />
                ) : (
                  <Circle className="h-4 w-4 mt-0.5 shrink-0 text-ink-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'text-sm font-medium text-ink-primary',
                      reminder.completed && 'line-through text-ink-muted'
                    )}
                  >
                    {reminder.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-ink-muted">
                    <span>Due: {reminder.dueLabel}</span>
                    {reminder.priority === 'High' && !reminder.completed && (
                      <span className="font-semibold text-amber-700">
                        · Priority
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {/* Compact Farming Insights */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-harvest-gold" />
            <h2 className="font-display text-base font-semibold text-ink-primary">
              Farming Insights
            </h2>
          </div>
          <Badge tone="success">Rabi Guide</Badge>
        </div>

        <div className="mt-4 space-y-3">
          {DEMO_INSIGHTS.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl border border-border-subtle bg-agri-50/40 p-3.5"
            >
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-forest-800">
                {insight.tag}
              </span>
              <h3 className="mt-1 font-display text-sm font-semibold text-ink-primary">
                {insight.title}
              </h3>
              <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                {insight.summary}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
