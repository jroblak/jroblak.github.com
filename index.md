---
layout: default
home: true
title: Justin Oblak | Head of Global Infrastructure at Rippling
description: Justin Oblak is Head of Global Infrastructure at Rippling. He lives in New York.
---

<main id="main">
  <div class="landing">
    <section class="hero" aria-labelledby="hero-title">
      <div class="intro">
        <svg class="monogram" viewBox="0 0 40 44.5" width="40" height="44.5" aria-hidden="true">
          <path d="M0 10 20 0 28.5 4.25 8.5 14.25ZM11.5 15.75 31.5 5.75 40 10 20 20Z"/>
          <path transform="matrix(1 .5 0 1 0 12)" d="M0 0H19V19L15 23H4L0 19V11H6V17H13V6H0Z"/>
          <path transform="matrix(1 -.5 0 1 21 21.5)" fill-rule="evenodd" opacity=".85"
            d="M3 0H16L19 3V20L16 23H3L0 20V3ZM6 6V17H13V6Z"/>
        </svg>
        <h1 id="hero-title">Justin Oblak</h1>
        <p>Head of Global Infrastructure at <strong>Rippling</strong></p>
        <div class="contact">
          <a href="mailto:{{ site.email }}">Email</a>
          <a href="https://github.com/{{ site.github_username }}">GitHub</a>
          <a href="https://www.linkedin.com/in/justinoblak">LinkedIn</a>
        </div>
      </div>
      <figure class="viewer" hidden aria-label="Lean proof replay">
        <div class="workspace">
          <div class="terminal">
            <p class="tagline" hidden>I build systems<br>that expect failure.</p>
            <div class="editor">
              <div class="file"><a href="{{ '/proofs/Oblak.lean' | relative_url }}">Oblak.lean</a><span>Lean 4 replay</span></div>
              <pre id="listing" aria-label="Lean source excerpt"></pre>
              <div class="state">
                <span id="goal-label"></span>
                <div id="goals"></div>
              </div>
            </div>
          </div>
          <canvas width="960" height="620" aria-hidden="true"></canvas>
          <div class="chapters" role="group" aria-label="Jump to a proof step">
            <button><span>01</span> <strong>Fleet</strong> <span>950 servers</span></button>
            <button><span>02</span> <strong>Risk</strong> <span>One hour</span></button>
            <button><span>03</span> <strong>Front</strong> <span>Letter J</span></button>
            <button><span>04</span> <strong>Side</strong> <span>Letter O</span></button>
            <button><span>05</span> <strong>Outage</strong> <span>34 failures</span></button>
            <button><span>06</span> <strong>Result</strong> <span>0 pixels lost</span></button>
          </div>
        </div>
        <figcaption>
          <div class="readout" aria-live="polite">
            <strong id="claim"></strong>
          </div>
          <p id="explanation"></p>
          <div class="transport">
            <button id="motion">Pause</button>
            <progress id="timeline" aria-label="Replay progress" max="6" value="0"></progress>
            <button id="skip">Skip</button>
          </div>
        </figcaption>
      </figure>
      <script type="application/json" id="layers">{{ site.data.initials | jsonify }}</script>
      <script type="application/json" id="replay">{{ site.data.replay | jsonify }}</script>
    </section>
  </div>

  <details id="proof">
    <summary>What the proof guarantees</summary>
    <div class="reasoning">
      <section>
        <h2>How likely is at least one failure?</h2>
        <p>Suppose each server has a 0.1% chance of failing in an hour. Assume the failures are independent. The chance that all <var>n</var> servers stay up for that hour is 0.999<sup>n</sup>.</p>
        <p>With 950 servers, the chance that at least one fails is 61.3%. With 9,500 servers, it exceeds 99.99%. To find out whether you can still read my initials, you need to know which servers failed.</p>
      </section>
      <section>
        <h2>How many failures can the images survive?</h2>
        <p>In each row, I pair every lit pixel of J with every lit pixel of O. Each pair gets one server. Look at the fifth row of J. Its stem is three pixels wide. Each of those three pixels pairs with the leftmost pixel of O, so three servers hold that same O pixel. If two fail, the third still has a copy.</p>
        <p>Exactly 50 pixels of O have only three copies. I add one server for each of them. Lean checks that both images survive any three server failures per row with this change. Four failures can erase a pixel if they take out all four copies.</p>
        <p>This proof covers reads. It assumes a client can reach every surviving server and trust its data. It says nothing about writes or recovery. A single rack outage can take out four copies if they share a rack.</p>
      </section>
    </div>
    <p class="source">This page replays a proof that Lean 4.12.0 checked. <a href="{{ '/proofs/Oblak.lean' | relative_url }}">Lean source</a></p>
  </details>

  <div class="profile">
    <section id="about">
      <h2>About</h2>
      <p>I started as a founding engineer. At SingleCare, I built a HIPAA-compliant healthcare marketplace from scratch. At Teampay, I led product and engineering. We built a real-time card authorization system that enforced each company's spending policies at the point of purchase. I helped design the purchasing rules engine. Our work on that engine and on managing purchase requests through plain text messages led to <a href="{{ '/patents.html' | relative_url }}">two patents</a>.</p>
      <p>At Maven Clinic and 1Password, I built and led engineering organizations ranging from a dozen people to more than 180. My teams owned platform engineering, security, data, infrastructure, and developer experience.</p>
      <p>I build top-tier teams by giving engineers responsibility for both designing systems and running them in production. We modernized critical infrastructure without downtime and supported systems that served more than a billion requests a day. I also led changes to how engineering teams shipped software, with the goal of making frequent releases safe at that scale.</p>
      <p>At Inspiren, I led engineering across AI and machine learning, data, software, platform, and quality. We deployed models that ran directly on tens of thousands of edge devices to reduce the workload on caregivers.</p>
      <p>I led the adoption of AI across engineering. We built coding agents that shipped production code and made them part of our development workflow. Engineering productivity rose fivefold while software quality held steady. Inspiren ranked among the top companies for AI usage in one of our investors' portfolios.</p>
      <p>Today I lead Global Infrastructure at Rippling, an AI-first company with over $1 billion in annual recurring revenue. My team scales the infrastructure behind payroll, benefits, and device management worldwide. We also support the growing AI workloads of our customers and our own engineering teams.</p>
    </section>
    <section id="experience">
      <h2>Experience</h2>
      <ol class="history">
        <li aria-current="true"><strong>Rippling</strong><span>Present</span><div>Head of Global Infrastructure</div></li>
        <li><strong>Inspiren</strong><span>2026</span><div>Vice President, Engineering</div></li>
        <li><strong>1Password</strong><span>2022 to 2025</span><div>Senior Director, Engineering</div></li>
        <li><strong>Maven Clinic</strong><span>2020 to 2022</span><div>Vice President, Engineering</div></li>
        <li><strong>Teampay</strong><span>2016 to 2020</span><div>Vice President, Product &amp; Engineering</div></li>
        <li><strong>SingleCare</strong><span>2015 to 2016</span><div>Vice President, Engineering</div></li>
      </ol>
    </section>
  </div>
</main>
