import { useState, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { Controls, UI, Meter } from './shared'
import { VoiceInput } from './Voice'
import { Exercise } from './Academy'
import { ProfileForm } from './Home'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
function mount(node: ReactNode, live = false) {
  const change = vi.fn(),
    notify = vi.fn()
  render(
    <MemoryRouter>
      <UI.Provider
        value={{
          settings: { language: 'en', large: false, theme: 'light' },
          lang: 'en',
          user: null,
          change,
          notify,
          t: (en) => en,
          health: { live, roles: [], used: 0, limit: 20, scenarios: {} },
        }}
      >
        {node}
      </UI.Provider>
    </MemoryRouter>,
  )
  return { change, notify }
}
it('keeps speech optional and makes transcripts editable', async () => {
  function Respond() {
    const [v, set] = useState('My answer')
    return <VoiceInput value={v} change={set} />
  }
  mount(<Respond />)
  expect(screen.queryByText('Record answer')).toBeNull()
  const answer = screen.getByRole('textbox', { name: 'Your answer' })
  await userEvent.type(answer, ' is SQL')
  expect(answer).toHaveValue('My answer is SQL')
})
it('requests permissions only when recording is selected and recovers from denial', async () => {
  const denied = vi.fn().mockRejectedValue(new Error('Permission denied'))
  Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia: denied },
    configurable: true,
  })
  vi.stubGlobal('MediaRecorder', class {})
  const { notify } = mount(<VoiceInput value="" change={vi.fn()} />, true)
  expect(denied).not.toHaveBeenCalled()
  await userEvent.click(screen.getByText('Record answer'))
  expect(notify).toHaveBeenCalledWith(
    'Microphone unavailable. Check browser permissions or type your answer.',
    true,
  )
  expect(screen.getByRole('textbox')).toBeEnabled()
})
it('permits theme and language changes by accessible name', async () => {
  const { change } = mount(<Controls />)
  await userEvent.selectOptions(screen.getByLabelText('Language'), 'hi')
  await userEvent.click(screen.getByLabelText('Switch theme'))
  expect(change).toHaveBeenCalledWith({ language: 'hi' })
  expect(change).toHaveBeenCalledWith({ theme: 'dark' })
})
it('requires a learner name before starting', async () => {
  mount(<ProfileForm />)
  const next = screen.getByText('Start diagnostic')
  expect(next).toBeDisabled()
  await userEvent.type(screen.getByLabelText('Your name'), 'Mira')
  expect(next).toBeEnabled()
})
it('submits the selected option and hint flag and renders feedback as text', async () => {
  const send = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        score: 100,
        mastery: 64,
        feedback: '<b>Good</b>',
        columns: [],
        rows: [],
      }),
    ),
  )
  vi.stubGlobal('fetch', send)
  mount(
    <Exercise
      part="quiz"
      level={1}
      slug="variables"
      task={{
        prompt: 'Which type?',
        kind: 'choice',
        starter: '',
        hint: 'Text',
        options: ['str', 'int'],
      }}
    />,
  )
  expect(screen.getByText('Check answer')).toBeDisabled()
  await userEvent.click(screen.getByText('Use hint'))
  await userEvent.click(screen.getByText('str'))
  await userEvent.click(screen.getByText('Check answer'))
  expect(await screen.findByText('<b>Good</b>')).toBeVisible()
  expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
    slug: 'variables',
    answer: 'str',
    hint: true,
  })
})
it('keeps real zero scores visible to assistive technology', () => {
  mount(<Meter score={0} />)
  expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0')
})
