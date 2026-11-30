import { asset } from '../images'

/** The app's launcher icon. `depth` = directories below the root. */
export default function Icon({ className = '', depth = 0 }) {
  return <img src={asset('icon.png', depth)} width="128" height="128" alt="" className={className} />
}
