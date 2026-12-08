import { router } from 'expo-router';
import { HabitSetup } from '../../features/habits/HabitSetup';
import { useStore } from '../../state/Store';

/** 습관 더하기 (홈 칩의 '추가', 나 탭) */
export default function AddHabit() {
  const { habits, addHabits, setActive } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <HabitSetup
      withPlan={false}
      existing={habits.map((h) => h.kind)}
      activeCount={habits.length}
      taken={habits.map((h) => h.buddy)}
      onBackFirst={back}
      onDone={async (list) => {
        const ids = await addHabits(list);
        if (ids[0]) await setActive(ids[0]);
        router.replace('/');
      }}
    />
  );
}
