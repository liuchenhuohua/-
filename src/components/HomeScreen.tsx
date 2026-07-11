interface HomeScreenProps {
  onStart: () => void
}

export function HomeScreen({ onStart }: HomeScreenProps) {
  return (
    <section className="card home-screen" aria-labelledby="home-title">
      <p className="eyebrow">LOVE PROFILE LAB</p>
      <h1 id="home-title">&#x5FC3;&#x52A8;&#x4EBA;&#x683C;&#x7814;&#x7A76;&#x6240;</h1>
      <p className="lead">&#x627E;&#x5230;&#x4F60;&#x5728;&#x5173;&#x7CFB;&#x91CC;&#x6700;&#x771F;&#x5B9E;&#x7684;&#x5FC3;&#x52A8;&#x8282;&#x594F;&#x3002;</p>
      <p className="quiz-meta">20&#x9898; · &#x7EA6;4&#x5206;&#x949F;</p>
      <p className="notice">&#x672C;&#x6D4B;&#x8BD5;&#x4EC5;&#x4F9B;&#x5A31;&#x4E50;&#x4E0E;&#x81EA;&#x6211;&#x63A2;&#x7D22;&#xFF0C;&#x4E0D;&#x4EE3;&#x66FF;&#x4E13;&#x4E1A;&#x5FC3;&#x7406;&#x8BC4;&#x4F30;&#x3002;</p>
      <button className="primary-button" type="button" onClick={onStart}>&#x5F00;&#x59CB;&#x6D4B;&#x8BD5;</button>
    </section>
  )
}
