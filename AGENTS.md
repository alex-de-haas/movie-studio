## Общие правила

- Изменения игровой логики должны синхронно обновлять дизайн документ (docs/game-design.md).
- Новые требования, противоречащие текущим пунктам документа, должны явно отмечаться как конфликт до внедрения.
- Если агент не уверен — обязан создать TODO секцию в доке с вопросами, но не пропускать обновление.
- Описание UI/HUD записывай в отдельный файл (docs/ui-design.md) и ссылайся на него в основном документе.
- Игровую логику по написанию сценария записывай в отдельный файл (docs/scriptwriting-tag-mechanics.md) и ссылайся на него в основном документе.

## Future UI design direction

Before designing or substantially revising screens, consult [the full-screen game presentation direction](docs/ui-design.md#long-term-presentation-direction-a-full-screen-game-2026-09-11). Favor a bounded game viewport and local panel scrolling over page-wide scrolling. Future mobile/desktop packaging is a design consideration, not a request to implement mobile support, change frameworks or package builds without a task asking for that work.

For contextual actions on collectible cards, consult [the card-reverse interaction pattern](docs/ui-design.md#card-reverse-as-contextual-actions-2026-09-11). Reuse the in-place reverse where appropriate when revising a screen; do not automatically replace selection-only interactions everywhere.

## Hosty Development And Verification

For changes that affect the Hosty app, use the repository's current local workflow until its
source is registered in Core. Once registered, confirm the Core instance, repository and target
branch. Prepare or resume the Core workspace before editing (`prepare_workspace` for external
clients), read the instructions in the returned worktree, and make source changes there. Keep the
original checkout and shared managed source unchanged. Keep an activity lease while native editors
or processes use the worktree.

Use a Core-managed sandbox with separate users and data to verify Hosty identity, Shell embedding
and runtime integration. Use normal setup and password login. Documentation-only changes need
document and link checks. Follow the [Hosty external development workflow](https://github.com/alex-de-haas/docker-host/blob/main/docs/features/external-development-workspaces/feature.md)
for workspace, lease and sandbox handling.
