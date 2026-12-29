{% comment %}scripts/bibliography.py normalizes each entry to one field per line and one blank line between records.{% endcomment %}
{% capture newline %}
{% endcapture %}
{% assign separator = newline | append: newline %}
{% assign records = bibliography | strip | split: separator %}
{% assign publications = site.data.publications %}
{% assign preprints = 0 %}
<section id="-publications" aria-labelledby="pub-title">
  <div class="section-head">
    <h2 id="pub-title">Selected publications</h2>
    <div class="actions">
      <button id="show-all" type="button" aria-pressed="false" aria-controls="papers" hidden>All records ({{ records.size }})</button>
      <a class="action" href="{{ '/bibliography/' | relative_url }}">Full BibTeX {% include icon.html name='arrow-right' %}</a>
    </div>
  </div>
  {% capture articles %}
    {% for item in publications.selected %}
      {% assign marker = '{' | append: item[0] | append: ',' %}
      {% assign match = records | where_exp: 'record', 'record contains marker' | first %}
      {% if match %}{% include publication.html record=match key=item.first %}{% endif %}
    {% endfor %}
    {% for record in records %}
      {% assign key = record | split: ',' | first | split: '{' | last %}
      {% unless publications.selected[key] %}{% include publication.html record=record key=key %}{% endunless %}
    {% endfor %}
  {% endcapture %}
  <div id="filters" hidden>
    <p><span id="publication-count">{{ records.size }}</span> bibliographic records, including {{ preprints }} preprints.{% if valid_profile %} <a href="{{ site.author.googlescholar | escape }}">Google Scholar</a> lists {{ scholar.publications.size }} works.{% endif %}</p>
    <div class="actions">
      <select id="year-filter" aria-label="Publication year"><option value="">All years</option></select>
      <select id="topic-filter" aria-label="Research topic">
        <option value="">All topics</option>
        {% for topic in publications.topics %}<option>{{ topic[0] | escape }}</option>{% endfor %}
      </select>
      <output id="result-count" for="year-filter topic-filter"></output>
    </div>
  </div>
  <div id="papers">{{ articles }}</div>
</section>
