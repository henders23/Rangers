import { mountBridge } from './bridge.ts'
import { isLook } from './pictures.ts'

// ?ship=krell-ironclad puts one of the drawn ships on the other side.
const ship = new URLSearchParams(location.search).get('ship')
mountBridge(document.body, undefined, isLook(ship) ? ship : undefined)
