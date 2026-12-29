# Link audit (2.5)

Run 2026-12-29 by `npm run links:audit` over 86 legacy links in 42 folders.
Dead hosts (rolson.org, lacunae.io, clima-colombia.org) are not fetched. Link labels and URL paths are left out on purpose (they can name clients); the full detail is in the gitignored `content/.link-audit.json`.

| Verdict | Count | Action |
|---|---|---|
| broken | 2 | find replacement or drop |
| unreachable | 22 | retry by hand, else drop |
| dead-host | 6 | rewrite or drop |
| empty | 4 | drop |
| blocked | 1 | check in a browser |
| redirected | 5 | update to the final host |
| local | 6 | none |
| ok | 40 | none |

## Needs action

| Folder | # | Host | Verdict | Note |
|---|---|---|---|---|
| ChicagoKiosk | 3 | chicagoarchitecturebiennial.org | broken | 404 |
| SmartGeometryTroy | 2 | wikiclay.com | broken | 404 |
| Advanced Building Laboratory | 3 | www.dsra.ca | unreachable | ENOTFOUND; no scheme in the legacy data (would be a relative link) |
| Advanced Building Laboratory | 5 | www.whwarchitects.com | unreachable | ENOTFOUND; no scheme in the legacy data (would be a relative link) |
| Blackfriars Tower | 1 | www.iansimpsonarchitects.com | unreachable | ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR; no scheme in the legacy data (would be a relative link) |
| ChicagoKiosk | 2 | wikiclay.com | unreachable | UND_ERR_CONNECT_TIMEOUT; no scheme in the legacy data (would be a relative link) |
| Colombia Climate Data Processing | 5 | www.ideam.gov.co | unreachable | UND_ERR_CONNECT_TIMEOUT |
| Colombia Climate Data Processing | 6 | www.ncdc.noaa.gov | unreachable | AbortError |
| DaeguLibrary | 2 | wikiclay.com | unreachable | UND_ERR_CONNECT_TIMEOUT; no scheme in the legacy data (would be a relative link) |
| Hockey Rink Tool | 1 | www.dsra.ca | unreachable | ENOTFOUND; no scheme in the legacy data (would be a relative link) |
| Ian Simpson Architects Training | 1 | www.iansimpsonarchitects.com | unreachable | ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR; no scheme in the legacy data (would be a relative link) |
| Lansdowne Road Roof | 2 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| Lansdowne Road Stadium | 2 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| Lost City | 1 | arquitectura.uniandes.edu.co | unreachable | CERT_HAS_EXPIRED |
| Medeu Visitor Centre | 1 | www.marksbarfield.com | unreachable | ERR_SSL_SSL/TLS_ALERT_HANDSHAKE_FAILURE; no scheme in the legacy data (would be a relative link) |
| Popeso | 1 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| Racetrack design tool | 1 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| REschool2018 | 3 | reschool.volzero.com | unreachable | ENOTFOUND |
| SamsonPhotos | 1 | www.jonahsamson.net | unreachable | ENOTFOUND |
| SeatView | 1 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| SeatView | 2 | www.churchroadworkshop.co.uk | unreachable | ENOTFOUND |
| Sheet metal tools | 1 | www.frontis3d.co | unreachable | ENOTFOUND |
| SQ_85 | 1 | www.frontis3d.co | unreachable | ENOTFOUND |
| Stadium Seating Design Tool | 1 | portfolio.populous.com | unreachable | UND_ERR_CONNECT_TIMEOUT |
| Clima-Colombia | 1 | lacunae.io | dead-host | not fetched; rewrite or drop |
| Clima-Colombia | 3 | lacunae.io | dead-host | not fetched; rewrite or drop |
| Climate Classification App | 1 | lacunae.io | dead-host | not fetched; rewrite or drop |
| Colombia Climate Data Processing | 1 | www.clima-colombia.org | dead-host | not fetched; rewrite or drop |
| Seating Bowl Generator | 1 | lacunae.io | dead-host | not fetched; rewrite or drop |
| Stadium Competition | 1 | rolson.org | dead-host | not fetched; rewrite or drop |
| 3dMesh Head Mask | 1 | (none) | empty | no URL |
| DaeguLibrary | 3 | (none) | empty | no URL |
| DaeguLibrary | 4 | (none) | empty | no URL |
| Popeso | 2 | (none) | empty | no URL |
| REschool2018 | 2 | www.researchgate.net | blocked | 403: check by hand |
| Advanced Building Laboratory | 4 | www.silverbackgames.com | redirected | lands on silverbackvr.com; no scheme in the legacy data (would be a relative link) |
| RambollWhitbyBird | 1 | www.ramboll.co.uk | redirected | lands on www.ramboll.com |
| Singapore Domes | 1 | people.bath.ac.uk | redirected | lands on www.bath.ac.uk |
| Singapore Domes | 3 | people.bath.ac.uk | redirected | lands on www.bath.ac.uk |
| SQ_85 | 2 | www.iconourbano.com.co | redirected | lands on iconourbano.com |

## Cross-check with curl (2026-12-29)

Node's `fetch` is a weaker witness than a browser, so the "unreachable" rows were re-tried with curl:

- **False alarms (reachable, 200):** www.ideam.gov.co, www.ncdc.noaa.gov. Slow hosts; keep.
- **Gone (410):** www.lrsdc.ie.
- **Expired certificate:** arquitectura.uniandes.edu.co. Browsers will warn; swap for a working page or drop.
- **TLS handshake failures from this machine (Windows schannel), may work in a browser:** www.iansimpsonarchitects.com, www.marksbarfield.com. Check by hand.
- **Timeouts again:** portfolio.populous.com (6 links), wikiclay.com (3 links). Likely gone; check by hand before dropping.
- **DNS gone (ENOTFOUND, reliable):** www.dsra.ca, www.whwarchitects.com, reschool.volzero.com, www.jonahsamson.net, www.churchroadworkshop.co.uk, www.frontis3d.co.
- **No scheme in the legacy data:** 13 links store `www.example.com` with no `https://`. The generator must add a scheme or the link breaks on a page.

Nothing here has been rewritten or dropped yet: that is a decision per link (see the tracker's open questions).
