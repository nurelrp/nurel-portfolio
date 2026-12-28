import type { Metadata } from "next";
import { offer } from "@/infrastructure/offer";
import { profile } from "@/infrastructure/profile";
import { projects } from "@/infrastructure/projects";
import { ContactForm } from "@/presentation/contact-form";
import { Entrances } from "@/presentation/entrances";
import { Nav } from "@/presentation/nav";
import { PageTransition } from "@/presentation/page-transition";
import { ProjectGrid } from "@/presentation/project-grid";
import { ServicePager } from "@/presentation/service-pager";
import { ServiceList } from "@/presentation/service-list";
import { Showcase } from "@/presentation/showcase";
import { Leopard } from "@/presentation/leopard";
import { deliverMessage } from "./actions";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  const [whatsapp] = profile.contacts;
  const main = projects.filter(({ featured }) => featured);
  const others = projects.filter(({ featured }) => !featured);
  return (
    <>
      <Nav />
      <PageTransition>
      <main>
        <Showcase profile={profile} projects={main} others={others} />
        {/* The grid of all projects is for print and for devices without 3D. */}
        <noscript><style>{".show{height:auto!important}.show~.works .main{display:grid}"}</style></noscript>
        <section className="works" id="more">
          <h2><span className="rest">Ещё проекты</span><span className="all">Проекты</span></h2>
          <ProjectGrid projects={main} className="main" />
          <ProjectGrid projects={others} />
        </section>
        <section id="offer">
          <h2>Что сделаю для вас</h2>
          <ServiceList services={offer.services} />
        </section>
        <section className="how steps">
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
          <div className="cv-head">
          <h2>Резюме</h2>
          {/* Made by `npm run cv` from the print look of this page. */}
          <a className="btn" href="/cv.pdf" download="Nurel-Mamytov-CV.pdf">Скачать CV, PDF</a>
          </div>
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
        <Entrances />
        <ServicePager />
      </main>
      </PageTransition>
    </>
  );
}
