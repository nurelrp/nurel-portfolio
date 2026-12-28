import Image from "next/image";
import Link from "next/link";
import type { MessageKind } from "@/domain/message";
import type { Service } from "@/domain/portfolio";
import { Clip } from "./clip";

/** The form opens with this kind already chosen. */
const KIND: Record<Service["id"], MessageKind> = { app: "Приложение", site: "Сайт", game: "Игра" };

export function ServiceList({ services }: { services: Service[] }) {
  return (
    <ul className="services">
      {services.map(({ id, title, text, example: { project, title: name, shot } }) => (
        <li key={id} className={id}>
          <h3>{title}</h3>
          <Link className="example" href={`/projects/${project}`}>
            <span className="device">
              {shot.video ? <Clip shot={shot} controls={false} /> : <Image src={shot.src} alt={shot.caption} width={shot.width} height={shot.height} sizes="(max-width: 760px) 92vw, 56vw" />}
            </span>
            <span className="tag">Моя работа: {name} <span aria-hidden="true">→</span></span>
          </Link>
          <div className="order">
            <p>{text}</p>
            <a className="btn" href="#msg" data-kind={KIND[id]}>Заказать</a>
          </div>
        </li>
      ))}
    </ul>
  );
}
