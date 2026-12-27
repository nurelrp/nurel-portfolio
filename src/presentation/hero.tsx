import type { Profile } from "@/domain/portfolio";
import { Leopard } from "./leopard";

export function Hero({ profile }: { profile: Profile }) {
  return (
    <header className="hero" id="top">
      <div className="stage"><Leopard /></div>
      <h1>{profile.firstName} {profile.lastName}</h1>
      <div className="sub">
        <p>{profile.intro}</p>
        <div>
          <a className="btn" href="#msg">Написать</a>
          <a className="btn o" href="#work">Проекты</a>
        </div>
      </div>
    </header>
  );
}
