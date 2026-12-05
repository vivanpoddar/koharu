import { beforeEach, describe, expect, it, vi } from 'vitest'

import { deleteSelection } from '@/lib/scene'
import { commands, type Layer } from '@koharu/ipc/protocol'

vi.mock('@koharu/ipc/protocol', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@koharu/ipc/protocol')>()
  return { ...actual, commands: { ...actual.commands, edit: vi.fn(async () => ({})) } }
})

function layer(id: string, locked = false, children: Layer[] = []): Layer {
  return { id, kind: 'group', visible: true, locked, opacity: 1, children } as unknown as Layer
}

/** The layers each edit removes. */
function removed() {
  return vi
    .mocked(commands.edit)
    .mock.calls.map(([{ ops }]) => ops.map((op) => ('layer' in op ? op.layer : null)))
}

describe('deleteSelection', () => {
  beforeEach(() => vi.mocked(commands.edit).mockClear())

  it('leaves a locked layer, and one in a locked layer, where they are', async () => {
    const page = [layer('group', true, [layer('inside')]), layer('pinned', true), layer('free')]
    await deleteSelection(['inside', 'pinned', 'free'], page)
    expect(removed()).toEqual([['free']])
  })

  it('asks for nothing when every selected layer is locked', async () => {
    await deleteSelection(['inside'], [layer('group', true, [layer('inside')])])
    expect(commands.edit).not.toHaveBeenCalled()
  })
})
