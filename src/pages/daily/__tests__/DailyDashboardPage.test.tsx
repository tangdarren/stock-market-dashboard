import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MainLayout } from '@/app/layouts/MainLayout'
import { DailyDashboardPage } from '../DailyDashboardPage'
import { renderWithProviders } from '@/test/renderPage'
import { server } from '@/test/msw/server'
import {
  backendDownHandlers,
  modelUnavailableHandlers,
  staleHandlers,
  successHandlers,
} from '@/test/msw/handlers'
import { ENV } from '@/lib/api/env'
import { ROUTES } from '@/lib/constants/routes'
import { demoMetrics } from '@/features/forecast/demo/demoResponses'

const ANALOGUES_URL = `${ENV.API_BASE_URL}${ENV.API_PREFIX}/market/spy/analogues`

async function findInterpretation() {
  return await screen.findByTestId('forecast-interpretation')
}

describe('DailyDashboardPage', () => {
  beforeEach(() => {
    server.use(...successHandlers)
  })

  it('shows the top-of-page prediction summary with 1-day and 5-day outlook and reliable-language for low confidence', async () => {
    renderWithProviders(<DailyDashboardPage />)

    expect(
      await screen.findByRole('heading', { name: /what the model currently predicts/i }),
    ).toBeInTheDocument()

    // Both horizons are visible near the top once the forecast has loaded.
    expect(
      await screen.findByRole('article', { name: /next trading day/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: /next five trading sessions/i }),
    ).toBeInTheDocument()

    // Demo data has 1-day prob 0.58 (leans upward), 5-day prob 0.54 (no edge).
    const interpretation = await findInterpretation()
    expect(interpretation.textContent).toMatch(/upward/i)
    expect(interpretation.textContent).toMatch(/no strong five-session/i)

    // Low-confidence phrase must appear for the 5-day block.
    expect(screen.getByText(/No strong directional edge/i)).toBeInTheDocument()
  })

  it('offers practice next-step links from analogues and performance', async () => {
    renderWithProviders(<DailyDashboardPage />)

    const analoguesNext = await screen.findByTestId('analogues-practice-next')
    expect(
      within(analoguesNext).getByRole('link', {
        name: /practice a finished setup in replay lab/i,
      }),
    ).toHaveAttribute('href', ROUTES.REPLAY)
    expect(
      within(analoguesNext).getByRole('link', {
        name: /read lesson 03 on analogues/i,
      }),
    ).toHaveAttribute('href', `${ROUTES.LEARN}#lesson-03`)

    const performanceNext = screen.getByTestId('performance-practice-next')
    expect(
      within(performanceNext).getByRole('link', {
        name: /check rolling reliability in model monitor/i,
      }),
    ).toHaveAttribute('href', ROUTES.MONITOR)
    expect(
      within(performanceNext).getByRole('link', {
        name: /read lesson 05 on the monitor/i,
      }),
    ).toHaveAttribute('href', `${ROUTES.LEARN}#lesson-05`)
  })

  it('renders every major section heading in the correct order', async () => {
    renderWithProviders(<DailyDashboardPage />)

    // Wait for the last section (Methodology) to render, ensuring every
    // preceding section has also mounted before we snapshot the heading order.
    await screen.findByRole('heading', { name: /methodology and limitations/i })

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent?.trim() ?? '')
      .filter((t) => t.length > 0)

    const expectedOrder = [
      /current market conditions/i,
      /why the model leans this way/i,
      /how the forecast changed/i,
      /similar historical market setups/i,
      /how reliable has the model been/i,
      /historical forecast review/i,
      /educational strategy simulation/i,
      /current news context/i,
      /methodology and limitations/i,
    ]

    // For each expected heading, find its position and assert the previous
    // ones all appeared before it.
    const positions = expectedOrder.map((re) =>
      headings.findIndex((t) => re.test(t)),
    )
    positions.forEach((p) => expect(p).toBeGreaterThanOrEqual(0))
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i]).toBeGreaterThan(positions[i - 1])
    }
  })

  it('renders the local section navigation with anchor links', async () => {
    renderWithProviders(<DailyDashboardPage />)
    const nav = await screen.findByRole('navigation', { name: /forecast page sections/i })
    expect(within(nav).getByRole('link', { name: /outlook/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /market conditions/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /explanation/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /forecast change/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /historical matches/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /performance/i })).toBeInTheDocument()
    const newsLink = within(nav).getByRole('link', { name: /^news$/i })
    expect(newsLink).toHaveAttribute('href', '#news')
    const newsSection = (
      await screen.findByRole('heading', { name: /current news context/i })
    ).closest('section')
    expect(newsSection).toHaveAttribute('id', 'news')
    expect(within(nav).getByRole('link', { name: /methodology/i })).toBeInTheDocument()
  })

  it('keeps the financial disclaimer, baseline comparison badge, and news-not-in-model caveat visible', async () => {
    renderWithProviders(<DailyDashboardPage />)
    // News caveat lives in the section description; wait until the news
    // section header has mounted before asserting it.
    await screen.findByRole('heading', { name: /current news context/i })
    expect(
      screen.getAllByText(/probabilistic and may be wrong/i).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getByText(/not used by the forecasting model/i),
    ).toBeInTheDocument()
  })

  it('surfaces the plain-English performance summary and baseline metrics', async () => {
    renderWithProviders(<DailyDashboardPage />)
    const summary = await screen.findByTestId('performance-summary-headline')
    expect(summary.textContent).toMatch(/(outperformed|similarly|underperformed|in line)/i)

    await waitFor(() =>
      expect(
        screen.getByRole('heading', {
          name: /how reliable has the model been/i,
        }),
      ).toBeInTheDocument(),
    )
    const perfSection = screen
      .getByRole('heading', { name: /how reliable has the model been/i })
      .closest('section') as HTMLElement
    // "Accuracy" appears in both the metric pill and the baselines table —
    // asserting length > 0 keeps the test resilient to that.
    expect(within(perfSection).getAllByText(/^Accuracy$/i).length).toBeGreaterThan(0)
    expect(within(perfSection).getAllByText(/^ROC-AUC$/i).length).toBeGreaterThan(0)
    expect(within(perfSection).getAllByText(/^Brier$/i).length).toBeGreaterThan(0)
    expect(within(perfSection).getByText(/Chronological holdout/i)).toBeInTheDocument()
  })

  it('renders historical forecasts with a horizon filter and both desktop/mobile representations', async () => {
    renderWithProviders(<DailyDashboardPage />)
    const historySection = (
      await screen.findByRole('heading', { name: /historical forecast review/i })
    ).closest('section')!

    // Both filter buttons render as tabs.
    expect(within(historySection).getByRole('tab', { name: /1-day/i })).toBeInTheDocument()
    expect(within(historySection).getByRole('tab', { name: /5-day/i })).toBeInTheDocument()
    expect(within(historySection).getByRole('tab', { name: /all horizons/i })).toBeInTheDocument()

    // Desktop table caption present (announced to screen readers).
    expect(
      within(historySection).getByText(/Recent out-of-sample historical forecasts/i),
    ).toBeInTheDocument()

    // Mobile list has an aria-label describing the current filter.
    expect(
      within(historySection).getByRole('list', {
        name: /historical forecasts \(1-day\)/i,
      }),
    ).toBeInTheDocument()
  })

  it('invalidates model metrics when the user presses Refresh', async () => {
    const user = userEvent.setup()
    let metricsRequests = 0
    server.use(
      http.get(`${ENV.API_BASE_URL}${ENV.API_PREFIX}/model/metrics`, () => {
        metricsRequests += 1
        return HttpResponse.json(demoMetrics)
      }),
    )

    renderWithProviders(<DailyDashboardPage />)

    await screen.findByRole('heading', { name: /what the model currently predicts/i })
    await waitFor(() => expect(metricsRequests).toBeGreaterThanOrEqual(1))
    const initialCount = metricsRequests

    await user.click(screen.getByRole('button', { name: /refresh forecast data/i }))

    await waitFor(() => expect(metricsRequests).toBeGreaterThan(initialCount))
  })

  it('shows the backend-unavailable card without silently switching to demo data', async () => {
    server.use(...backendDownHandlers)
    renderWithProviders(<DailyDashboardPage />)

    expect(
      await screen.findByRole('heading', { name: /Backend unavailable/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Cannot reach backend/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Show sample data/i })).toBeInTheDocument()

    // Disclaimer is still shown, the "demo — backend unavailable" banner is NOT.
    expect(screen.getAllByText(/Model output is probabilistic/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Demo data — backend unavailable/i)).not.toBeInTheDocument()
  })

  it('opts into demo mode only when the user clicks and shows a persistent demo banner', async () => {
    server.use(...backendDownHandlers)
    const user = userEvent.setup()
    renderWithProviders(<DailyDashboardPage />)

    const demoButton = await screen.findByRole('button', { name: /Show sample data/i })
    await user.click(demoButton)

    expect(await screen.findByText(/Demo data — backend unavailable/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Demo data/i).length).toBeGreaterThan(1)
    expect(screen.getAllByText(/Sample —/i).length).toBeGreaterThan(0)
    expect(
      screen.getByRole('button', { name: /turn off sample data/i }),
    ).toBeInTheDocument()
  })

  it('shows a truthful model-unavailable state inside the hero when artifacts are missing', async () => {
    server.use(...modelUnavailableHandlers)
    renderWithProviders(<DailyDashboardPage />)

    // Truthful state is surfaced both inline in the hero AND in a companion
    // error card. Assert both, plus at least one occurrence of the reason.
    expect(
      await screen.findByText(/Model unavailable — no forecast to display/i),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: /Model unavailable/i }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByText(/No trained model artifacts/i).length,
    ).toBeGreaterThan(0)
  })

  it('shows the stale-cache indicator when the backend returns stale data', async () => {
    server.use(...staleHandlers)
    renderWithProviders(<DailyDashboardPage />)

    const staleBadges = await screen.findAllByText(/Stale cache/i)
    expect(staleBadges.length).toBeGreaterThan(0)
  })

  describe('Historical analogues section', () => {
    it('renders the analogues section heading and disclaimer', async () => {
      renderWithProviders(<DailyDashboardPage />)
      expect(
        await screen.findByRole('heading', { name: /similar historical market setups/i }),
      ).toBeInTheDocument()
      // Disclaimer appears somewhere on the page (the analogue panel emits it too).
      expect(
        (await screen.findAllByText(/Historical similarity does not imply the same future outcome/i))
          .length,
      ).toBeGreaterThan(0)
    })

    it('renders the deterministic aggregate sentence with words from the response', async () => {
      renderWithProviders(<DailyDashboardPage />)
      const summary = await screen.findByTestId('historical-analogues-summary')
      // Demo response has 4 of 5 direction_1d === 'up' and 2 of 5 direction_5d === 'up'.
      expect(summary).toHaveTextContent(/Among the five closest historical matches/i)
      expect(summary).toHaveTextContent(/four finished higher and one lower the next session/i)
      expect(summary).toHaveTextContent(/two finished higher and three lower five sessions later/i)
    })

    it('never renders BUY / SELL / HOLD trade-signal language anywhere on the page', async () => {
      renderWithProviders(<DailyDashboardPage />)
      await screen.findByRole('heading', { name: /similar historical market setups/i })
      expect(document.body.textContent ?? '').not.toMatch(/\bBUY\b/)
      expect(document.body.textContent ?? '').not.toMatch(/\bSELL\b/)
      expect(document.body.textContent ?? '').not.toMatch(/\bHOLD\b/)
    })

    it('surfaces analogue records as a stacked list with one item per session', async () => {
      renderWithProviders(<DailyDashboardPage />)
      const list = await screen.findByRole('list', { name: /historical analogue sessions/i })
      // grid-cols-1 on mobile, 2 columns md+ — mobile is the single-column
      // stacked-records layout the design brief calls for.
      expect(list.className).toMatch(/grid-cols-1/)
      expect(list.className).toMatch(/md:grid-cols-2/)
      const items = within(list).getAllByRole('listitem')
      expect(items.length).toBe(5)
      // Each item wraps an analogue article with a stable ID that embeds the
      // raw ISO date (locale-independent so this test is portable across TZs).
      expect(document.getElementById('analogue-2019-03-12-heading')).not.toBeNull()
      expect(document.getElementById('analogue-2011-04-27-heading')).not.toBeNull()
    })

    it('degrades gracefully when the analogue endpoint fails — other sections still render', async () => {
      // Prepend only the analogue error handler — the rest of the app keeps
      // hitting the successHandlers registered in beforeEach. MSW gives the
      // most-recently-prepended handler priority, so this override wins.
      server.use(http.get(ANALOGUES_URL, () => HttpResponse.error()))
      renderWithProviders(<DailyDashboardPage />)

      // Analogue panel shows a truthful "unavailable" message. Match by
      // substring so we don't depend on curly-vs-straight apostrophes.
      const panelHeading = await screen.findByRole('heading', {
        name: /similar historical market setups/i,
      })
      const section = panelHeading.closest('section') as HTMLElement
      await waitFor(
        () => {
          const text = section.textContent ?? ''
          expect(text).toMatch(/aren.t available/i)
        },
        { timeout: 3000 },
      )

      // Other sections continue to mount.
      expect(
        await screen.findByRole('heading', { name: /methodology and limitations/i }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: /how reliable has the model been/i }),
      ).toBeInTheDocument()
    })

    it('shows the demo-labeled analogues badge after the user opts into demo mode', async () => {
      server.use(...backendDownHandlers)
      const user = userEvent.setup()
      renderWithProviders(<DailyDashboardPage />)

      const demoButton = await screen.findByRole('button', { name: /Show sample data/i })
      await user.click(demoButton)

      expect(
        await screen.findByText(/Demo data — sample analogues/i),
      ).toBeInTheDocument()
    })
  })

  describe('Simulated workbook mode', () => {
    it('shows the page notice, ModeBadge, and fictional news label when simulated is on', async () => {
      window.localStorage.setItem('spy-forecast-lab:simulated-data', '1')
      renderWithProviders(<DailyDashboardPage />)

      expect(
        await screen.findByRole('status', { name: /simulated workbook data/i }),
      ).toBeInTheDocument()
      expect(await screen.findByText('Simulated data')).toBeInTheDocument()
      expect(screen.getByText('Simulated news')).toBeInTheDocument()
      expect(
        screen.getByText(/not sourced from Alpha Vantage/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/not real SPY model performance/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/Simulated matches — fictional scenario/i),
      ).toBeInTheDocument()
    })

    it('renders workbook-backed forecast cards without model-unavailable state', async () => {
      window.localStorage.setItem('spy-forecast-lab:simulated-data', '1')
      renderWithProviders(<DailyDashboardPage />)

      expect(await screen.findByText('Simulated data')).toBeInTheDocument()
      expect(
        await screen.findByTestId('forecast-interpretation'),
      ).toBeInTheDocument()
      expect(screen.getAllByText(/Next trading day/i).length).toBeGreaterThan(0)
      expect(
        screen.getAllByText(/Next five trading sessions/i).length,
      ).toBeGreaterThan(0)
      expect(
        screen.queryByRole('heading', { name: /model unavailable/i }),
      ).not.toBeInTheDocument()
      expect(screen.getByText(/synthetic scenario fixture/i)).toBeInTheDocument()
    })

    it('switches back to live labeling when simulated mode is turned off', async () => {
      window.localStorage.setItem('spy-forecast-lab:simulated-data', '1')
      const { unmount } = renderWithProviders(<DailyDashboardPage />)

      expect(await screen.findByText('Simulated data')).toBeInTheDocument()
      expect(
        await screen.findByRole('status', { name: /simulated workbook data/i }),
      ).toBeInTheDocument()

      unmount()
      window.localStorage.setItem('spy-forecast-lab:simulated-data', '0')
      renderWithProviders(<DailyDashboardPage />)

      expect(await screen.findByText('Live data')).toBeInTheDocument()
      expect(
        screen.queryByRole('status', { name: /simulated workbook data/i }),
      ).not.toBeInTheDocument()
    })

    it('keeps live labeling when simulated mode is off', async () => {
      renderWithProviders(<DailyDashboardPage />)

      expect(await screen.findByText('Live data')).toBeInTheDocument()
      expect(
        screen.queryByRole('status', { name: /simulated workbook data/i }),
      ).not.toBeInTheDocument()
      expect(screen.queryByText('Simulated news')).not.toBeInTheDocument()
    })

    it('does not auto-enable simulated mode when the live backend is down', async () => {
      server.use(...backendDownHandlers)
      renderWithProviders(<DailyDashboardPage />)

      expect(
        await screen.findByRole('heading', { name: /backend unavailable/i }),
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('status', { name: /simulated workbook data/i }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /Show sample data/i }),
      ).toBeInTheDocument()
    })
  })

  describe('section hash deep links', () => {
    const scrollIntoView = vi.fn()

    beforeEach(() => {
      scrollIntoView.mockReset()
      Element.prototype.scrollIntoView = scrollIntoView
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('scrolls to the matching Market Outlook section on load', async () => {
      renderWithProviders(
        <Routes>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.DAILY} element={<DailyDashboardPage />} />
          </Route>
        </Routes>,
        [`${ROUTES.DAILY}#explanation`],
      )

      expect(
        await screen.findByRole('heading', { name: /why the model leans this way/i }),
      ).toBeInTheDocument()

      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalled()
      })
    })
  })
})
