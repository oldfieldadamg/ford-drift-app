// The films of the start screen, made by tools/hero: { [side]: { tall or wide: { picture: its first moment, video } } }. Only the addresses are in the start download.
import offTall from '../../data/hero/off-tall.mp4?url&no-inline';
import offTallPicture from '../../data/hero/off-tall.webp?url&no-inline';
import offWide from '../../data/hero/off-wide.mp4?url&no-inline';
import offWidePicture from '../../data/hero/off-wide.webp?url&no-inline';
import onTall from '../../data/hero/on-tall.mp4?url&no-inline';
import onTallPicture from '../../data/hero/on-tall.webp?url&no-inline';
import onWide from '../../data/hero/on-wide.mp4?url&no-inline';
import onWidePicture from '../../data/hero/on-wide.webp?url&no-inline';

export const FILMS = {
  on: { tall: { picture: onTallPicture, video: onTall }, wide: { picture: onWidePicture, video: onWide } },
  off: { tall: { picture: offTallPicture, video: offTall }, wide: { picture: offWidePicture, video: offWide } },
};
