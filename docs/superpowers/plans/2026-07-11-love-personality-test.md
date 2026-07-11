# 心动人格研究所 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个移动优先、20题、可恢复进度并生成“主人格＋隐藏属性”分享结果的原创恋爱人格测试网站。

**Architecture:** 使用 React 单页状态机组织首页、答题、计算与结果页面；题目、人格内容、计分、持久化和海报分别放在独立模块中。计分与存储校验保持为无 UI 依赖的纯逻辑，界面只消费结构化结果。

**Tech Stack:** React、TypeScript、Vite、Vitest、Testing Library、Playwright、原生 Canvas API、CSS

## Global Constraints

- 产品名固定为“心动人格研究所”，面向年轻大众，文案真实有梗但不冒犯。
- 标准版固定20题、每题4个选项、四个维度、8种主人格和方向化隐藏属性。
- 首版纯前端，不引入账号、服务端、数据库、社区、匹配、排行或后台。
- 移动端优先，并适配平板和桌面；支持键盘焦点和 `prefers-reduced-motion`。
- 不收集个人信息；结果页固定显示“本测试仅供娱乐与自我探索”。
- 本地记录必须带数据版本号；无效记录安全清除，不得导致白屏。
- 海报失败时必须保留复制分享文案的降级路径。

## File Map

- `package.json`：开发、测试、构建与端到端命令。
- `vite.config.ts`、`tsconfig*.json`、`playwright.config.ts`：工具配置。
- `src/domain/types.ts`：跨模块领域类型的唯一来源。
- `src/data/questions.ts`：20题及其维度权重。
- `src/data/personas.ts`：8种人格、8个方向属性及分享内容。
- `src/domain/scoring.ts`：计分、标准化和确定性决胜。
- `src/domain/storage.ts`：版本化进度校验、读写和清理。
- `src/hooks/useQuiz.ts`：答题状态与恢复流程。
- `src/components/*`：首页、答题、过渡、结果、维度条和海报操作。
- `src/domain/poster.ts`：Canvas 海报绘制和下载。
- `src/App.tsx`：页面状态机与模块编排。
- `src/styles.css`：甜酷潮流视觉、响应式与无障碍样式。
- `src/**/*.test.ts(x)`：领域与组件测试。
- `e2e/quiz.spec.ts`：完整用户流程。

---

### Task 1: 项目基础与领域类型

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `src/main.tsx`
- Create: `src/domain/types.ts`
- Create: `src/test/setup.ts`
- Test: `src/domain/types.test.ts`

**Interfaces:**
- Produces: `Dimension`, `DimensionScores`, `AnswerMap`, `Question`, `Persona`, `QuizResult` types used by all later tasks.

- [ ] **Step 1: Write the failing type smoke test**

```ts
import { describe, expect, it } from 'vitest'
import type { DimensionScores } from './types'

describe('domain types', () => {
  it('represents all four dimensions', () => {
    const scores: DimensionScores = { pace: 0, distance: 0, expression: 0, novelty: 0 }
    expect(Object.keys(scores)).toHaveLength(4)
  })
})
```

- [ ] **Step 2: Add the minimal Vite/Vitest configuration and install dependencies**

Use scripts `dev`, `build`, `test`, `test:run`, and `e2e`. Dependencies: `react`, `react-dom`; dev dependencies: `@vitejs/plugin-react`, `vite`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`, `eslint`.

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm run test:run -- src/domain/types.test.ts`

Expected: FAIL because `./types` does not exist.

- [ ] **Step 4: Implement the shared types**

```ts
export type Dimension = 'pace' | 'distance' | 'expression' | 'novelty'
export type DimensionScores = Record<Dimension, number>
export type AnswerMap = Record<string, string>
export type WeightMap = Partial<DimensionScores>

export interface Choice { id: string; text: string; weights: WeightMap }
export interface Question { id: string; prompt: string; primary: Dimension; choices: Choice[] }
export interface PersonaCopy {
  id: string; name: string; quote: string; description: string
  strengths: [string, string, string]; pitfalls: [string, string]
  advice: [string, string, string]; shareText: string
}
export interface Persona extends PersonaCopy { dimension: Dimension; direction: -1 | 1 }
export interface QuizResult {
  scores: DimensionScores; personaId: string; hiddenTraitId: string
  rankedDimensions: Dimension[]
}
```

