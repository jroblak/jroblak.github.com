---
layout: post
title: Short reviews | Justin Oblak
---
<h1>Short reviews</h1>
{% assign reviews = site.reviews | sort: 'score' | reverse %}
{% for review in reviews %}
  <div class="post">
    <a href="{{ review.url | relative_url }}">{{ review.title | escape }}</a>
  </div>
{% endfor %}
