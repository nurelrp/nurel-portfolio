import { offer } from "@/infrastructure/offer";
import { profile } from "@/infrastructure/profile";
import { projects } from "@/infrastructure/projects";
import { ContactForm } from "@/presentation/contact-form";
import { Hero } from "@/presentation/hero";
import { Nav } from "@/presentation/nav";
import { ProjectGrid } from "@/presentation/project-grid";
import { ServiceList } from "@/presentation/service-list";
import { Leopard } from "@/presentation/leopard";
import { deliverMessage } from "./actions";

export default function Page() {
  const [whatsapp] = profile.contacts;
  return (
    <>
      <Nav />
      <main>
        <Hero profile={profile} />
        <section id="offer">
          <h2>Что сделаю для вас</h2>
          <ServiceList services={offer.services} />
        </section>
        <section id="work" className="works">
          <h2>Проекты</h2>
          <ProjectGrid projects={projects} />
        </section>
        <section className="how">
          <h2>Как идёт работа</h2>
          <ol>
            {offer.steps.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <a className="btn" href="#msg">Написать о задаче</a>
        </section>
        <section id="cv" className="cv">
          <h2>Резюме</h2>
          <dl>
            {profile.resume.map(({ title, text }) => (
              <div className="row" key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="end" id="msg">
          <div className="peek"><Leopard /></div>
          <h2>Есть задача?</h2>
          <div className="reach">
            <ContactForm chatUrl={whatsapp.url} deliver={deliverMessage} />
            <ul>
              {profile.contacts.map(({ label, value, url }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener">
                    {label} <span>{value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}
