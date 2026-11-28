import { asset } from '../images'

/** The app's launcher icon. */
export default function Icon({ className = '' }) {
  return <img src={asset('icon.png')} width="128" height="128" alt="" className={className} />
}