- [ ] **Step 5: Run verification and commit**

Run: `npm run test:run -- src/domain/types.test.ts && npm run build`

Expected: test PASS and production build succeeds.

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.app.json src/main.tsx src/domain/types.ts src/domain/types.test.ts src/test/setup.ts
git commit -m "chore: scaffold personality test app"
```

---

### Task 2: 测试内容与确定性计分

**Files:**
- Create: `src/data/questions.ts`
- Create: `src/data/personas.ts`
- Create: `src/domain/scoring.ts`
- Test: `src/domain/scoring.test.ts`
- Test: `src/data/content.test.ts`

**Interfaces:**
- Consumes: `Question`, `Persona`, `AnswerMap`, `QuizResult` from `src/domain/types.ts`.
- Produces: `QUESTIONS: Question[]`, `PERSONAS: Persona[]`, `HIDDEN_TRAITS`, and `scoreQuiz(answers: AnswerMap): QuizResult`.

- [ ] **Step 1: Write failing content-contract tests**

```ts
it('contains 20 balanced questions with four unique choices', () => {
  expect(QUESTIONS).toHaveLength(20)
  expect(QUESTIONS.filter(q => q.primary === 'pace')).toHaveLength(5)
  expect(QUESTIONS.filter(q => q.primary === 'distance')).toHaveLength(5)
  expect(QUESTIONS.filter(q => q.primary === 'expression')).toHaveLength(5)
  expect(QUESTIONS.filter(q => q.primary === 'novelty')).toHaveLength(5)
  for (const q of QUESTIONS) {
    expect(q.choices).toHaveLength(4)
    expect(new Set(q.choices.map(c => c.id)).size).toBe(4)
    expect(q.choices.every(c => Object.keys(c.weights).length <= 2)).toBe(true)
  }
})
```

- [ ] **Step 2: Write failing scoring tests**

```ts
it('maps the strongest positive pace score to the initiator persona', () => {
  const answers = Object.fromEntries(QUESTIONS.map(q => [q.id, q.choices[3].id]))
  const result = scoreQuiz(answers)
  expect(result.personaId).toBe('heart-initiator')
  expect(result.rankedDimensions).toHaveLength(4)
})

it('is deterministic when all normalized scores tie', () => {
  const answers = Object.fromEntries(QUESTIONS.map(q => [q.id, q.choices[1].id]))
  expect(scoreQuiz(answers)).toEqual(scoreQuiz(answers))
})

it('rejects incomplete answers', () => {
  expect(() => scoreQuiz({})).toThrow('请完成全部20道题')
})
```

- [ ] **Step 3: Run tests to verify failure**

Run: `npm run test:run -- src/data/content.test.ts src/domain/scoring.test.ts`

Expected: FAIL because content and scoring modules do not exist.

- [ ] **Step 4: Add all 20 production questions and result copy**

Create five questions per primary dimension. Use weights from `-2` to `2`; each choice must affect its primary dimension and may affect one secondary dimension. Add all eight approved personas and eight directional hidden traits. Every persona must include one quote, a 100–150 Chinese-character description, three strengths, two pitfalls, three advice items, and share text.

Use these stable persona IDs: `heart-initiator`, `slow-observer`, `romance-maker`, `clear-guardian`, `safe-companion`, `free-cruiser`, `novelty-player`, `long-termist`.

- [ ] **Step 5: Implement scoring with explicit tie-break metadata**

```ts
export function scoreQuiz(answers: AnswerMap): QuizResult {
  if (Object.keys(answers).length !== QUESTIONS.length) throw new Error('请完成全部20道题')
  const totals = zeroScores()
  const maxima = zeroScores()
  const lastWeight = zeroScores()
  for (const question of QUESTIONS) {
    const choice = question.choices.find(c => c.id === answers[question.id])
    if (!choice) throw new Error('答案数据无效，请重新测试')
    for (const [dimension, weight] of Object.entries(choice.weights) as [Dimension, number][]) {
      totals[dimension] += weight
      if (Math.abs(weight) === 2) maxima[dimension] += 1
      lastWeight[dimension] = Math.abs(weight)
    }
  }
  const rankedDimensions = DIMENSIONS.toSorted((a, b) =>
    Math.abs(totals[b]) - Math.abs(totals[a]) ||
    maxima[b] - maxima[a] || lastWeight[b] - lastWeight[a] ||
    DIMENSIONS.indexOf(a) - DIMENSIONS.indexOf(b))
  return mapResult(totals, rankedDimensions)
}
```

- [ ] **Step 6: Verify data and scoring, then commit**

Run: `npm run test:run -- src/data/content.test.ts src/domain/scoring.test.ts`

Expected: all content-contract, mapping, incomplete-answer and deterministic-tie tests PASS.

```bash
git add src/data src/domain/scoring.ts src/domain/scoring.test.ts
git commit -m "feat: add questions personas and scoring"
```

---

### Task 3: 版本化进度存储与答题状态

**Files:**
- Create: `src/domain/storage.ts`
- Create: `src/hooks/useQuiz.ts`
- Test: `src/domain/storage.test.ts`
- Test: `src/hooks/useQuiz.test.tsx`

**Interfaces:**
- Consumes: `AnswerMap`, `QUESTIONS`.
- Produces: `loadProgress(storage: Storage): QuizProgress | null`, `saveProgress(storage, progress): boolean`, `clearProgress(storage): void`, and `useQuiz()` actions `answer`, `back`, `reset`.

- [ ] **Step 1: Write failing storage tests**

```ts
it('loads only the current data version', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, currentIndex: 2, answers: { q01: 'a' } }))
  expect(loadProgress(localStorage)).toEqual({ version: 1, currentIndex: 2, answers: { q01: 'a' } })
})

