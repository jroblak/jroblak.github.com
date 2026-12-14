---
layout: post
title: Security writeups | Justin Oblak
---
<h1>Security writeups</h1>
{% for post in site.posts %}
  {% if post.categories contains "writeup" %}
  <div class="post">
    <a href="{{ post.url }}">{{ post.title }}</a>
  </div>
  {% endif %}
{% endfor %}
