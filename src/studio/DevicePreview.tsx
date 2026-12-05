import { useEffect, useRef, useState } from "react";
import { SiteView, type SiteViewProps } from "../site/SiteView";

export type Device = "desktop" | "tablet" | "mobile";
export const deviceWidth: Record<Device, number> = { desktop: 1240, tablet: 780, mobile: 390 };

/** Renders the site at a fixed virtual width and scales it to fit — layouts respond to that width, not the screen. */
export function DevicePreview({ device, ...view }: { device: Device } & SiteViewProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(800);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el); setAvail(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const w = deviceWidth[device];
  const scale = Math.min(1, avail / w);
  return (
    <div className="dp" ref={wrap}>
      <div className="dp-label">{device.toUpperCase()} PREVIEW · {view.page.title.toUpperCase()}<span>{Math.round(scale * 100)}%</span></div>
      <div className="dp-stage" style={{ width: w * scale, margin: "0 auto" }}>
        <div className={`dp-frame dp-${device}`} style={{ width: w, zoom: scale }}>
          <SiteView {...view} />
        </div>
      </div>
    </div>
  );
}
