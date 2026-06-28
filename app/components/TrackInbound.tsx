import { trackInbound } from "../lib/content";
import ServiceTrack from "./ServiceTrack";
import BrowserFrame from "./BrowserFrame";

export default function TrackInbound() {
  return (
    <ServiceTrack
      id="inbound"
      index={trackInbound.index}
      eyebrow={trackInbound.eyebrow}
      title={trackInbound.title}
      value={trackInbound.value}
      points={trackInbound.points}
      cta={trackInbound.cta}
      reverse={false}
    >
      <div>
        <BrowserFrame
          src="/work/otherspace.png"
          url="otherspacehotel.com/en"
          alt="OTHER SPACE Hotel 浅草の英語版サイト画面"
        />
        <p className="mt-2 text-center text-muted text-[10px]">OTHER SPACE Hotel 浅草／実在の5言語サイト</p>
      </div>
    </ServiceTrack>
  );
}