it('clears corrupt data without throwing', () => {
  localStorage.setItem(STORAGE_KEY, '{broken')
  expect(loadProgress(localStorage)).toBeNull()
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
})

it('returns false when storage writes fail', () => {
  const storage = { setItem: () => { throw new Error('quota') } } as unknown as Storage
  expect(saveProgress(storage, { version: 1, currentIndex: 0, answers: {} })).toBe(false)
})
```

- [ ] **Step 2: Run tests and verify failure**

Run: `npm run test:run -- src/domain/storage.test.ts`

Expected: FAIL because storage exports do not exist.

- [ ] **Step 3: Implement schema validation at the storage boundary**

```ts
export const DATA_VERSION = 1
export const STORAGE_KEY = 'heart-persona:progress'
export interface QuizProgress { version: number; currentIndex: number; answers: AnswerMap }

export function loadProgress(storage: Storage): QuizProgress | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!isValidProgress(value)) { storage.removeItem(STORAGE_KEY); return null }
    return value
  } catch { try { storage.removeItem(STORAGE_KEY) } catch {} return null }
}
```

- [ ] **Step 4: Write and run hook tests**

Test that `answer('q01','a')` records the final answer and advances one index, `back()` never goes below zero, restored state is used on mount, and `reset()` clears memory plus storage.

Run: `npm run test:run -- src/hooks/useQuiz.test.tsx`

Expected before implementation: FAIL because `useQuiz` is missing.

- [ ] **Step 5: Implement `useQuiz` and verify**

Use lazy state initialization from `loadProgress`. Persist after every `answer` and `back`. Expose `storageAvailable` so the UI can show a non-blocking “刷新后可能无法恢复” notice when writes fail.

Run: `npm run test:run -- src/domain/storage.test.ts src/hooks/useQuiz.test.tsx`

Expected: all storage and state-transition tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/domain/storage.ts src/domain/storage.test.ts src/hooks/useQuiz.ts src/hooks/useQuiz.test.tsx
git commit -m "feat: persist quiz progress safely"
```

---

### Task 4: 首页、答题流与过渡状态

**Files:**
- Create: `src/App.tsx`
- Create: `src/components/HomeScreen.tsx`
- Create: `src/components/QuizScreen.tsx`
- Create: `src/components/CalculatingScreen.tsx`
- Create: `src/styles.css`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `useQuiz()`, `QUESTIONS`, `scoreQuiz()`.
- Produces: accessible screens and app states `home | quiz | calculating | result`.

- [ ] **Step 1: Write failing component flow tests**

