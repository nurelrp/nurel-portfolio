type Props = { title: string; url: string };

/** iPhone has no install button for web games: the player adds the icon from Safari. */
export function IphoneGuide({ title, url }: Props) {
  return (
    <section className="how iphone" id="iphone">
      <h2>Как добавить на айфон</h2>
      <p className="lead">{title} появится на экране «Домой» со своей иконкой. App Store не нужен: игра работает через интернет.</p>
      <ol>
        <li>
          <h3>Откройте в Safari</h3>
          <p>
            На айфоне зайдите в <a href={url} target="_blank" rel="noopener">игру</a> через браузер Safari.
          </p>
        </li>
        <li>
          <h3>
            Нажмите «Поделиться»{" "}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10H5v11h14V10h-3M12 15V3M8 6.5l4-4 4 4" /></svg>
          </h3>
          <p>Это квадрат со стрелкой вверх. Если его не видно, сначала нажмите на три точки.</p>
        </li>
        <li>
          <h3>На экран «Домой»</h3>
          <p>Прокрутите список вниз и выберите этот пункт.</p>
        </li>
        <li>
          <h3>Нажмите «Добавить»</h3>
          <p>Готово. Теперь игра открывается с иконки.</p>
        </li>
      </ol>
    </section>
  );
}
