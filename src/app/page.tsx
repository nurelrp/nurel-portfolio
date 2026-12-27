import { profile, projects } from "@/infrastructure/content";
import { ContactForm } from "@/presentation/contact-form";
import { Hero } from "@/presentation/hero";
import { ProjectRail } from "@/presentation/project-rail";
import { sendContactForm } from "./actions";

export default function Page() {
  return (
    <>
      <nav aria-label="Разделы">
        <a href="#top">{profile.firstName}</a>
        <a href="#work">Проекты</a>
        <a href="#cv">CV</a>
        <a href="#msg">Написать</a>
      </nav>
      <main>
        <Hero profile={profile} />
        <section id="work">
          <h2>Проекты</h2>
          <p className="lead">Мои личные проекты. Первые четыре развиваю сейчас.</p>
          <ProjectRail projects={projects} />
        </section>
        <section id="cv">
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
          <h2>Есть задача?</h2>
          <div className="reach">
            <ContactForm action={sendContactForm} />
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