```tsx
it('starts, answers, and moves back with accessible controls', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: '开始测试' }))
  expect(screen.getByText('第 1 / 20 题')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /选项 A/ }))
  expect(screen.getByText('第 2 / 20 题')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '上一题' }))
  expect(screen.getByText('第 1 / 20 题')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the test to verify failure**

Run: `npm run test:run -- src/App.test.tsx`

Expected: FAIL because `App` and screens do not exist.

- [ ] **Step 3: Implement the app state machine and screens**

`HomeScreen` displays title, “20题·约4分钟”, entertainment notice, and one primary start button. `QuizScreen` renders one question, a semantic progress label, four buttons, a disabled first-question back button, and the storage warning. After answer 20, call `scoreQuiz`, switch to `calculating`, and use a 1000ms timer before `result`.

```tsx
type Screen = 'home' | 'quiz' | 'calculating' | 'result'
const [screen, setScreen] = useState<Screen>('home')
const [result, setResult] = useState<QuizResult | null>(null)
function finish(answers: AnswerMap) {
  setResult(scoreQuiz(answers))
  setScreen('calculating')
  window.setTimeout(() => setScreen('result'), 1000)
}
```

- [ ] **Step 4: Add the sweet-cool responsive style**

Define CSS custom properties `--peach`, `--coral`, `--cream`, `--ink`; use a centered `max-width: 720px` shell, 44px minimum tap targets, visible `:focus-visible`, responsive typography with `clamp`, and this reduced-motion rule:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
```

- [ ] **Step 5: Verify and commit**

Run: `npm run test:run -- src/App.test.tsx && npm run build`

Expected: app-flow tests PASS and build succeeds.

```bash
git add src/App.tsx src/components/HomeScreen.tsx src/components/QuizScreen.tsx src/components/CalculatingScreen.tsx src/styles.css src/App.test.tsx
git commit -m "feat: build accessible quiz flow"
```

---

### Task 5: 结果页、分享文案与 Canvas 海报

**Files:**
- Create: `src/components/DimensionBars.tsx`
- Create: `src/components/ResultScreen.tsx`
- Create: `src/components/ShareActions.tsx`
- Create: `src/domain/poster.ts`
- Test: `src/components/ResultScreen.test.tsx`
- Test: `src/domain/poster.test.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `QuizResult`, `PERSONAS`, `HIDDEN_TRAITS`.
- Produces: `drawPoster(canvas: HTMLCanvasElement, result: QuizResult): Promise<void>` and result/share UI.

- [ ] **Step 1: Write failing result and fallback tests**

```tsx
it('shows complete result content and disclaimer', () => {
  render(<ResultScreen result={fixtureResult} onRestart={vi.fn()} />)
  expect(screen.getByRole('heading', { name: '心动冲锋手' })).toBeInTheDocument()
  expect(screen.getByText('本测试仅供娱乐与自我探索')).toBeInTheDocument()
  expect(screen.getAllByRole('progressbar')).toHaveLength(4)
})

