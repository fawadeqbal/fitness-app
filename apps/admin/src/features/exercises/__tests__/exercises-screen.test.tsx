import { screen, waitFor, within } from '@testing-library/react';

import { createFakeServices, makeExercise } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { filterExercises } from '../components/filter-exercises';
import { ExercisesScreen } from '../index';

const plank = makeExercise({
  id: 'plank',
  name: { en: 'Plank', ur: 'پلانک' },
  primaryMuscles: ['abs'],
  setKind: 'timed',
  isPublished: false,
});

describe('ExercisesScreen', () => {
  it('lists the library and filters by status and name', async () => {
    const { user } = renderWithServices(
      <ExercisesScreen />,
      createFakeServices({ exercises: [makeExercise(), plank] }),
    );
    const table = await screen.findByRole('table', { name: 'Exercises' });
    expect(within(table).getByText('Push-up')).toBeInTheDocument();
    expect(within(table).getByText('Draft')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Show'), 'draft');
    expect(within(table).queryByText('Push-up')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Show'), 'all');
    await user.type(screen.getByRole('searchbox', { name: 'Search exercises' }), 'zzz');
    expect(await screen.findByText('No exercises match')).toBeInTheDocument();
  });

  it('creates an exercise with an id made from its name, after fixing validation errors', async () => {
    const services = createFakeServices({ exercises: [] });
    const { user } = renderWithServices(<ExercisesScreen />, services);
    expect(await screen.findByText('No exercises yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New exercise' }));
    const drawer = await screen.findByRole('dialog', { name: 'New exercise' });

    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    expect(await within(drawer).findByText('Required')).toBeInTheDocument();
    expect(within(drawer).getByText('Pick between 1 and 4 main muscles')).toBeInTheDocument();
    expect(services.exercises.create).not.toHaveBeenCalled();

    await user.type(within(drawer).getByLabelText('Name (English)'), 'Goblet Squat');
    expect(within(drawer).getByLabelText('Id')).toHaveValue('goblet-squat');
    const mainMuscles = within(drawer).getByRole('group', { name: 'Main muscles' });
    await user.click(within(mainMuscles).getByLabelText('Quads'));
    await user.click(within(mainMuscles).getByLabelText('Glutes'));
    await user.selectOptions(within(drawer).getByLabelText('Type'), 'strength');
    await user.selectOptions(within(drawer).getByLabelText('Movement'), 'squat');
    const kit = within(drawer).getByRole('group', { name: 'Kit needed' });
    await user.click(within(kit).getByLabelText('Kettlebell'));
    await user.type(
      within(drawer).getByLabelText('How to do it (English)'),
      'Hold the bell at your chest.{enter}Sit down between your knees.',
    );
    await user.type(
      within(drawer).getByLabelText('Common mistakes (English)'),
      'Rounding | Chest up.',
    );
    await user.click(within(drawer).getByRole('switch', { name: 'Published' }));
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(services.exercises.create).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'goblet-squat',
          name: { en: 'Goblet Squat', ur: '' },
          primaryMuscles: ['quads', 'glutes'],
          pattern: 'squat',
          kit: ['kettlebell'],
          steps: { en: ['Hold the bell at your chest.', 'Sit down between your knees.'], ur: [] },
          mistakes: [{ title: { en: 'Rounding', ur: '' }, fix: { en: 'Chest up.', ur: '' } }],
          isPublished: true,
        }),
      ),
    );
    expect(await screen.findByText('Saved')).toBeInTheDocument();
  });

  it('edits an exercise without changing its id', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<ExercisesScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Edit Push-up' }));
    const drawer = await screen.findByRole('dialog', { name: 'Edit Push-up' });
    expect(within(drawer).getByLabelText('Id')).toHaveAttribute('readonly');
    await user.clear(within(drawer).getByLabelText('Coaching tip (English)'));
    await user.type(
      within(drawer).getByLabelText('Coaching tip (English)'),
      'Elbows at 45 degrees.',
    );
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(services.exercises.update).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'push-up', tip: { en: 'Elbows at 45 degrees.', ur: '' } }),
      ),
    );
  });

  it('deletes an exercise and brings it back with undo', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<ExercisesScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Edit Push-up' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }),
    );
    await waitFor(() => expect(services.exercises.remove).toHaveBeenCalledWith('push-up'));
    expect(await screen.findByText('Push-up was deleted')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(services.exercises.create).toHaveBeenCalledWith(makeExercise()));
    expect(await screen.findByRole('button', { name: 'Edit Push-up' })).toBeInTheDocument();
  });

  it('shows a duplicate id as a plain message', async () => {
    const services = createFakeServices({ exercises: [] });
    services.exercises.create.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'validation',
      messageKey: 'errors.conflict',
    });
    const { user } = renderWithServices(<ExercisesScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'New exercise' }));
    const drawer = await screen.findByRole('dialog');
    await user.type(within(drawer).getByLabelText('Name (English)'), 'Push-up');
    await user.click(
      within(within(drawer).getByRole('group', { name: 'Main muscles' })).getByLabelText('Chest'),
    );
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    expect(
      await within(drawer).findByText('An item with that id already exists.'),
    ).toBeInTheDocument();
  });
});

describe('filterExercises', () => {
  it('matches the Urdu name and the id too', () => {
    expect(filterExercises([makeExercise(), plank], 'پلانک', 'all')).toEqual([plank]);
    expect(filterExercises([makeExercise(), plank], 'PUSH', 'published')).toEqual([makeExercise()]);
  });
});
