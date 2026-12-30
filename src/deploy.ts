import { portrait } from './duel/models.ts'

// The ships are drawn once and dropped into whichever card wants them.
const plates = new Map<string, Promise<HTMLCanvasElement>>()
export function fillShips(root: HTMLElement, light: boolean, worn = false) {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-ship]')) {
    // The friends' side of the picture is the near side.
    const id = slot.dataset.ship!, near = !!slot.closest('.ours'), key = [id, near, light, near && worn].join()
    if (!plates.has(key)) plates.set(key, portrait(id, light, near, worn))
    plates.get(key)!.then((plate) => {
      const copy = document.createElement('canvas')
      copy.width = plate.width
      copy.height = plate.height
      copy.getContext('2d')!.drawImage(plate, 0, 0)
      slot.replaceChildren(copy)
    }).catch(() => plates.delete(key))
  }
}