it('keeps copy sharing available when poster drawing fails', async () => {
  vi.mocked(drawPoster).mockRejectedValue(new Error('canvas unavailable'))
  render(<ShareActions result={fixtureResult} />)
  await user.click(screen.getByRole('button', { name: '生成结果海报' }))
  expect(screen.getByRole('button', { name: '复制分享文案' })).toBeEnabled()
  expect(screen.getByText('海报生成失败，你仍可以复制分享文案')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm run test:run -- src/components/ResultScreen.test.tsx src/domain/poster.test.ts`

Expected: FAIL because result and poster modules are missing.

- [ ] **Step 3: Implement result rendering**

Resolve persona and hidden-trait IDs once, then render quote, description, 3 strengths, 2 pitfalls, 3 advice items, four labeled bars, disclaimer, restart, and share controls. Each bar uses `role="progressbar"`, `aria-valuemin="-10"`, `aria-valuemax="10"`, and the actual score.

- [ ] **Step 4: Implement and test poster drawing**

Use a 1080×1440 canvas, paint the peach-to-coral background, wrap Chinese text by measured width, and include product name, persona, quote, hidden trait and four dimension summaries. Throw a user-neutral error if `getContext('2d')` returns null.

```ts
export async function drawPoster(canvas: HTMLCanvasElement, result: QuizResult) {
  canvas.width = 1080; canvas.height = 1440
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1440)
  gradient.addColorStop(0, '#ff8ea3'); gradient.addColorStop(1, '#ffd0a8')
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height)
  drawPosterContent(ctx, resolveCopy(result))
}
```

- [ ] **Step 5: Implement download, clipboard fallback, and restart wiring**

Generate a PNG with `canvas.toBlob`; create a temporary anchor with filename `心动人格研究所-结果.png`. Copy sharing uses `navigator.clipboard.writeText`; if unavailable, show the share text in a selectable `<textarea>` with instruction “长按或按 Ctrl+C 复制”. Restart calls `clearProgress`, clears result and returns to home.

- [ ] **Step 6: Verify and commit**

Run: `npm run test:run -- src/components/ResultScreen.test.tsx src/domain/poster.test.ts && npm run build`

Expected: complete-content, poster-failure fallback, clipboard fallback and build checks PASS.

```bash
git add src/components src/domain/poster.ts src/domain/poster.test.ts src/App.tsx src/styles.css
git commit -m "feat: add results sharing and poster"
```

---

### Task 6: 完整流程、响应式与交付验证

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/quiz.spec.ts`
- Create: `.gitignore`
- Modify: `package.json`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: complete application.
- Produces: repeatable end-to-end acceptance suite and clean repository defaults.

- [ ] **Step 1: Write the failing end-to-end test**

```ts
test('completes 20 questions, shows result, and restarts', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '开始测试' }).click()
  for (let number = 1; number <= 20; number += 1) {
    await expect(page.getByText(`第 ${number} / 20 题`)).toBeVisible()
    await page.getByRole('button', { name: /选项 A/ }).click()
  }
  await expect(page.getByText('正在分析你的心动信号')).toBeVisible()
  await expect(page.getByText('本测试仅供娱乐与自我探索')).toBeVisible()
  await page.getByRole('button', { name: '重新测试' }).click()
  await expect(page.getByRole('button', { name: '开始测试' })).toBeVisible()
})
```

- [ ] **Step 2: Add Playwright configuration and verify initial failure**

Configure `webServer.command` as `npm run dev -- --host 127.0.0.1`, `baseURL` as `http://127.0.0.1:4173`, and desktop Chromium plus a 390×844 mobile project.

Run: `npm run e2e`

Expected before final fixes: test identifies any remaining accessible-name, timing, or layout issue.

- [ ] **Step 3: Add refresh recovery and corrupt-storage E2E cases**

Answer three questions, reload, and assert “第 4 / 20 题”. In a separate test, inject `{broken` at key `heart-persona:progress`, reload, and assert the start button appears without a page error.

- [ ] **Step 4: Fix only failures demonstrated by E2E and finalize repository ignores**

Add `.superpowers/`, `node_modules/`, `dist/`, `playwright-report/`, and `test-results/` to `.gitignore`. Adjust only selectors, accessible names, breakpoints, focus states or tested error handling that failed in Steps 2–3.

- [ ] **Step 5: Run the full release gate**

Run: `npm run test:run`

Expected: all Vitest suites PASS.

Run: `npm run build`

Expected: TypeScript and Vite production build succeed with exit code 0.

Run: `npm run e2e`

Expected: desktop and mobile projects PASS the complete, recovery and corrupt-data flows.

- [ ] **Step 6: Commit the verified release**

```bash
git add .gitignore package.json package-lock.json playwright.config.ts e2e/quiz.spec.ts src/styles.css
git commit -m "test: verify complete personality quiz flow"
```

---

## Final Manual Acceptance

- [ ] At 390px width, complete all 20 questions without horizontal scrolling.
- [ ] Use only Tab, Shift+Tab, Enter and Space to complete a short test path; focus is always visible.
- [ ] Enable reduced motion and confirm the calculating transition does not depend on animation.
- [ ] Refresh after several answers and confirm the correct question and selected prior answer restore.
- [ ] Generate and inspect the 1080×1440 PNG for clipped Chinese text.
- [ ] Block Canvas or clipboard in dev tools and confirm the alternate share path remains usable.
- [ ] Confirm no network request transmits quiz answers or personal information.
