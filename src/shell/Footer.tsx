// Inner pages only, no navigation (round 3): the climate repos (8.3 back-links), LinkedIn, the dates.
const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export default function Footer() {
  return (
    <footer className="ftr">
      <ul className="mono">
        <li>
          <a href="https://github.com/rolyhudson/climaColombiaOrg" {...external}>Clima-Colombia on GitHub</a>
        </li>
        <li>
          <a href="https://github.com/rolyhudson/climacolombia" {...external}>Climate classification on GitHub</a>
        </li>
        <li>
          <a href="https://www.linkedin.com/in/roly-hudson-5847826/" {...external}>LinkedIn</a>
        </li>
        <li>Lacunae, 2006&ndash;2019</li>
      </ul>
    </footer>
  )
}
