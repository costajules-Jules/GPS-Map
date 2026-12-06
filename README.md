# GPS Street Map

Live GPS street maps - static site, no build step.

| Page | For | GPS |
|---|---|---|
| `/` | Android tablet / phone | The device's own GPS |
| `/laptop` | Windows laptop, Chrome or Edge | USB serial GPS (NMEA), auto speed detection, remembered port |

Both: street / satellite maps, My Location, track recording, KML save / load / email,
snapshots with gallery, tap-for-distance, demo drive.

## Deploy
Push this folder to a GitHub repo and import it in Vercel (Framework preset: Other).
Vercel serves it over https, which the GPS and the USB serial connection need.

## Offline
Open each page once with a connection. The tablet page also keeps the map squares you view.
