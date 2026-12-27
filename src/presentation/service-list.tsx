import type { ReactNode } from "react";
import type { MessageKind } from "@/domain/message";
import type { Service } from "@/domain/portfolio";

/** The form opens with this kind already chosen. */
const KIND: Record<Service["id"], MessageKind> = { app: "Приложение", site: "Сайт", game: "Игра" };

// Drawn like the leopard: thick ink outline, white, ice blue.
const PICTURES: Record<Service["id"], ReactNode> = {
  app: (
    <svg viewBox="0 0 240 320" aria-hidden="true">
      <rect x="30" y="10" width="180" height="300" rx="34" fill="#fff" />
      <path d="M30 96V44a34 34 0 0 1 34-34h112a34 34 0 0 1 34 34v52z" fill="#74d1ff" stroke="none" />
      <rect x="30" y="10" width="180" height="300" rx="34" fill="none" />
      <path d="M98 34h44M58 68h70" />
      <g className="tap"><rect x="56" y="122" width="128" height="40" rx="12" fill="#74d1ff" /></g>
      <path d="M58 192h122M58 220h84" />
      <rect x="56" y="246" width="128" height="38" rx="12" fill="#1b2430" />
      <g className="bubble"><path d="M196 84h62a18 18 0 0 1 18 18v30a18 18 0 0 1-18 18h-34l-20 18v-18h-8a18 18 0 0 1-18-18v-30a18 18 0 0 1 18-18z" fill="#fff" /><path d="M208 117l12 12 24-24" fill="none" /></g>
    </svg>
  ),
  site: (
    <svg viewBox="0 0 300 200" aria-hidden="true">
      <rect x="10" y="10" width="280" height="180" rx="24" fill="#fff" />
      <path d="M10 56V34a24 24 0 0 1 24-24h232a24 24 0 0 1 24 24v22z" fill="#74d1ff" />
      <path d="M36 33h.1M58 33h.1M80 33h.1M40 88h96M40 116h70" />
      <rect x="170" y="82" width="92" height="80" rx="12" fill="#74d1ff" />
      <rect x="40" y="140" width="70" height="24" rx="8" fill="#1b2430" />
      <g className="cursor"><path d="M126 120l44 18-19 8-8 19z" fill="#fff" /></g>
      <g className="rays"><path d="M112 104l-10-14M140 98V80M106 128H88" /></g>
    </svg>
  ),
  game: (
    <svg viewBox="0 0 300 200" aria-hidden="true">
      <path d="M92 40h116c46 0 76 46 80 96 2 38-34 56-60 26l-22-26H94l-22 26c-26 30-62 12-60-26 4-50 34-96 80-96z" fill="#fff" />
      <path d="M94 66v44M72 88h44" />
      <g className="press"><circle cx="196" cy="100" r="12" fill="#74d1ff" /><circle cx="224" cy="76" r="12" fill="#1b2430" /></g>
      {[60, 128, 176, 244].map((x, i) => <g key={x} className={`bit b${i}`}><rect x={x} y={i % 2 ? 6 : 18} width="18" height="18" rx="4" fill={i % 2 ? "#74d1ff" : "#fff"} /></g>)}
    </svg>
  ),
};

export function ServiceList({ services }: { services: Service[] }) {
  return (
    <ul className="services">
      {services.map(({ id, title, text }) => (
        <li key={id} className={id}>
          {PICTURES[id]}
          <div>
            <h3>{title}</h3>
            <div className="order">
              <p>{text}</p>
              <a className="btn" href="#msg" data-kind={KIND[id]}>Заказать</a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
