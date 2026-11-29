import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { LEARN_PROGRESS_STORAGE_KEY, LearnPage } from '../LearnPage'

function renderLearnPage() {
  return render(
    <MemoryRouter>
      <LearnPage />
    </MemoryRouter>,
  )
}

describe('LearnPage clear progress', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('asks for confirmation before wiping lesson progress, and Escape cancels', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      LEARN_PROGRESS_STORAGE_KEY,
      JSON.stringify(['01', '02']),
    )

    renderLearnPage()

    expect(
      await screen.findByText(/2 of 5 lessons marked done/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear progress/i }))

    expect(screen.getByRole('status')).toHaveTextContent(
      /clear all lesson progress/i,
    )
    expect(screen.getByRole('button', { name: /confirm clear progress/i })).toHaveFocus()
    expect(window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY)).toBe(
      JSON.stringify(['01', '02']),
    )

    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: /^clear progress$/i })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /confirm clear progress/i }),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/2 of 5 lessons marked done/i)).toBeInTheDocument()
  })

  it('clears stored progress only after confirm', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      LEARN_PROGRESS_STORAGE_KEY,
      JSON.stringify(['01']),
    )

    renderLearnPage()

    expect(
      await screen.findByText(/1 of 5 lessons marked done/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear progress/i }))
    await user.click(screen.getByRole('button', { name: /confirm clear progress/i }))

    expect(screen.getByText(/0 of 5 lessons marked done/i)).toBeInTheDocument()
    expect(window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY)).toBe('[]')
    expect(
      screen.queryByRole('button', { name: /clear progress/i }),
    ).not.toBeInTheDocument()

    const firstLesson = document.getElementById('lesson-01')
    expect(firstLesson).toBeTruthy()
    expect(
      within(firstLesson!).queryByText(/^done$/i),
    ).not.toBeInTheDocument()
  })
})
