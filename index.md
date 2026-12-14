---
layout: default
home: true
title: Justin Oblak | Head of Global Infrastructure at Rippling
description: Justin Oblak is Head of Global Infrastructure at Rippling. Based in New York. Engineering leadership, infrastructure, and patents.
---

<main id="main">
  <div class="landing">
    <section class="hero" aria-labelledby="hero-title">
      <div class="intro">
        <h1 id="hero-title">Justin Oblak</h1>
        <p>Head of Global Infrastructure<br>at <strong>Rippling</strong></p>
        <div class="contact">
          <a href="mailto:{{ site.email }}">Email</a>
          <a href="https://github.com/{{ site.github_username }}">GitHub</a>
          <a href="https://www.linkedin.com/in/justinoblak">LinkedIn</a>
        </div>
      </div>
      <figure class="viewer" hidden>
        <canvas tabindex="0" aria-label="3D ASCII sculpture. Drag or use arrow keys to rotate. Space toggles motion."></canvas>
        <figcaption>
          <button type="button" id="previous" aria-label="Previous shape">←</button>
          <span id="shape" aria-live="polite"></span>
          <button type="button" id="next" aria-label="Next shape">→</button>
          <button type="button" id="motion" aria-label="Pause rotation"></button>
        </figcaption>
      </figure>
    </section>
    <div class="console">
      <form class="command" hidden>
        <label for="command">~ $</label>
        <input id="command" aria-label="Command" placeholder="Type help" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button type="submit" aria-label="Run command">↵</button>
        <output for="command" role="status"></output>
      </form>
      <div class="location">NYC <time id="ny-time"></time></div>
    </div>
  </div>

  <div class="profile">
    <section id="about">
      <h2>About</h2>
      <p>I started as a founding engineer, building healthcare and financial products from a blank repository. I built HIPAA-compliant marketplaces, worked on real-time card authorization, and helped design the rules engine behind <a id="patents-link" href="{{ '/patents.html' | relative_url }}">two patents</a>.</p>
      <p>At Maven Clinic and 1Password, I built and led teams in platform engineering, security, data, infrastructure, and developer experience. Those groups ranged from a dozen people to more than 180. We modernized infrastructure without downtime and supported systems serving over a billion requests a day.</p>
      <p>At Inspiren, I led engineering across AI, data, software, platform, and quality. We deployed machine learning models across tens of thousands of edge devices and built agents that shipped production code.</p>
      <p>Today I lead Global Infrastructure at Rippling, an AI-first company with over $1 billion in annual recurring revenue. My job is to scale the infrastructure behind our products as both our customers and our engineers put AI to work.</p>
    </section>
    <section id="experience">
      <h2>Experience</h2>
      <ol class="history">
        <li><strong>Rippling</strong><span>Present</span>Head of Global Infrastructure</li>
        <li><strong>Inspiren</strong><span>2026</span>VP, Engineering</li>
        <li><strong>1Password</strong><span>2022 – 2025</span>Senior Director, Engineering</li>
        <li><strong>Maven Clinic</strong><span>2020 – 2022</span>VP, Engineering</li>
        <li><strong>Teampay</strong><span>2016 – 2020</span>VP, Product &amp; Engineering</li>
        <li><strong>SingleCare</strong><span>2015 – 2016</span>VP, Engineering</li>
      </ol>
    </section>
  </div>
</main>
