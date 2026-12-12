import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; reason?: string };

function loadSuggestions() {
  const userEmail = 'mona@example.com';
  return getJson<{ suggestions: Workout[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  ).then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadSuggestions}
      emptyMessage="No workout suggestions available."
      renderItem={(workout) => workout.reason ? `${workout.title}: ${workout.reason}` : workout.title}
    />
  );
}
