const stages = [
  { title: "Understand the Business", text: "Learn how work happens today, where teams spend time, and which parts of the process cause friction." },
  { title: "Identify the Right Solution", text: "Decide which steps benefit from software or automation and agree on the outcome the work should support." },
  { title: "Design and Develop", text: "Build around the people, rules, and systems involved. Review working software as the scope takes shape." },
  { title: "Improve and Support", text: "Use feedback from real use to refine the software and agree on what ongoing support makes sense." },
];

export function Approach() {
  return <section className="section section-tint" id="approach" aria-labelledby="approach-title">
    <div className="shell">
      <div className="section-heading">
        <p className="eyebrow">Our Approach</p>
        <h2 id="approach-title">Built around the way you work.</h2>
      </div>
      <ol className="approach-grid">
        {stages.map(({ title, text }, index) => <li key={title}>
          <span aria-hidden="true" className="stage-number">{String(index + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>)}
      </ol>
    </div>
  </section>;
}
